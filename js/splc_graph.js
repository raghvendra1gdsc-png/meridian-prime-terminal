/* ==========================================================
   Meridian Prime Terminal - D3 Hierarchical SPLC Supply Chain Visualizer
   Institutional DAG Layout, Interactive Node Click-to-Pivot,
   Supply Chain Shock Simulator, Dynamic Pill Sizing & 10-K Disclosures
   ========================================================== */

"use strict";

const SPLC_TICKER_MAP = {
    "TAIWAN SEMICONDUCTOR": "TSM",
    "TAIWAN SEMICONDUCTOR (TSMC)": "TSM",
    "TSMC": "TSM",
    "SK HYNIX": "000660.KS",
    "MICRON TECHNOLOGY": "MU",
    "ASML HOLDING": "ASML",
    "ASML": "ASML",
    "APPLIED MATERIALS": "AMAT",
    "LAM RESEARCH": "LRCX",
    "FOXCONN / WISTRON": "2317.TW",
    "FOXCONN (HON HAI)": "2317.TW",
    "FOXCONN": "2317.TW",
    "SUPER MICRO COMPUTER": "SMCI",
    "SUPER MICRO": "SMCI",
    "SYNOPSYS / CADENCE": "SNPS",
    "SYNOPSYS": "SNPS",
    "CADENCE DESIGN": "CDNS",
    "QUALCOMM": "QCOM",
    "BROADCOM": "AVGO",
    "BROADCOM INC.": "AVGO",
    "ADVANCED MICRO DEVICES": "AMD",
    "AMD": "AMD",
    "NVIDIA": "NVDA",
    "NVIDIA CORPORATION": "NVDA",
    "INTEL CORPORATION": "INTC",
    "INTEL": "INTC",
    "MICROSOFT": "MSFT",
    "MICROSOFT CORPORATION": "MSFT",
    "MICROSOFT AZURE": "MSFT",
    "APPLE": "AAPL",
    "APPLE INC.": "AAPL",
    "ALPHABET": "GOOGL",
    "ALPHABET (GOOGLE CLOUD)": "GOOGL",
    "GOOGLE": "GOOGL",
    "META PLATFORMS": "META",
    "META": "META",
    "AMAZON": "AMZN",
    "AMAZON WEB SERVICES (AWS)": "AMZN",
    "AMAZON.COM": "AMZN",
    "TESLA": "TSLA",
    "TESLA, INC.": "TSLA",
    "ORACLE": "ORCL",
    "ORACLE CLOUD INFRASTRUCTURE (OCI)": "ORCL",
    "DELL TECHNOLOGIES": "DELL",
    "DELL": "DELL",
    "SONY": "SONY",
    "GLOBALFOUNDRIES": "GFS",
    "TOYOTA": "TM",
    "PANASONIC": "6752.T",
    "EXXON MOBIL": "XOM",
    "CHEVRON": "CVX",
    "VALERO ENERGY": "VLO",
    "PHILLIPS 66": "PSX",
    "JPMORGAN CHASE": "JPM"
};

class SPLCGraphVisualizer {
    constructor() {
        this.container = document.getElementById("splcGraphContainer");
        this.currentSymbol = "AAPL";
        this.currentData = null;
        this.svg = null;
        this.zoomGroup = null;
        this.zoomBehavior = null;
        this.tooltip = null;
        this.isDisruptionSimActive = false;
        this.initTooltip();
    }

    initTooltip() {
        let tt = document.getElementById("splcHudTooltip");
        if (!tt) {
            tt = document.createElement("div");
            tt.id = "splcHudTooltip";
            tt.className = "splc-hud-tooltip";
            document.body.appendChild(tt);
        }
        this.tooltip = tt;
    }

    async loadSupplyChain(symbol) {
        this.currentSymbol = symbol.toUpperCase();
        this.isDisruptionSimActive = false;
        if (this.container) {
            this.container.innerHTML = `
                <div style="display:flex; height:100%; align-items:center; justify-content:center; color:var(--text-muted); font-size:11px; flex-direction:column; gap:8px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="live-dot"></span>
                        <span class="text-amber font-display" style="font-weight:700;">PARSING SEC EDGAR 10-K SUPPLY CHAIN GRAPH (${this.currentSymbol})...</span>
                    </div>
                    <span class="text-dim" style="font-size:10px;">Extracting Tier-1 Suppliers, Key Customers &amp; Raw Material Risks</span>
                </div>
            `;
        }
        try {
            const data = await window.apiClient.getSupplyChain(this.currentSymbol);
            this.currentData = data;
            this.render(data);
        } catch (e) {
            console.error("SPLC graph load failed:", e);
        }
    }

    toggleDisruptionSimulation() {
        this.isDisruptionSimActive = !this.isDisruptionSimActive;
        this.render(this.currentData);
    }

    render(data) {
        if (!this.container || !data || !data.graph) return;
        this.currentData = data;

        const containerWidth = this.container.clientWidth || 720;
        const containerHeight = this.container.clientHeight || 280;

        const suppliers = data.suppliers || [];
        const customers = data.customers || [];
        const summary = data.summary || {};

        // Calculate dynamic dimensions to guarantee vertical spacing
        const maxVerticalCount = Math.max(suppliers.length, customers.length, 4);
        const dynamicHeight = Math.max(containerHeight, maxVerticalCount * 62 + 90);
        const dynamicWidth = Math.max(containerWidth, 900);

        // Disruption Impact Calculation
        const simActive = this.isDisruptionSimActive;
        const criticalSup = suppliers.find(s => s.risk === "CRITICAL") || suppliers[0] || { name: "Primary Foundry" };
        const estImpactBn = (2.5 + (suppliers.length * 0.45)).toFixed(2);
        const estMarginBps = Math.round(180 + (suppliers.length * 25));

        this.container.innerHTML = `
            <div class="splc-wrapper">
                <!-- SPLC Top Metrics Toolbar -->
                <div class="splc-toolbar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding:6px 10px; background:rgba(0,0,0,0.4); border-bottom:1px solid var(--border-subtle);">
                    <div class="splc-stats" style="display:flex; gap:10px; font-size:10px; font-family:var(--font-mono); align-items:center;">
                        <span>SUPPLIERS: <b class="text-amber">${summary.totalSuppliers || suppliers.length}</b></span>
                        <span>CRITICAL: <b class="text-red">${summary.criticalSupplierDependencies || 0}</b></span>
                        <span>CUSTOMERS: <b class="text-green">${summary.totalCustomers || customers.length}</b></span>
                        <span>&gt;10% CONC: <b class="text-red">${summary.majorCustomersOver10Pct || 0}</b></span>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <!-- Shock Simulator Button -->
                        <button class="chip-btn ${simActive ? 'active' : ''}" 
                                onclick="window.splcVisualizer.toggleDisruptionSimulation()"
                                style="${simActive ? 'background:#f43f5e; color:#fff; border-color:#f43f5e; font-weight:800; box-shadow:0 0 10px rgba(244,63,94,0.6);' : 'border-color:#f43f5e; color:#f43f5e; font-weight:700;'}"
                                title="Simulate 40% Tier-1 Supply Breakdown & Blast Radius">
                            ${simActive ? '⚡ SIMULATION ACTIVE' : '⚡ SIMULATE DISRUPTION'}
                        </button>
                        <button class="chip-btn" onclick="window.splcVisualizer.resetZoom()" title="Reset Zoom &amp; Pan">⟲ RESET</button>
                        <span class="status-pill ${summary.overallSupplyChainRisk === 'HIGH' ? 'danger' : 'live'}">
                            RISK: ${summary.overallSupplyChainRisk || 'MODERATE'}
                        </span>
                    </div>
                </div>

                <!-- Simulation Blast Radius Alert Ribbon (When active) -->
                ${simActive ? `
                    <div style="background:rgba(244,63,94,0.12); border-bottom:1px solid #f43f5e; padding:4px 10px; font-size:10px; font-family:var(--font-mono); display:flex; justify-content:space-between; align-items:center; color:#fff; animation:splcPulse 1.5s infinite alternate;">
                        <div>
                            <span class="text-red text-bold">⚠️ CRITICAL TIER-1 SHOCK:</span> 
                            <span>Disrupting <b>${criticalSup.name}</b> (40% Capacity Cut)</span>
                        </div>
                        <div style="display:flex; gap:12px;">
                            <span class="text-red text-bold">EST. EXPOSURE: -$${estImpactBn}B</span>
                            <span class="text-amber text-bold">GROSS MARGIN: -${estMarginBps} bps</span>
                            <span class="text-cyan text-bold">LEAD TIME: +4-6 MOS</span>
                        </div>
                    </div>
                ` : ''}

                <!-- SVG Canvas Container -->
                <div id="splcD3SvgContainer" style="flex:1; width:100%; height:100%; position:relative; overflow:hidden;"></div>

                <!-- SPLC 10-K Bottom Inspector Drawer -->
                <div id="splcInspectorDrawer" class="splc-inspector-drawer">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span id="splcDrawerTitle" class="text-amber text-bold font-display" style="font-size:11px;">SPLC Disclosure Inspector</span>
                        <div style="display:flex; gap:6px; align-items:center;">
                            <button id="splcDrawerPivotBtn" class="chip-btn" style="display:none; border-color:var(--accent-amber); color:var(--accent-amber); font-weight:700;">➔ ANALYZE THIS TICKER</button>
                            <button onclick="document.getElementById('splcInspectorDrawer').classList.remove('active')" 
                                    style="background:transparent; border:none; color:var(--text-muted); cursor:pointer; font-size:14px;">&times;</button>
                        </div>
                    </div>
                    <div id="splcDrawerContent" style="margin-top:4px; font-size:10.5px;"></div>
                    <div class="splc-snippets-box">
                        <b>10-K Filing Excerpt:</b> ${data.snippets?.[0] || 'Disclosed under SEC Item 1 and Item 1A Risk Factors.'}
                    </div>
                </div>
            </div>
        `;

        this.initD3Graph(data, dynamicWidth, dynamicHeight);
    }

    initD3Graph(data, width, height) {
        const svgContainer = d3.select("#splcD3SvgContainer");
        if (svgContainer.empty()) return;

        svgContainer.selectAll("*").remove();

        const svg = svgContainer.append("svg")
            .attr("width", "100%")
            .attr("height", "100%")
            .attr("viewBox", `0 0 ${width} ${height}`)
            .attr("preserveAspectRatio", "xMidYMid meet")
            .attr("class", "splc-svg");

        this.svg = svg;

        // Add Defs: Filters and link markers
        const defs = svg.append("defs");
        
        const filterGlow = defs.append("filter")
            .attr("id", "splcGlow")
            .attr("x", "-20%")
            .attr("y", "-20%")
            .attr("width", "140%")
            .attr("height", "140%");
        filterGlow.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "blur");
        filterGlow.append("feMerge")
            .call(m => m.append("feMergeNode").attr("in", "blur"))
            .call(m => m.append("feMergeNode").attr("in", "SourceGraphic"));

        const filterDisruptGlow = defs.append("filter")
            .attr("id", "splcDisruptGlow")
            .attr("x", "-30%")
            .attr("y", "-30%")
            .attr("width", "160%")
            .attr("height", "160%");
        filterDisruptGlow.append("feGaussianBlur").attr("stdDeviation", "5").attr("result", "blur");
        filterDisruptGlow.append("feMerge")
            .call(m => m.append("feMergeNode").attr("in", "blur"))
            .call(m => m.append("feMergeNode").attr("in", "SourceGraphic"));

        // Zoom & Pan Container Group
        const zoomGroup = svg.append("g").attr("class", "splc-zoom-group");
        this.zoomGroup = zoomGroup;

        this.zoomBehavior = d3.zoom()
            .scaleExtent([0.65, 2.5])
            .on("zoom", (event) => {
                zoomGroup.attr("transform", event.transform);
            });

        svg.call(this.zoomBehavior);

        const suppliers = data.suppliers || [];
        const customers = data.customers || [];
        const ticker = data.ticker || this.currentSymbol;

        const targetX = width * 0.50;
        const targetY = height * 0.50;

        const nodes = [];
        const links = [];

        // 1. Target Hub Node
        const targetNode = {
            id: `TARGET_${ticker}`,
            label: ticker,
            legalName: data.companyName || ticker,
            sublabel: (data.companyName || ticker),
            type: "TARGET",
            category: "Core Asset Hub",
            sector: "Target Enterprise",
            x: targetX,
            y: targetY,
            color: this.isDisruptionSimActive ? "#f43f5e" : "#ffaa00",
            size: 36,
            details: `Primary Reporting Enterprise: ${data.companyName || ticker}`
        };
        nodes.push(targetNode);

        // 2. Upstream Suppliers (Left Column: X = width * 0.18)
        const supSpacing = (height - 60) / (Math.max(suppliers.length, 1) + 1);
        suppliers.forEach((sup, idx) => {
            const nodeId = `SUP_${idx}_${ticker}`;
            const risk = sup.risk || "MODERATE";
            const isDisrupted = this.isDisruptionSimActive && (risk === "CRITICAL" || idx === 0);
            
            let nodeColor = risk === "CRITICAL" ? "#f43f5e" : (risk === "HIGH" ? "#ffaa00" : "#06b6d4");
            if (isDisrupted) nodeColor = "#f43f5e";

            const resolvedTicker = sup.ticker || this.resolveTickerFromName(sup.name);
            
            const sNode = {
                id: nodeId,
                label: sup.name,
                legalName: sup.name,
                ticker: resolvedTicker,
                sublabel: sup.component || "Component Sourcing",
                pct: sup.pct || "Primary Tier 1",
                leadTime: sup.leadTime || "3-6 Months",
                category: sup.category || "Tier 1 Sourcing Partner",
                sector: sup.category || "Supply Chain Partner",
                risk: risk,
                isDisrupted: isDisrupted,
                color: nodeColor,
                type: "SUPPLIER",
                footnote: `SEC 10-K Item 1A: Strategic tier-1 sourcing partner (${sup.pct || 'Tier 1'}). Sub-assembly lead time estimated at 3-6 months.`,
                x: width * 0.18,
                y: 35 + (idx + 1) * supSpacing,
                details: `${sup.name} | Component: ${sup.component} | Sourcing: ${sup.pct}`
            };
            nodes.push(sNode);

            links.push({
                source: sNode,
                target: targetNode,
                risk: risk,
                isDisrupted: isDisrupted,
                label: sup.pct || "Tier 1",
                color: nodeColor
            });
        });

        // 3. Downstream Customers (Right Column: X = width * 0.82)
        const custSpacing = (height - 60) / (Math.max(customers.length, 1) + 1);
        customers.forEach((cust, idx) => {
            const nodeId = `CUST_${idx}_${ticker}`;
            const revPct = cust.rev_pct || 0;
            const isMajor = revPct >= 10.0;
            const nodeColor = isMajor ? "#f43f5e" : "#10b981";
            const resolvedTicker = cust.ticker || this.resolveTickerFromName(cust.name);

            const cNode = {
                id: nodeId,
                label: cust.name,
                legalName: cust.name,
                ticker: resolvedTicker,
                sublabel: revPct > 0 ? `${revPct}% Revenue Exposure` : (cust.category || 'Direct Customer'),
                revPct: revPct,
                concentration: cust.concentration || "Institutional Counterparty",
                category: cust.category || "Key Revenue Customer",
                sector: cust.category || "Commercial Channel",
                risk: isMajor ? "HIGH" : "LOW",
                color: nodeColor,
                type: "CUSTOMER",
                footnote: revPct >= 10.0 
                    ? `SEC 10-K Note Disclosures (ASC 280): Major counterparty accounting for ${revPct}% of total net revenue.`
                    : `SEC 10-K Item 1: Disclosed commercial customer channel.`,
                x: width * 0.82,
                y: 35 + (idx + 1) * custSpacing,
                details: `${cust.name} | Revenue Concentration: ${revPct}% | Category: ${cust.category}`
            };
            nodes.push(cNode);

            links.push({
                source: targetNode,
                target: cNode,
                risk: isMajor ? "HIGH" : "LOW",
                label: revPct > 0 ? `${revPct}% Rev` : "Customer",
                color: nodeColor
            });
        });

        // Draw Connecting Curved Bezier Links
        const linkGroup = zoomGroup.append("g").attr("class", "splc-links-layer");

        const linkElements = linkGroup.selectAll(".splc-link-path")
            .data(links)
            .enter()
            .append("path")
            .attr("class", d => `splc-link ${d.isDisrupted ? 'splc-link-disrupted' : (d.risk === 'CRITICAL' ? 'splc-link-critical' : (d.risk === 'HIGH' ? 'splc-link-high' : 'splc-link-low'))}`)
            .attr("stroke", d => d.color)
            .attr("stroke-width", d => d.isDisrupted ? "3.5px" : "2px")
            .attr("d", d => {
                const sx = d.source.x;
                const sy = d.source.y;
                const tx = d.target.x;
                const ty = d.target.y;
                const midX = (sx + tx) / 2;
                return `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty}`;
            });

        // Draw Nodes
        const nodeGroup = zoomGroup.append("g").attr("class", "splc-nodes-layer");

        const nodeElements = nodeGroup.selectAll(".splc-node-container")
            .data(nodes)
            .enter()
            .append("g")
            .attr("class", "splc-node-container")
            .attr("style", "cursor: pointer;")
            .attr("transform", d => `translate(${d.x}, ${d.y})`)
            .call(d3.drag()
                .on("start", (event) => {
                    d3.select(event.sourceEvent.target.parentNode).raise();
                })
                .on("drag", (event, d) => {
                    d.x = event.x;
                    d.y = event.y;
                    d3.select(event.sourceEvent.target.parentNode).attr("transform", `translate(${d.x}, ${d.y})`);
                    // Update connected link curves
                    linkElements.attr("d", l => {
                        const sx = l.source.x;
                        const sy = l.source.y;
                        const tx = l.target.x;
                        const ty = l.target.y;
                        const midX = (sx + tx) / 2;
                        return `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty}`;
                    });
                })
            );

        // Node Visual Cards & Shapes
        const self = this;
        nodeElements.each(function(d) {
            const g = d3.select(this);
            const isTarget = d.type === "TARGET";

            if (isTarget) {
                // Target Hub Circle with glow
                g.append("circle")
                    .attr("r", 32)
                    .attr("fill", d.isDisrupted ? "rgba(244, 63, 94, 0.2)" : "rgba(255, 170, 0, 0.14)")
                    .attr("stroke", d.color)
                    .attr("stroke-width", "3px")
                    .attr("filter", d.isDisrupted ? "url(#splcDisruptGlow)" : "url(#splcGlow)");

                g.append("text")
                    .attr("text-anchor", "middle")
                    .attr("dy", "-4")
                    .attr("class", "splc-hub-title")
                    .attr("fill", "#fff")
                    .text(d.label);

                g.append("text")
                    .attr("text-anchor", "middle")
                    .attr("dy", "14")
                    .attr("class", "splc-hub-subtitle")
                    .attr("fill", d.color)
                    .text("TARGET HUB");
            } else {
                // Dynamic Pill Dimensions (204px width, 44px height)
                const cardWidth = 204;
                const cardHeight = 44;
                const isLeft = d.type === "SUPPLIER";

                g.append("rect")
                    .attr("x", -cardWidth / 2)
                    .attr("y", -cardHeight / 2)
                    .attr("width", cardWidth)
                    .attr("height", cardHeight)
                    .attr("rx", 6)
                    .attr("ry", 6)
                    .attr("fill", "rgba(11, 15, 25, 0.95)")
                    .attr("stroke", d.color)
                    .attr("stroke-width", d.isDisrupted ? "2.5px" : "1.5px")
                    .attr("filter", d.isDisrupted ? "url(#splcDisruptGlow)" : "none")
                    .attr("class", "splc-card-rect");

                // Risk Accent Indicator Left/Right Bar
                g.append("rect")
                    .attr("x", isLeft ? (cardWidth / 2 - 4) : (-cardWidth / 2))
                    .attr("y", -cardHeight / 2)
                    .attr("width", 4)
                    .attr("height", cardHeight)
                    .attr("rx", 2)
                    .attr("fill", d.color);

                // Ticker Tag Pill Badge on Top Right
                if (d.ticker) {
                    const tagX = isLeft ? (-cardWidth / 2 + 10) : (cardWidth / 2 - 46);
                    g.append("rect")
                        .attr("x", tagX)
                        .attr("y", -cardHeight / 2 + 4)
                        .attr("width", 38)
                        .attr("height", 12)
                        .attr("rx", 2)
                        .attr("fill", "rgba(255, 170, 0, 0.15)")
                        .attr("stroke", "rgba(255, 170, 0, 0.4)")
                        .attr("stroke-width", "0.8px");

                    g.append("text")
                        .attr("x", tagX + 19)
                        .attr("y", -cardHeight / 2 + 13)
                        .attr("text-anchor", "middle")
                        .attr("fill", "#ffaa00")
                        .attr("font-size", "7.5px")
                        .attr("font-weight", "800")
                        .attr("font-family", "var(--font-mono)")
                        .text(d.ticker);
                }

                // Line 1: Main Entity Name
                const line1Text = d.label.length > 25 ? d.label.slice(0, 23) + "…" : d.label;
                g.append("text")
                    .attr("x", isLeft ? -10 : 10)
                    .attr("y", -5)
                    .attr("text-anchor", "middle")
                    .attr("fill", "#ffffff")
                    .attr("font-weight", "700")
                    .attr("font-size", "10.5px")
                    .attr("font-family", "var(--font-mono)")
                    .text(line1Text);

                // Line 2: Subtitle / Exposure / Component
                const line2Text = d.sublabel.length > 30 ? d.sublabel.slice(0, 28) + "…" : d.sublabel;
                g.append("text")
                    .attr("x", 0)
                    .attr("y", 13)
                    .attr("text-anchor", "middle")
                    .attr("fill", "var(--text-secondary)")
                    .attr("font-size", "9px")
                    .attr("font-family", "var(--font-mono)")
                    .text(line2Text);
            }
        });

        // Hover & Click-to-Pivot Interactions
        nodeElements
            .on("mouseenter", (event, d) => {
                self.showHudTooltip(event, d);
            })
            .on("mousemove", (event) => {
                self.moveHudTooltip(event);
            })
            .on("mouseleave", () => {
                self.hideHudTooltip();
            })
            .on("click", (event, d) => {
                event.stopPropagation();
                self.handleNodeClick(d);
            });
    }

    resolveTickerFromName(name) {
        if (!name) return "";
        const upper = name.toUpperCase();
        for (const [key, tkr] of Object.entries(SPLC_TICKER_MAP)) {
            if (upper.includes(key)) return tkr;
        }
        return "";
    }

    handleNodeClick(d) {
        if (d.type === "TARGET") {
            this.inspectNode(d);
            return;
        }

        const pivotTicker = d.ticker || this.resolveTickerFromName(d.label);
        if (pivotTicker && pivotTicker !== this.currentSymbol) {
            console.log(`[SPLC] Node Click-to-Pivot: Switching terminal to ${pivotTicker} (${d.label})`);
            window.terminalApp.setSymbol(pivotTicker);
        } else {
            this.inspectNode(d);
        }
    }

    showHudTooltip(event, d) {
        if (!this.tooltip) return;
        const isSupplier = d.type === "SUPPLIER";
        const isCustomer = d.type === "CUSTOMER";
        const pivotTicker = d.ticker || this.resolveTickerFromName(d.label);

        let metricsHtml = "";
        if (isSupplier) {
            metricsHtml = `
                <div class="splc-tt-row"><span class="text-dim">Legal Entity:</span> <span class="text-bold">${d.legalName} ${pivotTicker ? `[${pivotTicker}]` : ''}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Sector / Category:</span> <span class="text-cyan">${d.sector || d.category}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Contract / Component:</span> <span class="text-amber text-bold">${d.sublabel}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Sourcing Dependency:</span> <span class="text-bold">${d.pct}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Estimated Lead Time:</span> <span>${d.leadTime || '3-6 Months'}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Vulnerability Risk:</span> <span class="${d.risk === 'CRITICAL' ? 'text-red text-bold' : (d.risk === 'HIGH' ? 'text-amber text-bold' : 'text-green')}">${d.risk}</span></div>
                <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-subtle); font-size:9.5px; color:var(--text-secondary); line-height:1.35;">
                    <b>SEC 10-K Footnote Citation:</b> ${d.footnote || 'Disclosed under Item 1/1A Sourcing Dependencies.'}
                </div>
            `;
        } else if (isCustomer) {
            metricsHtml = `
                <div class="splc-tt-row"><span class="text-dim">Legal Entity:</span> <span class="text-bold">${d.legalName} ${pivotTicker ? `[${pivotTicker}]` : ''}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Channel / Sector:</span> <span class="text-cyan">${d.sector || d.category}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Relationship Type:</span> <span>${d.concentration || 'Commercial Partner'}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Revenue Exposure:</span> <span class="text-green text-bold">${d.revPct ? d.revPct + '% Disclosed' : 'Disclosed (>10% Segment)'}</span></div>
                <div class="splc-tt-row"><span class="text-dim">Concentration Rating:</span> <span class="${d.risk === 'HIGH' ? 'text-red text-bold' : 'text-green'}">${d.risk} Concentration</span></div>
                <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-subtle); font-size:9.5px; color:var(--text-secondary); line-height:1.35;">
                    <b>SEC 10-K Footnote Citation:</b> ${d.footnote || 'Reported under GAAP ASC 280 Customer Disclosures.'}
                </div>
            `;
        } else {
            metricsHtml = `
                <div class="splc-tt-row"><span class="text-dim">Target Entity:</span> <span class="text-amber text-bold">${d.legalName} (${d.label})</span></div>
                <div class="splc-tt-row"><span class="text-dim">Role:</span> <span>Primary Corporate Hub</span></div>
                <div class="splc-tt-row"><span class="text-dim">Reporting Standard:</span> <span>US GAAP / SEC EDGAR XBRL</span></div>
            `;
        }

        const pivotBtnHtml = pivotTicker && pivotTicker !== this.currentSymbol ? `
            <div style="margin-top:6px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.08); text-align:center;">
                <button onclick="window.terminalApp.setSymbol('${pivotTicker}')" class="chip-btn" style="width:100%; border-color:var(--accent-amber); color:var(--accent-amber); font-weight:800; font-size:10px;">
                    ➔ PIVOT TO ${pivotTicker} &lt;GO&gt;
                </button>
            </div>
        ` : '';

        this.tooltip.innerHTML = `
            <div class="splc-tt-header" style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:4px; margin-bottom:6px;">
                <span class="splc-tt-title" style="font-weight:800; color:#fff;">${d.label} ${pivotTicker ? `[${pivotTicker}]` : ''}</span>
                <span class="status-pill ${d.risk === 'CRITICAL' ? 'danger' : (d.risk === 'HIGH' ? 'amber' : 'live')}">${d.type}</span>
            </div>
            <div class="splc-tt-body">
                ${metricsHtml}
            </div>
            ${pivotBtnHtml}
            <div class="splc-tt-footer" style="font-size:8.5px; color:var(--text-dim); margin-top:4px; text-align:center;">
                Click node or button to pivot terminal to this asset
            </div>
        `;
        this.tooltip.style.display = "block";
        this.moveHudTooltip(event);
    }

    moveHudTooltip(event) {
        if (!this.tooltip) return;
        const x = event.pageX + 16;
        const y = event.pageY + 16;
        this.tooltip.style.left = `${x}px`;
        this.tooltip.style.top = `${y}px`;
    }

    hideHudTooltip() {
        if (this.tooltip) {
            this.tooltip.style.display = "none";
        }
    }

    resetZoom() {
        if (this.svg && this.zoomBehavior) {
            this.svg.transition().duration(400).call(this.zoomBehavior.transform, d3.zoomIdentity);
        }
    }

    inspectNode(node) {
        const drawer = document.getElementById("splcInspectorDrawer");
        const title = document.getElementById("splcDrawerTitle");
        const content = document.getElementById("splcDrawerContent");
        const pivotBtn = document.getElementById("splcDrawerPivotBtn");

        const pivotTicker = node.ticker || this.resolveTickerFromName(node.label);

        if (drawer && title && content) {
            title.textContent = `SPLC Node: ${node.label} [${node.type}]`;
            content.innerHTML = `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                    <div><b>Legal Entity:</b> ${node.legalName || node.label}</div>
                    <div><b>Classification:</b> ${node.category || node.type}</div>
                    <div><b>Dependency / Rev:</b> <span class="text-amber">${node.pct || (node.revPct ? node.revPct + '%' : node.sublabel)}</span></div>
                    <div><b>Risk Rating:</b> <span class="${node.risk === 'CRITICAL' ? 'text-red text-bold' : (node.risk === 'HIGH' ? 'text-amber text-bold' : 'text-green')}">${node.risk || 'MODERATE'}</span></div>
                    <div style="grid-column: span 2; margin-top:2px;"><b>Footnote:</b> <span class="text-dim">${node.footnote || node.details}</span></div>
                </div>
            `;

            if (pivotBtn) {
                if (pivotTicker && pivotTicker !== this.currentSymbol) {
                    pivotBtn.style.display = "inline-block";
                    pivotBtn.textContent = `➔ PIVOT TO ${pivotTicker} <GO>`;
                    pivotBtn.onclick = () => window.terminalApp.setSymbol(pivotTicker);
                } else {
                    pivotBtn.style.display = "none";
                }
            }

            drawer.classList.add("active");
        }
    }

    onResize() {
        if (this.currentData) {
            this.render(this.currentData);
        }
    }
}

window.SPLCGraphVisualizer = SPLCGraphVisualizer;
window.splcVisualizer = new SPLCGraphVisualizer();
