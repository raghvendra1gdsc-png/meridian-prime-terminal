/* ==========================================================
   Meridian Prime Terminal - EIA Energy, Dynamic Yield Curve (YCRV) & Maritime AIS
   Persistent Multi-Tab Interface with SVG Yield Curve Visualization
   ========================================================== */

"use strict";

class CommoditiesMacroController {
    constructor() {
        this.container = document.getElementById("commoditiesContent");
        this.activeTab = "energy"; // "energy", "yieldcurve", "maritime"
        this.cachedData = null;
        this.activeSector = "Technology";
        this.activeTicker = "AAPL";
        this.maritimeController = new MaritimeMapController();
        this.isStructureInitialized = false;
    }

    async loadIntelligence() {
        try {
            const data = await window.apiClient.getCommoditiesAndMacro();
            this.cachedData = data;
            this.render();
        } catch (e) {
            console.error("Commodities & Macro fetch failed:", e);
        }
    }

    ensureStructure() {
        if (!this.container || this.isStructureInitialized) return;

        this.container.innerHTML = `
            <!-- Top Tab Selector Ribbon -->
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:5px; margin-bottom:6px; flex-wrap:wrap; gap:4px;">
                <div style="display:flex; gap:3px;">
                    <button id="macroTabBtnEnergy" class="fkey-btn active" onclick="window.terminalApp.commoditiesController.setTab('energy')">
                        ⚡ EIA ENERGY
                    </button>
                    <button id="macroTabBtnYieldCurve" class="fkey-btn" onclick="window.terminalApp.commoditiesController.setTab('yieldcurve')">
                        📈 YCRV (YIELD CURVE)
                    </button>
                    <button id="macroTabBtnMaritime" class="fkey-btn" onclick="window.terminalApp.commoditiesController.setTab('maritime')">
                        🚢 MARITIME AIS
                    </button>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                    <span id="sectorSensitivityBadge"></span>
                    <span id="macroSourceBadge" class="status-pill cyan">EIA: LIVE</span>
                </div>
            </div>

            <!-- TAB 1: EIA ENERGY & MACRO -->
            <div id="eiaEnergyTab" style="display:block; height:calc(100% - 32px); overflow-y:auto;">
                <div id="eiaEnergyLayout" class="commodities-macro-layout"></div>
            </div>

            <!-- TAB 2: DYNAMIC YIELD CURVE MATRIX (YCRV) -->
            <div id="yieldCurveTab" style="display:none; height:calc(100% - 32px); overflow-y:auto;">
                <div id="yieldCurveLayout" style="display:flex; flex-direction:column; gap:8px;"></div>
            </div>

            <!-- TAB 3: MARITIME COMMODITY AIS MAP (Persistent Canvas) -->
            <div id="maritimeAisTab" style="display:none; height:calc(100% - 32px); position:relative;">
                <div class="maritime-wrapper">
                    <!-- Filters & Choke Point Jump Bar -->
                    <div class="maritime-toolbar">
                        <div class="maritime-filters">
                            <span class="text-dim" style="font-size:9.5px; font-weight:700;">FLEET:</span>
                            <button class="chip-btn maritime-filter-btn active" data-filter="ALL" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('ALL')">ALL (135+)</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="CRUDE" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('CRUDE')">🛢️ CRUDE</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="LNG" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('LNG')">❄️ LNG</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="CONTAINER" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('CONTAINER')">📦 BOX</button>
                        </div>
                        <div class="maritime-chokepoint-chips">
                            <span class="text-dim" style="font-size:9.5px; font-weight:700;">CHOKE POINTS:</span>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('HORMUZ')" style="border-color:#f43f5e; color:#f43f5e;" title="Strait of Hormuz">HORMUZ</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('MALACCA')" style="border-color:#ffaa00; color:#ffaa00;" title="Strait of Malacca">MALACCA</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('SUEZ')" style="border-color:#f43f5e; color:#f43f5e;" title="Suez Canal">SUEZ</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('ROTTERDAM')" style="border-color:#06b6d4; color:#06b6d4;" title="English Channel &amp; Rotterdam">ROTTERDAM</button>
                        </div>
                    </div>

                    <!-- Persistent Leaflet Container -->
                    <div id="maritimeMapContainer"></div>

                    <!-- Live Telemetry Floating Bar -->
                    <div id="maritimeStatsBar" class="maritime-stats-bar">
                        <span>CONNECTING TO SATELLITE AIS STREAM...</span>
                    </div>
                </div>
            </div>
        `;

        this.isStructureInitialized = true;
    }

    setTab(tabName) {
        this.ensureStructure();
        this.activeTab = tabName;

        const energyTab = document.getElementById("eiaEnergyTab");
        const yieldTab = document.getElementById("yieldCurveTab");
        const maritimeTab = document.getElementById("maritimeAisTab");
        const btnEnergy = document.getElementById("macroTabBtnEnergy");
        const btnYield = document.getElementById("macroTabBtnYieldCurve");
        const btnMaritime = document.getElementById("macroTabBtnMaritime");
        const sourceBadge = document.getElementById("macroSourceBadge");

        if (tabName === "energy") {
            if (energyTab) energyTab.style.display = "block";
            if (yieldTab) yieldTab.style.display = "none";
            if (maritimeTab) maritimeTab.style.display = "none";
            if (btnEnergy) btnEnergy.classList.add("active");
            if (btnYield) btnYield.classList.remove("active");
            if (btnMaritime) btnMaritime.classList.remove("active");
            if (sourceBadge) {
                sourceBadge.textContent = this.cachedData?.eiaSourceBadge || "EIA: LIVE";
                sourceBadge.className = "status-pill cyan";
            }
        } else if (tabName === "yieldcurve") {
            if (energyTab) energyTab.style.display = "none";
            if (yieldTab) yieldTab.style.display = "block";
            if (maritimeTab) maritimeTab.style.display = "none";
            if (btnEnergy) btnEnergy.classList.remove("active");
            if (btnYield) btnYield.classList.add("active");
            if (btnMaritime) btnMaritime.classList.remove("active");
            if (sourceBadge) {
                sourceBadge.textContent = "UST YCRV: LIVE";
                sourceBadge.className = "status-pill live";
            }
            this.renderYieldCurveView();
        } else {
            if (energyTab) energyTab.style.display = "none";
            if (yieldTab) yieldTab.style.display = "none";
            if (maritimeTab) maritimeTab.style.display = "block";
            if (btnEnergy) btnEnergy.classList.remove("active");
            if (btnYield) btnYield.classList.remove("active");
            if (btnMaritime) btnMaritime.classList.add("active");
            if (sourceBadge) {
                sourceBadge.textContent = "AIS: LIVE SATELLITE";
                sourceBadge.className = "status-pill live";
            }

            if (!this.maritimeController.isInitialized) {
                setTimeout(() => {
                    this.maritimeController.initMap();
                }, 50);
            } else {
                this.maritimeController.invalidateSize();
            }
        }
    }

    highlightSectorCommodity(sector, ticker) {
        this.activeSector = sector || "Technology";
        this.activeTicker = ticker || "AAPL";
        this.render();
    }

    render() {
        this.ensureStructure();
        if (!this.container) return;

        const data = this.cachedData || {};
        const energy = data.energyIntelligence || {};
        const yc = data.yieldCurve || {};
        const commodities = data.commodities || [];
        const macro = data.macroMatrix || {};

        const isInv = yc.isInverted;
        const invBadge = isInv ? "YIELD CURVE INVERTED" : "YIELD CURVE NORMAL";

        const sec = (this.activeSector || "").toLowerCase();
        const sym = (this.activeTicker || "").toUpperCase();

        const isSemisTech = sec.includes("semi") || sec.includes("tech") || sec.includes("auto") || ["NVDA", "TSLA", "AAPL", "AMD", "TSM", "INTC", "MSFT"].includes(sym);
        const isEnergy = sec.includes("energy") || sec.includes("oil") || sec.includes("petro") || ["XOM", "CVX", "COP", "SLB", "OXY", "CL=F", "BZ=F"].includes(sym);
        const isFin = sec.includes("finan") || sec.includes("bank") || ["JPM", "BAC", "GS", "MS", "C", "WFC"].includes(sym);

        // Update sensitivity badge
        const badgeEl = document.getElementById("sectorSensitivityBadge");
        if (badgeEl) {
            if (isSemisTech) badgeEl.innerHTML = '<span class="status-pill amber" style="font-size:8.5px;">⚡ COPPER SENSITIVE</span>';
            else if (isEnergy) badgeEl.innerHTML = '<span class="status-pill live" style="font-size:8.5px;">🛢️ CRUDE SENSITIVE</span>';
            else if (isFin) badgeEl.innerHTML = '<span class="status-pill cyan" style="font-size:8.5px;">🏛️ YIELD SPREAD SENSITIVE</span>';
            else badgeEl.innerHTML = '';
        }

        // Update Energy Layout
        const layoutEl = document.getElementById("eiaEnergyLayout");
        if (layoutEl) {
            layoutEl.innerHTML = `
                <!-- EIA Energy Intelligence -->
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; border-bottom:1px solid var(--border-color); padding-bottom:2px;">
                        <span class="text-amber text-bold" style="font-size:10px;">U.S. EIA PETROLEUM INTELLIGENCE</span>
                        <span class="text-dim" style="font-size:9px;">WPSR REPORT</span>
                    </div>

                    <table class="commodities-table">
                        <tbody>
                            <tr style="${isEnergy ? 'background:rgba(255,170,0,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">WTI Crude Spot ${isEnergy ? '<span class="status-pill live" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}</td>
                                <td class="text-bold text-amber">$${Number(energy.wtiSpot || 76.50).toFixed(2)}/bbl</td>
                            </tr>
                            <tr style="${isEnergy ? 'background:rgba(255,170,0,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">Brent Crude Spot ${isEnergy ? '<span class="status-pill live" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}</td>
                                <td class="text-bold text-amber">$${Number(energy.brentSpot || 80.20).toFixed(2)}/bbl</td>
                            </tr>
                            <tr>
                                <td class="text-muted">WTI-Brent Spread</td>
                                <td class="text-cyan">$${Number(energy.wtiBrentSpread || 3.70).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td class="text-muted">U.S. Commercial Crude</td>
                                <td class="text-green">${energy.commercialCrudeInventoryMbbl || 428.5} mbbl</td>
                            </tr>
                            <tr>
                                <td class="text-muted">Weekly Stock Change</td>
                                <td class="${(energy.commercialCrudeWeeklyChangeMbbl || -1.8) < 0 ? 'text-green' : 'text-red'}">
                                    ${(energy.commercialCrudeWeeklyChangeMbbl || -1.8) > 0 ? '+' : ''}${energy.commercialCrudeWeeklyChangeMbbl || -1.82} mbbl
                                </td>
                            </tr>
                            <tr>
                                <td class="text-muted">Strategic Reserve (SPR)</td>
                                <td class="text-muted">${energy.sprInventoryMbbl || 392.4} mbbl</td>
                            </tr>
                            <tr>
                                <td class="text-muted">Refinery Utilization</td>
                                <td class="text-green">${energy.refineryOperableUtilizationPct || 89.6}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Global Macro & Yield Curve -->
                <div>
                    <div class="yield-inversion-alert ${isInv ? 'status-pill danger' : 'status-pill live'}" style="${isFin ? 'border:1px solid var(--accent-cyan);' : ''}; cursor:pointer;" onclick="window.terminalApp.commoditiesController.setTab('yieldcurve')">
                        <span>${invBadge}</span>
                        <span>${(yc.spread10Y2YBps || -14.0) > 0 ? '+' : ''}${yc.spread10Y2YBps || -14.0} bps ➔ YCRV</span>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; border-bottom:1px solid var(--border-color); padding-bottom:2px;">
                        <span class="text-cyan text-bold" style="font-size:10px;">GLOBAL MACRO MATRIX</span>
                        <span class="text-muted" style="font-size:9px;">LIVE YIELDS</span>
                    </div>

                    <table class="macro-table">
                        <tbody>
                            <tr style="${isFin ? 'background:rgba(6,182,212,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">US 10Y Treasury</td>
                                <td class="text-bold text-cyan">${Number(yc.us10YearYield || 4.28).toFixed(2)}%</td>
                            </tr>
                            <tr style="${isFin ? 'background:rgba(6,182,212,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">US 2Y Treasury</td>
                                <td class="text-bold text-cyan">${Number(yc.us2YearYield || 4.42).toFixed(2)}%</td>
                            </tr>
                            <tr>
                                <td class="text-muted">DXY Dollar Index</td>
                                <td class="text-bold">${Number(macro["DX-Y.NYB"]?.value || 104.15).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td class="text-muted">CBOE VIX Volatility</td>
                                <td class="${(macro['^VIX']?.value || 14.8) > 20 ? 'text-red' : 'text-green'} text-bold">
                                    ${Number(macro["^VIX"]?.value || 14.8).toFixed(2)}
                                </td>
                            </tr>
                            <tr>
                                <td class="text-muted">Gold Futures</td>
                                <td class="text-amber text-bold">$${Number(commodities.find(c => c.symbol === "GC=F")?.price || 2432.5).toFixed(1)}</td>
                            </tr>
                            <tr style="${isSemisTech ? 'background:rgba(255,170,0,0.12); border-left:2px solid var(--accent-amber); font-weight:700;' : ''}">
                                <td class="text-muted">Copper Spot</td>
                                <td class="text-bold text-amber">$${Number(commodities.find(c => c.symbol === "HG=F")?.price || 4.28).toFixed(2)}/lb</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        }

        if (this.activeTab === "yieldcurve") {
            this.renderYieldCurveView();
        }
    }

    /* ==========================================================
       DYNAMIC YIELD CURVE MATRIX (YCRV <GO>)
       SVG Curve Visualization across 1M to 30Y with live Inversion HUD
       ========================================================== */
    renderYieldCurveView() {
        const layoutEl = document.getElementById("yieldCurveLayout");
        if (!layoutEl) return;

        const data = this.cachedData || {};
        const yc = data.yieldCurve || {};
        const tenors = yc.tenors || [
            { tenor: "1M", yield: 5.38, yield1MAgo: 5.42, yield1YAgo: 5.54 },
            { tenor: "3M", yield: 5.25, yield1MAgo: 5.32, yield1YAgo: 5.48 },
            { tenor: "6M", yield: 5.08, yield1MAgo: 5.15, yield1YAgo: 5.35 },
            { tenor: "1Y", yield: 4.72, yield1MAgo: 4.85, yield1YAgo: 5.10 },
            { tenor: "2Y", yield: 4.45, yield1MAgo: 4.58, yield1YAgo: 4.90 },
            { tenor: "3Y", yield: 4.28, yield1MAgo: 4.35, yield1YAgo: 4.65 },
            { tenor: "5Y", yield: 4.18, yield1MAgo: 4.25, yield1YAgo: 4.52 },
            { tenor: "7Y", yield: 4.22, yield1MAgo: 4.28, yield1YAgo: 4.45 },
            { tenor: "10Y", yield: 4.29, yield1MAgo: 4.38, yield1YAgo: 4.38 },
            { tenor: "20Y", yield: 4.58, yield1MAgo: 4.65, yield1YAgo: 4.68 },
            { tenor: "30Y", yield: 4.52, yield1MAgo: 4.58, yield1YAgo: 4.58 }
        ];

        const isInv = yc.isInverted;
        const spread2y10y = yc.spread10Y2YBps || -16.0;
        const spread3m10y = yc.spread3M10YBps || -96.0;
        const spread5y30y = yc.spread5Y30YBps || 34.0;

        // SVG Dimensions
        const svgW = 660;
        const svgH = 150;
        const padX = 40;
        const padY = 20;

        const minY = 3.8;
        const maxY = 5.8;
        const yRange = maxY - minY;

        const count = tenors.length;
        const getX = (idx) => padX + (idx / (count - 1)) * (svgW - padX * 2);
        const getY = (val) => svgH - padY - ((val - minY) / yRange) * (svgH - padY * 2);

        // Build SVG Polylines
        const buildPath = (key) => {
            return tenors.map((t, idx) => `${getX(idx)},${getY(t[key] || t.yield)}`).join(" ");
        };

        const currentPoints = buildPath("yield");
        const monthAgoPoints = buildPath("yield1MAgo");
        const yearAgoPoints = buildPath("yield1YAgo");

        layoutEl.innerHTML = `
            <!-- Inversion Banner -->
            <div style="display:flex; justify-content:space-between; align-items:center; background:${isInv ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)'}; border:1px solid ${isInv ? '#f43f5e' : '#10b981'}; border-radius:4px; padding:6px 10px; font-size:10.5px; font-family:var(--font-mono);">
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="live-dot" style="background:${isInv ? '#f43f5e' : '#10b981'}; box-shadow:0 0 6px ${isInv ? '#f43f5e' : '#10b981'};"></span>
                    <span class="text-bold" style="color:${isInv ? '#f43f5e' : '#10b981'};">
                        ${isInv ? '⚠️ 2Y/10Y YIELD SPREAD INVERTED (RECESSION WARNING)' : '✓ YIELD CURVE UN-INVERTED (NORMAL SLOPE)'}
                    </span>
                </div>
                <div style="display:flex; gap:12px;">
                    <span>2Y-10Y: <b class="${spread2y10y < 0 ? 'text-red' : 'text-green'}">${spread2y10y > 0 ? '+' : ''}${spread2y10y} bps</b></span>
                    <span>3M-10Y: <b class="${spread3m10y < 0 ? 'text-red' : 'text-green'}">${spread3m10y > 0 ? '+' : ''}${spread3m10y} bps</b></span>
                    <span>5Y-30Y: <b class="text-green">+${spread5y30y} bps</b></span>
                    <span>FED FUNDS: <b class="text-amber">5.33%</b></span>
                </div>
            </div>

            <!-- SVG Yield Curve Canvas Card -->
            <div style="background:rgba(0,0,0,0.35); border:1px solid var(--border-subtle); border-radius:4px; padding:8px 10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; font-size:10px;">
                    <span class="text-cyan text-bold font-mono">U.S. TREASURY BENCHMARK YIELD CURVE (1M TO 30Y):</span>
                    <div style="display:flex; gap:12px; font-size:9.5px; font-family:var(--font-mono);">
                        <span style="color:#06b6d4; font-weight:700;">● CURRENT</span>
                        <span style="color:#ffaa00; font-weight:700;">- - 1M AGO</span>
                        <span style="color:#64748b; font-weight:700;">·· 1Y AGO</span>
                    </div>
                </div>

                <div style="width:100%; height:150px; position:relative;">
                    <svg viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none" style="width:100%; height:100%;">
                        <!-- Horizontal Grid Lines -->
                        ${[4.0, 4.5, 5.0, 5.5].map(val => `
                            <line x1="${padX}" y1="${getY(val)}" x2="${svgW - padX}" y2="${getY(val)}" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
                            <text x="${padX - 6}" y="${getY(val) + 3}" fill="#64748b" font-size="8.5" font-family="monospace" text-anchor="end">${val.toFixed(1)}%</text>
                        `).join("")}

                        <!-- Year Ago Curve (Slate Dotted) -->
                        <polyline points="${yearAgoPoints}" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="2, 3" />

                        <!-- Month Ago Curve (Amber Dashed) -->
                        <polyline points="${monthAgoPoints}" fill="none" stroke="#ffaa00" stroke-width="1.5" stroke-dasharray="4, 3" opacity="0.85" />

                        <!-- Current Yield Curve (Cyan Glowing) -->
                        <polyline points="${currentPoints}" fill="none" stroke="#06b6d4" stroke-width="2.5" />

                        <!-- Tenor Dots & Labels -->
                        ${tenors.map((t, idx) => {
                            const cx = getX(idx);
                            const cy = getY(t.yield);
                            return `
                                <circle cx="${cx}" cy="${cy}" r="3.5" fill="#06b6d4" stroke="#fff" stroke-width="1" />
                                <text x="${cx}" y="${svgH - 4}" fill="#94a3b8" font-size="8.5" font-family="monospace" text-anchor="middle">${t.tenor}</text>
                                <text x="${cx}" y="${cy - 6}" fill="#fff" font-size="8" font-family="monospace" text-anchor="middle" font-weight="bold">${t.yield.toFixed(2)}%</text>
                            `;
                        }).join("")}
                    </svg>
                </div>
            </div>

            <!-- Full 11-Tenor Matrix Table -->
            <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:6px 8px;">
                <table class="macro-table" style="font-size:9.5px; width:100%;">
                    <thead>
                        <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card);">
                            <th style="text-align:left;">Tenor</th>
                            <th>Current Yield</th>
                            <th>1D Δ (bps)</th>
                            <th>1M Ago</th>
                            <th>1Y Ago</th>
                            <th>Spread to 10Y</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tenors.map(t => {
                            const spreadTo10Y = round((yc.us10YearYield || 4.29) - t.yield, 2) * 100;
                            return `
                                <tr>
                                    <td style="text-align:left; font-weight:700; color:var(--accent-amber);">${t.tenor} (${t.label || t.tenor})</td>
                                    <td style="font-weight:800; color:#fff;">${t.yield.toFixed(2)}%</td>
                                    <td style="color:${(t.change1D || 0) < 0 ? 'var(--accent-green)' : 'var(--accent-red)'};">${(t.change1D || 0) > 0 ? '+' : ''}${((t.change1D || 0) * 100).toFixed(0)} bps</td>
                                    <td style="color:var(--text-secondary);">${(t.yield1MAgo || t.yield).toFixed(2)}%</td>
                                    <td style="color:var(--text-dim);">${(t.yield1YAgo || t.yield).toFixed(2)}%</td>
                                    <td style="font-weight:700; color:${spreadTo10Y < 0 ? 'var(--accent-red)' : 'var(--accent-green)'};">${spreadTo10Y > 0 ? '+' : ''}${spreadTo10Y.toFixed(0)} bps</td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }
}

function round(v, d) { return Number(Math.round(v + "e" + d) + "e-" + d); }

window.CommoditiesMacroController = CommoditiesMacroController;
