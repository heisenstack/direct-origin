import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { HttpClient } from '@angular/common/http';

interface LoginForm {
  email: string;
  password: string;
}


interface RegisterForm {
  role: 'COOP' | 'BUYER' | null;
  fullName: string;
  email: string;
  password: string;
  description: string;
  // Coop-only
  coopName: string;
  region: string;
  membersNumber: number;
  category: string;
}

interface PasswordStrength {
  score: number;   // 0–4
  level: 'weak' | 'fair' | 'good' | 'strong';
  label: string;
}

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './auth.html',
  styleUrls: ['./auth.scss']
})
export class AuthComponent {

  mode: 'login' | 'register' = 'login';
  isLoading = false;
  showLoginPassword = false;
  showRegPassword = false;
  authService = inject(AuthService);

  // ── Regions & categories ──────────────────────────────────────────

  regions = [
    'Souss-Massa',
    'Drâa-Tafilalet',
    'Marrakech-Safi',
    'Fès-Meknès',
    'Béni Mellal-Khénifra',
    'Tanger-Tétouan-Al Hoceïma',
    'Oriental',
    'Rabat-Salé-Kénitra',
    'Casablanca-Settat',
    'Guelmim-Oued Noun',
    'Laâyoune-Sakia El Hamra',
    'Dakhla-Oued Ed-Dahab',
  ];

  categories = ['Argan', "Huile d'Olive", 'Safran', 'Miel', 'Artisanat', 'Autre'];

  // ── Login ─────────────────────────────────────────────────────────

  loginForm: LoginForm = { email: '', password: '' };
  loginErrors: Partial<Record<keyof LoginForm | 'global', string>> = {};

  // ── Register ──────────────────────────────────────────────────────

  registerForm: RegisterForm = {
    role: null,
    fullName: '',
    email: '',
    password: '',
    coopName: '',
    description:'',
    region: '',
    membersNumber: 0,
    category: '',
  };

  registerErrors: Partial<Record<keyof RegisterForm | 'global', string>> = {};

  // ── Password strength ─────────────────────────────────────────────

  get passwordStrength(): PasswordStrength {
    const pw = this.registerForm.password;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    const map: PasswordStrength[] = [
      { score: 0, level: 'weak', label: 'Très faible' },
      { score: 1, level: 'weak', label: 'Faible' },
      { score: 2, level: 'fair', label: 'Moyen' },
      { score: 3, level: 'good', label: 'Bon' },
      { score: 4, level: 'strong', label: 'Fort' },
    ];
    return map[score];
  }

  /** Returns CSS modifier for each bar segment (1–4) */
  getStrengthClass(bar: number): string {
    const score = this.passwordStrength.score;
    if (bar > score) return 'empty';
    return this.passwordStrength.level;
  }

  // ── Navigation ────────────────────────────────────────────────────

  constructor(private router: Router) { }

  setMode(mode: 'login' | 'register'): void {
    this.mode = mode;
    this.loginErrors = {};
    this.registerErrors = {};
  }

  selectRole(role: 'COOP' | 'BUYER'): void {
    this.registerForm.role = role;
    delete this.registerErrors['role'];
  }

  // ── Validation ────────────────────────────────────────────────────

  private validateLogin(): boolean {
    this.loginErrors = {};
    const { email, password } = this.loginForm;

    if (!email) this.loginErrors['email'] = 'L\'adresse e-mail est requise.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      this.loginErrors['email'] = 'Adresse e-mail invalide.';

    if (!password) this.loginErrors['password'] = 'Le mot de passe est requis.';

    return Object.keys(this.loginErrors).length === 0;
  }

  private validateRegister(): boolean {
    this.registerErrors = {};
    const f = this.registerForm;

    if (!f.role) this.registerErrors['role'] = 'Veuillez choisir un type de compte.';

    if (!f.fullName.trim()) this.registerErrors['fullName'] = 'Prénom requis.';

    if (!f.email) this.registerErrors['email'] = 'L\'adresse e-mail est requise.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
      this.registerErrors['email'] = 'Adresse e-mail invalide.';

    if (!f.password) this.registerErrors['password'] = 'Le mot de passe est requis.';
    else if (f.password.length < 8)
      this.registerErrors['password'] = 'Minimum 8 caractères.';

    if (f.role === 'COOP') {
      if (!f.coopName.trim()) this.registerErrors['coopName'] = 'Nom de la coopérative requis.';
      if (!f.region) this.registerErrors['region'] = 'Région requise.';
      if (!f.membersNumber || f.membersNumber < 1)
        this.registerErrors['membersNumber'] = 'Nombre de membres invalide.';
      if (!f.category) this.registerErrors['category'] = 'Catégorie requise.';
    }

    return Object.keys(this.registerErrors).length === 0;
  }

  // ── Submit handlers ───────────────────────────────────────────────

  submitLogin() {
    this.isLoading = true;
    this.loginErrors = {};

    this.authService.login(
      this.loginForm.email,
      this.loginForm.password
    ).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.authService.saveSession(res);
        this.redirectUser();
      },
      error: (err) => {
        this.isLoading = false;
        this.loginErrors.global = 'Email ou mot de passe incorrect';
      }
    });
  }
  submitRegister() {
    this.isLoading = true;
    this.registerErrors = {};

    this.authService.register(this.registerForm).subscribe({
      next: (res: any) => {
        this.isLoading = false;

        this.authService.login(
          this.registerForm.email,
          this.registerForm.password
        ).subscribe((loginRes: any) => {
          this.authService.saveSession(loginRes);
          this.redirectUser();
        });
      },

      error: (err) => {
        this.isLoading = false;
        this.registerErrors.global = err.error?.message || 'Erreur inscription';
      }
    });
  }

  redirectUser() {
    const role = this.authService.getRole();
    console.log(role);
    
    if (role === 'COOP') {
      this.router.navigate(['/rfqs']);
    } else if (role === 'BUYER') {
      this.router.navigate(['/']);
    }
  }
}
