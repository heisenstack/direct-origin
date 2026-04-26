import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Product } from '../../models/product.model';

const CATEGORY_META: Record<string, { emoji: string; label: string; imgClass: string }> = {
  ARGAN: { emoji: '🫙', label: 'Argan', imgClass: 'img-argan' },
  SAFRAN: { emoji: '🌸', label: 'Safran', imgClass: 'img-safran' },
  OLIVE: { emoji: '🫒', label: 'Olive', imgClass: 'img-olive' },
  MIEL: { emoji: '🍯', label: 'Miel', imgClass: 'img-miel' },
  ARTISANAT: { emoji: '🧺', label: 'Artisanat', imgClass: 'img-artisan' },
};

const LOW_STOCK_THRESHOLD = 10;

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.scss'],
})
export class ProductCardComponent {
  @Input() product: Product | undefined;

  getCategoryEmoji(): string {
    return CATEGORY_META[this.product?.category ?? '']?.emoji ?? '';
  }

  getCategoryLabel(): string {
    return CATEGORY_META[this.product?.category ?? '']?.label ?? '';
  }

  getImageClass(): string {
    return CATEGORY_META[this.product?.category ?? '']?.imgClass ?? 'img-argan';
  }

  isLowStock(): boolean {
    return (this.product?.stockQty ?? 0) < LOW_STOCK_THRESHOLD;
  }
}