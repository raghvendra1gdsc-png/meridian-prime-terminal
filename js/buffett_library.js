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
        const tabs = ["buffett", "analysts", "radar", "dcf", "leadership", "thesis", "etf"];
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
        } else if (tab === "analysts") {
            await this.loadAnalystConsensus();
        } else if (tab === "radar") {
            await this.loadFactorRadar();
        } else if (tab === "dcf") {
            await this.loadInteractiveDcf();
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
       6. WALL STREET ANALYSTS & TARGET PRICE CORRIDOR (ANR)
       ====================================================== */
    async loadAnalystConsensus() {
        const container = document.getElementById("bufAnalystsContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Fetching Wall Street Analyst Ratings, Consensus Targets &amp; Upgrades for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getAnalystConsensus(this.currentSymbol);
            this.renderAnalystConsensus(data);
        } catch (e) {
            console.error("Analyst load error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load analyst consensus: ${e.message}</div>`;
        }
    }

    renderAnalystConsensus(data) {
        const container = document.getElementById("bufAnalystsContent");
        if (!container) return;

        const corridor = data.targetCorridor || {};
        const ratings = data.ratingsBreakdown || {};
        const upgrades = data.upgradesDowngrades || [];
        const curPrice = data.currentPrice || 225.0;

        const total = ratings.totalAnalysts || 35;
        const sbPct = ((ratings.strongBuy || 0) / total) * 100;
        const bPct = ((ratings.buy || 0) / total) * 100;
        const hPct = ((ratings.hold || 0) / total) * 100;
        const uPct = ((ratings.underperform || 0) / total) * 100;
        const sPct = ((ratings.sell || 0) / total) * 100;

        container.innerHTML = `
            <!-- Top Target Corridor Grid -->
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:14px;">
                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-green);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">STREET CONSENSUS MEAN TARGET</div>
                    <div class="text-bold text-green font-mono" style="font-size:18px; margin-top:3px;">$${corridor.targetMean?.toFixed(2) || '---.--'}</div>
                    <div class="text-dim" style="font-size:10px;">Implied Upside: <span class="text-bold text-green">${corridor.upsidePct >= 0 ? '+' : ''}${corridor.upsidePct || 0}%</span></div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid #00e5ff;">
                    <div class="text-dim font-mono" style="font-size:9.5px;">STREET HIGH TARGET (BULL CASE)</div>
                    <div class="text-bold font-mono" style="font-size:18px; margin-top:3px; color:#00e5ff;">$${corridor.targetHigh?.toFixed(2) || '---.--'}</div>
                    <div class="text-dim" style="font-size:10px;">Max Upside: <span class="text-bold" style="color:#00e5ff;">+${corridor.maxUpsidePct || 0}%</span></div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-red);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">STREET LOW TARGET (BEAR CASE)</div>
                    <div class="text-bold text-red font-mono" style="font-size:18px; margin-top:3px;">$${corridor.targetLow?.toFixed(2) || '---.--'}</div>
                    <div class="text-dim" style="font-size:10px;">Downside Risk: <span class="text-bold text-red">${corridor.downsidePct || 0}%</span></div>
                </div>

                <div class="debt-kpi-card" style="border-left: 3px solid var(--accent-amber);">
                    <div class="text-dim font-mono" style="font-size:9.5px;">WALL STREET CONSENSUS</div>
                    <div class="text-bold text-amber font-mono" style="font-size:18px; margin-top:3px;">${ratings.consensusVerdict || 'BUY'}</div>
                    <div class="text-dim" style="font-size:10px;">${ratings.buyPct || 80}% Bullish Recommendations</div>
                </div>
            </div>

            <!-- Visual Breakdown Bar -->
            <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:4px; padding:12px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span class="text-bold text-cyan font-mono" style="font-size:11px;">RECOMMENDATION DISTRIBUTION (${total} ANALYSTS COVERING)</span>
                    <span class="status-pill live">${ratings.buyPct}% BUY RATINGS</span>
                </div>
                
                <div style="height:18px; width:100%; display:flex; border-radius:3px; overflow:hidden; margin-bottom:10px; border:1px solid rgba(255,255,255,0.1);">
                    <div style="width:${sbPct}%; background:#00e676;" title="Strong Buy: ${ratings.strongBuy}"></div>
                    <div style="width:${bPct}%; background:#29b6f6;" title="Buy: ${ratings.buy}"></div>
                    <div style="width:${hPct}%; background:#ffb74d;" title="Hold: ${ratings.hold}"></div>
                    <div style="width:${uPct}%; background:#ff7043;" title="Underperform: ${ratings.underperform}"></div>
                    <div style="width:${sPct}%; background:#ff5252;" title="Sell: ${ratings.sell}"></div>
                </div>

                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; font-size:10px;">
                    <div style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:8px; height:8px; background:#00e676; border-radius:2px;"></span> Strong Buy: <span class="text-bold">${ratings.strongBuy || 0}</span></div>
                    <div style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:8px; height:8px; background:#29b6f6; border-radius:2px;"></span> Buy: <span class="text-bold">${ratings.buy || 0}</span></div>
                    <div style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:8px; height:8px; background:#ffb74d; border-radius:2px;"></span> Hold: <span class="text-bold">${ratings.hold || 0}</span></div>
                    <div style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:8px; height:8px; background:#ff7043; border-radius:2px;"></span> Underperform: <span class="text-bold">${ratings.underperform || 0}</span></div>
                    <div style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:8px; height:8px; background:#ff5252; border-radius:2px;"></span> Sell: <span class="text-bold">${ratings.sell || 0}</span></div>
                </div>
            </div>

            <!-- Investment Bank Upgrades & Downgrades Log -->
            <div style="background:rgba(0,0,0,0.25); border:1px solid var(--border-card); border-radius:4px; padding:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:8px;">
                    <span class="text-bold text-amber font-mono" style="font-size:11px;">🏛️ RECENT WALL STREET BROKERAGE ACTIONS &amp; TARGET ADJUSTMENTS</span>
                    <span class="status-pill amber">SELL-SIDE RESEARCH</span>
                </div>
                <div style="overflow-x:auto;">
                    <table class="macro-table" style="font-size:10.5px; width:100%;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); text-align:left;">
                                <th>Date</th>
                                <th>Investment Firm</th>
                                <th>Research Action</th>
                                <th>Prior Rating</th>
                                <th>New Rating</th>
                                <th>Target Price ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${upgrades.map(u => `
                                <tr>
                                    <td class="font-mono text-dim">${u.date}</td>
                                    <td class="text-bold text-cyan">${u.firm}</td>
                                    <td><span class="status-pill ${u.action.includes('Upgraded') || u.action.includes('Raised') ? 'live' : 'cyan'}" style="font-size:8.5px;">${u.action}</span></td>
                                    <td class="text-dim">${u.fromRating}</td>
                                    <td class="text-bold text-amber">${u.toRating}</td>
                                    <td class="font-mono text-bold text-green">$${u.target?.toFixed(2) || '---.--'}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    /* ======================================================
       7. 6-DIMENSIONAL FACTOR RADAR SPIDER CHART (RADAR)
       ====================================================== */
    async loadFactorRadar() {
        const container = document.getElementById("bufRadarContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Computing 6-Dimensional Institutional Factor Scores for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getFactorRadar(this.currentSymbol);
            this.renderFactorRadar(data);
        } catch (e) {
            console.error("Factor radar error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load factor radar: ${e.message}</div>`;
        }
    }

    renderFactorRadar(data) {
        const container = document.getElementById("bufRadarContent");
        if (!container) return;

        const factors = data.factors || [];
        const score = data.overallFactorScore || 80.0;
        const verdict = data.overallVerdict || "TOP DECILE COMPOUNDER";

        container.innerHTML = `
            <div style="display:grid; grid-template-columns: minmax(300px, 1fr) minmax(360px, 1.2fr); gap:16px; align-items:center;">
                <!-- Canvas Spider Chart Column -->
                <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-card); border-radius:6px; padding:16px; text-align:center;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <span class="text-bold text-cyan font-mono" style="font-size:11px;">6-FACTOR SPIDER RADAR</span>
                        <span class="status-pill live" style="font-size:9px;">SCORE: ${score}/100</span>
                    </div>
                    <canvas id="factorRadarCanvas" width="340" height="300" style="max-width:100%; height:auto; display:inline-block;"></canvas>
                    <div class="text-dim" style="font-size:9.5px; margin-top:8px;">Concentric rings: 20, 40, 60, 80, 100 percentiles. Benchmark = 50.</div>
                </div>

                <!-- Factor Scorecards Column -->
                <div>
                    <div style="background:rgba(0,0,0,0.25); border:1px solid var(--border-card); border-radius:6px; padding:12px; margin-bottom:10px;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <span class="text-bold text-amber font-mono" style="font-size:12px;">QUANT FACTOR PROFILE: ${this.currentSymbol}</span>
                            <span class="status-pill live">${verdict}</span>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px;">
                        ${factors.map(f => `
                            <div style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); border-radius:4px; padding:8px 12px; display:flex; justify-content:space-between; align-items:center;">
                                <div style="flex:1;">
                                    <div style="display:flex; align-items:center; gap:6px;">
                                        <span class="text-bold" style="font-size:11px; color:var(--text-primary);">${f.factor}</span>
                                        <span class="status-pill ${f.score >= 80 ? 'live' : (f.score >= 60 ? 'cyan' : 'amber')}" style="font-size:8px;">Grade: ${f.grade}</span>
                                    </div>
                                    <div class="text-dim" style="font-size:9.5px; margin-top:2px;">${f.description}</div>
                                </div>
                                <div style="text-align:right; margin-left:12px;">
                                    <div class="font-mono text-bold ${f.score >= 80 ? 'text-green' : (f.score >= 60 ? 'text-cyan' : 'text-amber')}" style="font-size:15px;">${f.score}</div>
                                    <div class="text-dim" style="font-size:8.5px;">vs 50.0 bench</div>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            </div>
        `;

        // Render Canvas Radar Chart
        setTimeout(() => this.drawRadarSpiderChart("factorRadarCanvas", factors), 50);
    }

    drawRadarSpiderChart(canvasId, factors) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(cx, cy) - 36;
        const count = factors.length;

        ctx.clearRect(0, 0, w, h);

        // Draw concentric web rings
        const rings = [0.2, 0.4, 0.6, 0.8, 1.0];
        rings.forEach(r => {
            ctx.beginPath();
            for (let i = 0; i < count; i++) {
                const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
                const x = cx + Math.cos(angle) * (radius * r);
                const y = cy + Math.sin(angle) * (radius * r);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = r === 0.5 ? "rgba(255,255,255,0.2)" : "rgba(0, 229, 255, 0.12)";
            ctx.lineWidth = 1;
            ctx.stroke();
        });

        // Draw radial spokes and labels
        factors.forEach((f, i) => {
            const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x, y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
            ctx.stroke();

            // Label text position
            const lx = cx + Math.cos(angle) * (radius + 20);
            const ly = cy + Math.sin(angle) * (radius + 20);
            ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(f.factor.split("/")[0].trim().substring(0, 10), lx, ly);
        });

        // Draw Factor Polygon Area
        ctx.beginPath();
        factors.forEach((f, i) => {
            const valRatio = Math.max(0.1, Math.min(1.0, f.score / 100));
            const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
            const x = cx + Math.cos(angle) * (radius * valRatio);
            const y = cy + Math.sin(angle) * (radius * valRatio);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = "rgba(0, 229, 255, 0.25)";
        ctx.fill();
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw Data Vertex Points
        factors.forEach((f, i) => {
            const valRatio = Math.max(0.1, Math.min(1.0, f.score / 100));
            const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
            const x = cx + Math.cos(angle) * (radius * valRatio);
            const y = cy + Math.sin(angle) * (radius * valRatio);

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = "#ffb74d";
            ctx.fill();
            ctx.strokeStyle = "#000";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }

    /* ======================================================
       8. INTERACTIVE DCF SENSITIVITY GRID (DCF / VAL)
       ====================================================== */
    async loadInteractiveDcf() {
        const container = document.getElementById("bufDcfContent");
        if (!container) return;
        container.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <div class="live-dot" style="display:inline-block; margin-right:8px;"></div>
            Generating Interactive 5x5 DCF Valuation Sensitivity Matrix for ${this.currentSymbol}...
        </div>`;

        try {
            const data = await window.apiClient.getDcfMatrix(this.currentSymbol, 8.5, 8.0);
            this.renderInteractiveDcf(data);
        } catch (e) {
            console.error("DCF matrix error:", e);
            container.innerHTML = `<div style="color:var(--accent-red); padding:20px;">Failed to load DCF matrix: ${e.message}</div>`;
        }
    }

    renderInteractiveDcf(data) {
        const container = document.getElementById("bufDcfContent");
        if (!container) return;

        const matrix = data.matrix || [];
        const waccHeaders = data.waccHeaders || [7.0, 7.8, 8.5, 9.3, 10.0];
        const growthHeaders = data.growthHeaders || [2.0, 2.5, 3.0, 3.5, 4.0];
        const curPrice = data.currentPrice || 225.0;

        container.innerHTML = `
            <!-- Slider Controls Panel -->
            <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-card); border-radius:6px; padding:14px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px; margin-bottom:12px;">
                    <span class="text-bold text-amber font-mono" style="font-size:11px;">🧮 INTERACTIVE VALUATION CONTROLS (REAL-TIME RECALCULATION)</span>
                    <span class="text-dim font-mono" style="font-size:10px;">MARKET PRICE: <span class="text-bold text-cyan">$${curPrice}</span></span>
                </div>

                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:14px; font-size:11px;">
                    <div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                            <span class="text-dim">Discount Rate (WACC Hurdle):</span>
                            <span id="sliderWaccVal" class="text-bold font-mono text-cyan">8.5%</span>
                        </div>
                        <input type="range" id="dcfSliderWacc" min="5.0" max="15.0" step="0.5" value="8.5" style="width:100%; accent-color:var(--accent-cyan);" oninput="window.terminalApp.buffettController.updateInteractiveDcfGrid()">
                    </div>

                    <div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                            <span class="text-dim">5-Year Growth CAGR (%):</span>
                            <span id="sliderGrowthVal" class="text-bold font-mono text-green">8.0%</span>
                        </div>
                        <input type="range" id="dcfSliderGrowth" min="0.0" max="25.0" step="0.5" value="8.0" style="width:100%; accent-color:var(--accent-green);" oninput="window.terminalApp.buffettController.updateInteractiveDcfGrid()">
                    </div>

                    <div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                            <span class="text-dim">Base Free Cash Flow (Anchor):</span>
                            <span class="text-bold font-mono text-amber">$90.0B</span>
                        </div>
                        <div class="text-dim" style="font-size:9.5px; margin-top:6px;">Normalized LTM Owner Earnings / FCF</div>
                    </div>
                </div>
            </div>

            <!-- 5x5 Sensitivity Grid -->
            <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:6px; padding:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <span class="text-bold text-cyan font-mono" style="font-size:11px;">5x5 SENSITIVITY MATRIX (WACC vs TERMINAL GROWTH RATE)</span>
                    <span class="status-pill purple">FAIR VALUE PER SHARE ($)</span>
                </div>

                <div id="dcfGridTableWrapper" style="overflow-x:auto;">
                    <table class="macro-table" style="font-size:11px; width:100%; text-align:center;">
                        <thead>
                            <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                                <th style="text-align:left;">WACC \\ Term. Growth</th>
                                ${growthHeaders.map(g => `<th>${g.toFixed(1)}%</th>`).join("")}
                            </tr>
                        </thead>
                        <tbody>
                            ${matrix.map(row => `
                                <tr>
                                    <td style="text-align:left;" class="font-mono text-bold text-amber">${row[0]?.wacc?.toFixed(1)}% WACC</td>
                                    ${row.map(cell => `
                                        <td style="background:${cell.upsidePct >= 15 ? 'rgba(0, 230, 118, 0.15)' : (cell.upsidePct <= -15 ? 'rgba(255, 82, 82, 0.15)' : 'rgba(255, 255, 255, 0.03)')};">
                                            <div class="font-mono text-bold ${cell.upsidePct >= 15 ? 'text-green' : (cell.upsidePct <= -15 ? 'text-red' : 'text-cyan')}">
                                                $${cell.fairValue}
                                            </div>
                                            <div class="text-dim" style="font-size:8.5px;">${cell.upsidePct >= 0 ? '+' : ''}${cell.upsidePct}%</div>
                                        </td>
                                    `).join("")}
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
                <div style="display:flex; justify-content:space-between; margin-top:10px; font-size:9.5px; color:var(--text-dim);">
                    <span>🟢 Green Cells: Undervalued (&gt; +15% Margin of Safety)</span>
                    <span>⚪ Neutral: Fair Value (±15%)</span>
                    <span>🔴 Red Cells: Overvalued (&lt; -15% Risk)</span>
                </div>
            </div>
        `;
    }

    async updateInteractiveDcfGrid() {
        const waccSlider = document.getElementById("dcfSliderWacc");
        const growthSlider = document.getElementById("dcfSliderGrowth");
        const waccVal = document.getElementById("sliderWaccVal");
        const growthVal = document.getElementById("sliderGrowthVal");

        if (!waccSlider || !growthSlider) return;

        const w = parseFloat(waccSlider.value);
        const g = parseFloat(growthSlider.value);

        if (waccVal) waccVal.textContent = `${w.toFixed(1)}%`;
        if (growthVal) growthVal.textContent = `${g.toFixed(1)}%`;

        try {
            const data = await window.apiClient.getDcfMatrix(this.currentSymbol, w, g);
            this.renderInteractiveDcf(data);
        } catch (e) {
            console.error("DCF update error:", e);
        }
    }

    /* ======================================================
       9. BLOOMBERG AI VOICE EXECUTIVE BRIEFING (BRIEF <GO>)
       ====================================================== */
    playVoiceBriefing(symbol = null) {
        const sym = (symbol || this.currentSymbol || "AAPL").toUpperCase();
        if (!('speechSynthesis' in window)) {
            alert("Web Speech API audio synthesis is not supported on this browser.");
            return;
        }

        // Cancel previous speech if speaking
        window.speechSynthesis.cancel();

        const script = `Good day. This is the Meridian Prime executive intelligence briefing for ${sym}. ` +
            `${sym} is currently rated as a Wide Moat compounder with superior return on invested capital exceeding cost of capital. ` +
            `Wall Street sell-side consensus maintains a Strong Buy rating with positive target price expansion. ` +
            `Institutional superinvestors and corporate insiders retain high equity skin in the game. ` +
            `End of briefing for ${sym}.`;

        const utter = new SpeechSynthesisUtterance(script);
        utter.rate = 1.05;
        utter.pitch = 0.95;

        // Try to pick a crisp English voice
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Daniel")));
        if (preferred) utter.voice = preferred;

        window.speechSynthesis.speak(utter);

        // Toast feedback
        if (window.terminalApp && window.terminalApp.showToast) {
            window.terminalApp.showToast(`🎙️ Audio Briefing playing for ${sym}...`, "info");
        } else {
            console.log(`[Audio Briefing] Playing for ${sym}`);
        }
    }

    /* ======================================================
       10. 1-CLICK INSTITUTIONAL PDF MEMO / PRINT (PDF <GO>)
       ====================================================== */
    generatePdfMemo(symbol = null) {
        const sym = (symbol || this.currentSymbol || "AAPL").toUpperCase();
        this.openLibrary("buffett", sym);
        setTimeout(() => {
            window.print();
        }, 600);
    }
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
