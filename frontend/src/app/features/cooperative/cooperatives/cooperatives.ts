import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

export interface Coop {
  id: number;
  initials: string;
  name: string;
  verified: boolean;
  region: string;
  regionKey: string;
  founded: number;
  members: number;
  products: number;
  score: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  certifications: string[];
  color: string;
  coverGradient: string;
  description: string;
}

@Component({
  selector: 'app-cooperatives',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cooperatives.html',
  styleUrls: ['./cooperatives.scss']
})
export class CooperativesComponent implements OnInit {

  // ── View state ────────────────────────────────────────────────────
  viewMode: 'grid' | 'list' = 'grid';
  searchQuery = '';
  activeCategory = 'ALL';
  sortBy = 'score';
  minScore = 0;
  onlyVerified = false;
  onlyFavorites = false;
  selectedRegions: string[] = [];
  selectedCerts: string[] = [];
  favorites = new Set<number>();

  // ── Pagination ────────────────────────────────────────────────────
  readonly PAGE_SIZE = 9;
  currentPage = 1;

  // ── Filter data ───────────────────────────────────────────────────
  categoryFilters = [
    { key: 'ALL', label: 'Toutes', emoji: '🌍' },
    { key: 'ARGAN', label: 'Argan', emoji: '🫙' },
    { key: 'SAFRAN', label: 'Safran', emoji: '🌸' },
    { key: 'OLIVE', label: 'Olive', emoji: '🫒' },
    { key: 'MIEL', label: 'Miel', emoji: '🍯' },
    { key: 'ARTISANAT', label: 'Artisanat', emoji: '🧺' },
  ];

  regions = [
    { value: 'souss-massa', label: 'Souss-Massa', count: 12 },
    { value: 'draa-tafilalet', label: 'Drâa-Tafilalet', count: 7 },
    { value: 'marrakech-safi', label: 'Marrakech-Safi', count: 9 },
    { value: 'fes-meknes', label: 'Fès-Meknès', count: 5 },
    { value: 'beni-mellal', label: 'Béni Mellal-Khénifra', count: 4 },
    { value: 'tanger', label: 'Tanger-Tétouan-Al Hoceïma', count: 3 },
    { value: 'oriental', label: 'Oriental', count: 3 },
  ];

  certFilters = ['Bio / Ecocert', 'Fair Trade', 'Label Argan Maroc', 'AOP', 'ISO 22000'];

  // ── Mock data ─────────────────────────────────────────────────────
  allCoops: Coop[] = [
    {
      id: 1, initials: 'TZ', name: 'Coopérative Tizougarine', verified: true,
      region: 'Souss-Massa · Agadir', regionKey: 'souss-massa', founded: 1998, members: 47, products: 12,
      score: 84, rating: 4.8, reviewCount: 38,
      tags: ['Argan', 'Savon Beldi', 'Amlou'],
      certifications: ['Bio / Ecocert', 'Fair Trade', 'Label Argan Maroc', 'ISO 22000'],
      color: '#C4603A',
      coverGradient: 'linear-gradient(135deg, #3D1E0E 0%, #6B2E12 100%)',
      description: 'Fondée en 1998, la coopérative Tizougarine regroupe 47 femmes productrices d\'huile d\'argan certifiée biologique.',
    },
    {
      id: 2, initials: 'SK', name: 'Coopérative Souktana', verified: true,
      region: 'Drâa-Tafilalet · Taliouine', regionKey: 'draa-tafilalet', founded: 2004, members: 23, products: 4,
      score: 91, rating: 4.9, reviewCount: 61,
      tags: ['Safran', 'Épices'],
      certifications: ['AOP', 'Bio / Ecocert'],
      color: '#5C6B2E',
      coverGradient: 'linear-gradient(135deg, #1E2A0A 0%, #3B4D18 100%)',
      description: 'Premier producteur de safran AOP de Taliouine, reconnu à l\'international pour sa qualité exceptionnelle.',
    },
    {
      id: 3, initials: 'AS', name: 'Coopérative Aït Souab', verified: true,
      region: 'Souss-Massa · Aït Baha', regionKey: 'souss-massa', founded: 2001, members: 61, products: 8,
      score: 72, rating: 4.3, reviewCount: 29,
      tags: ['Huile d\'Olive', 'Amlou', 'Picholine'],
      certifications: ['Bio / Ecocert'],
      color: '#D4902A',
      coverGradient: 'linear-gradient(135deg, #2A1C00 0%, #5C3D00 100%)',
      description: 'Spécialisée dans la production d\'huile d\'olive extra-vierge de la variété Picholine marocaine.',
    },
    {
      id: 4, initials: 'AB', name: 'Coopérative Aït Benhaddou', verified: true,
      region: 'Drâa-Tafilalet · Ouarzazate', regionKey: 'draa-tafilalet', founded: 2009, members: 34, products: 6,
      score: 79, rating: 4.6, reviewCount: 22,
      tags: ['Miel', 'Thym', 'Jujube'],
      certifications: ['Bio / Ecocert', 'Fair Trade'],
      color: '#A0522D',
      coverGradient: 'linear-gradient(135deg, #3D1A00 0%, #7A3300 100%)',
      description: 'Producteurs de miels de thym et de jujubier des montagnes de l\'Atlas, en agriculture biologique.',
    },
    {
      id: 5, initials: 'FZ', name: 'Coopérative Fez Artisanat', verified: false,
      region: 'Fès-Meknès · Fès', regionKey: 'fes-meknes', founded: 2015, members: 18, products: 24,
      score: 65, rating: 4.1, reviewCount: 14,
      tags: ['Artisanat', 'Cuir', 'Zellige'],
      certifications: [],
      color: '#8B6F47',
      coverGradient: 'linear-gradient(135deg, #2A1F0A 0%, #5C4020 100%)',
      description: 'Artisans de la médina de Fès, spécialisés dans le cuir traditionnel et la mosaïque zellige.',
    },
    {
      id: 6, initials: 'MR', name: 'Coopérative Marrakech Rose', verified: true,
      region: 'Marrakech-Safi · El Kelâa', regionKey: 'marrakech-safi', founded: 2007, members: 52, products: 9,
      score: 88, rating: 4.7, reviewCount: 45,
      tags: ['Rose', 'Eau de rose', 'Cosmétique'],
      certifications: ['Bio / Ecocert', 'Fair Trade', 'ISO 22000'],
      color: '#C4607A',
      coverGradient: 'linear-gradient(135deg, #3D0E1E 0%, #6B1230 100%)',
      description: 'Productrices de rose de Damas de la vallée de M\'Gouna, reconnues pour leurs eaux florales exceptionnelles.',
    },
    {
      id: 7, initials: 'TS', name: 'Coopérative Taznakht Safran', verified: false,
      region: 'Drâa-Tafilalet · Taznakht', regionKey: 'draa-tafilalet', founded: 2012, members: 15, products: 3,
      score: 60, rating: 3.9, reviewCount: 8,
      tags: ['Safran', 'Épices'],
      certifications: [],
      color: '#D4902A',
      coverGradient: 'linear-gradient(135deg, #2A1800 0%, #5C3600 100%)',
      description: 'Petite coopérative familiale productrice de safran des hauts plateaux de Taznakht.',
    },
    {
      id: 8, initials: 'BM', name: 'Coopérative Beni Mellal Miel', verified: true,
      region: 'Béni Mellal-Khénifra', regionKey: 'beni-mellal', founded: 2006, members: 28, products: 5,
      score: 76, rating: 4.5, reviewCount: 31,
      tags: ['Miel', 'Euphorbe', 'Atlas'],
      certifications: ['Bio / Ecocert'],
      color: '#B8860B',
      coverGradient: 'linear-gradient(135deg, #2A2000 0%, #5C4400 100%)',
      description: 'Apiculteurs des forêts de cèdres de l\'Atlas, producteurs de miel d\'euphorbe et de lavande sauvage.',
    },
    {
      id: 9, initials: 'AO', name: 'Coopérative Argan Oriental', verified: false,
      region: 'Oriental · Oujda', regionKey: 'oriental', founded: 2018, members: 11, products: 4,
      score: 55, rating: 4.0, reviewCount: 6,
      tags: ['Argan', 'Huile'],
      certifications: [],
      color: '#8B4513',
      coverGradient: 'linear-gradient(135deg, #2A1000 0%, #5C2400 100%)',
      description: 'Jeune coopérative développant la filière argan dans la région orientale du Maroc.',
    },
    {
      id: 10, initials: 'MM', name: 'Coopérative Marjane Marrakech', verified: true,
      region: 'Marrakech-Safi · Marrakech', regionKey: 'marrakech-safi', founded: 2003, members: 40, products: 15,
      score: 82, rating: 4.6, reviewCount: 52,
      tags: ['Artisanat', 'Tapis', 'Poterie'],
      certifications: ['Fair Trade'],
      color: '#9B59B6',
      coverGradient: 'linear-gradient(135deg, #1A0A2A 0%, #3D1A5C 100%)',
      description: 'Artisanes spécialisées dans le tissage de tapis berbères et la poterie émaillée de Marrakech.',
    },
    {
      id: 11, initials: 'HO', name: 'Coopérative Houria Olive', verified: true,
      region: 'Marrakech-Safi · Essaouira', regionKey: 'marrakech-safi', founded: 2010, members: 33, products: 7,
      score: 80, rating: 4.4, reviewCount: 27,
      tags: ['Huile d\'Olive', 'Picholine', 'Tafernout'],
      certifications: ['Bio / Ecocert', 'AOP'],
      color: '#27AE60',
      coverGradient: 'linear-gradient(135deg, #0A2A14 0%, #1A5C2C 100%)',
      description: 'Productrices d\'huile d\'olive extra-vierge de la côte atlantique, variétés Tafernout et Picholine.',
    },
    {
      id: 12, initials: 'NF', name: 'Coopérative Nour Fès', verified: false,
      region: 'Fès-Meknès · Meknès', regionKey: 'fes-meknes', founded: 2016, members: 22, products: 11,
      score: 68, rating: 4.2, reviewCount: 17,
      tags: ['Artisanat', 'Broderie', 'Soie'],
      certifications: [],
      color: '#2980B9',
      coverGradient: 'linear-gradient(135deg, #0A1A2A 0%, #1A3A5C 100%)',
      description: 'Brodeuses spécialisées dans la broderie fassi et le travail de la soie selon les techniques traditionnelles.',
    },
  ];

  filteredCoops: Coop[] = [];
  paginatedCoops: Coop[] = [];

  // ── Lifecycle ─────────────────────────────────────────────────────
  ngOnInit(): void {
    this.applyFilters();
  }

  // ── Filtering & sorting ───────────────────────────────────────────
  applyFilters(): void {
    const q = this.searchQuery.toLowerCase().trim();

    let result = this.allCoops.filter(c => {
      // Text search
      if (q && !c.name.toLowerCase().includes(q) &&
        !c.region.toLowerCase().includes(q) &&
        !c.tags.some(t => t.toLowerCase().includes(q))) return false;

      // Category
      if (this.activeCategory !== 'ALL') {
        const map: Record<string, string[]> = {
          ARGAN: ['Argan', 'Savon Beldi', 'Amlou'],
          SAFRAN: ['Safran'],
          OLIVE: ['Huile d\'Olive', 'Picholine', 'Tafernout'],
          MIEL: ['Miel', 'Thym', 'Euphorbe'],
          ARTISANAT: ['Artisanat', 'Cuir', 'Zellige', 'Tapis', 'Poterie', 'Broderie'],
        };
        const allowed = map[this.activeCategory] ?? [];
        if (!c.tags.some(t => allowed.includes(t))) return false;
      }

      // Region
      if (this.selectedRegions.length > 0 && !this.selectedRegions.includes(c.regionKey)) return false;

      // Score
      if (c.score < this.minScore) return false;

      // Verified
      if (this.onlyVerified && !c.verified) return false;

      // Favorites
      if (this.onlyFavorites && !this.favorites.has(c.id)) return false;

      // Certifications
      if (this.selectedCerts.length > 0 &&
        !this.selectedCerts.every(cert => c.certifications.includes(cert))) return false;

      return true;
    });

    // Sort
    result = result.sort((a, b) => {
      switch (this.sortBy) {
        case 'score': return b.score - a.score;
        case 'rating': return b.rating - a.rating;
        case 'members': return b.members - a.members;
        case 'products': return b.products - a.products;
        case 'name': return a.name.localeCompare(b.name, 'fr');
        default: return 0;
      }
    });

    this.filteredCoops = result;
    this.currentPage = 1;
  }

  // ── Category ─────────────────────────────────────────────────────
  setCategory(key: string): void {
    this.activeCategory = key;
    this.applyFilters();
  }

  getCategoryLabel(key: string): string {
    return this.categoryFilters.find(c => c.key === key)?.label ?? key;
  }

  // ── Region ────────────────────────────────────────────────────────
  toggleRegion(value: string): void {
    const idx = this.selectedRegions.indexOf(value);
    if (idx >= 0) this.selectedRegions.splice(idx, 1);
    else this.selectedRegions.push(value);
    this.applyFilters();
  }

  // ── Certifications ────────────────────────────────────────────────
  toggleCert(cert: string): void {
    const idx = this.selectedCerts.indexOf(cert);
    if (idx >= 0) this.selectedCerts.splice(idx, 1);
    else this.selectedCerts.push(cert);
    this.applyFilters();
  }

  // ── Favorites ─────────────────────────────────────────────────────
  isFavorite(id: number): boolean {
    return this.favorites.has(id);
  }

  toggleFavorite(id: number, event: Event): void {
    event.stopPropagation();
    if (this.favorites.has(id)) this.favorites.delete(id);
    else this.favorites.add(id);
    if (this.onlyFavorites) this.applyFilters();
  }

  // ── Search ────────────────────────────────────────────────────────
  clearSearch(): void {
    this.searchQuery = '';
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.activeCategory = 'ALL';
    this.selectedRegions = [];
    this.selectedCerts = [];
    this.minScore = 0;
    this.onlyVerified = false;
    this.onlyFavorites = false;
    this.applyFilters();
  }

  // ── Pagination ────────────────────────────────────────────────────
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCoops.length / this.PAGE_SIZE));
  }

  get pageNumbers(): number[] {
    const total = this.totalPages;
    const cur = this.currentPage;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages: number[] = [1];
    if (cur > 3) pages.push(-1);
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i);
    if (cur < total - 2) pages.push(-1);
    pages.push(total);
    return pages;
  }

  goToPage(page: number): void {
    this.currentPage = Math.max(1, Math.min(page, this.totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── Helpers ───────────────────────────────────────────────────────
  getStarArray(rating: number): boolean[] {
    return [1, 2, 3, 4, 5].map(i => i <= Math.round(rating));
  }
}