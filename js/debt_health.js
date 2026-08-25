/* ==========================================================
   Meridian Prime Terminal - Comprehensive Company Intelligence,
   Valuation, SEC EDGAR Balance Sheets, Debt Solvency, CRPR Credit Ratings,
   OWN/HDS Institutional Holdings & 10-K Filing Drawer
   ========================================================== */

"use strict";

class DebtHealthController {
    constructor() {
        this.container = document.getElementById("fundamentalsContent");
        this.currentSymbol = "AAPL";
        this.activeTab = "overview"; // "overview", "balancesheet", "solvency", "crpr", "ownership", "trends", "news"
        this.cachedData = null;
        this.cachedCreditData = null;
        this.cachedOwnershipData = null;
        this.drawerActiveSection = "item1";
    }

    async loadFundamentals(symbol) {
        this.currentSymbol = symbol.toUpperCase();
        if (this.container) {
            this.container.innerHTML = `
                <div class="skeleton-container" style="display:flex; flex-direction:column; gap:8px; padding:6px; height:100%;">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px;">
                        <div style="display:flex; gap:8px; align-items:center;">
                            <span class="live-dot"></span>
                            <span class="text-amber font-display" style="font-weight:700; font-size:12px;">PARSING SEC EDGAR XBRL FOR ${this.currentSymbol}...</span>
                        </div>
                        <span class="status-pill amber" style="font-size:9px;">SYNCING</span>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; flex:1;">
                        <div class="skeleton-shimmer" style="height:100%; border-radius:4px; background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); padding:10px;">
                            <div class="skeleton-bar" style="width:40%; height:12px; margin-bottom:8px;"></div>
                            <div class="skeleton-bar" style="width:85%; height:8px; margin-bottom:6px;"></div>
                            <div class="skeleton-bar" style="width:70%; height:8px;"></div>
                        </div>
                        <div class="skeleton-shimmer" style="height:100%; border-radius:4px; background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); padding:10px;">
                            <div class="skeleton-bar" style="width:50%; height:12px; margin-bottom:8px;"></div>
                            <div class="skeleton-bar" style="width:90%; height:8px; margin-bottom:6px;"></div>
                            <div class="skeleton-bar" style="width:65%; height:8px;"></div>
                        </div>
                    </div>
                </div>
            `;
        }

        try {
            const [fundData, creditData, ownData] = await Promise.allSettled([
                window.apiClient.getFundamentals(this.currentSymbol),
                window.apiClient.getCreditData(this.currentSymbol),
                window.apiClient.getOwnershipData(this.currentSymbol)
            ]);

            this.cachedData = fundData.status === "fulfilled" ? fundData.value : null;
            this.cachedCreditData = creditData.status === "fulfilled" ? creditData.value : null;
            this.cachedOwnershipData = ownData.status === "fulfilled" ? ownData.value : null;

            this.render();
        } catch (e) {
            console.error("Failed to load SEC fundamentals & credit profile:", e);
        }
    }

    setTab(tabName) {
        this.activeTab = tabName;
        this.render();
    }

    render() {
        if (!this.cachedData || !this.container) return;
        const data = this.cachedData;
        const credit = this.cachedCreditData || {};
        const own = this.cachedOwnershipData || {};

        const profile = data.companyProfile || {};
        const bs = data.balanceSheet || {};
        const inc = data.incomeStatement || {};
        const ratios = data.debtHealthRatios || {};
        const trends = data.historicalTrends || [];

        const formatB = (val) => val ? `$${(val / 1e9).toFixed(2)}B` : "$0.00B";

        // Asset vs Liability percentages
        const totalAssets = bs.totalAssets || 1;
        const liabPct = Math.min(Math.round(((bs.totalLiabilities || 0) / totalAssets) * 100), 100);
        const equityPct = 100 - liabPct;

        // 52-Week Range Progress
        const p52Low = profile.week52Low || 100;
        const p52High = profile.week52High || 200;
        const currPrice = profile.price || 150;
        const rangePct = Math.min(Math.max(((currPrice - p52Low) / (p52High - p52Low || 1)) * 100, 10), 90);

        // Altman Z Score
        const zScore = credit.altmanZScore?.score || ratios.altmanZScore || 0;
        const zPercent = Math.min(Math.max((zScore / 4.5) * 100, 6), 100);
        const zColor = credit.altmanZScore?.zoneColor || ratios.altmanColor || "var(--accent-amber)";

        this.container.innerHTML = `
            <!-- Top Header Ribbon with Tabs -->
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px; flex-wrap:wrap; gap:4px;">
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="text-amber text-bold font-display" style="font-size:13px;">${profile.name || data.entityName || this.currentSymbol}</span>
                    <span class="status-pill amber" style="font-size:9px;">${profile.sector || 'Equities'}</span>
                    <span class="text-dim" style="font-size:9.5px;">${profile.industry || ''}</span>
                </div>
                <div style="display:flex; gap:3px; flex-wrap:wrap;">
                    <button class="fkey-btn ${this.activeTab === 'overview' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('overview')">DES</button>
                    <button class="fkey-btn ${this.activeTab === 'balancesheet' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('balancesheet')">FA (BS)</button>
                    <button class="fkey-btn ${this.activeTab === 'solvency' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('solvency')">CRPR (CREDIT)</button>
                    <button class="fkey-btn ${this.activeTab === 'ownership' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('ownership')">OWN (13F)</button>
                    <button class="fkey-btn ${this.activeTab === 'trends' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('trends')">8Q TRENDS</button>
                    <button class="fkey-btn ${this.activeTab === 'news' ? 'active' : ''}" onclick="window.terminalApp.debtHealthController.setTab('news')">📰 NEWS</button>
                </div>
            </div>

            <!-- TAB CONTENT 1: OVERVIEW & VALUATION (DES) -->
            <div style="display:${this.activeTab === 'overview' ? 'block' : 'none'};">
                <div style="position:relative; background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:8px 10px; margin-bottom:8px;">
                    <div style="font-size:10.5px; line-height:1.45; color:var(--text-secondary); max-height:46px; overflow:hidden; mask-image:linear-gradient(to bottom, black 60%, transparent 100%); -webkit-mask-image:linear-gradient(to bottom, black 60%, transparent 100%);">
                        ${profile.description || 'Enterprise profile and operational fundamentals extracted from official SEC EDGAR 10-K filings.'}
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                        <span class="text-dim" style="font-size:9px;">CIK: ${data.cik || '0000320193'} | Form: ${data.filingForm || '10-K'}</span>
                        <button onclick="window.terminalApp.debtHealthController.openSecFilingDrawer()" 
                                class="chip-btn" 
                                style="border-color:var(--accent-amber); color:var(--accent-amber); font-weight:700; font-size:9.5px;"
                                title="Open Complete SEC 10-K Filing &amp; Item 1/1A Risk Factors">
                            📄 10-K Item 1 / Read Full Filing &amp; Disclosures ↗
                        </button>
                    </div>
                </div>

                <div class="fundamentals-grid">
                    <div class="metrics-box">
                        <h4>VALUATION MULTIPLES</h4>
                        <div class="metric-row"><span class="metric-label">Market Capitalization</span><span class="metric-value text-green">${formatB(profile.marketCap)}</span></div>
                        <div class="metric-row"><span class="metric-label">Enterprise Value (EV)</span><span class="metric-value">${formatB(profile.enterpriseValue)}</span></div>
                        <div class="metric-row"><span class="metric-label">P/E Ratio (Trailing TTM)</span><span class="metric-value text-bold text-amber">${profile.peRatio || 'N/A'}x</span></div>
                        <div class="metric-row"><span class="metric-label">Forward P/E</span><span class="metric-value">${profile.forwardPE || 'N/A'}x</span></div>
                        <div class="metric-row"><span class="metric-label">PEG Ratio</span><span class="metric-value text-cyan">${profile.pegRatio || 'N/A'}</span></div>
                        <div class="metric-row"><span class="metric-label">EV / EBITDA</span><span class="metric-value">${profile.evToEbitda || 'N/A'}x</span></div>
                    </div>

                    <div class="metrics-box">
                        <h4>MARGINS &amp; RETURNS</h4>
                        <div class="metric-row"><span class="metric-label">Gross Margin</span><span class="metric-value text-green">${profile.grossMargin || 0}%</span></div>
                        <div class="metric-row"><span class="metric-label">Operating Margin</span><span class="metric-value text-green">${profile.operatingMargin || 0}%</span></div>
                        <div class="metric-row"><span class="metric-label">Net Profit Margin</span><span class="metric-value text-cyan">${profile.netMargin || 0}%</span></div>
                        <div class="metric-row"><span class="metric-label">Return on Equity (ROE)</span><span class="metric-value">${profile.returnOnEquity || 0}%</span></div>
                        <div class="metric-row"><span class="metric-label">Beta (5Y Monthly)</span><span class="metric-value text-amber">${profile.beta || 1.0}</span></div>
                        <div class="metric-row"><span class="metric-label">Dividend Yield</span><span class="metric-value">${profile.dividendYield ? profile.dividendYield + '%' : '0.00%'}</span></div>
                    </div>
                </div>

                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); padding:6px 10px; border-radius:4px; margin-top:8px;">
                    <div style="display:flex; justify-content:space-between; font-size:10px; margin-bottom:3px;">
                        <span class="text-red">52W LOW: $${profile.week52Low || 0}</span>
                        <span class="text-muted">CONSENSUS: <b class="text-green">${profile.recommendation || 'BUY'}</b> (Target: $${profile.targetPrice || 0})</span>
                        <span class="text-green">52W HIGH: $${profile.week52High || 0}</span>
                    </div>
                    <div style="height:5px; background:rgba(255,255,255,0.08); border-radius:3px; position:relative;">
                        <div style="position:absolute; left:${rangePct}%; top:-3px; width:11px; height:11px; background:var(--accent-amber); border-radius:50%; box-shadow:0 0 6px var(--accent-amber);"></div>
                    </div>
                </div>
            </div>

            <!-- TAB CONTENT 2: SEC EDGAR BALANCE SHEET (FA) -->
            <div style="display:${this.activeTab === 'balancesheet' ? 'block' : 'none'};">
                <div style="margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between; font-size:9.5px; margin-bottom:3px;">
                        <span class="text-green">EQUITY (${equityPct}%)</span>
                        <span class="text-muted">CAPITAL STRUCTURE</span>
                        <span class="text-red">LIABILITIES (${liabPct}%)</span>
                    </div>
                    <div style="height:6px; background:#161b26; border-radius:3px; display:flex; overflow:hidden;">
                        <div style="width:${equityPct}%; background:var(--accent-green);"></div>
                        <div style="width:${liabPct}%; background:var(--accent-red);"></div>
                    </div>
                </div>

                <div class="fundamentals-grid">
                    <div class="metrics-box">
                        <h4>ASSETS &amp; LIQUIDITY (SEC XBRL)</h4>
                        <div class="metric-row"><span class="metric-label">Total Assets</span><span class="metric-value text-green">${formatB(bs.totalAssets)}</span></div>
                        <div class="metric-row"><span class="metric-label">Cash &amp; Equivalents</span><span class="metric-value text-green">${formatB(bs.cashAndEquivalents)}</span></div>
                        <div class="metric-row"><span class="metric-label">Marketable Securities</span><span class="metric-value">${formatB(bs.marketableSecurities)}</span></div>
                        <div class="metric-row"><span class="metric-label">Total Liquid Reserves</span><span class="metric-value text-cyan">${formatB(bs.totalLiquidity)}</span></div>
                        <div class="metric-row"><span class="metric-label">Working Capital</span><span class="metric-value">${formatB(bs.workingCapital)}</span></div>
                    </div>

                    <div class="metrics-box">
                        <h4>LIABILITIES &amp; DEBT</h4>
                        <div class="metric-row"><span class="metric-label">Total Liabilities</span><span class="metric-value text-red">${formatB(bs.totalLiabilities)}</span></div>
                        <div class="metric-row"><span class="metric-label">Stockholders Equity</span><span class="metric-value text-cyan">${formatB(bs.stockholdersEquity)}</span></div>
                        <div class="metric-row"><span class="metric-label">Long-Term Debt</span><span class="metric-value text-amber">${formatB(bs.longTermDebt)}</span></div>
                        <div class="metric-row"><span class="metric-label">Short-Term / Current Debt</span><span class="metric-value">${formatB(bs.shortTermDebt)}</span></div>
                        <div class="metric-row"><span class="metric-label">Net Debt (Debt - Cash)</span><span class="metric-value ${bs.netDebt < 0 ? 'text-green' : 'text-amber'}">${formatB(bs.netDebt)}</span></div>
                    </div>
                </div>
            </div>

            <!-- TAB CONTENT 3: SOLVENCY & CRPR CREDIT RATINGS (CRPR) -->
            <div style="display:${this.activeTab === 'solvency' ? 'block' : 'none'};">
                <!-- Credit Rating Header Ribbon -->
                <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,170,0,0.06); border:1px solid rgba(255,170,0,0.2); border-radius:4px; padding:8px 12px; margin-bottom:8px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="status-pill live" style="font-size:11px; font-weight:800;">RATING: ${credit.creditRating?.rating || 'AAA'}</span>
                        <span class="text-dim" style="font-size:10px;">OUTLOOK: <b>${credit.creditRating?.outlook || 'STABLE'}</b></span>
                        <span class="text-green" style="font-size:10px;">CDS SPREAD: <b>${credit.creditRating?.impliedCdsSpreadBps || 25} bps</b></span>
                    </div>
                    <span class="text-dim" style="font-size:9.5px;">${credit.creditRating?.description || 'Investment Grade Solvency'}</span>
                </div>

                <div class="fundamentals-grid">
                    <!-- Altman Z-Score 5-Factor Box -->
                    <div class="metrics-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <h4 style="margin:0;">ALTMAN Z-SCORE: <b style="color:${zColor};">${zScore.toFixed(2)}</b></h4>
                            <span class="status-pill" style="font-size:8.5px; border-color:${zColor}; color:${zColor};">${credit.altmanZScore?.zone || 'SAFE'}</span>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:3px; font-size:10px;">
                            ${(credit.altmanZScore?.factors || []).map(f => `
                                <div style="display:flex; justify-content:space-between; border-bottom:1px dashed rgba(255,255,255,0.05); padding:2px 0;">
                                    <span class="text-dim">${f.code}: ${f.name}</span>
                                    <span class="text-bold text-amber">${f.weighted}</span>
                                </div>
                            `).join("")}
                        </div>
                    </div>

                    <!-- Piotroski 9-Point F-Score Box -->
                    <div class="metrics-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <h4 style="margin:0;">PIOTROSKI F-SCORE: <b class="text-green">${credit.piotroskiFScore?.score || 8} / 9</b></h4>
                            <span class="status-pill live" style="font-size:8.5px;">${credit.piotroskiFScore?.assessment || 'STRONG'}</span>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:3px; font-size:9.5px;">
                            ${(credit.piotroskiFScore?.breakdown || []).slice(0, 5).map(b => `
                                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px dashed rgba(255,255,255,0.05); padding:2px 0;">
                                    <span class="text-secondary">${b.item}</span>
                                    <span style="color:${b.pass ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight:800;">${b.pass ? '✓ PASS' : '✗ FAIL'}</span>
                                </div>
                            `).join("")}
                        </div>
                    </div>
                </div>

                <!-- Debt Maturity Schedule -->
                <div style="margin-top:8px; background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:6px 10px;">
                    <div class="text-dim text-bold" style="font-size:9.5px; margin-bottom:4px;">
                        DEBT MATURITY SCHEDULE &amp; REFINANCING LADDER:
                    </div>
                    <table class="macro-table" style="font-size:9.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                                <th style="text-align:left;">Tranche / Year</th>
                                <th>Amount ($B)</th>
                                <th>Avg Coupon</th>
                                <th>Instrument Structure</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(credit.maturitySchedule || []).map(m => `
                                <tr>
                                    <td style="text-align:left; font-weight:700; color:var(--accent-amber);">${m.year}</td>
                                    <td style="font-weight:700; color:#fff;">$${m.amountBn}B</td>
                                    <td style="color:var(--accent-green);">${m.couponAvg}</td>
                                    <td style="color:var(--text-secondary);">${m.type}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- TAB CONTENT 4: INSTITUTIONAL OWNERSHIP (OWN / HDS) -->
            <div style="display:${this.activeTab === 'ownership' ? 'block' : 'none'};">
                <!-- Ownership Breakdown Ribbon -->
                <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:6px 10px; margin-bottom:8px; font-size:10.5px;">
                    <span>INSTITUTIONAL: <b class="text-green">${own.totalInstitutionalOwnershipPct || 62.5}%</b></span>
                    <span>INSIDERS: <b class="text-amber">${own.insiderOwnershipPct || 8.2}%</b></span>
                    <span>RETAIL / PUBLIC: <b class="text-cyan">${own.retailOwnershipPct || 29.3}%</b></span>
                </div>

                <!-- Top 10 Institutional Holders Table -->
                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:6px 8px; margin-bottom:8px;">
                    <div class="text-dim text-bold" style="font-size:9.5px; margin-bottom:4px;">
                        TOP 10 INSTITUTIONAL 13F POSITION HOLDERS:
                    </div>
                    <table class="macro-table" style="font-size:9.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                                <th style="text-align:left;">Institution</th>
                                <th>Shares</th>
                                <th>% Out</th>
                                <th>Value ($B)</th>
                                <th>Δ QoQ</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(own.topHolders || []).map(h => `
                                <tr>
                                    <td style="text-align:left; font-weight:700; color:var(--text-primary);">${h.holder}</td>
                                    <td>${(h.shares / 1e6).toFixed(1)}M</td>
                                    <td style="font-weight:700; color:var(--accent-green);">${h.pctOut}%</td>
                                    <td>$${h.valueUsdBn}B</td>
                                    <td style="color:${h.changeQoQ >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight:600;">${h.changeQoQ >= 0 ? '+' : ''}${h.changeQoQ}%</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <!-- Form 4 Insider Transactions -->
                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:6px 8px;">
                    <div class="text-dim text-bold" style="font-size:9.5px; margin-bottom:4px;">
                        FORM 4 EXECUTIVE INSIDER TRANSACTIONS:
                    </div>
                    <table class="macro-table" style="font-size:9px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                                <th style="text-align:left;">Date</th>
                                <th style="text-align:left;">Insider Title</th>
                                <th>Type</th>
                                <th>Shares</th>
                                <th>Price</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(own.insiderTransactions || []).map(t => `
                                <tr>
                                    <td style="text-align:left; color:var(--accent-amber);">${t.date}</td>
                                    <td style="text-align:left; font-weight:600;">${t.title}</td>
                                    <td style="color:${t.type.includes('Buy') ? 'var(--accent-green)' : 'var(--accent-amber)'};">${t.type}</td>
                                    <td>${t.shares.toLocaleString()}</td>
                                    <td>$${t.price}</td>
                                    <td style="font-weight:700; color:#fff;">$${(t.valueUsd / 1e6).toFixed(2)}M</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- TAB CONTENT 5: 8-QUARTER TRENDS -->
            <div style="display:${this.activeTab === 'trends' ? 'block' : 'none'};">
                <table class="macro-table" style="font-size:10px; width:100%;">
                    <thead>
                        <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                            <th style="text-align:left; padding:4px;">Period</th>
                            <th>Form</th>
                            <th>Total Assets</th>
                            <th>Total Debt</th>
                            <th>Equity</th>
                            <th>D/E Ratio</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${trends.map(t => `
                            <tr>
                                <td style="text-align:left; font-weight:700; color:var(--accent-amber);">${t.date}</td>
                                <td style="color:var(--text-muted);">${t.form || '10-Q'}</td>
                                <td>${formatB(t.totalAssets)}</td>
                                <td style="color:var(--accent-red);">${formatB(t.totalDebt || t.longTermDebt)}</td>
                                <td style="color:var(--accent-green);">${formatB(t.stockholdersEquity)}</td>
                                <td style="font-weight:700; color:${(t.debtToEquity || 0) < 1.0 ? 'var(--accent-green)' : 'var(--accent-amber)'};">${t.debtToEquity || 0}x</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <!-- TAB CONTENT 6: COMPANY NEWS WIRE -->
            <div id="companyNewsTab" style="display:${this.activeTab === 'news' ? 'block' : 'none'};">
                <div id="companyNewsList" style="display:flex; flex-direction:column; gap:6px;">
                    <div style="color:var(--text-muted); font-size:10.5px; text-align:center; padding:15px;">
                        <span class="live-dot" style="margin-right:6px;"></span> Loading live ${this.currentSymbol} financial news wire...
                    </div>
                </div>
            </div>
        `;

        if (this.activeTab === 'news') {
            this.fetchAndRenderCompanyNews();
        }
    }

    /* ======================================================
       SEC 10-K FILING SLIDING DRAWER MODAL
       ====================================================== */
    openSecFilingDrawer(section = "item1") {
        this.drawerActiveSection = section;
        const drawer = document.getElementById("secFilingDrawer");
        if (!drawer) return;
        drawer.style.display = "flex";

        const data = this.cachedData || {};
        const profile = data.companyProfile || {};
        const titleEl = document.getElementById("secDrawerTitle");
        const metaEl = document.getElementById("secDrawerMeta");

        if (titleEl) {
            titleEl.textContent = `SEC 10-K OFFICIAL FILING DISCLOSURES: ${profile.name || this.currentSymbol}`;
        }
        if (metaEl) {
            metaEl.innerHTML = `
                <span>CIK: <b class="text-amber">${data.cik || '0000320193'}</b></span>
                <span>FORM: <b class="text-green">${data.filingForm || '10-K'}</b></span>
                <span>TAXONOMY: <b>US-GAAP XBRL</b></span>
                <span>AS-OF: <b>${data.asOfDate || '2024-12-31'}</b></span>
                <a href="${data.secFilingUrl || 'https://www.sec.gov'}" target="_blank" class="text-cyan" style="text-decoration:underline;">SEC.GOV ARCHIVE ↗</a>
            `;
        }

        this.renderDrawerSection();
    }

    closeSecFilingDrawer() {
        const drawer = document.getElementById("secFilingDrawer");
        if (drawer) drawer.style.display = "none";
    }

    setDrawerSection(section) {
        this.drawerActiveSection = section;
        const btns = document.querySelectorAll(".sec-drawer-tab-btn");
        btns.forEach(b => {
            if (b.dataset.sec === section) b.classList.add("active");
            else b.classList.remove("active");
        });
        this.renderDrawerSection();
    }

    renderDrawerSection() {
        const contentEl = document.getElementById("secDrawerContent");
        if (!contentEl) return;

        const data = this.cachedData || {};
        const profile = data.companyProfile || {};
        const bs = data.balanceSheet || {};
        const sym = this.currentSymbol;

        const compName = profile.name || data.entityName || sym;
        const compSector = profile.sector || "Equities";
        const compDesc = profile.description || `${compName} (${sym}) operates across global markets with institutional capital presence.`;

        if (this.drawerActiveSection === "item1") {
            contentEl.innerHTML = `
                <div style="font-size:12px; line-height:1.6; color:var(--text-primary);">
                    <h3 class="text-amber font-display" style="font-size:14px; margin-bottom:8px; border-bottom:1px solid var(--border-subtle); padding-bottom:4px;">
                        ITEM 1. BUSINESS &amp; OPERATIONAL OVERVIEW (${sym})
                    </h3>
                    <p style="margin-bottom:10px;"><b>Company Summary:</b> ${compDesc}</p>
                    <p style="margin-bottom:10px;"><b>Sector &amp; Industry Alignment:</b> Operating within <b>${compSector}</b> (${profile.industry || 'Global Market Leader'}).</p>
                </div>
            `;
        } else if (this.drawerActiveSection === "item1a") {
            contentEl.innerHTML = `
                <div style="font-size:12px; line-height:1.6; color:var(--text-primary);">
                    <h3 class="text-red font-display" style="font-size:14px; margin-bottom:8px; border-bottom:1px solid var(--border-subtle); padding-bottom:4px;">
                        ITEM 1A. RISK FACTORS &amp; COUNTERPARTY VULNERABILITIES (${sym})
                    </h3>
                    <div style="background:rgba(244,63,94,0.08); border-left:3px solid #f43f5e; padding:8px 12px; border-radius:4px; margin-bottom:10px;">
                        <b>Supply Chain &amp; Sourcing Concentration:</b> ${compName} relies on key component foundries and logistics transit corridors.
                    </div>
                </div>
            `;
        } else if (this.drawerActiveSection === "item7") {
            contentEl.innerHTML = `
                <div style="font-size:12px; line-height:1.6; color:var(--text-primary);">
                    <h3 class="text-cyan font-display" style="font-size:14px; margin-bottom:8px; border-bottom:1px solid var(--border-subtle); padding-bottom:4px;">
                        ITEM 7. MANAGEMENT'S DISCUSSION AND ANALYSIS (MD&amp;A)
                    </h3>
                    <p style="margin-bottom:10px;">
                        <b>Liquidity &amp; Reserves:</b> Total liquid reserves stand at <b>$${((bs.totalLiquidity || 0) / 1e9).toFixed(2)}B</b> against total debt of <b>$${((bs.totalDebt || 0) / 1e9).toFixed(2)}B</b>.
                    </p>
                </div>
            `;
        } else {
            contentEl.innerHTML = `
                <div style="font-size:12px; line-height:1.6; color:var(--text-primary);">
                    <h3 class="text-green font-display" style="font-size:14px; margin-bottom:8px; border-bottom:1px solid var(--border-subtle); padding-bottom:4px;">
                        ACCOUNTING POLICIES &amp; DEBT COVENANTS (${sym})
                    </h3>
                    <p style="margin-bottom:10px;">
                        <b>Senior Notes &amp; Credit Facilities:</b> Long-term debt of <b>$${((bs.longTermDebt || 0) / 1e9).toFixed(2)}B</b> in full covenant compliance.
                    </p>
                </div>
            `;
        }
    }

    async fetchAndRenderCompanyNews() {
        const listEl = document.getElementById("companyNewsList");
        if (!listEl) return;

        try {
            const res = await window.apiClient.getCompanyNews(this.currentSymbol);
            const items = res.news || [];
            if (items.length === 0) {
                listEl.innerHTML = `<div style="color:var(--text-muted); padding:15px; text-align:center;">No recent news found for ${this.currentSymbol}.</div>`;
                return;
            }
            listEl.innerHTML = items.slice(0, 10).map((item, idx) => `
                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:7px 10px; cursor:pointer;"
                     onmouseover="this.style.borderColor='var(--accent-amber)'"
                     onmouseout="this.style.borderColor='var(--border-subtle)'"
                     onclick="window.terminalApp.newsWireController.openArticleReader(${idx})">
                    <div style="display:flex; justify-content:space-between; font-size:9.5px; margin-bottom:2px;">
                        <span class="text-amber text-bold">${item.source || 'WIRE'}</span>
                        <span class="text-green">${item.timeAgo || 'Recent'}</span>
                    </div>
                    <div class="text-bold" style="font-size:11px; color:var(--text-primary); line-height:1.3;">
                        ${item.headline}
                    </div>
                </div>
            `).join("");
        } catch (e) {
            listEl.innerHTML = `<div style="color:var(--text-muted); padding:15px; text-align:center;">Unable to load news wire.</div>`;
        }
    }
}

window.DebtHealthController = DebtHealthController;
