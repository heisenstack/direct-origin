import { Component, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar {
  role: string | null = 'COOP';   // TODO: inject AuthService
  initials: string = 'FA';
  displayName: string = 'Fatima';
  rfqCount: number = 3;           // TODO: inject RfqService.pendingCount$
  menuOpen = false;

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  // Close dropdown when clicking anywhere outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu-wrap')) {
      this.menuOpen = false;
    }
  }

  logout(): void {
    this.menuOpen = false;
    // TODO: AuthService.logout().subscribe(() => router.navigate(['/auth']))
  }
}