import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare var Chart: any;

// ── Types ───────────────────────────────────────────────────

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ScoreCriterion {
  label: string;
  value: number;
  color: 'olive' | 'gold' | '';
}

// ── Component ───────────────────────────────────────────────

@Component({
  selector: 'app-ai-tool',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-tool.html',
  styleUrls: ['./ai-tool.scss'],
})
export class AiToolComponent implements OnInit, AfterViewInit, OnDestroy {

  // ── Tab state ──────────────────────────────────────────────
  currentTab: 'sheet' | 'forecast' | 'price' | 'score' | 'assistant' = 'sheet';

  // ── Panel 1: Sheet Generator ───────────────────────────────
  sheetData = {
    name: "Huile d'Argan Bio Premium",
    category: 'Argan',
    unit: 'Litre (L)',
    price: 95,
    region: 'Souss-Massa',
    certs: 'Bio, Commerce équitable',
    desc: "Pressée à froid, première pression, issue de l'arganier endémique du Maroc. Teneur en acide oléique >46%. Conditionnée en bouteille 500ml ou vrac.",
  };
  langFr = true;
  langEn = true;
  langAr = false;

  isGeneratingSheet = false;
  sheetStatus = '';
  isSheetCopied = false;
  sheetResultLangs: string[] = [];
  currentSheetLang = 'fr';
  sheetResult: Record<string, string> | null = null;
  currentSheetText = '';
  sheetKeywords: string[] = [];

  // ── Panel 2: Demand Forecast ───────────────────────────────
  forecastData = {
    product: 'argan',
    horizon: '6',
    market: 'Maroc (B2B)',
  };
  isGeneratingForecast = false;
  forecastStatus = '';
  forecastResult: any = null;

  private forecastChart: any = null;
  private readonly MONTHS = [
    'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc',
    'Jan', 'Fév', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août',
  ];
  private readonly HISTORICAL = [120, 135, 140, 128, 145, 190, 210, 175, 130, 120, 155, 180];

  // ── Panel 3: Price Optimization ───────────────────────────
  priceData = {
    product: 'argan',
    currentPrice: 95,
    qty: 200,
    grade: 'Grade 1 / Premium',
    market: 'Maroc (B2B)',
  };
  isAnalyzingPrice = false;
  priceStatus = '';
  priceResult: any = null;

  // ── Panel 4: CoopScore ────────────────────────────────────
  scoreCriteria: ScoreCriterion[] = [
    { label: 'Historique ventes', value: 85, color: 'olive' },
    { label: 'Délais livraison', value: 78, color: '' },
    { label: 'Qualité produits', value: 90, color: 'olive' },
    { label: 'Profil complet', value: 60, color: 'gold' },
    { label: 'Avis acheteurs', value: 72, color: '' },
    { label: 'Réactivité RFQ', value: 50, color: 'olive' },
  ];
  isGettingScoreAdvice = false;
  scoreAdvice = '';
  scoreActions: { label: string; pts: string; color: string }[] = [];

  // ── Panel 5: Chat ─────────────────────────────────────────
  chatMessages: ChatMessage[] = [];
  chatInput = '';
  isChatLoading = false;
  private chatHistory: ChatMessage[] = [];

  @ViewChild('chatMessagesRef') private chatMessagesRef!: ElementRef<HTMLDivElement>;

  // ── Lifecycle ─────────────────────────────────────────────

  ngOnInit(): void { }

  ngAfterViewInit(): void {
    if (this.currentTab === 'forecast') {
      this.initForecastChart();
    }
  }

  ngOnDestroy(): void {
    this.forecastChart?.destroy();
  }

  // ── Tab switching ─────────────────────────────────────────

  switchTab(tab: typeof this.currentTab): void {
    this.currentTab = tab;
    if (tab === 'forecast') {
      setTimeout(() => this.initForecastChart(), 100);
    }
  }

  // ── Claude API helper ─────────────────────────────────────

  private async callClaude(messages: { role: string; content: string }[], system?: string): Promise<string> {
    const body: any = {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages,
    };
    if (system) body.system = system;

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data.content?.[0]?.text) return data.content[0].text as string;
    throw new Error('API error');
  }

  // ── Sheet Generator ───────────────────────────────────────

  async generateSheet(): Promise<void> {
    if (!this.sheetData.name) return;

    this.isGeneratingSheet = true;
    this.sheetStatus = '';
    this.sheetResult = null;
    this.sheetKeywords = [];

    const langs: string[] = [];
    if (this.langFr) langs.push('français');
    if (this.langEn) langs.push('anglais');
    if (this.langAr) langs.push('arabe');

    const prompt = `Tu es un expert en marketing B2B pour les coopératives marocaines.
Génère une fiche commerciale professionnelle pour ce produit dans les langues demandées.

Produit: ${this.sheetData.name}
Catégorie: ${this.sheetData.category}
Unité: ${this.sheetData.unit} — Prix: ${this.sheetData.price} MAD
Région d'origine: ${this.sheetData.region}
Certifications: ${this.sheetData.certs}
Description: ${this.sheetData.desc}

Langues demandées: ${langs.join(', ')}

Réponds UNIQUEMENT avec un objet JSON valide (sans backticks, sans markdown):
{
  "fr": "fiche en français ici",
  "en": "product sheet in English here",
  "ar": "البطاقة بالعربية هنا"
}
N'inclure que les clés demandées. Chaque fiche doit faire 3-4 paragraphes professionnels.`;

    try {
      const text = await this.callClaude([{ role: 'user', content: prompt }]);
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean) as Record<string, string>;
      this.sheetResult = parsed;

      const langKeys = Object.keys(parsed).filter(k => parsed[k]);
      this.sheetResultLangs = langKeys;
      this.currentSheetLang = langKeys[0] || 'fr';
      this.updateCurrentSheetText();

      const words = [
        this.sheetData.category,
        this.sheetData.region,
        ...this.sheetData.certs.split(',').map(s => s.trim()),
      ].filter(Boolean);
      this.sheetKeywords = words.slice(0, 6);
      this.sheetStatus = '✓ Généré avec succès';
    } catch {
      this.sheetStatus = 'Erreur lors de la génération. Veuillez réessayer.';
    } finally {
      this.isGeneratingSheet = false;
    }
  }

  updateCurrentSheetText(): void {
    if (this.sheetResult) {
      this.currentSheetText = this.sheetResult[this.currentSheetLang] || '';
    }
  }

  copySheet(): void {
    if (!this.currentSheetText) return;
    navigator.clipboard.writeText(this.currentSheetText).then(() => {
      this.isSheetCopied = true;
      setTimeout(() => (this.isSheetCopied = false), 2000);
    });
  }

  // ── Forecast ──────────────────────────────────────────────

  private initForecastChart(): void {
    const canvas = document.getElementById('forecast-chart') as HTMLCanvasElement;
    if (!canvas || this.forecastChart) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    this.forecastChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.MONTHS.slice(0, 12),
        datasets: [
          {
            label: 'Réel',
            data: this.HISTORICAL,
            borderColor: '#5C6B2E',
            backgroundColor: 'rgba(92,107,46,0.08)',
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#5C6B2E',
            tension: 0.4,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx: any) => `${ctx.parsed.y} unités` } },
        },
        scales: {
          x: { grid: { color: 'rgba(44,26,14,0.06)' }, ticks: { font: { family: 'Plus Jakarta Sans', size: 11 }, color: '#A08060' } },
          y: { grid: { color: 'rgba(44,26,14,0.06)' }, ticks: { font: { family: 'Plus Jakarta Sans', size: 11 }, color: '#A08060' } },
        },
      },
    });
  }

  async generateForecast(): Promise<void> {
    this.isGeneratingForecast = true;
    this.forecastStatus = 'Analyse en cours…';
    this.forecastResult = null;

    const prompt = `Tu es un expert en prévision de demande pour les produits agricoles marocains.
Analyse la demande pour ce produit et génère des prévisions.

Produit: ${this.forecastData.product}
Horizon: ${this.forecastData.horizon} mois
Marché: ${this.forecastData.market}
Données historiques (12 mois): ${this.HISTORICAL.join(', ')} unités

Réponds UNIQUEMENT avec un JSON valide:
{
  "forecast": [valeurs numériques pour chaque mois prévu],
  "peakMonth": "Nom du mois de pic",
  "growth": "+X%",
  "recommendedStock": nombre,
  "insight": "Analyse en 2-3 phrases avec recommandations concrètes."
}`;

    try {
      const text = await this.callClaude([{ role: 'user', content: prompt }]);
      const clean = text.replace(/```json|```/g, '').trim();
      this.forecastResult = JSON.parse(clean);

      if (this.forecastChart) {
        const horizonInt = parseInt(this.forecastData.horizon);
        const forecastLabels = this.MONTHS.slice(12, 12 + horizonInt);
        const allLabels = [...this.MONTHS.slice(0, 12), ...forecastLabels];
        const historicalPad = [...this.HISTORICAL, ...new Array(horizonInt).fill(null)];
        const forecastPad = [...new Array(11).fill(null), this.HISTORICAL[11], ...this.forecastResult.forecast];

        this.forecastChart.data.labels = allLabels;
        this.forecastChart.data.datasets = [
          {
            label: 'Réel', data: historicalPad,
            borderColor: '#5C6B2E', backgroundColor: 'rgba(92,107,46,0.08)',
            borderWidth: 2, pointRadius: 3, pointBackgroundColor: '#5C6B2E', tension: 0.4, fill: true,
          },
          {
            label: 'Prévision', data: forecastPad,
            borderColor: '#C4603A', backgroundColor: 'rgba(196,96,58,0.06)',
            borderWidth: 2, borderDash: [6, 4],
            pointRadius: 3, pointBackgroundColor: '#C4603A', tension: 0.4, fill: true,
          },
        ];
        this.forecastChart.update();
      }

      this.forecastStatus = '✓ Prévision générée';
    } catch {
      this.forecastStatus = 'Erreur lors de la génération. Veuillez réessayer.';
    } finally {
      this.isGeneratingForecast = false;
    }
  }

  // ── Price Optimization ────────────────────────────────────

  async analyzePrice(): Promise<void> {
    this.isAnalyzingPrice = true;
    this.priceStatus = 'Analyse en cours…';
    this.priceResult = null;

    const prompt = `Tu es un expert en stratégie de prix pour les coopératives marocaines.
Analyse ce produit et recommande un prix optimal.

Produit: ${this.priceData.product}
Prix actuel: ${this.priceData.currentPrice} MAD
Quantité: ${this.priceData.qty} unités
Grade: ${this.priceData.grade}
Marché cible: ${this.priceData.market}

Réponds UNIQUEMENT avec un JSON valide:
{
  "priceLow": 110,
  "priceRecommended": 140,
  "priceHigh": 165,
  "unit": "MAD/L",
  "marketPrices": [
    {"label": "Marché spot Maroc", "price": 88, "pct": 60},
    {"label": "Concurrent certifié", "price": 105, "pct": 75},
    {"label": "Export premium UE", "price": 135, "pct": 90}
  ],
  "analysis": "Analyse en 3-4 phrases du raisonnement et des recommandations."
}`;

    try {
      const text = await this.callClaude([{ role: 'user', content: prompt }]);
      const clean = text.replace(/```json|```/g, '').trim();
      this.priceResult = JSON.parse(clean);
      this.priceStatus = '✓ Analyse complète';
    } catch {
      this.priceStatus = 'Erreur lors de l\'analyse. Veuillez réessayer.';
    } finally {
      this.isAnalyzingPrice = false;
    }
  }

  // ── CoopScore Advice ──────────────────────────────────────

  async getScoreAdvice(): Promise<void> {
    this.isGettingScoreAdvice = true;
    this.scoreAdvice = '';
    this.scoreActions = [];

    const prompt = `Tu es un conseiller en développement coopératif. Analyse ce profil et donne des recommandations pour améliorer le CoopScore.

CoopScore actuel: 72/100 (objectif: 85)
Détail:
- Historique ventes: 85/100 ✓
- Délais livraison: 78/100 ✓
- Qualité produits: 90/100 ✓✓
- Profil complet: 60/100 ⚠️ (faible)
- Avis acheteurs: 72/100
- Réactivité RFQ: 50/100 ⚠️ (faible)

Coopérative: Tizougarine (huile d'argan, Souss-Massa, 47 membres)
Enjeu: accès au financement Al Amana (seuil 65 ✓, objectif 85)

Réponds UNIQUEMENT avec un JSON valide:
{
  "advice": "Analyse narrative de 3-4 phrases: quels critères améliorer en priorité et pourquoi",
  "actions": [
    {"label": "Compléter le profil coopérative (photos, description)", "pts": "+8 pts", "color": "chip-amber"},
    {"label": "Répondre aux RFQ sous 24h (actuellement 48-72h)", "pts": "+6 pts", "color": "chip-clay"},
    {"label": "Solliciter 3 avis acheteurs existants", "pts": "+4 pts", "color": "chip-olive"}
  ]
}`;

    try {
      const text = await this.callClaude([{ role: 'user', content: prompt }]);
      const clean = text.replace(/```json|```/g, '').trim();
      const data = JSON.parse(clean);
      this.scoreAdvice = data.advice;
      this.scoreActions = data.actions || [];
    } catch {
      this.scoreAdvice = 'Erreur lors de l\'analyse. Veuillez réessayer.';
    } finally {
      this.isGettingScoreAdvice = false;
    }
  }

  // ── Chat ──────────────────────────────────────────────────

  chatKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendChatMessage();
    }
  }

  sendQuick(text: string): void {
    this.chatInput = text;
    this.sendChatMessage();
  }

  async sendChatMessage(): Promise<void> {
    const text = this.chatInput.trim();
    if (!text || this.isChatLoading) return;

    this.chatInput = '';
    this.isChatLoading = true;

    const userMsg: ChatMessage = { role: 'user', content: text };
    this.chatMessages.push(userMsg);
    this.chatHistory.push(userMsg);
    this.scrollChatToBottom();

    const system = `Tu es le Conseiller IA de CoopMarket, une plateforme B2B pour les coopératives marocaines.
Tu t'adresses à Fatima, présidente de la Coopérative Tizougarine (argan, Souss-Massa, 47 membres).
Tu as accès à son profil: CoopScore 72/100, 2 produits actifs (argan, miel), 3 RFQs en attente.
Réponds en français, de manière directe, pratique et bienveillante. Max 3-4 phrases sauf si détails nécessaires.`;

    try {
      const reply = await this.callClaude(
        this.chatHistory.map(m => ({ role: m.role, content: m.content })),
        system
      );
      const aiMsg: ChatMessage = { role: 'assistant', content: reply };
      this.chatMessages.push(aiMsg);
      this.chatHistory.push(aiMsg);
    } catch {
      this.chatMessages.push({
        role: 'assistant',
        content: "Désolée, une erreur s'est produite. Veuillez réessayer.",
      });
    } finally {
      this.isChatLoading = false;
      setTimeout(() => this.scrollChatToBottom(), 50);
    }
  }

  private scrollChatToBottom(): void {
    if (this.chatMessagesRef?.nativeElement) {
      const el = this.chatMessagesRef.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }
}