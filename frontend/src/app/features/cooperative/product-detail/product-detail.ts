import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';

// ── Interfaces ────────────────────────────────────────────────────────────────
export interface CooperativeDetail {
  id: number;
  name: string;
  region: string;
  verified: boolean;
  certifications: string[];
  memberCount: number;
  productCount: number;
  coopScore: number;  // 0–100
}

export interface ProductDetail {
  id: number;
  name: string;
  category: 'ARGAN' | 'SAFRAN' | 'OLIVE' | 'MIEL' | 'ARTISANAT';
  description: string;
  pricePerUnit: number;
  unit: string;
  stockQty: number;
  harvest?: string;
  packaging?: string;
  cooperative: CooperativeDetail;
}

// ── Mock data (replace with ProductService.getById() later) ───────────────────
const MOCK_PRODUCTS: Record<number, ProductDetail> = {
  1: {
    id: 1,
    name: "Huile d'Argan Pure Bio",
    category: 'ARGAN',
    description:
      "Issue de la première pression à froid des noix d'arganier de la région de Souss-Massa, " +
      "cette huile d'argan certifiée biologique offre une richesse exceptionnelle en acides gras " +
      "essentiels et en vitamine E. Idéale pour l'alimentation haut de gamme, les cosmétiques " +
      "naturels et les traitements capillaires. Conditionnée en bouteille en verre ambré pour " +
      "préserver ses propriétés nutritionnelles.",
    pricePerUnit: 89,
    unit: 'L',
    stockQty: 142,
    harvest: 'Juillet – Septembre 2024',
    packaging: 'Bouteilles en verre ambré 250 ml, 500 ml, 1 L · Bidon 5 L disponible',
    cooperative: {
      id: 1,
      name: 'Coop. Tifaout',
      region: 'Souss-Massa',
      verified: true,
      certifications: ['Bio EU', 'Fair Trade', 'ECOCERT'],
      memberCount: 87,
      productCount: 12,
      coopScore: 94,
    },
  },
  2: {
    id: 2,
    name: 'Safran Filaments Premium',
    category: 'SAFRAN',
    description:
      "Récolté à la main dans les champs de Taliouine, capitale mondiale du safran, ces filaments " +
      "de catégorie I présentent une teneur en crocine exceptionnelle supérieure à 250. Séchés " +
      "traditionnellement et conditionnés sous atmosphère protectrice pour une conservation optimale " +
      "jusqu'à trois ans. Lot traçable, analyses en laboratoire disponibles sur demande.",
    pricePerUnit: 320,
    unit: 'g',
    stockQty: 8,
    harvest: 'Octobre – Novembre 2024',
    packaging: 'Sachets hermétiques 1 g, 5 g, 10 g · Boîte cadeaux disponible',
    cooperative: {
      id: 2,
      name: 'Coop. Taliouine',
      region: 'Souss-Massa',
      verified: true,
      certifications: ['IGP Safran de Taliouine', 'Bio EU'],
      memberCount: 134,
      productCount: 6,
      coopScore: 97,
    },
  },
  3: {
    id: 3,
    name: "Huile d'Olive Vierge Extra",
    category: 'OLIVE',
    description:
      "Pressée à froid dans les 24 heures suivant la récolte, cette huile d'olive vierge extra " +
      "de la variété Picholine marocaine dévoile des arômes d'herbe fraîche et d'amande douce, " +
      "avec une légère pointe poivrée en fin de bouche. Taux d'acidité inférieur à 0,5 %. " +
      "Idéale en assaisonnement, en marinade et en cuisson douce.",
    pricePerUnit: 45,
    unit: 'L',
    stockQty: 210,
    harvest: 'Novembre – Décembre 2024',
    packaging: 'Bidon en fer 1 L, 5 L · Bouteille en verre 500 ml premium',
    cooperative: {
      id: 3,
      name: 'Coop. Zitoun',
      region: 'Marrakech-Safi',
      verified: true,
      certifications: ['Bio EU', 'ONSSA'],
      memberCount: 62,
      productCount: 8,
      coopScore: 88,
    },
  },
};

// Default product shown when route param is unknown
const DEFAULT_PRODUCT_ID = 1;

// ── Category helpers ──────────────────────────────────────────────────────────
const CATEGORY_META: Record<string, { emoji: string; imgClass: string }> = {
  ARGAN: { emoji: '🫙', imgClass: 'img-argan' },
  SAFRAN: { emoji: '🌸', imgClass: 'img-safran' },
  OLIVE: { emoji: '🫒', imgClass: 'img-olive' },
  MIEL: { emoji: '🍯', imgClass: 'img-miel' },
  ARTISANAT: { emoji: '🧺', imgClass: 'img-artisan' },
};

const LOW_STOCK_THRESHOLD = 15;

// ── Component ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.scss'],
})
export class ProductDetailComponent implements OnInit {

  // ── Data ───────────────────────────────────────────────────────────────────
  product: ProductDetail | null = null;
  cooperative: CooperativeDetail | null = null;

  // ── AI sheet ───────────────────────────────────────────────────────────────
  activeTab: 'fr' | 'en' | 'data' = 'fr';
  isGeneratingSheet = false;
  sheetFr = '';
  sheetEn = '';

  readonly emptyFr = '<p>Aucune fiche générée. Cliquez sur <strong>Régénérer avec l\'IA</strong>.</p>';
  readonly emptyEn = '<p>No sheet generated yet. Click <strong>Regenerate with AI</strong>.</p>';

  // ── RFQ form ───────────────────────────────────────────────────────────────
  rfqQty = 50;
  rfqDate = '';
  rfqMessage = '';
  aiSuggestedPrice: number | null = null;
  isLoadingPrice = false;
  isSubmittingRfq = false;
  rfqSuccess = false;

  constructor(private route: ActivatedRoute) { }

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    // Wire to ProductService.getById(id) later; using mock data for now
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? parseInt(idParam, 10) : DEFAULT_PRODUCT_ID;
    this.loadProduct(id);
  }

  // ── Data loading ───────────────────────────────────────────────────────────
  loadProduct(id: number): void {
    // TODO: replace with: this.productService.getById(id).subscribe(...)
    const found = MOCK_PRODUCTS[id] ?? MOCK_PRODUCTS[DEFAULT_PRODUCT_ID];
    this.product = found;
    this.cooperative = found.cooperative;
  }

  // ── Template helpers ───────────────────────────────────────────────────────
  getCategoryEmoji(): string {
    return CATEGORY_META[this.product?.category ?? '']?.emoji ?? '📦';
  }

  getImageClass(): string {
    return CATEGORY_META[this.product?.category ?? '']?.imgClass ?? 'img-argan';
  }

  getCoopInitials(): string {
    return (this.product?.cooperative?.name ?? '')
      .split(' ')
      .filter((w: string) => w.length > 2)
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  isLowStock(): boolean {
    return (this.product?.stockQty ?? 0) < LOW_STOCK_THRESHOLD;
  }

  // ── Tab ────────────────────────────────────────────────────────────────────
  setTab(tab: 'fr' | 'en' | 'data'): void {
    this.activeTab = tab;
  }

  // ── AI product sheet (Anthropic API) ───────────────────────────────────────
  async generateSheet(): Promise<void> {
    if (!this.product || this.isGeneratingSheet) return;

    this.isGeneratingSheet = true;
    this.sheetFr = '';
    this.sheetEn = '';

    const p = this.product;
    const prompt = `
You are a marketplace copywriter specializing in Moroccan artisan cooperatives.
Write a compelling product sheet for the following product.

Product: ${p.name}
Category: ${p.category}
Description: ${p.description}
Price: ${p.pricePerUnit} MAD / ${p.unit}
Stock: ${p.stockQty} ${p.unit}
Cooperative: ${p.cooperative.name} (${p.cooperative.region})
Certifications: ${p.cooperative.certifications.join(', ')}
Harvest: ${p.harvest ?? 'N/A'}
Packaging: ${p.packaging ?? 'N/A'}

Write TWO sections:
1. A product sheet in FRENCH (2–3 short paragraphs, with <strong> for key qualities)
2. A product sheet in ENGLISH (same structure)

Format your response as valid JSON only, no markdown, no extra text:
{
  "fr": "<p>...</p><p>...</p>",
  "en": "<p>...</p><p>...</p>"
}
    `.trim();

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      const rawText = data.content
        ?.filter((b: any) => b.type === 'text')
        .map((b: any) => b.text)
        .join('') ?? '';

      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      this.sheetFr = parsed.fr ?? '';
      this.sheetEn = parsed.en ?? '';
      this.activeTab = 'fr';

    } catch (err) {
      console.error('AI sheet generation failed:', err);
      this.sheetFr = '<p>Erreur lors de la génération. Veuillez réessayer.</p>';
      this.sheetEn = '<p>Generation failed. Please try again.</p>';
    } finally {
      this.isGeneratingSheet = false;
    }
  }

  // ── AI price suggestion (Anthropic API) ────────────────────────────────────
  async fetchAiPrice(): Promise<void> {
    if (!this.product || this.rfqQty <= 0) return;

    this.isLoadingPrice = true;
    this.aiSuggestedPrice = null;

    const p = this.product;
    const prompt = `
You are a pricing analyst for Moroccan artisan products.

Product: ${p.name}
Base price: ${p.pricePerUnit} MAD / ${p.unit}
Requested quantity: ${this.rfqQty} ${p.unit}
Category: ${p.category}
Certifications: ${p.cooperative.certifications.join(', ')}

Suggest a fair bulk price per unit in MAD, applying volume discounts if appropriate.
Consider: market prices in Morocco, product quality, certifications, and seasonality.

Respond ONLY with a JSON object, no markdown:
{ "suggestedPricePerUnit": <number> }
    `.trim();

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 100,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      const rawText = data.content
        ?.filter((b: any) => b.type === 'text')
        .map((b: any) => b.text)
        .join('') ?? '';

      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      this.aiSuggestedPrice = parsed.suggestedPricePerUnit ?? null;

    } catch (err) {
      console.error('AI price fetch failed:', err);
    } finally {
      this.isLoadingPrice = false;
    }
  }

  // ── Quantity controls ──────────────────────────────────────────────────────
  incrementQty(): void {
    this.rfqQty++;
    this.fetchAiPrice();
  }

  decrementQty(): void {
    if (this.rfqQty > 1) {
      this.rfqQty--;
      this.fetchAiPrice();
    }
  }

  // ── RFQ submission ─────────────────────────────────────────────────────────
  async submitRfq(): Promise<void> {
    if (!this.product || this.isSubmittingRfq) return;

    this.isSubmittingRfq = true;
    this.rfqSuccess = false;

    // TODO: replace with RfqService.submit({
    //   productId:  this.product.id,
    //   qty:        this.rfqQty,
    //   unit:       this.product.unit,
    //   date:       this.rfqDate,
    //   message:    this.rfqMessage,
    //   aiPrice:    this.aiSuggestedPrice,
    // })
    await new Promise(resolve => setTimeout(resolve, 1200)); // simulate network

    this.isSubmittingRfq = false;
    this.rfqSuccess = true;

    setTimeout(() => { this.rfqSuccess = false; }, 5000);
  }
}