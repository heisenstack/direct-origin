import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card';
import { Product } from '../../../shared/models/product.model';
import { ProductService } from '../../../services/product.service';

const PER_PAGE = 9;

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.scss'],
})
export class ProductListComponent implements OnInit {
  searchQuery = '';
  selectedCategory = 'TOUT';
  selectedRegion = '';
  verifiedOnly = false;
  sortBy = 'relevance';
  currentPage = 1;

  allProducts: Product[] = [];
  products: Product[] = [];

  totalResults = 0;
  totalPages = 1;
  pageNumbers: number[] = [];

  loading = false;
  errorMessage = '';

  readonly categories = [
    { key: 'TOUT', label: 'Tout', emoji: '' },
    { key: 'ARGAN', label: 'Argan', emoji: '🫙' },
    { key: 'SAFRAN', label: 'Safran', emoji: '🌸' },
    { key: 'OLIVE', label: 'Olive', emoji: '🫒' },
    { key: 'MIEL', label: 'Miel', emoji: '🍯' },
    { key: 'ARTISANAT', label: 'Artisanat', emoji: '🧺' },
  ];

  readonly regions = [
    'Souss-Massa',
    'Drâa-Tafilalet',
    'Marrakech-Safi',
    'Fès-Meknès',
    'Tanger-Tétouan',
    'Oriental',
    'Rabat-Salé-Kénitra',
    'Casablanca-Settat',
    'Guelmim-Oued Noun',
    'Laâyoune-Sakia El Hamra',
    'Dakhla-Oued Ed-Dahab',
  ];

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAll().subscribe({
      next: products => {
        this.allProducts = products;
        this.applyFilters();
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load products:', err);
        this.errorMessage = 'Impossible de charger les produits.';
        this.loading = false;
      },
    });
  }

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

  private applyFilters(): void {
    let list = [...this.allProducts];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();

      list = list.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.cooperative?.name?.toLowerCase().includes(q)
      );
    }

    if (this.selectedCategory !== 'TOUT') {
      list = list.filter(p => p.category === this.selectedCategory);
    }

    if (this.selectedRegion) {
      list = list.filter(p => p.cooperative?.region === this.selectedRegion);
    }

    if (this.verifiedOnly) {
      list = list.filter(p => p.cooperative?.verified);
    }

    switch (this.sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
        break;

      case 'price_desc':
        list.sort((a, b) => b.pricePerUnit - a.pricePerUnit);
        break;

      case 'newest':
        list.sort((a, b) => b.id - a.id);
        break;
    }

    this.totalResults = list.length;
    this.totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1);

    const start = (this.currentPage - 1) * PER_PAGE;
    this.products = list.slice(start, start + PER_PAGE);
  }
}