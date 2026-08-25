/* ==========================================================
   QuantTrack Bloomberg Terminal X - EIA Energy & Global Macro & Maritime AIS
   Persistent Dual-Tab Cartographic Interface with Zero Layout Shift
   ========================================================== */

"use strict";

class CommoditiesMacroController {
    constructor() {
        this.container = document.getElementById("commoditiesContent");
        this.activeTab = "energy"; // "energy" or "maritime"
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
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:5px; margin-bottom:6px;">
                <div style="display:flex; gap:4px;">
                    <button id="macroTabBtnEnergy" class="fkey-btn active" onclick="window.terminalApp.commoditiesController.setTab('energy')">
                        ⚡ EIA ENERGY &amp; YIELDS
                    </button>
                    <button id="macroTabBtnMaritime" class="fkey-btn" onclick="window.terminalApp.commoditiesController.setTab('maritime')">
                        🚢 MARITIME AIS COMMODITY MAP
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

            <!-- TAB 2: MARITIME COMMODITY AIS MAP (Persistent Canvas) -->
            <div id="maritimeAisTab" style="display:none; height:calc(100% - 32px); position:relative;">
                <div class="maritime-wrapper">
                    <!-- Filters & Choke Point Jump Bar -->
                    <div class="maritime-toolbar">
                        <div class="maritime-filters">
                            <span class="text-dim" style="font-size:9.5px; font-weight:700;">FLEET:</span>
                            <button class="chip-btn maritime-filter-btn active" data-filter="ALL" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('ALL')">ALL</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="CRUDE" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('CRUDE')">🛢️ CRUDE</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="LNG" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('LNG')">❄️ LNG</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="CONTAINER" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('CONTAINER')">📦 BOX</button>
                            <button class="chip-btn maritime-filter-btn" data-filter="BULK" onclick="window.terminalApp.commoditiesController.maritimeController.setFilter('BULK')">⚓ BULK</button>
                        </div>
                        <div class="maritime-chokepoint-chips">
                            <span class="text-dim" style="font-size:9.5px; font-weight:700;">CHOKE POINTS:</span>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('HORMUZ')" style="border-color:#f43f5e; color:#f43f5e;" title="Strait of Hormuz (Persian Gulf)">HORMUZ</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('MALACCA')" style="border-color:#ffaa00; color:#ffaa00;" title="Strait of Malacca (Singapore)">MALACCA</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('SUEZ')" style="border-color:#f43f5e; color:#f43f5e;" title="Suez Canal (Red Sea)">SUEZ</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('ROTTERDAM')" style="border-color:#06b6d4; color:#06b6d4;" title="English Channel & Rotterdam">ROTTERDAM</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('BAB_EL_MANDEB')" style="border-color:#f43f5e; color:#f43f5e;" title="Bab el-Mandeb (Gulf of Aden)">BAB EL-MANDEB</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('PANAMA')" style="border-color:#06b6d4; color:#06b6d4;" title="Panama Canal">PANAMA</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('GIBRALTAR')" title="Strait of Gibraltar">GIBRALTAR</button>
                            <button class="chip-btn" onclick="window.terminalApp.commoditiesController.maritimeController.jumpToChokePoint('BOSPHORUS')" title="Turkish Straits (Bosphorus)">BOSPHORUS</button>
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
        const maritimeTab = document.getElementById("maritimeAisTab");
        const btnEnergy = document.getElementById("macroTabBtnEnergy");
        const btnMaritime = document.getElementById("macroTabBtnMaritime");
        const sourceBadge = document.getElementById("macroSourceBadge");

        if (tabName === "energy") {
            if (energyTab) energyTab.style.display = "block";
            if (maritimeTab) maritimeTab.style.display = "none";
            if (btnEnergy) btnEnergy.classList.add("active");
            if (btnMaritime) btnMaritime.classList.remove("active");
            if (sourceBadge) {
                sourceBadge.textContent = this.cachedData?.eiaSourceBadge || "EIA: LIVE";
                sourceBadge.className = "status-pill cyan";
            }
        } else {
            if (energyTab) energyTab.style.display = "none";
            if (maritimeTab) maritimeTab.style.display = "block";
            if (btnEnergy) btnEnergy.classList.remove("active");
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
                                <td class="text-muted">
                                    WTI Crude Spot ${isEnergy ? '<span class="status-pill live" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}
                                </td>
                                <td class="text-bold text-amber">$${Number(energy.wtiSpot || 76.50).toFixed(2)}/bbl</td>
                            </tr>
                            <tr style="${isEnergy ? 'background:rgba(255,170,0,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">
                                    Brent Crude Spot ${isEnergy ? '<span class="status-pill live" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}
                                </td>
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
                    <div class="yield-inversion-alert ${isInv ? 'status-pill danger' : 'status-pill live'}" style="${isFin ? 'border:1px solid var(--accent-cyan);' : ''}">
                        <span>${invBadge}</span>
                        <span>${(yc.spread10Y2YBps || -14.0) > 0 ? '+' : ''}${yc.spread10Y2YBps || -14.0} bps</span>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; border-bottom:1px solid var(--border-color); padding-bottom:2px;">
                        <span class="text-cyan text-bold" style="font-size:10px;">GLOBAL MACRO MATRIX</span>
                        <span class="text-muted" style="font-size:9px;">LIVE YIELDS</span>
                    </div>

                    <table class="macro-table">
                        <tbody>
                            <tr style="${isFin ? 'background:rgba(6,182,212,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">
                                    US 10Y Treasury ${isFin ? '<span class="status-pill cyan" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}
                                </td>
                                <td class="text-bold text-cyan">${Number(yc.us10YearYield || 4.28).toFixed(2)}%</td>
                            </tr>
                            <tr style="${isFin ? 'background:rgba(6,182,212,0.08); font-weight:700;' : ''}">
                                <td class="text-muted">
                                    US 2Y Treasury ${isFin ? '<span class="status-pill cyan" style="font-size:8px; padding:1px 4px;">KEY</span>' : ''}
                                </td>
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
                                <td class="text-muted">
                                    Copper Spot ${isSemisTech ? '<span class="status-pill amber" style="font-size:8px; padding:1px 4px;">CHIP/EV INPUT</span>' : ''}
                                </td>
                                <td class="text-bold text-amber">$${Number(commodities.find(c => c.symbol === "HG=F")?.price || 4.28).toFixed(2)}/lb</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        }
    }
}

window.CommoditiesMacroController = CommoditiesMacroController;
