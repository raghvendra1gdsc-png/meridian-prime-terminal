/* ==========================================================
   Meridian Prime Terminal - API & WebSocket Client
   Manages REST calls, caching telemetry, real-time WebSocket feed,
   ASKB AI queries, BQL/EQS screening, CRPR credit, and OWN holdings.
   ========================================================== */

"use strict";

class TerminalApiClient {
    constructor() {
        this.baseUrl = window.location.origin;
        this.wsUrl = `ws://${window.location.host}/api/ws/live`;
        this.ws = null;
        this.connected = false;
        this.reconnectTimer = null;
        this.listeners = new Map();
        this.subscribedSymbol = "AAPL";
        this.latencyMs = 0;
        this.isGuestMode = false;
    }

    /* ======================================================
       REST FETCH WITH TELEMETRY & ZERO-CONFIG FALLBACK
       ====================================================== */
    async fetchJson(endpoint) {
        const start = performance.now();
        try {
            const res = await fetch(endpoint);
            this.latencyMs = Math.round(performance.now() - start);
            this.updateLatencyBadge(this.latencyMs);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            const data = await res.json();
            this.updateTelemetryPills(data);
            return data;
        } catch (err) {
            console.warn(`[API] Fallback activated for [${endpoint}]:`, err.message);
            this.setGuestMode(true);
            return this.getMockFallback(endpoint);
        }
    }

    async postJson(endpoint, body) {
        const start = performance.now();
        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            this.latencyMs = Math.round(performance.now() - start);
            this.updateLatencyBadge(this.latencyMs);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return await res.json();
        } catch (err) {
            console.warn(`[API] POST fallback for [${endpoint}]:`, err.message);
            this.setGuestMode(true);
            return this.getPostMockFallback(endpoint, body);
        }
    }

    setGuestMode(active) {
        this.isGuestMode = active;
        const pill = document.getElementById("statusSec");
        if (pill && active) {
            pill.textContent = "GUEST CACHE: ACTIVE";
            pill.className = "status-pill amber";
        }
    }

    getMockFallback(endpoint) {
        const cache = window.MOCK_SNAPSHOT_CACHE;
        if (!cache) return {};

        if (endpoint.includes("/api/market/quote/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.quotes[sym] || cache.quotes["AAPL"];
        }
        if (endpoint.includes("/api/market/history/")) {
            const parts = endpoint.split("?")[0].split("/");
            const sym = parts[parts.length - 1].toUpperCase();
            const tfMatch = endpoint.match(/timeframe=([^&]+)/);
            const tf = tfMatch ? tfMatch[1] : "1M";
            return cache.getHistory(sym, tf);
        }
        if (endpoint.includes("/api/market/orderbook/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getOrderBook(sym);
        }
        if (endpoint.includes("/api/market/tape")) {
            return Object.values(cache.quotes);
        }
        if (endpoint.includes("/api/maritime/ais")) {
            return cache.maritimeAIS;
        }
        if (endpoint.includes("/api/commodities")) {
            return cache.commoditiesAndMacro;
        }
        if (endpoint.includes("/api/fundamentals/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getFundamentals(sym);
        }
        if (endpoint.includes("/api/supplychain/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getSupplyChain(sym);
        }
        if (endpoint.includes("/api/credit/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return {
                symbol: sym,
                altmanZScore: { score: 3.45, zone: "SAFE ZONE", zoneColor: "var(--accent-green)", impliedDefaultProb1Y: 0.05, factors: [] },
                piotroskiFScore: { score: 8, maxScore: 9, assessment: "HIGH FINANCIAL STRENGTH", breakdown: [] },
                creditRating: { rating: "AA+", outlook: "STABLE", impliedCdsSpreadBps: 35, description: "Prime Solvency" },
                maturitySchedule: []
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/buffett")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            return {
                symbol: sym,
                companyName: `${sym} Inc.`,
                sector: "Technology",
                buffettScore: 88,
                moatRating: "WIDE MOAT",
                moatBadgeColor: "var(--accent-green)",
                moatPillars: [
                    { pillar: "Pricing Power", rating: "STRONG", desc: "44.5% Gross Margins reflect durable pricing power." },
                    { pillar: "Capital Efficiency (ROIC)", rating: "EXCEPTIONAL", desc: "ROIC of 58.2% exceeds cost of capital by 49.7%." },
                    { pillar: "Cash Flow Machine", rating: "HIGH CONVERSION", desc: "Converts 108% of accounting Net Income to Free Cash Flow." },
                    { pillar: "Financial Fortitude", rating: "BULLETPROOF", desc: "Interest coverage > 25x provides extreme downturn resilience." }
                ],
                ownerEarnings: {
                    ownerEarningsUsd: 104000000000,
                    reportedNetIncomeUsd: 96000000000,
                    operatingCashFlowUsd: 116000000000,
                    freeCashFlowUsd: 108000000000,
                    fcfYieldPct: 3.45,
                    treasury10YBenchmark: 4.25,
                    fcfHurdleSpread: -0.80
                },
                capitalAllocation: {
                    roicPct: 58.2,
                    waccPct: 8.5,
                    roicSpread: 49.7,
                    roePct: 145.0,
                    reinvestmentRate: 9.5,
                    scorecard: {
                        shareBuybackAccretion: "HIGH VALUE ACCRETIVE",
                        dividendSustainability: "ULTRA SAFE",
                        debtPaydownDiscipline: "EXCELLENT",
                        maDiscipline: "ORGANIC R&D FOCUS"
                    }
                },
                valuation: {
                    dcfFairValue: 245.50,
                    marginOfSafetyPct: 8.5,
                    marginOfSafetyVerdict: "FAIR VALUE",
                    tenCapRate: 7.8,
                    tenCapVerdict: "ADEQUATE",
                    grahamNumber: 68.40,
                    peRatio: 33.5
                }
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/leadership")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            const isNvda = sym === "NVDA";
            return {
                symbol: sym,
                companyName: `${sym} Inc.`,
                officers: [
                    { name: isNvda ? "Mr. Jen-Hsun Huang" : "Mr. Timothy D. Cook", title: isNvda ? "Co-Founder, CEO & Director" : "CEO & Director", category: "CEO", age: isNvda ? 61 : 64, totalPayUsd: isNvda ? 34200000 : 16759518, exercisedOptionsUsd: 0, sharesHeld: isNvda ? 86500000 : 3280000, stockHeldUsd: isNvda ? 112000000000 : 745000000 },
                    { name: isNvda ? "Ms. Colette M. Kress" : "Mr. Kevan Parekh", title: isNvda ? "Executive VP & CFO" : "Senior VP & CFO", category: "CFO", age: isNvda ? 57 : 53, totalPayUsd: isNvda ? 13400000 : 4034174, exercisedOptionsUsd: 0, sharesHeld: isNvda ? 3200000 : 480000, stockHeldUsd: isNvda ? 416000000 : 109000000 },
                    { name: isNvda ? "Ms. Debora Shoquist" : "Mr. Jeff Williams", title: isNvda ? "Executive VP of Operations" : "Chief Operating Officer", category: "COO", age: isNvda ? 69 : 61, totalPayUsd: isNvda ? 8900000 : 26900000, exercisedOptionsUsd: 0, sharesHeld: isNvda ? 1800000 : 650000, stockHeldUsd: isNvda ? 234000000 : 148000000 },
                    { name: isNvda ? "Mr. Timothy S. Teter J.D." : "Ms. Katherine L. Adams", title: isNvda ? "Executive VP, General Counsel & Secretary" : "SVP, General Counsel & Secretary", category: "VP", age: 58, totalPayUsd: isNvda ? 8200000 : 26900000, exercisedOptionsUsd: 0, sharesHeld: 420000, stockHeldUsd: isNvda ? 54600000 : 95500000 },
                    { name: isNvda ? "Mr. Ajay K. Puri" : "Ms. Deirdre O'Brien", title: isNvda ? "Executive VP of Worldwide Field Operations" : "Senior VP of Retail", category: "VP", age: 59, totalPayUsd: isNvda ? 8500000 : 26900000, exercisedOptionsUsd: 0, sharesHeld: 380000, stockHeldUsd: isNvda ? 49400000 : 86500000 }
                ],
                chairperson: { name: isNvda ? "Jen-Hsun Huang" : "Arthur D. Levinson, Ph.D.", title: isNvda ? "Executive Chairman" : "Independent Chairman of the Board", affiliation: isNvda ? "Founder NVIDIA" : "Former CEO Genentech", tenure: isNvda ? "31 yrs" : "24 yrs", independence: isNvda ? "Executive" : "Independent" },
                boardOfDirectors: [
                    { name: "Arthur D. Levinson", role: "Independent Chairman", affiliation: "Former CEO Genentech", tenure: "24 yrs", independence: "Independent" },
                    { name: "Al Gore", role: "Director", affiliation: "Former US Vice President", tenure: "21 yrs", independence: "Independent" },
                    { name: "Andrea Jung", role: "Director", affiliation: "CEO Grameen America", tenure: "16 yrs", independence: "Independent" },
                    { name: "Alex Gorsky", role: "Director", affiliation: "Former CEO Johnson & Johnson", tenure: "3 yrs", independence: "Independent" }
                ],
                skinInTheGame: {
                    insiderOwnershipPct: isNvda ? 4.15 : 1.65,
                    insiderValueUsd: isNvda ? 112700000000 : 56000000000,
                    totalOfficerHoldingsUsd: isNvda ? 112700000000 : 1184000000,
                    sharesHeldByOfficers: isNvda ? 92220000 : 5210000,
                    recentBuysCount6M: 1,
                    recentSalesCount6M: 6,
                    clusterBuySignal: false,
                    verdict: "High operational alignment with major personal equity holdings."
                },
                insiderTransactions: [
                    { date: "2026-08-15", insider: isNvda ? "Jen-Hsun Huang" : "Timothy D. Cook", title: "Chief Executive Officer", type: "Sale (Rule 10b5-1)", shares: 50000, price: isNvda ? 128.50 : 228.10, valueUsd: isNvda ? 6425000 : 11405000, sharesRemaining: isNvda ? 86500000 : 3280000 },
                    { date: "2026-08-02", insider: isNvda ? "Colette M. Kress" : "Kevan Parekh", title: "CFO", type: "Option Exercise & Hold", shares: 25000, price: isNvda ? 85.00 : 165.00, valueUsd: isNvda ? 2125000 : 4125000, sharesRemaining: isNvda ? 3200000 : 480000 },
                    { date: "2026-07-28", insider: isNvda ? "Timothy S. Teter" : "Katherine L. Adams", title: "General Counsel", type: "Sale (Rule 10b5-1)", shares: 12000, price: isNvda ? 124.00 : 225.40, valueUsd: isNvda ? 1488000 : 2704800, sharesRemaining: 420000 }
                ],
                superinvestorHoldings: [
                    { investorName: "Warren Buffett & Charlie Munger Legacy", fundName: "Berkshire Hathaway Inc.", shares: 300000000, valueUsd: 68400000000, pctPortfolio: 28.5, action: "TRIMMED", changePct: -5.0, philosophy: "Durable Competitive Moats & Margin of Safety" },
                    { investorName: "Li Lu", fundName: "Himalaya Capital", shares: 1200000, valueUsd: 273600000, pctPortfolio: 12.5, action: "HELD", changePct: 0.0, philosophy: "High-Quality Compounders" }
                ],
                superinvestorCount: 2,
                superinvestorVerdict: "Held by 2 Tracked Superinvestor Funds"
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/thesis")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            return {
                symbol: sym,
                companyName: `${sym} Inc.`,
                bullThesis: [
                    { title: "Ecosystem Switching Costs", desc: "Over 2.2 Billion active devices driving expanding high-margin Services revenue." },
                    { title: "Aggressive Share Cannibalization", desc: "Over $100B/year in share repurchases retiring 3% of float annually." },
                    { title: "Pricing Power in Premium Tier", desc: "Consistently expanding blended ASP across flagship product launches." }
                ],
                bearThesis: [
                    { title: "Valuation Multiple Premium", desc: "P/E of 33x is elevated vs historical 10-year mean of 24x." },
                    { title: "Regulatory Antitrust Pressure", desc: "DOJ and EU Digital Markets Act targeting App Store commissions." },
                    { title: "Regional Competition", desc: "Intensifying smartphone competition in Greater China." }
                ],
                sellChecklist: [
                    { trigger: "Moat Deterioration", condition: "Gross margin drops below 40% for 2 consecutive quarters", status: "CLEAR (Moat Intact)", triggered: false },
                    { trigger: "Capital Misallocation", condition: "Destructive large debt-funded acquisition outside core competency", status: "CLEAR", triggered: false },
                    { trigger: "Excessive Debt Leverage", condition: "Debt-to-Equity exceeds 2.5x with interest coverage < 4x", status: "CLEAR", triggered: false },
                    { trigger: "Executive Exodus", condition: "Sudden unannounced departure of CEO/CFO without succession", status: "STABLE", triggered: false },
                    { trigger: "Extreme Speculative Euphoria", condition: "FCF yield drops below 2.0% while revenue growth slows < 4%", status: "CLEAR", triggered: false }
                ],
                overallConvictionScore: 8.6
            };
        }
        if (endpoint.includes("/api/etf/")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            return {
                symbol: sym,
                name: `${sym} - SPDR S&P 500 ETF Trust`,
                category: "Large Cap Blend (US Equities)",
                issuer: "State Street Global Advisors",
                expenseRatio: 0.0945,
                aumUsd: 580000000000,
                dividendYield: 1.22,
                topHoldings: [
                    { symbol: "MSFT", name: "Microsoft Corporation", weightPct: 7.15, sector: "Technology" },
                    { symbol: "AAPL", name: "Apple Inc.", weightPct: 6.85, sector: "Technology" },
                    { symbol: "NVDA", name: "NVIDIA Corporation", weightPct: 6.40, sector: "Technology" },
                    { symbol: "AMZN", name: "Amazon.com, Inc.", weightPct: 3.75, sector: "Consumer Cyclical" },
                    { symbol: "META", name: "Meta Platforms, Inc.", weightPct: 2.55, sector: "Communication Services" }
                ],
                sectorBreakdown: { "Technology": 31.8, "Financials": 13.2, "Healthcare": 11.6, "Consumer Cyclical": 10.2 }
            };
        }
        if (endpoint.includes("/api/broker/handoff")) {
            return {
                symbol: "AAPL",
                brokers: [
                    { broker: "Zerodha Kite", icon: "🪁", category: "Global & Indian Traders", url: "https://kite.zerodha.com/" },
                    { broker: "Interactive Brokers", icon: "🌐", category: "Direct US Equities & ETFs", url: "https://www.interactivebrokers.com/portal/#/trade?ticker=AAPL" },
                    { broker: "Charles Schwab", icon: "🟢", category: "US Commission-Free", url: "https://client.schwab.com/app/trade/tom/#/trade?symbol=AAPL" },
                    { broker: "Fidelity", icon: "🏛️", category: "US Fractional Shares", url: "https://digital.fidelity.com/ftgw/digital/trade-equity/index?sym=AAPL" },
                    { broker: "INDmoney", icon: "⚡", category: "US Stocks in INR/USD", url: "https://www.indmoney.com/us-stocks/aapl" },
                    { broker: "Groww", icon: "🌱", category: "Mutual Funds & Stocks", url: "https://groww.in/search?q=AAPL" }
                ]
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/analysts")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            return {
                symbol: sym,
                companyName: `${sym} Inc.`,
                currentPrice: 226.50,
                targetCorridor: {
                    targetHigh: 300.00,
                    targetMean: 254.20,
                    targetLow: 185.00,
                    upsidePct: 12.2,
                    downsidePct: -18.3,
                    maxUpsidePct: 32.5
                },
                ratingsBreakdown: {
                    strongBuy: 18,
                    buy: 14,
                    hold: 6,
                    underperform: 1,
                    sell: 0,
                    totalAnalysts: 39,
                    buyPct: 82.1,
                    consensusVerdict: "STRONG BUY"
                },
                upgradesDowngrades: [
                    { date: "2026-08-18", firm: "Morgan Stanley", action: "Reiterated Overweight", fromRating: "Overweight", toRating: "Overweight", target: 275.00 },
                    { date: "2026-08-10", firm: "Goldman Sachs", action: "Upgraded to Conviction Buy", fromRating: "Buy", toRating: "Conviction Buy", target: 300.00 },
                    { date: "2026-07-28", firm: "JPMorgan Chase", action: "Raised Target Price", fromRating: "Overweight", toRating: "Overweight", target: 265.00 },
                    { date: "2026-07-15", firm: "Evercore ISI", action: "Reiterated Outperform", fromRating: "Outperform", toRating: "Outperform", target: 260.00 }
                ]
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/radar")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            return {
                symbol: sym,
                companyName: `${sym} Inc.`,
                overallFactorScore: 84.5,
                overallVerdict: "TOP DECILE COMPOUNDER",
                factors: [
                    { factor: "Valuation", score: 62.0, benchmark: 50.0, grade: "B", description: "P/E, EV/EBITDA, and FCF Yield relative to sector" },
                    { factor: "Growth", score: 88.0, benchmark: 50.0, grade: "A+", description: "3-Year Revenue CAGR and EPS expansion" },
                    { factor: "Moat / Profitability", score: 96.0, benchmark: 50.0, grade: "A+", description: "Economic ROIC spread and Gross Margin resilience" },
                    { factor: "Solvency & Solvency Buffer", score: 89.0, benchmark: 50.0, grade: "A+", description: "Altman Z-Score and Debt-to-Equity coverage" },
                    { factor: "Earnings Quality", score: 91.0, benchmark: 50.0, grade: "A+", description: "Cash conversion efficiency and low accruals" },
                    { factor: "Momentum & Sentiment", score: 81.0, benchmark: 50.0, grade: "A", description: "RSI-14 and 52-Week High price proximity" }
                ]
            };
        }
        if (endpoint.includes("/api/equity/") && endpoint.includes("/dcf-matrix")) {
            const sym = endpoint.split("/")[3].toUpperCase();
            const waccSteps = [7.0, 7.8, 8.5, 9.3, 10.0];
            const growthSteps = [2.0, 2.5, 3.0, 3.5, 4.0];
            const basePrice = 226.50;
            const matrix = waccSteps.map(w => {
                return growthSteps.map(g => {
                    const fv = Math.round((basePrice * (1.2 - (w - 8.5) * 0.08 + (g - 3.0) * 0.05)) * 100) / 100;
                    const up = Math.round(((fv - basePrice) / basePrice) * 1000) / 10;
                    return {
                        wacc: w,
                        terminalGrowth: g,
                        fairValue: fv,
                        upsidePct: up,
                        verdict: up >= 15 ? "UNDERVALUED" : (up <= -15 ? "OVERVALUED" : "FAIR VALUE")
                    };
                });
            });
            return {
                symbol: sym,
                currentPrice: basePrice,
                baseWacc: 8.5,
                baseGrowth: 8.0,
                waccHeaders: waccSteps,
                growthHeaders: growthSteps,
                matrix: matrix
            };
        }
        return {};
    }

    getPostMockFallback(endpoint, body) {
        if (endpoint.includes("/api/ai/askb")) {
            const q = body.query || "Market analysis";
            return {
                query: q,
                intent: "FINANCIAL_SYNTHESIS",
                executiveSummary: `Synthesis for "${q}": Capital structure and valuation multiples remain aligned with institutional investment grade parameters.`,
                analysisSteps: [
                    { step: 1, title: "Macro Context", detail: "Equity indices reflect steady institutional accumulation with low spread volatility." },
                    { step: 2, title: "Fundamental Health", detail: "Balance sheet leverage and interest coverage meet core solvency benchmarks." },
                    { step: 3, title: "Actionable Catalysts", detail: "Watch forthcoming quarterly disclosures and supply chain dependencies." }
                ],
                bulletTakeaways: [
                    "Solvency and interest coverage remain in safe investment-grade tiers.",
                    "Price action is well-supported by Level-2 depth ladders.",
                    "BQL query generated for multi-factor peer evaluation."
                ],
                bqlQuery: `BQL("GET(NAME, PX_LAST, PE_RATIO, ROE, DEBT_TO_EQUITY) FOR '${body.context_symbol || 'AAPL'}'")`,
                bqlDescription: "Query valuation and solvency metrics.",
                suggestedCommands: [
                    { cmd: `${body.context_symbol || 'AAPL'} FA <GO>`, desc: "View Balance Sheet" },
                    { cmd: `${body.context_symbol || 'AAPL'} CRPR <GO>`, desc: "View Solvency Profile" }
                ]
            };
        }
        if (endpoint.includes("/api/screener/query") || endpoint.includes("/api/bql/execute")) {
            return {
                bqlExpression: body.bql || "BQL(\"MEMBERS('SPX')\")",
                totalMatches: 4,
                securities: [
                    { symbol: "AAPL", name: "Apple Inc.", sector: "Technology", price: 228.45, marketCap: 3480000000000, peRatio: 33.4, debtToEquity: 1.42, roe: 147.2, return1Y: 28.5, altmanZScore: 8.4, creditRating: "AAA" },
                    { symbol: "NVDA", name: "NVIDIA Corporation", sector: "Technology", price: 128.90, marketCap: 3160000000000, peRatio: 46.2, debtToEquity: 0.18, roe: 115.6, return1Y: 154.2, altmanZScore: 22.8, creditRating: "AAA" },
                    { symbol: "MSFT", name: "Microsoft Corporation", sector: "Technology", price: 448.20, marketCap: 3330000000000, peRatio: 36.8, debtToEquity: 0.41, roe: 38.5, return1Y: 34.1, altmanZScore: 9.2, creditRating: "AAA" },
                    { symbol: "GOOGL", name: "Alphabet Inc.", sector: "Communication Services", price: 178.60, marketCap: 2240000000000, peRatio: 24.5, debtToEquity: 0.11, roe: 29.8, return1Y: 38.9, altmanZScore: 11.5, creditRating: "AA+" }
                ]
            };
        }
        return {};
    }

    async getQuote(symbol) {
        return this.fetchJson(`/api/market/quote/${symbol}`);
    }

    async getHistory(symbol, timeframe = "1M") {
        return this.fetchJson(`/api/market/history/${symbol}?timeframe=${timeframe}`);
    }

    async getTickerTape() {
        return this.fetchJson(`/api/market/tape`);
    }

    async getOrderBook(symbol) {
        return this.fetchJson(`/api/market/orderbook/${symbol}`);
    }

    async getFundamentals(symbol) {
        return this.fetchJson(`/api/fundamentals/${symbol}`);
    }

    async getSupplyChain(symbol) {
        return this.fetchJson(`/api/supplychain/${symbol}`);
    }

    async getCommoditiesAndMacro() {
        return this.fetchJson(`/api/commodities`);
    }

    async getMaritimeTelemetry() {
        return this.fetchJson(`/api/maritime/ais`);
    }

    async getMarketNews(category = "general") {
        return this.fetchJson(`/api/news/market?category=${category}`);
    }

    async getCompanyNews(symbol) {
        return this.fetchJson(`/api/news/company/${symbol}`);
    }

    async getArticleSummary(headline, summary = "", symbol = null) {
        const symQuery = symbol ? `&symbol=${symbol}` : "";
        return this.fetchJson(`/api/news/summary?headline=${encodeURIComponent(headline)}&summary=${encodeURIComponent(summary)}${symQuery}`);
    }

    async searchSymbols(query) {
        return this.fetchJson(`/api/search?q=${encodeURIComponent(query)}`);
    }

    async askbQuery(query, contextSymbol = "AAPL") {
        return this.postJson(`/api/ai/askb`, { query, context_symbol: contextSymbol });
    }

    async getScreenerCriteria() {
        return this.fetchJson(`/api/screener/criteria`);
    }

    async queryScreener(filters) {
        return this.postJson(`/api/screener/query`, filters);
    }

    async executeBql(bql) {
        return this.postJson(`/api/bql/execute`, { bql });
    }

    async getCreditData(symbol) {
        return this.fetchJson(`/api/credit/${symbol}`);
    }

    async getOwnershipData(symbol) {
        return this.fetchJson(`/api/ownership/${symbol}`);
    }

    async getEarningsHistory(symbol) {
        return this.fetchJson(`/api/fundamentals/earnings/${symbol}`);
    }

    async getOptionsChain(symbol, expirationDays = 30) {
        return this.fetchJson(`/api/market/options/${symbol}?expiration_days=${expirationDays}`);
    }

    async getBuffettAnalysis(symbol) {
        return this.fetchJson(`/api/equity/${symbol}/buffett`);
    }

    async getLeadershipAnalysis(symbol) {
        return this.fetchJson(`/api/equity/${symbol}/leadership`);
    }

    async getInvestmentThesis(symbol) {
        return this.fetchJson(`/api/equity/${symbol}/thesis`);
    }

    async getEtfBreakdown(symbol) {
        return this.fetchJson(`/api/etf/${symbol}/breakdown`);
    }

    async getBrokerHandoff(symbol = "AAPL") {
        return this.fetchJson(`/api/broker/handoff?symbol=${symbol}`);
    }

    async getAnalystConsensus(symbol) {
        return this.fetchJson(`/api/equity/${symbol}/analysts`);
    }

    async getFactorRadar(symbol) {
        return this.fetchJson(`/api/equity/${symbol}/radar`);
    }

    async getDcfMatrix(symbol, wacc = 8.5, growth = 8.0, margin = null) {
        let url = `/api/equity/${symbol}/dcf-matrix?wacc=${wacc}&growth=${growth}`;
        if (margin !== null && margin !== undefined) {
            url += `&margin=${margin}`;
        }
        return this.fetchJson(url);
    }

    /* ======================================================
       WEBSOCKET LIVE FEED
       ====================================================== */
    connectWebSocket() {
        if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
            return;
        }

        try {
            this.ws = new WebSocket(this.wsUrl);

            this.ws.onopen = () => {
                this.connected = true;
                this.updateStatusPill("statusWs", "WS: LIVE", "live");
                console.log("[WS] Terminal WebSocket connected.");
                this.subscribe(this.subscribedSymbol);
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.emit(data.type, data);
                } catch (e) {
                    console.error("[WS] Message error:", e);
                }
            };

            this.ws.onclose = () => {
                this.connected = false;
                this.updateStatusPill("statusWs", "WS: OFFLINE", "danger");
                console.warn("[WS] Disconnected. Reconnecting in 3s...");
                this.reconnectTimer = setTimeout(() => this.connectWebSocket(), 3000);
            };

            this.ws.onerror = (err) => {
                this.updateStatusPill("statusWs", "WS: ERR", "danger");
            };
        } catch (e) {
            console.error("[WS] Connection failed:", e);
        }
    }

    subscribe(symbol) {
        this.subscribedSymbol = symbol.toUpperCase();
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                action: "SUBSCRIBE",
                symbol: this.subscribedSymbol
            }));
        }
    }

    on(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type).add(callback);
    }

    off(type, callback) {
        if (this.listeners.has(type)) {
            this.listeners.get(type).delete(callback);
        }
    }

    emit(type, data) {
        if (this.listeners.has(type)) {
            this.listeners.get(type).forEach(cb => {
                try { cb(data); } catch (err) { console.error(err); }
            });
        }
    }

    /* ======================================================
       TELEMETRY BADGE HELPERS
       ====================================================== */
    updateStatusPill(pillId, text, className) {
        const el = document.getElementById(pillId);
        if (el) {
            el.textContent = text;
            el.className = `status-pill ${className}`;
        }
    }

    updateLatencyBadge(ms) {
        const el = document.getElementById("statusLatency");
        if (el) {
            el.textContent = `${ms}ms`;
            el.className = `status-pill ${ms < 150 ? 'live' : 'amber'}`;
        }
    }

    updateTelemetryPills(data) {
        if (data && data.source && data.source.includes("SEC EDGAR")) {
            this.updateStatusPill("statusSec", "SEC EDGAR: LIVE", "live");
        }
        if (data && data.eiaSourceBadge) {
            this.updateStatusPill("statusEia", data.eiaSourceBadge, "cyan");
        }
        if (data && data.cached) {
            this.updateStatusPill("statusCache", "CACHE: HIT", "amber");
        }
    }
}

window.apiClient = new TerminalApiClient();
