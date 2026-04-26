import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card';
import { Product } from '../../../shared/models/product.model';


// ── Mock data (replace with ProductService injection later) ────────────────────
const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: "Huile d'Argan Pure Bio", category: 'ARGAN', cooperative: { name: 'Coop. Tifaout', verified: true, region: 'Souss-Massa' }, pricePerUnit: 89, unit: 'L', stockQty: 142 },
  { id: 2, name: 'Safran Filaments Premium', category: 'SAFRAN', cooperative: { name: 'Coop. Taliouine', verified: true, region: 'Souss-Massa' }, pricePerUnit: 320, unit: 'g', stockQty: 8 },
  { id: 3, name: "Huile d'Olive Vierge Extra", category: 'OLIVE', cooperative: { name: 'Coop. Zitoun', verified: true, region: 'Marrakech-Safi' }, pricePerUnit: 45, unit: 'L', stockQty: 210 },
  { id: 4, name: 'Miel de Thym de Montagne', category: 'MIEL', cooperative: { name: "Coop. Aït Benhaddou", verified: false, region: 'Drâa-Tafilalet' }, pricePerUnit: 120, unit: 'kg', stockQty: 34 },
  { id: 5, name: "Savon d'Argan Artisanal", category: 'ARGAN', cooperative: { name: 'Coop. Tifaout', verified: true, region: 'Souss-Massa' }, pricePerUnit: 28, unit: 'unité', stockQty: 5 },
  { id: 6, name: 'Panier Osier Tressé', category: 'ARTISANAT', cooperative: { name: 'Coop. Tissage Fès', verified: true, region: 'Fès-Meknès' }, pricePerUnit: 185, unit: 'unité', stockQty: 22 },
  { id: 7, name: 'Miel de Jujube Sauvage', category: 'MIEL', cooperative: { name: 'Coop. Ghris', verified: false, region: 'Drâa-Tafilalet' }, pricePerUnit: 95, unit: 'kg', stockQty: 47 },
  { id: 8, name: 'Crème Argan Hydratante', category: 'ARGAN', cooperative: { name: 'Coop. Argane Atlas', verified: true, region: 'Marrakech-Safi' }, pricePerUnit: 65, unit: 'unité', stockQty: 3 },
  { id: 9, name: 'Safran Moulu Qualité A', category: 'SAFRAN', cooperative: { name: 'Coop. Taliouine', verified: true, region: 'Souss-Massa' }, pricePerUnit: 180, unit: 'g', stockQty: 15 },
  { id: 10, name: 'Zellige Artisanal Bleu', category: 'ARTISANAT', cooperative: { name: 'Coop. Fès Médina', verified: true, region: 'Fès-Meknès' }, pricePerUnit: 240, unit: 'm²', stockQty: 60 },
  { id: 11, name: "Huile d'Argan Cosmétique", category: 'ARGAN', cooperative: { name: 'Coop. Ida Ou Semlal', verified: false, region: 'Souss-Massa' }, pricePerUnit: 75, unit: 'L', stockQty: 88 },
  { id: 12, name: 'Olive Picholine Marinée', category: 'OLIVE', cooperative: { name: 'Coop. Meknès Vert', verified: true, region: 'Fès-Meknès' }, pricePerUnit: 35, unit: 'kg', stockQty: 4 },
  { id: 13, name: 'Tapis Berbère Zemmour', category: 'ARTISANAT', cooperative: { name: 'Coop. Khénifra Art', verified: true, region: 'Fès-Meknès' }, pricePerUnit: 1800, unit: 'unité', stockQty: 7 },
  { id: 14, name: "Miel d'Euphorbe Blanc", category: 'MIEL', cooperative: { name: 'Coop. Anti-Atlas', verified: true, region: 'Souss-Massa' }, pricePerUnit: 150, unit: 'kg', stockQty: 19 },
  { id: 15, name: "Huile d'Olive Arbequina", category: 'OLIVE', cooperative: { name: 'Coop. Ourika', verified: false, region: 'Marrakech-Safi' }, pricePerUnit: 52, unit: 'L', stockQty: 130 },
  { id: 16, name: 'Poterie Amazighe Peinte', category: 'ARTISANAT', cooperative: { name: 'Coop. Safi Tradition', verified: true, region: 'Marrakech-Safi' }, pricePerUnit: 320, unit: 'unité', stockQty: 2 },
  { id: 17, name: 'Safran Pistils Entiers', category: 'SAFRAN', cooperative: { name: 'Coop. Taliouine', verified: true, region: 'Souss-Massa' }, pricePerUnit: 450, unit: 'g', stockQty: 6 },
  { id: 18, name: 'Arganier Sérum Visage', category: 'ARGAN', cooperative: { name: 'Coop. Taroudant', verified: true, region: 'Souss-Massa' }, pricePerUnit: 110, unit: 'unité', stockQty: 41 },
];

const PER_PAGE = 9;

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.scss'],
})
export class ProductListComponent implements OnInit {

  // ── Filter state ─────────────────────────────────────────────────────────────
  searchQuery = '';
  selectedCategory: string = 'TOUT';
  selectedRegion: string = '';
  verifiedOnly = false;
  sortBy = 'relevance';
  currentPage = 1;

  // ── Derived state ─────────────────────────────────────────────────────────────
  products: Product[] = [];
  totalResults = 0;
  totalPages = 1;
  pageNumbers: number[] = [];

  // ── Static config ─────────────────────────────────────────────────────────────
  readonly categories = [
    { key: 'TOUT', label: 'Tout', emoji: '' },
    { key: 'ARGAN', label: 'Argan', emoji: '🫙' },
    { key: 'SAFRAN', label: 'Safran', emoji: '🌸' },
    { key: 'OLIVE', label: 'Olive', emoji: '🫒' },
    { key: 'MIEL', label: 'Miel', emoji: '🍯' },
    { key: 'ARTISANAT', label: 'Artisanat', emoji: '🧺' },
  ];

  readonly regions = [
    'Souss-Massa', 'Drâa-Tafilalet', 'Marrakech-Safi',
    'Fès-Meknès', 'Tanger-Tétouan', 'Oriental',
    'Rabat-Salé-Kénitra', 'Casablanca-Settat',
    'Guelmim-Oued Noun', 'Laâyoune-Sakia El Hamra',
    'Dakhla-Oued Ed-Dahab',
  ];

  // ── Lifecycle ─────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.applyFilters();
  }

  // ── Event handlers ────────────────────────────────────────────────────────────
  selectCategory(key: string): void {
    this.selectedCategory = key;
    this.currentPage = 1;
    this.applyFilters();
  }

  selectRegion(region: string): void {
    this.selectedRegion = region;
    this.currentPage = 1;
    this.applyFilters();
  }

  toggleVerified(): void {
    this.verifiedOnly = !this.verifiedOnly;
    this.currentPage = 1;
    this.applyFilters();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onSortChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyFilters();
  }

  // ── Core filter / sort / paginate ─────────────────────────────────────────────
  private applyFilters(): void {
    let list = [...MOCK_PRODUCTS];

    // Search
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.cooperative.name.toLowerCase().includes(q)
      );
    }

    // Category
    if (this.selectedCategory !== 'TOUT') {
      list = list.filter(p => p.category === this.selectedCategory);
    }

    // Region
    if (this.selectedRegion) {
      list = list.filter(p => p.cooperative.region === this.selectedRegion);
    }

    // Verified
    if (this.verifiedOnly) {
      list = list.filter(p => p.cooperative.verified);
    }

    // Sort
    switch (this.sortBy) {
      case 'price_asc': list.sort((a, b) => a.pricePerUnit - b.pricePerUnit); break;
      case 'price_desc': list.sort((a, b) => b.pricePerUnit - a.pricePerUnit); break;
      case 'newest': list.sort((a, b) => b.id - a.id); break;
    }

    // Pagination
    this.totalResults = list.length;
    this.totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1);

    const start = (this.currentPage - 1) * PER_PAGE;
    this.products = list.slice(start, start + PER_PAGE);
  }
}