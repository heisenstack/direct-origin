import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-product.html',
  styleUrls: ['./create-product.scss']
})
export class ProductCreateComponent implements OnInit {

  // ── Wizard state ──────────────────────────────────────────────────
  currentStep: 1 | 2 | 3 | 4 = 1;

  // ── UI state ──────────────────────────────────────────────────────
  isSaving = false;
  isSubmitting = false;
  isGeneratingAi = false;
  draftSaved = false;

  // ── Tags ──────────────────────────────────────────────────────────
  tags: string[] = [];
  tagInput = '';

  // ── Certifications ────────────────────────────────────────────────
  selectedCerts: string[] = [];
  availableCerts = ['Bio / Ecocert', 'Fair Trade', 'Label Argan Maroc', 'AOP', 'ISO 22000', 'Label Agricole Maroc'];

  // ── AI sheet ──────────────────────────────────────────────────────
  aiSheetFr: string | null = null;
  aiSheetEn: string | null = null;
  aiPreviewTab: 'fr' | 'en' = 'fr';

  // ── Market price intelligence ─────────────────────────────────────
  marketPrice: { min: number; max: number; samples: number } | null = null;

  // ── Filter data ───────────────────────────────────────────────────
  categories = [
    { key: 'ARGAN', label: 'Argan', emoji: '🫙' },
    { key: 'SAFRAN', label: 'Safran', emoji: '🌸' },
    { key: 'OLIVE', label: 'Olive', emoji: '🫒' },
    { key: 'MIEL', label: 'Miel', emoji: '🍯' },
    { key: 'ARTISANAT', label: 'Artisanat', emoji: '🧺' },
    { key: 'ROSE', label: 'Rose', emoji: '🌹' },
    { key: 'EPICES', label: 'Épices', emoji: '🧂' },
    { key: 'COSMETIQUE', label: 'Cosmétique', emoji: '🧴' },
  ];

  units = [
    { value: 'L', label: 'Litre (L)' },
    { value: 'kg', label: 'Kilogramme (kg)' },
    { value: 'g', label: 'Gramme (g)' },
    { value: 'u', label: 'Unité (u)' },
    { value: 'tonne', label: 'Tonne' },
    { value: 'lot', label: 'Lot' },
    { value: 'm²', label: 'Mètre carré (m²)' },
  ];

  // ── Market price data per category ────────────────────────────────
  private marketPrices: Record<string, { min: number; max: number; samples: number }> = {
    ARGAN: { min: 80, max: 130, samples: 214 },
    SAFRAN: { min: 8000, max: 15000, samples: 47 },
    OLIVE: { min: 25, max: 65, samples: 189 },
    MIEL: { min: 55, max: 120, samples: 132 },
    ARTISANAT: { min: 30, max: 500, samples: 98 },
    ROSE: { min: 40, max: 90, samples: 61 },
    EPICES: { min: 20, max: 200, samples: 74 },
    COSMETIQUE: { min: 60, max: 180, samples: 53 },
  };

  // ── Form ──────────────────────────────────────────────────────────
  form!: FormGroup;

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      // Step 1
      name: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(80)]],
      category: ['', Validators.required],
      unit: ['', Validators.required],
      // Step 2
      pricePerUnit: [null, [Validators.required, Validators.min(0.01)]],
      stockQty: [null, [Validators.required, Validators.min(0)]],
      minOrder: [1, [Validators.min(1)]],
      processingTime: ['1-3'],
      seasonality: ['year-round'],
      // Step 3
      description: ['', [Validators.required, Validators.minLength(30), Validators.maxLength(500)]],
      conditions: [''],
    });
  }

  // ── Navigation ────────────────────────────────────────────────────
  nextStep(): void {
    if (this.currentStep < 4) this.currentStep = (this.currentStep + 1) as 1 | 2 | 3 | 4;
  }

  prevStep(): void {
    if (this.currentStep > 1) this.currentStep = (this.currentStep - 1) as 1 | 2 | 3 | 4;
  }

  goToStep(step: number): void {
    // Only allow navigating to completed or current steps
    if (step <= this.currentStep) this.currentStep = step as 1 | 2 | 3 | 4;
  }

  // ── Validation per step ───────────────────────────────────────────
  isStep1Valid(): boolean {
    return this.form.get('name')!.valid &&
      this.form.get('category')!.valid &&
      this.form.get('unit')!.valid;
  }

  isStep2Valid(): boolean {
    return this.form.get('pricePerUnit')!.valid &&
      this.form.get('stockQty')!.valid;
  }

  isStep3Valid(): boolean {
    return this.form.get('description')!.valid;
  }

  // ── Tags ──────────────────────────────────────────────────────────
  addTag(): void {
    const val = this.tagInput.replace(',', '').trim();
    if (val && !this.tags.includes(val) && this.tags.length < 10) {
      this.tags.push(val);
    }
    this.tagInput = '';
  }

  removeTag(tag: string): void {
    this.tags = this.tags.filter(t => t !== tag);
  }

  // ── Certifications ────────────────────────────────────────────────
  toggleCert(cert: string): void {
    const idx = this.selectedCerts.indexOf(cert);
    if (idx >= 0) this.selectedCerts.splice(idx, 1);
    else this.selectedCerts.push(cert);
  }

  // ── Category change ───────────────────────────────────────────────
  onCategoryChange(): void {
    const cat = this.form.get('category')?.value;
    this.marketPrice = this.marketPrices[cat] ?? null;
  }

  onPriceChange(): void {
    // Could trigger debounced AI price check
  }

  // ── Helpers ───────────────────────────────────────────────────────
  getCategoryEmoji(): string {
    const cat = this.categories.find(c => c.key === this.form.get('category')?.value);
    return cat?.emoji ?? '📦';
  }

  getCategoryLabel(): string {
    return this.categories.find(c => c.key === this.form.get('category')?.value)?.label ?? '';
  }

  getCategoryBg(): string {
    const map: Record<string, string> = {
      ARGAN: 'bg-argan', SAFRAN: 'bg-safran', OLIVE: 'bg-olive',
      MIEL: 'bg-miel', ARTISANAT: 'bg-craft', ROSE: 'bg-rose',
      COSMETIQUE: 'bg-craft', EPICES: 'bg-miel',
    };
    return map[this.form.get('category')?.value] ?? 'bg-argan';
  }

  isPriceInRange(): boolean {
    if (!this.marketPrice) return true;
    const p = this.form.get('pricePerUnit')?.value;
    return p >= this.marketPrice.min && p <= this.marketPrice.max;
  }

  canGenerateAi(): boolean {
    return this.form.get('name')!.valid &&
      this.form.get('category')!.valid &&
      this.form.get('description')!.valid;
  }

  getSeasonalityLabel(): string {
    const map: Record<string, string> = {
      'year-round': 'Toute l\'année',
      'spring': 'Printemps',
      'summer': 'Été',
      'autumn': 'Automne',
      'winter': 'Hiver',
      'harvest': 'Selon la récolte',
    };
    return map[this.form.get('seasonality')?.value] ?? '—';
  }

  getProcessingLabel(): string {
    const map: Record<string, string> = {
      '1-3': '1 à 3 jours ouvrés',
      '3-7': '3 à 7 jours ouvrés',
      '7-14': '1 à 2 semaines',
      '14+': 'Plus de 2 semaines',
    };
    return map[this.form.get('processingTime')?.value] ?? '—';
  }

  // ── Actions ───────────────────────────────────────────────────────
  generateAiSheet(): void {
    if (!this.canGenerateAi()) return;
    this.isGeneratingAi = true;
    // TODO: AiService.generateProductSheet({ name, category, description, certifications })
    //       .subscribe(({ fr, en }) => { this.aiSheetFr = fr; this.aiSheetEn = en; })
    setTimeout(() => { this.isGeneratingAi = false; }, 2000); // mock
  }

  saveDraft(): void {
    this.isSaving = true;
    // TODO: ProductService.saveDraft(this.buildPayload())
    setTimeout(() => {
      this.isSaving = false;
      this.draftSaved = true;
    }, 800); // mock
  }

  submitListing(): void {
    if (!this.form.valid) return;
    this.isSubmitting = true;
    // TODO: ProductService.create(this.buildPayload()).subscribe(() => router.navigate(['/dashboard/products']))
    setTimeout(() => { this.isSubmitting = false; }, 1500); // mock
  }

  private buildPayload() {
    return {
      ...this.form.value,
      tags: this.tags,
      certifications: this.selectedCerts,
      aiSheetFr: this.aiSheetFr,
      aiSheetEn: this.aiSheetEn,
    };
  }
}