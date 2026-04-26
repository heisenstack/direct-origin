import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent {

  // ── Mock data (replace with service calls later) ──

  stats = [
    { value: '127', label: 'Produits actifs' },
    { value: '43', label: 'Coopératives vérifiées' },
    { value: '12', label: 'Régions du Maroc' },
  ];

  categories = [
    { key: 'ARGAN', label: 'Argan', emoji: '🫙', count: 34, bg: 'bg-argan' },
    { key: 'SAFRAN', label: 'Safran', emoji: '🌸', count: 18, bg: 'bg-safran' },
    { key: 'OLIVE', label: 'Olive', emoji: '🫒', count: 29, bg: 'bg-olive' },
    { key: 'MIEL', label: 'Miel', emoji: '🍯', count: 22, bg: 'bg-miel' },
    { key: 'ARTISANAT', label: 'Artisanat', emoji: '🧺', count: 24, bg: 'bg-craft' },
  ];

  featuredProducts = [
    { id: 1, category: 'Argan', name: "Huile d'Argan Bio Premium", coop: 'Coop. Tizougarine', price: 95, unit: 'L', stock: 500, stockUnit: 'L', verified: true, bg: 'bg-argan', emoji: '🫙' },
    { id: 2, category: 'Safran', name: 'Safran Pur de Taliouine', coop: 'Coop. Souktana', price: 28000, unit: 'kg', stock: 12, stockUnit: 'kg', verified: true, bg: 'bg-safran', emoji: '🌸' },
    { id: 3, category: 'Olive', name: "Huile d'Olive Extra Vierge Picholine", coop: "Coop. Aït Souab", price: 42, unit: 'L', stock: 1200, stockUnit: 'L', verified: true, bg: 'bg-olive', emoji: '🫒' },
    { id: 4, category: 'Miel', name: "Miel de Thym de l'Atlas", coop: "Coop. Aït Benhaddou", price: 180, unit: 'kg', stock: 80, stockUnit: 'kg', verified: true, bg: 'bg-miel', emoji: '🍯' },
  ];

  whyItems = [
    { emoji: '🔍', color: 'rgba(196,96,58,0.15)', title: 'Coopératives vérifiées', desc: 'Chaque coopérative est auditée sur place avant toute mise en ligne.' },
    { emoji: '⚖️', color: 'rgba(92,107,46,0.15)', title: 'Prix justes & traçables', desc: "Notre IA analyse le marché pour suggérer des tarifs équitables." },
    { emoji: '✨', color: 'rgba(212,144,42,0.15)', title: 'Fiches produit IA', desc: 'Génération automatique en français, anglais et arabe pour acheteurs internationaux.' },
    { emoji: '⚡', color: 'rgba(196,96,58,0.12)', title: 'Devis en 48h', desc: 'Envoyez une demande de devis directement. Réponse garantie sous 48h.' },
  ];

  featuredCoops = [
    {
      initials: 'TZ', name: 'Coop. Tizougarine', region: 'Souss-Massa · Argan, Savon',
      color: '#C4603A', members: 47, products: 12, score: 84, verified: true,
      tags: ['Argan', 'Bio', 'Export UE']
    },
    {
      initials: 'SK', name: 'Coop. Souktana', region: 'Drâa-Tafilalet · Safran',
      color: '#5C6B2E', members: 23, products: 4, score: 91, verified: true,
      tags: ['Safran', 'IGP', 'Grade 1']
    },
    {
      initials: 'AS', name: "Coop. Aït Souab", region: 'Souss-Massa · Olive, Amlou',
      color: '#D4902A', members: 61, products: 8, score: 72, verified: true,
      tags: ['Olive', 'Amlou', 'Artisanat']
    },
  ];

  impactMetrics = [
    { value: '2 400+', label: 'Familles bénéficiaires' },
    { value: '0%', label: 'Commission sur les ventes' },
    { value: '18', label: 'Provinces couvertes' },
    { value: '4,8★', label: 'Note acheteurs' },
  ];

  impactStories = [
    {
      initials: 'FA', name: 'Fatima A.', role: 'Présidente de coopérative',
      color: '#C4603A',
      quote: "Avant CoopMarket, je vendais uniquement au souk local. Aujourd'hui j'exporte en France et en Belgique.",
      region: 'Coop. Tizougarine, Tiznit'
    },
    {
      initials: 'MR', name: 'Mehdi R.', role: 'Acheteur B2B, Paris',
      color: '#5C6B2E',
      quote: "Traçabilité totale, prix directs et réponse rapide. On a trouvé notre fournisseur d'argan en 3 jours.",
      region: 'Importateur cosmétiques, France'
    },
  ];

  isLowStock(stock: number): boolean { return stock < 50; }
  formatPrice(price: number): string { return price.toLocaleString('fr-MA'); }
}