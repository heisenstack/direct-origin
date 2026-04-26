import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-coop-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './coop-profile.html',
  styleUrls: ['./coop-profile.scss']
})
export class CoopProfileComponent {

  activeTab: 'products' | 'reviews' | 'about' = 'products';

  // Mock — replace with CoopService.getById(id)
  coop = {
    initials: 'TZ',
    name: 'Coopérative Tizougarine',
    verified: true,
    region: 'Souss-Massa · Agadir',
    founded: '1998',
    members: 47,
    responseTime: '< 24h',
    email: 'contact@tizougarine.ma',
    phone: '+212 5 28 XX XX XX',
    memberSince: 'Janvier 2024',
    description: `Fondée en 1998 par 12 femmes de la région de Souss-Massa, la coopérative Tizougarine regroupe aujourd'hui 47 membres. Nous produisons de l'huile d'argan certifiée biologique selon des méthodes traditionnelles transmises de génération en génération.`,
    tags: ['Argan', 'Savon Beldi', 'Amlou'],
    certifications: [
      { name: 'Ecocert Bio', year: '2021' },
      { name: 'Fair Trade', year: '2019' },
      { name: 'Label Argan Maroc', year: '2018' },
      { name: 'ISO 22000', year: '2022' },
    ],
    certTags: ['Bio', 'Fair Trade', 'Ecocert'],
  };

  stats = [
    { value: '12', label: 'Produits actifs' },
    { value: '47', label: 'Membres' },
    { value: '84', label: 'CoopScore', highlight: true },
    { value: '4,8', label: 'Note moyenne' },
    { value: '38', label: 'Avis clients' },
    { value: '< 24h', label: 'Temps de réponse' },
  ];

  coopScore = {
    total: 84,
    breakdown: [
      { label: 'Qualité produit', value: 90, color: '#D4902A' },
      { label: 'Réactivité', value: 82, color: '#C4603A' },
      { label: 'Fiabilité livraison', value: 75, color: '#5C6B2E' },
      { label: 'Impact social', value: 88, color: '#D4902A' },
    ]
  };

  products = [
    { id: 1, category: 'Argan', name: "Huile d'Argan Bio Premium", price: 95, unit: 'L', stock: 500, stockUnit: 'L', verified: true, bg: 'bg-argan', emoji: '🫙' },
    { id: 2, category: 'Argan', name: "Huile d'Argan Cosmétique Pure", price: 110, unit: 'L', stock: 48, stockUnit: 'L', verified: false, bg: 'bg-argan', emoji: '🫙' },
    { id: 3, category: 'Savon', name: "Savon Beldi à l'Huile d'Argan", price: 35, unit: 'u', stock: 1500, stockUnit: 'u', verified: false, bg: 'bg-craft', emoji: '🧴' },
    { id: 4, category: 'Amlou', name: "Amlou — Pâte d'Amande & Argan", price: 75, unit: 'kg', stock: 200, stockUnit: 'kg', verified: false, bg: 'bg-miel', emoji: '🫙' },
    { id: 5, category: 'Argan', name: "Huile d'Argan Press. Traditionnelle", price: 82, unit: 'L', stock: 30, stockUnit: 'L', verified: true, bg: 'bg-argan', emoji: '🫙' },
    { id: 6, category: 'Cosmétique', name: "Crème Visage à l'Argan & Rose", price: 120, unit: 'u', stock: 300, stockUnit: 'u', verified: false, bg: 'bg-craft', emoji: '🧴' },
  ];

  ratingBreakdown = [
    { stars: 5, count: 30, pct: 80 },
    { stars: 4, count: 6, pct: 16 },
    { stars: 3, count: 2, pct: 5 },
    { stars: 2, count: 0, pct: 0 },
    { stars: 1, count: 0, pct: 0 },
  ];

  reviews = [
    { initials: 'PL', color: '#5C6B2E', name: 'Pierre Laurent', role: 'Importateur · Lyon, France', date: 'Il y a 2 semaines', rating: 5, text: "Qualité irréprochable, livraison dans les délais. Nous commandons régulièrement depuis 2 ans — la coopérative est toujours réactive.", product: "🫙 Huile d'Argan Bio Premium · 300 L" },
    { initials: 'SR', color: '#C4603A', name: 'Sofia Reyes', role: "Chef d'entreprise · Madrid", date: 'Il y a 1 mois', rating: 5, text: "Excellente huile d'argan cosmétique. La certification Ecocert est un vrai plus. L'équipe est professionnelle et très à l'écoute.", product: '🫙 Huile d\'Argan Cosmétique Pure · 100 L' },
    { initials: 'KA', color: '#D4902A', name: 'Karim Alaoui', role: 'Restaurant · Casablanca', date: 'Il y a 2 mois', rating: 4, text: "Très bon amlou, saveur authentique. Quelques jours de retard sur la livraison mais la qualité était au rendez-vous.", product: '🫙 Amlou · 50 kg' },
  ];

  setTab(tab: 'products' | 'reviews' | 'about'): void { this.activeTab = tab; }
  contactCoop(): void { }    // TODO: open contact modal
  requestQuote(): void { }   // TODO: navigate to RFQ form
  isLowStock(stock: number): boolean { return stock < 50; }
  getScoreDashOffset(score: number): number {
    const circumference = 2 * Math.PI * 26;
    return circumference - (score / 100) * circumference;
  }
  getStarArray(rating: number): boolean[] {
    return [1, 2, 3, 4, 5].map(i => i <= rating);
  }
}