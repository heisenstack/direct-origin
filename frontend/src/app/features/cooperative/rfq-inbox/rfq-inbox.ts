import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

// ── Types ──
type RfqStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'ORDERED';
type FilterTab = 'ALL' | RfqStatus;

interface Rfq {
  id: number;
  orderRef?: string;
  buyer: { initials: string; color: string; name: string; meta: string };
  product: { emoji: string; name: string; category: string };
  quantity: number;
  unit: string;
  deliveryDate: string;
  aiSuggestedPrice: number | null;
  catalogPrice: number;
  totalEstimated: number;
  message: string;
  status: RfqStatus;
  date: string;
}

@Component({
  selector: 'app-rfq-inbox',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rfq-inbox.html',
  styleUrls: ['./rfq-inbox.scss']
})
export class RfqInboxComponent {

  activeFilter: FilterTab = 'ALL';
  selectedRfq: Rfq | null = null;
  isProcessing = false;

  // Mock data — replace with RfqService.getInbox()
  rfqs: Rfq[] = [
    {
      id: 47, buyer: { initials: 'PL', color: '#5C6B2E', name: 'Pierre Laurent', meta: 'Restaurant · Lyon, France · Acheteur depuis jan. 2025' },
      product: { emoji: '🫙', name: "Huile d'Argan Bio Premium", category: 'Argan' },
      quantity: 300, unit: 'L', deliveryDate: '15 nov. 2025',
      aiSuggestedPrice: 92.50, catalogPrice: 95, totalEstimated: 28500,
      message: "Bonjour, nous sommes un restaurant gastronomique à Lyon. Nous cherchons de l'huile d'argan alimentaire pour notre nouvelle carte d'automne. Commande récurrente mensuelle si la qualité est au rendez-vous.",
      status: 'PENDING', date: 'Il y a 2h'
    },
    {
      id: 46, buyer: { initials: 'KA', color: '#D4902A', name: 'Karim Alaoui', meta: 'Épicerie fine · Casablanca' },
      product: { emoji: '🧴', name: "Savon Beldi à l'Huile d'Argan", category: 'Savon' },
      quantity: 200, unit: 'u', deliveryDate: '20 nov. 2025',
      aiSuggestedPrice: 33, catalogPrice: 35, totalEstimated: 7000,
      message: "Commande pour notre boutique de cadeaux. Produits emballés individuellement si possible.",
      status: 'PENDING', date: 'Il y a 5h'
    },
    {
      id: 45, buyer: { initials: 'AM', color: '#C4603A', name: 'Amina Moussaoui', meta: 'Distributeur · Rabat' },
      product: { emoji: '🫙', name: "Amlou — Pâte d'Amande & Argan", category: 'Amlou' },
      quantity: 80, unit: 'kg', deliveryDate: '1 déc. 2025',
      aiSuggestedPrice: 72, catalogPrice: 75, totalEstimated: 6000,
      message: "Nous distribuons des produits du terroir marocain à Rabat et Salé. Intéressés par un partenariat régulier.",
      status: 'PENDING', date: 'Hier'
    },
    {
      id: 44, buyer: { initials: 'SR', color: '#5C6B2E', name: 'Sofia Reyes', meta: 'Cosmétiques · Madrid, Espagne' },
      product: { emoji: '🫙', name: "Huile d'Argan Cosmétique Pure", category: 'Argan' },
      quantity: 100, unit: 'L', deliveryDate: '30 oct. 2025',
      aiSuggestedPrice: 108, catalogPrice: 110, totalEstimated: 11000,
      message: "Pour notre ligne de soins premium. Certification Ecocert indispensable.",
      status: 'ACCEPTED', date: 'Il y a 2j'
    },
    {
      id: 43, buyer: { initials: 'MB', color: '#6B4F3A', name: 'Marc Bertrand', meta: 'Importateur · Paris, France' },
      product: { emoji: '🫙', name: "Huile d'Argan Bio Premium", category: 'Argan' },
      quantity: 500, unit: 'L', deliveryDate: '5 nov. 2025',
      aiSuggestedPrice: 93, catalogPrice: 95, totalEstimated: 47500,
      message: "Importation régulière pour distribution en épiceries fines parisiennes.",
      status: 'ACCEPTED', date: 'Il y a 4j'
    },
    {
      id: 41, orderRef: '#CM-0041',
      buyer: { initials: 'JD', color: '#C4603A', name: 'Jean Dupont', meta: 'Restaurant · Marseille, France' },
      product: { emoji: '🫙', name: "Huile d'Argan Bio Premium", category: 'Argan' },
      quantity: 250, unit: 'L', deliveryDate: '10 oct. 2025',
      aiSuggestedPrice: 95, catalogPrice: 95, totalEstimated: 23750,
      message: "Commande pour notre restaurant étoilé.",
      status: 'ORDERED', date: 'Il y a 1 sem.'
    },
    {
      id: 40, buyer: { initials: 'LM', color: '#A08060', name: 'Laila Mansouri', meta: 'Particulier · Marrakech' },
      product: { emoji: '🫙', name: "Huile d'Argan Bio Premium", category: 'Argan' },
      quantity: 20, unit: 'L', deliveryDate: '25 oct. 2025',
      aiSuggestedPrice: null, catalogPrice: 95, totalEstimated: 1900,
      message: "Pour usage personnel.",
      status: 'DECLINED', date: 'Il y a 3j'
    },
  ];

  // ── Computed ──
  get filtered(): Rfq[] {
    if (this.activeFilter === 'ALL') return this.rfqs;
    return this.rfqs.filter(r => r.status === this.activeFilter);
  }

  countOf(status: RfqStatus): number { return this.rfqs.filter(r => r.status === status).length; }

  // ── Actions ──
  setFilter(f: FilterTab): void {
    this.activeFilter = f;
    this.selectedRfq = null;
  }

  selectRfq(rfq: Rfq): void { this.selectedRfq = rfq; }

  accept(rfq: Rfq): void {
    this.isProcessing = true;
    // TODO: RfqService.accept(rfq.id).subscribe(() => { ... })
    rfq.status = 'ORDERED';
    rfq.orderRef = '#CM-' + (Math.floor(Math.random() * 9000) + 1000);
    this.isProcessing = false;
  }

  decline(rfq: Rfq): void {
    this.isProcessing = true;
    // TODO: RfqService.decline(rfq.id).subscribe(() => { ... })
    rfq.status = 'DECLINED';
    this.isProcessing = false;
  }

  // ── Helpers ──
  getBadgeClass(status: RfqStatus): string {
    return { PENDING: 'badge-pending', ACCEPTED: 'badge-accepted', DECLINED: 'badge-declined', ORDERED: 'badge-ordered' }[status];
  }
  getBadgeLabel(status: RfqStatus): string {
    return { PENDING: 'En attente', ACCEPTED: 'Acceptée', DECLINED: 'Refusée', ORDERED: 'Commandée' }[status];
  }
  formatPrice(n: number): string { return n.toLocaleString('fr-MA'); }
}