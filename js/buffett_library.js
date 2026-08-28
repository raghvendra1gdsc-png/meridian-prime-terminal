/* ==========================================================
   Meridian Prime Terminal - Buffett Value Library & Super-Investor Suite
   Supports: 
   - BUFFETT: Moat, Owner Earnings, ROIC vs WACC, DCF Margin of Safety
   - MGMT/13F: Board Governance, Insider Skin-in-the-game, 13F Superinvestors
   - THESIS: Bull vs Bear Thesis Matrix & "What Changed?" Sell Checklist
   - ETF: Top 10 Holdings, Sector Allocations, Expense Ratios & AUM
   - TRADE: 1-Click Direct Broker Handoff (Zerodha, IBKR, Schwab, INDmoney, Groww)
   ========================================================== */

"use strict";

class BuffettLibraryController {
    constructor() {
        this.modal = document.getElementById("buffettModal");
        this.tradeModal = document.getElementById("brokerTradeModal");
        this.currentSymbol = "AAPL";
        this.activeTab = "buffett"; // 'buffett', 'leadership', 'thesis', 'etf'
        this.cachedBuffett = null;
        this.cachedLeadership = null;
        this.cachedThesis = null;
        this.cachedEtf = null;
        this.cachedBroker = null;
    }

    openLibrary(tab = "buffett", symbol = null) {
        if (symbol) {
            this.currentSymbol = symbol.toUpperCase();
        } else if (window.terminalApp && window.terminalApp.currentSymbol) {
            this.currentSymbol = window.terminalApp.currentSymbol.toUpperCase();
        }

        this.activeTab = tab;
        if (this.modal) {
            this.modal.style.display = "flex";
        }
        this.switchTab(this.activeTab);
    }

    closeLibrary() {
        if (this.modal) {
            this.modal.style.display = "none";
        }
    }

    openBrokerTrade(symbol = null) {
        if (symbol) {
            this.currentSymbol = symbol.toUpperCase();
        } else if (window.terminalApp && window.terminalApp.currentSymbol) {
            this.currentSymbol = window.terminalApp.currentSymbol.toUpperCase();
        }

        if (this.tradeModal) {
            this.tradeModal.style.display = "flex";
        }
        this.renderBrokerTrade();
    }

    closeBrokerTrade() {
        if (this.tradeModal) {
            this.tradeModal.style.display = "none";
        }
    }

    async switchTab(tab) {
        this.activeTab = tab;
        const tabs = ["buffett", "leadership", "thesis", "etf"];
        tabs.forEach(t => {
            const btn = document.getElementById(`bufTabBtn_${t}`);
            const pane = document.getElementById(`bufPane_${t}`);
            if (btn) btn.className = (t === tab) ? "fkey-btn active" : "fkey-btn";
            if (pane) pane.style.display = (t === tab) ? "block" : "none";
        });

        const symEl = document.getElementById("bufActiveSymbolTag");
        if (symEl) symEl.textContent = this.currentSymbol;

        if (tab === "buffett") {
            await this.loadBuffettScorecard();
        } else if (tab === "leadership") {
            await this.loadLeadershipGovernance();
        } else if (tab === "thesis") {
            await this.loadInvestmentThesis();
        } else if (tab === "etf") {
            await this.loadEtfBreakdown();
        }
    }

    /* ======================================================
       1. BUFFETT VALUE & MOAT SCORECARD
       ====================================================== */
    async loadBuffettScorecard() {
        const container = document.getElementById("bufBuffettContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Computing Warren Buffett Value Scorecard, Moat Rating & DCF Margin of Safety for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getBuffettAnalysis(this.currentSymbol);
            this.cachedBuffett = data;
            this.renderBuffettScorecard(data);
        } catch (e) {
            console.error("Buffett scorecard load error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load Buffett scorecard: ${e.message}</div>`;
        }
    }

    renderBuffettScorecard(data) {
        const container = document.getElementById("bufBuffettContent");
        if (!container) return;

        const val = data.valuation || {};
        const moat = data.moatPillars || [];
        const oe = data.ownerEarnings || {};
        const cap = data.capitalAllocation || {};

        const fmtUsd = (n) => {
            if (!n || isNaN(n)) return "$0.00";
            if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
            if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
            if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
            return `$${n.toLocaleString()}`;
        };

        container.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap:12px; margin-bottom:14px;">
                <!-- Card 1: Economic Moat -->
                <div class="debt-kpi-card" style="border-left: 3px solid ${data.moatBadgeColor || 'var(--accent-green)'};">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="text-dim font-mono" style="font-size:10px;">BUFFETT MOAT ASSESSMENT</span>
                        <span class="status-pill live" style="background:${data.moatBadgeColor || 'var(--accent-green)'}; color:#000; font-weight:800;">
                            ${data.moatRating || 'WIDE MOAT'} (${data.buffettScore || 85}/100)
                        </span>
                    </div>
                    <div style="margin-top:10px; display:flex; flex-direction:column; gap:6px;">
                        ${moat.map(m => `
                            <div style="font-size:10.5px; display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.04); padding-bottom:4px;">
                                <span class="text-bold text-cyan">${m.pillar}:</span>
                                <span class="text-dim" style="max-width:65%; text-align:right;">${m.desc}</span>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <!-- Card 2: Owner Earnings & FCF Yield -->
                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-cyan);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="text-dim font-mono" style="font-size:10px;">BUFFETT OWNER EARNINGS</span>
                        <span class="status-pill cyan">REAL CASH FLOW</span>
                    </div>
                    <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px; font-size:10.5px;">
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Owner Earnings (Buffett):</span>
                            <span class="text-bold text-green font-mono">${fmtUsd(oe.ownerEarningsUsd)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Reported Accounting Net Income:</span>
                            <span class="font-mono">${fmtUsd(oe.reportedNetIncomeUsd)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Cash Conversion Rate (FCF/NI):</span>
                            <span class="text-bold font-mono ${oe.fcfConversionPct >= 100 ? 'text-green' : 'text-amber'}">${oe.fcfConversionPct || 100}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Free Cash Flow Yield:</span>
                            <span class="text-bold font-mono text-cyan">${oe.fcfYieldPct || 3.5}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.06); padding-top:4px;">
                            <span class="text-dim">10Y Treasury Hurdle Rate Spread:</span>
                            <span class="font-mono ${oe.fcfHurdleSpread >= 0 ? 'text-green' : 'text-amber'}">${oe.fcfHurdleSpread >= 0 ? '+' : ''}${oe.fcfHurdleSpread || -0.8}%</span>
                        </div>
                    </div>
                </div>

                <!-- Card 3: Capital Allocation & ROIC vs WACC -->
                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-purple);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="text-dim font-mono" style="font-size:10px;">CAPITAL ALLOCATION EFFICIENCY</span>
                        <span class="status-pill purple">ROIC vs WACC</span>
                    </div>
                    <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px; font-size:10.5px;">
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Return on Invested Capital (ROIC):</span>
                            <span class="text-bold text-purple font-mono" style="font-size:12px;">${cap.roicPct || 55.0}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Cost of Capital (WACC Hurdle):</span>
                            <span class="font-mono text-dim">${cap.waccPct || 8.5}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Economic Spread (ROIC - WACC):</span>
                            <span class="text-bold text-green font-mono">+${cap.roicSpread || 46.5}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span class="text-dim">Return on Equity (ROE):</span>
                            <span class="text-bold font-mono">${cap.roePct || 140.0}%</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.06); padding-top:4px;">
                            <span class="text-dim">Share Buyback Accretion:</span>
                            <span class="text-cyan text-bold">${cap.scorecard?.shareBuybackAccretion || 'HIGH VALUE ACCRETIVE'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Valuation & Margin of Safety Banner -->
            <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:10px;">
                    <span class="text-bold text-amber font-mono" style="font-size:11px;">VALUATION &amp; MARGIN OF SAFETY MODELS</span>
                    <span class="status-pill ${val.marginOfSafetyVerdict?.includes('UNDERVALUED') ? 'live' : 'amber'}">
                        ${val.marginOfSafetyVerdict || 'FAIR VALUE'}
                    </span>
                </div>
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px; font-size:11px;">
                    <div>
                        <div class="text-dim" style="font-size:9.5px;">2-STAGE DCF FAIR VALUE:</div>
                        <div class="text-bold font-mono text-green" style="font-size:16px;">$${val.dcfFairValue || '---.--'}</div>
                        <div class="text-dim" style="font-size:9px;">Margin of Safety: <span class="${val.marginOfSafetyPct >= 0 ? 'text-green' : 'text-amber'}">${val.marginOfSafetyPct >= 0 ? '+' : ''}${val.marginOfSafetyPct || 0}%</span></div>
                    </div>
                    <div>
                        <div class="text-dim" style="font-size:9.5px;">BUFFETT 10-CAP TEST (PRE-TAX):</div>
                        <div class="text-bold font-mono text-cyan" style="font-size:16px;">${val.tenCapRate || '0.0'}%</div>
                        <div class="text-dim" style="font-size:9px;">Hurdle: ${val.tenCapVerdict || 'PASS'}</div>
                    </div>
                    <div>
                        <div class="text-dim" style="font-size:9.5px;">GRAHAM NUMBER FAIR VALUE:</div>
                        <div class="text-bold font-mono text-purple" style="font-size:16px;">$${val.grahamNumber || '---.--'}</div>
                        <div class="text-dim" style="font-size:9px;">Formula: √(22.5 × EPS × BVPS)</div>
                    </div>
                    <div>
                        <div class="text-dim" style="font-size:9.5px;">VALUATION MULTIPLES:</div>
                        <div class="font-mono" style="font-size:12px; margin-top:2px;">P/E: <span class="text-bold">${val.peRatio || 30}x</span> | P/B: <span class="text-bold">${val.pbRatio || 6.5}x</span></div>
                        <div class="text-dim" style="font-size:9px;">Historical 10Y Mean P/E: 24.2x</div>
                    </div>
                </div>
            </div>

            <!-- Action Button: Trade via Broker -->
            <div style="display:flex; justify-content:flex-end; gap:8px;">
                <button onclick="window.terminalApp.buffettController.openBrokerTrade('${this.currentSymbol}')" class="fkey-btn active" style="padding:6px 18px; font-weight:800; font-size:11px; cursor:pointer;">
                    🚀 TRADE ${this.currentSymbol} ON BROKER (ZERODHA / IBKR / SCHWAB)
                </button>
            </div>
        `;
    }

    /* ======================================================
       2. LEADERSHIP, GOVERNANCE & 13F SUPERINVESTORS
       ====================================================== */
    async loadLeadershipGovernance() {
        const container = document.getElementById("bufLeadershipContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Loading Executive Leadership, Board Governance & Superinvestor 13F Filings for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getLeadershipAnalysis(this.currentSymbol);
            this.cachedLeadership = data;
            this.renderLeadershipGovernance(data);
        } catch (e) {
            console.error("Leadership load error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load leadership data: ${e.message}</div>`;
        }
    }

    renderLeadershipGovernance(data) {
        const container = document.getElementById("bufLeadershipContent");
        if (!container) return;

        const officers = data.officers || [];
        const board = data.boardOfDirectors || [];
        const skin = data.skinInTheGame || {};
        const insiderTxs = data.insiderTransactions || [];
        const superinvestors = data.superinvestorHoldings || [];

        const fmtUsd = (n) => {
            if (!n || isNaN(n)) return "$0";
            if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
            if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
            return `$${n.toLocaleString()}`;
        };

        const fmtShares = (n) => {
            if (!n || isNaN(n)) return "0";
            if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
            return n.toLocaleString();
        };

        container.innerHTML = `
            <!-- Top Summary KPIs: Total Officer Equity & Insider Alignment -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:14px;">
                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-green);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">TOTAL OFFICER &amp; DIRECTOR HOLDINGS</div>
                    <div class="text-bold text-green font-mono" style="font-size:16px; margin-top:3px;">${fmtUsd(skin.totalOfficerHoldingsUsd || skin.insiderValueUsd)}</div>
                    <div class="text-dim" style="font-size:10px;">${fmtShares(skin.sharesHeldByOfficers)} executive shares held</div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-cyan);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">TOTAL INSIDER OWNERSHIP %</div>
                    <div class="text-bold text-cyan font-mono" style="font-size:16px; margin-top:3px;">${skin.insiderOwnershipPct || 1.2}% OF FLOAT</div>
                    <div class="text-dim" style="font-size:10px;">High skin-in-the-game alignment</div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-purple);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">FORM 4 TRANSACTIONS (6M)</div>
                    <div class="text-bold text-purple font-mono" style="font-size:14px; margin-top:3px;">${skin.recentBuysCount6M || 1} Buys / ${skin.recentSalesCount6M || 4} Sales</div>
                    <div class="text-dim" style="font-size:10px;">${skin.clusterBuySignal ? '🚨 CLUSTER BUY DETECTED' : 'Normal Rule 10b5-1 Plans'}</div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-amber);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">SUPERINVESTOR CONVICTION</div>
                    <div class="text-bold text-amber font-mono" style="font-size:15px; margin-top:3px;">${superinvestors.length} TRACKED FUNDS</div>
                    <div class="text-dim" style="font-size:10px;">${data.superinvestorVerdict || 'Institutions'}</div>
                </div>
            </div>

            <!-- Table 1: Complete Executive Officers, Chairperson & VP Leadership Roster -->
            <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-amber font-mono" style="font-size:11px;">👔 EXECUTIVE MANAGEMENT, CHAIRPERSON &amp; VP ROSTER (${officers.length} OFFICERS)</span>
                    <span class="status-pill amber">SEC PROXY / DEF 14A</span>
                </div>
                <div style="overflow-x:auto;">
                    <table class="macro-table" style="font-size:10.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); text-align:left;">
                                <th>Executive Name</th>
                                <th>Corporate Title &amp; Role</th>
                                <th>Category</th>
                                <th>Age</th>
                                <th>Annual Pay ($)</th>
                                <th>Options Exercised</th>
                                <th>Est. Shares Held</th>
                                <th>Stock Holding Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${officers.map(o => `
                                <tr>
                                    <td class="text-bold text-amber">${o.name}</td>
                                    <td style="color:var(--text-primary);">${o.title}</td>
                                    <td>
                                        <span class="status-pill ${o.category === 'CEO' ? 'live' : (o.category === 'CFO' || o.category === 'COO' ? 'cyan' : (o.category === 'CHAIR' ? 'purple' : 'amber'))}" style="font-size:8.5px;">
                                            ${o.category}
                                        </span>
                                    </td>
                                    <td class="font-mono text-dim">${o.age || '--'}</td>
                                    <td class="font-mono text-bold">${o.totalPayUsd > 0 ? fmtUsd(o.totalPayUsd) : '<span class="text-dim">Disclosed in 10-K</span>'}</td>
                                    <td class="font-mono text-dim">${o.exercisedOptionsUsd > 0 ? fmtUsd(o.exercisedOptionsUsd) : '$0'}</td>
                                    <td class="font-mono text-cyan">${fmtShares(o.sharesHeld)}</td>
                                    <td class="font-mono text-bold text-green">${fmtUsd(o.stockHeldUsd)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Table 2: Board of Directors & Governance Oversight Matrix -->
            <div style="background:rgba(0,0,0,0.25); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-cyan font-mono" style="font-size:11px;">🏛️ BOARD OF DIRECTORS &amp; COMMITTEE GOVERNANCE MATRIX</span>
                    <span class="status-pill cyan">INDEPENDENCE OVERSIGHT</span>
                </div>
                <div style="overflow-x:auto;">
                    <table class="macro-table" style="font-size:10.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); text-align:left;">
                                <th>Director Name</th>
                                <th>Board Role / Committee</th>
                                <th>Affiliation &amp; Career Pedigree</th>
                                <th>Board Tenure</th>
                                <th>Independence Rating</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${board.map(b => `
                                <tr>
                                    <td class="text-bold text-cyan">${b.name}</td>
                                    <td class="text-amber">${b.role}</td>
                                    <td class="text-dim">${b.affiliation}</td>
                                    <td class="font-mono">${b.tenure}</td>
                                    <td>
                                        <span class="status-pill ${b.independence === 'Independent' ? 'live' : 'purple'}" style="font-size:8.5px;">
                                            ${b.independence}
                                        </span>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Table 3: Form 4 Insider Executive Transactions -->
            <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-purple font-mono" style="font-size:11px;">📋 FORM 4 EXECUTIVE INSIDER TRANSACTIONS LOG</span>
                    <span class="status-pill purple">REAL-TIME SEC FORM 4</span>
                </div>
                <div style="overflow-x:auto;">
                    <table class="macro-table" style="font-size:10.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); text-align:left;">
                                <th>Filing Date</th>
                                <th>Reporting Insider</th>
                                <th>Title / Relationship</th>
                                <th>Transaction Type</th>
                                <th>Shares</th>
                                <th>Price ($)</th>
                                <th>Total Value ($)</th>
                                <th>Shares Remaining</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${insiderTxs.map(t => `
                                <tr>
                                    <td class="font-mono text-dim">${t.date}</td>
                                    <td class="text-bold text-amber">${t.insider}</td>
                                    <td class="text-dim">${t.title}</td>
                                    <td>
                                        <span class="status-pill ${t.type.includes('Buy') || t.type.includes('Exercise') ? 'live' : 'amber'}" style="font-size:8.5px;">
                                            ${t.type}
                                        </span>
                                    </td>
                                    <td class="font-mono">${t.shares.toLocaleString()}</td>
                                    <td class="font-mono text-cyan">$${t.price}</td>
                                    <td class="font-mono text-bold ${t.type.includes('Buy') ? 'text-green' : 'text-amber'}">${fmtUsd(t.valueUsd)}</td>
                                    <td class="font-mono text-dim">${fmtShares(t.sharesRemaining)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Table 4: 13F Superinvestors & Institutional Portfolios -->
            <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-cyan font-mono" style="font-size:11px;">🦅 13F SUPERINVESTOR PORTFOLIOS (BUFFETT, BURRY, LI LU, DALIO)</span>
                    <span class="status-pill cyan">${data.superinvestorVerdict || 'Superinvestor Tracker'}</span>
                </div>
                ${superinvestors.length > 0 ? `
                    <div style="overflow-x:auto;">
                        <table class="macro-table" style="font-size:10.5px; width:100%;">
                            <thead>
                                <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); text-align:left;">
                                    <th>Superinvestor / Fund</th>
                                    <th>Portfolio %</th>
                                    <th>Shares Held</th>
                                    <th>Market Value ($)</th>
                                    <th>Latest Quarter Action</th>
                                    <th>Investment Philosophy</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${superinvestors.map(s => `
                                    <tr>
                                        <td>
                                            <div class="text-bold text-amber">${s.investorName}</div>
                                            <div class="text-dim" style="font-size:9.5px;">${s.fundName}</div>
                                        </td>
                                        <td class="font-mono text-bold text-cyan">${s.pctPortfolio}%</td>
                                        <td class="font-mono">${s.shares.toLocaleString()}</td>
                                        <td class="font-mono text-green text-bold">${fmtUsd(s.valueUsd)}</td>
                                        <td>
                                            <span class="status-pill ${s.action === 'ADDED' || s.action === 'NEW' ? 'live' : (s.action === 'TRIMMED' ? 'amber' : 'cyan')}" style="font-size:8.5px;">
                                                ${s.action} (${s.changePct > 0 ? '+' : ''}${s.changePct}%)
                                            </span>
                                        </td>
                                        <td class="text-dim">${s.philosophy}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div style="text-align:center; padding:16px; color:var(--text-dim); font-size:11px;">
                        No tracked 13F Superinvestor funds currently disclose long positions in ${this.currentSymbol}.
                    </div>
                `}
            </div>
        `;
    }

    /* ======================================================
       3. INVESTMENT THESIS & "WHAT CHANGED?" SELL SIGNALS
       ====================================================== */
    async loadInvestmentThesis() {
        const container = document.getElementById("bufThesisContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Generating Institutional Bull vs Bear Thesis &amp; "What Changed?" Sell Signals for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getInvestmentThesis(this.currentSymbol);
            this.cachedThesis = data;
            this.renderInvestmentThesis(data);
        } catch (e) {
            console.error("Thesis load error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load investment thesis: ${e.message}</div>`;
        }
    }

    renderInvestmentThesis(data) {
        const container = document.getElementById("bufThesisContent");
        if (!container) return;

        const bulls = data.bullThesis || [];
        const bears = data.bearThesis || [];
        const sellChecklist = data.sellChecklist || [];

        container.innerHTML = `
            <!-- Split: Bull Case vs Bear Case -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:14px; margin-bottom:14px;">
                <!-- Bull Case -->
                <div style="background:rgba(34,197,94,0.04); border:1px solid rgba(34,197,94,0.25); border-radius:4px; padding:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(34,197,94,0.2); padding-bottom:6px; margin-bottom:8px;">
                        <span class="text-bold text-green font-mono" style="font-size:11px;">🟢 BULL THESIS (WHY BUY / LONG-TERM COMPOUNDER)</span>
                        <span class="status-pill live">CATALYSTS</span>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px; font-size:10.5px;">
                        ${bulls.map((b, idx) => `
                            <div>
                                <div class="text-bold text-green">${idx + 1}. ${b.title}</div>
                                <div class="text-dim" style="margin-top:2px;">${b.desc}</div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <!-- Bear Case -->
                <div style="background:rgba(239,68,68,0.04); border:1px solid rgba(239,68,68,0.25); border-radius:4px; padding:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(239,68,68,0.2); padding-bottom:6px; margin-bottom:8px;">
                        <span class="text-bold text-red font-mono" style="font-size:11px;">🔴 BEAR THESIS (WHY HESITATE / DOWNSIDE RISKS)</span>
                        <span class="status-pill danger">THREATS</span>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px; font-size:10.5px;">
                        ${bears.map((b, idx) => `
                            <div>
                                <div class="text-bold text-red">${idx + 1}. ${b.title}</div>
                                <div class="text-dim" style="margin-top:2px;">${b.desc}</div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            </div>

            <!-- "What Changed?" Sell Checklist Matrix -->
            <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-amber font-mono" style="font-size:11px;">⚠️ "WHAT CHANGED?" 5-POINT SELL SIGNAL CHECKLIST</span>
                    <span class="text-dim" style="font-size:10px;">Monitor key structural deterioration triggers</span>
                </div>
                <table class="macro-table" style="font-size:10.5px; width:100%;">
                    <thead>
                        <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                            <th style="text-align:left;">Sell Trigger Category</th>
                            <th style="text-align:left;">Deterioration Threshold / Test</th>
                            <th>Current Status</th>
                            <th>Action Required</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sellChecklist.map(s => `
                            <tr>
                                <td style="text-align:left;" class="text-bold text-cyan">${s.trigger}</td>
                                <td style="text-align:left;" class="text-dim">${s.condition}</td>
                                <td>
                                    <span class="status-pill ${s.triggered ? 'danger' : 'live'}" style="font-size:9px;">
                                        ${s.status}
                                    </span>
                                </td>
                                <td style="font-size:10px;" class="${s.triggered ? 'text-red text-bold' : 'text-dim'}">
                                    ${s.triggered ? '🚨 REVIEW POSITION FOR REDUCTION' : '✅ HOLD (Thesis Intact)'}
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    /* ======================================================
       4. ETF & MUTUAL FUND DEEP-DIVE
       ====================================================== */
    async loadEtfBreakdown() {
        const container = document.getElementById("bufEtfContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Loading ETF &amp; Mutual Fund Portfolio Holdings, Sector Weights &amp; Expense Ratio for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getEtfBreakdown(this.currentSymbol);
            this.cachedEtf = data;
            this.renderEtfBreakdown(data);
        } catch (e) {
            console.error("ETF breakdown error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load ETF breakdown: ${e.message}</div>`;
        }
    }

    renderEtfBreakdown(data) {
        const container = document.getElementById("bufEtfContent");
        if (!container) return;

        const holdings = data.topHoldings || [];
        const sectors = data.sectorBreakdown || {};

        const fmtUsd = (n) => {
            if (!n || isNaN(n)) return "$0";
            if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
            return `$${n.toLocaleString()}`;
        };

        container.innerHTML = `
            <!-- ETF Header Overview -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:14px;">
                <div class="debt-kpi-card" style="border-left:3px solid var(--accent-cyan);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">FUND CLASSIFICATION</div>
                    <div class="text-bold text-cyan" style="font-size:13px; margin-top:3px;">${data.category || 'Large Cap US Equity'}</div>
                    <div class="text-dim" style="font-size:10px; margin-top:2px;">Issuer: ${data.issuer || 'State Street / Vanguard'}</div>
                </div>

                <div class="debt-kpi-card" style="border-left:3px solid var(--accent-green);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">EXPENSE RATIO &amp; FEE DRAG</div>
                    <div class="text-bold text-green font-mono" style="font-size:16px;">${data.expenseRatio || 0.09}%</div>
                    <div class="text-dim" style="font-size:10px;">Low cost: $${(data.expenseRatio * 10).toFixed(2)}/yr per $10k invested</div>
                </div>

                <div class="debt-kpi-card" style="border-left:3px solid var(--accent-purple);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">TOTAL ASSETS UNDER MGMT (AUM)</div>
                    <div class="text-bold text-purple font-mono" style="font-size:16px;">${fmtUsd(data.aumUsd)}</div>
                    <div class="text-dim" style="font-size:10px;">High liquidity index benchmark</div>
                </div>

                <div class="debt-kpi-card" style="border-left:3px solid var(--accent-amber);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">TRAILING DIVIDEND YIELD</div>
                    <div class="text-bold text-amber font-mono" style="font-size:16px;">${data.dividendYield || 1.25}%</div>
                    <div class="text-dim" style="font-size:10px;">Beta vs SPX: ${data.beta || 1.0}</div>
                </div>
            </div>

            <!-- Split: Top 10 Holdings Table vs Sector Allocation -->
            <div style="display:grid; grid-template-columns: 2fr 1.2fr; gap:12px; margin-bottom:12px;">
                <!-- Top 10 Holdings -->
                <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:10px;">
                    <div class="text-bold font-mono text-cyan" style="font-size:11px; margin-bottom:6px;">
                        TOP 10 UNDERLYING PORTFOLIO HOLDINGS
                    </div>
                    <table class="macro-table" style="font-size:10px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                                <th>Ticker</th>
                                <th style="text-align:left;">Company</th>
                                <th>Weight %</th>
                                <th>Sector</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${holdings.map(h => `
                                <tr onclick="window.terminalApp.setSymbol('${h.symbol}'); window.terminalApp.buffettController.openLibrary('buffett', '${h.symbol}');" style="cursor:pointer;" title="Click to view full Buffett Scorecard for ${h.symbol}">
                                    <td class="text-bold text-amber font-mono">${h.symbol}</td>
                                    <td style="text-align:left;">${h.name}</td>
                                    <td class="text-bold text-green font-mono">${h.weightPct}%</td>
                                    <td class="text-dim">${h.sector}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <!-- Sector Breakdown -->
                <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:10px;">
                    <div class="text-bold font-mono text-amber" style="font-size:11px; margin-bottom:6px;">
                        SECTOR ALLOCATION WEIGHTS
                    </div>
                    <div style="display:flex; flex-direction:column; gap:6px; font-size:10px;">
                        ${Object.entries(sectors).map(([sec, wt]) => `
                            <div>
                                <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
                                    <span class="text-dim">${sec}</span>
                                    <span class="font-mono text-bold">${wt}%</span>
                                </div>
                                <div style="width:100%; height:4px; background:rgba(255,255,255,0.06); border-radius:2px; overflow:hidden;">
                                    <div style="width:${wt}%; height:100%; background:var(--accent-cyan);"></div>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            </div>
        `;
    }

    /* ======================================================
       5. 1-CLICK BROKER EXECUTION HANDOFF
       ====================================================== */
    async renderBrokerTrade() {
        const container = document.getElementById("brokerTradeCardsContainer");
        const symEl = document.getElementById("tradeSymbolTag");
        if (symEl) symEl.textContent = this.currentSymbol;
        if (!container) return;

        container.innerHTML = `<div style="text-align:center; padding:30px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Generating 1-Click Secure Brokerage Routing Links for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getBrokerHandoff(this.currentSymbol);
            const brokers = data.brokers || [];

            container.innerHTML = `
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:12px;">
                    ${brokers.map(b => `
                        <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-card); border-radius:6px; padding:14px; display:flex; flex-direction:column; justify-content:space-between;">
                            <div>
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                                    <div style="font-size:16px; font-weight:800; display:flex; align-items:center; gap:6px;">
                                        <span>${b.icon}</span>
                                        <span>${b.broker}</span>
                                    </div>
                                    <span class="status-pill live" style="font-size:8.5px; border-color:${b.color}; color:${b.color};">
                                        ${b.badge || '1-CLICK'}
                                    </span>
                                </div>
                                <div class="text-dim" style="font-size:10px; margin-bottom:4px;">${b.category}</div>
                                <div style="font-size:11px; color:var(--text-secondary); margin-bottom:12px;">${b.description}</div>
                            </div>
                            
                            <div style="display:flex; gap:6px;">
                                <a href="${b.url}" target="_blank" rel="noopener noreferrer" class="fkey-btn active" style="flex:1; text-align:center; text-decoration:none; padding:8px 0; font-weight:800; font-size:11px; background:${b.color}; color:#fff; border-color:${b.color}; display:flex; justify-content:center; align-items:center; gap:4px;">
                                    <span>Execute on ${b.broker}</span>
                                    <span>↗</span>
                                </a>
                                <button onclick="navigator.clipboard.writeText('${this.currentSymbol}'); this.textContent='✓ COPIED'; setTimeout(() => this.textContent='COPY', 1500);" class="fkey-btn" style="padding:0 10px; font-size:9.5px;" title="Copy ticker to clipboard">
                                    COPY
                                </button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        } catch (e) {
            console.error("Broker trade handoff error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load broker links: ${e.message}</div>`;
        }
    }
}

// Global Export
window.BuffettLibraryController = BuffettLibraryController;
