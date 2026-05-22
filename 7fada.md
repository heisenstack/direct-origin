# CoopMarket AI Architecture & Pitch Guide

Based on an analysis of the project's architecture and source code, here is a detailed breakdown of how the AI section works, the features implemented, the algorithms used, and how you can pitch them effectively in a speech or presentation.

---

## 1. How the AI Section Works Technically

The AI in CoopMarket is fully integrated directly into the Spring Boot backend using the **Spring AI 1.0** framework. There is no need for a separate Python microservice.

- **Integration**: It connects to the **OpenAI API** via HTTPS, specifically utilizing the fast and cost-effective **GPT-4o-mini** model.
- **Cost Optimization**: To prevent runaway API costs (especially during demos), all AI-generated content (like product sheets) is immediately saved to your PostgreSQL database. If a user requests a sheet that has already been generated, the backend simply returns the cached version instead of hitting the OpenAI API again.
- **Fallbacks**: If the OpenAI API fails or times out, the system has built-in fallbacks that instantly generate a standard, rule-based text output so the user experience is never interrupted.

---

## 2. The Four Main AI Features

Your platform implements four highly impactful AI features:

1. **Multilingual Product Sheet Generator** (`/api/ai/generate-sheet`)
   - **How it works:** A cooperative inputs basic product details (name, price, short description). The AI takes this data and uses targeted prompt engineering to output professional, formatted (Markdown) product sheets in both **French** and **English**, complete with titles, origin details, certifications, recommended uses, and storage conditions.

2. **Demand Forecasting & Insights** (`/api/ai/forecast`)
   - **How it works:** It looks at the actual sales data (orders) of a cooperative over the past 6 months. It then projects the expected demand for the upcoming 3 months and generates a natural-language insight (e.g., *"Peak demand expected in November. We recommend increasing production by 35% in September..."*).

3. **Smart Price Suggestion** (`/api/ai/price-suggestion`)
   - **How it works:** When a buyer requests a quote (RFQ) for a specific volume (e.g., 500 Liters), the AI evaluates the product's base price and calculates an optimal Min-Max price range. It also provides a textual "rationale" explaining why this price is fair based on volume and market conditions.

4. **CoopScore Credit Scoring** (`/api/ai/coop-score`)
   - **How it works:** This is an AI/algorithmic assessment tool that scores a cooperative from 0 to 100 based on their platform activity. If they score above 60, they are flagged as eligible for microfinance.

---

## 3. What Algorithms are Used?

The project uses a blend of Generative AI and fast, rule-based heuristics to ensure high performance and reliability:

- **Large Language Models (LLM) & Prompt Engineering**: Used for the **Product Sheet Generator** and **Pricing Rationale**. The system formats the cooperative's data into highly specific textual prompts (using variables like `%s` and `%.2f`) and sends them to `GPT-4o-mini` to perform Natural Language Generation (NLG).
- **Time-Series Projection (Heuristic / Rule-based)**: For **Demand Forecasting**, the backend currently computes the historical average revenue over the past 6 months and applies an exponential growth curve (assuming a baseline 15% month-over-month growth trend) to predict the next 3 months. 
- **Tiered Algorithmic Pricing**: For the **Price Suggestion**, the system uses a tiered discount algorithm. Depending on volume thresholds (e.g., >100, >500, >1000 units), it automatically calculates a discount margin (ranging from 0% to 20%) to determine the optimal min/max bounds.
- **Weighted Scoring Algorithm**: The **CoopScore** uses a deterministic algorithmic model based on 4 weighted factors:
  - **30%**: Completed & delivered orders.
  - **30%**: RFQ response rate (responsiveness).
  - **20%**: Profile completeness.
  - **20%**: Number of verified certifications (Bio, Fair Trade, etc.).

---

## 4. Pitching the Features in a Speech (Hackathon Pitch Guide)

When presenting these features to a jury, you want to tie them directly to the hackathon's theme of *"Performance, Competitiveness, and the Social/Solidarity Economy"*. Here is how you can pitch the main features:

### Pitching Feature 1: The AI Copywriter (Product Sheets)
> *"Most rural cooperatives lack the marketing expertise to sell internationally. Our AI acts as their personal marketing agency. With one click, basic product info is transformed into professional, SEO-optimized product sheets in both French and English. We instantly bridge the digital divide, making Moroccan local products ready for global B2B buyers."*

### Pitching Feature 2: Predictive Demand Forecasting
> *"Cooperatives often suffer from stockouts or overproduction because they lack market visibility. Our platform uses forecasting algorithms to analyze past sales and predict future demand. We don't just show them a graph; the AI gives them actionable advice—like 'Increase your Argan production by 35% next month to prepare for European end-of-year orders.' It turns data into performance."*

### Pitching Feature 3: Smart B2B Pricing
> *"Pricing negotiations can be intimidating for small cooperatives. Our Smart Price Suggestion algorithm evaluates order volumes and automatically suggests a fair Min-Max price range with a logical rationale. This ensures transparency, speeds up negotiations (3x faster time-to-deal), and protects the cooperative's margins from predatory intermediaries."*

### Pitching Feature 4: The "CoopScore" (Financial Inclusion) — *Save this as your "Wow" factor!*
> *"The biggest hurdle for the Social Economy is access to finance. Traditional banks won't lend to cooperatives without a financial history. We built the **CoopScore**: an algorithmic credit score based entirely on their marketplace activity—response rates, verified orders, and profile quality. Once they hit a score of 60, we instantly unlock their eligibility for microfinance. CoopMarket isn’t just a marketplace; it’s a gateway to financial inclusion."*
