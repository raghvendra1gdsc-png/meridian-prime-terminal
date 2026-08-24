/* ==========================================================
   QuantTrack Bloomberg Terminal X - Maritime Commodity Map (AIS Tracker)
   Real-Time Dark-Mode AIS Telemetry, Vessel Markers & Radar HUD
   ========================================================== */

"use strict";

class MaritimeMapController {
    constructor() {
        this.containerId = "maritimeMapContainer";
        this.map = null;
        this.vesselMarkers = new Map(); // imo -> marker
        this.chokeMarkers = [];
        this.activeFilter = "ALL";
        this.currentData = null;
        this.isInitialized = false;
    }

    async initMap() {
        const el = document.getElementById(this.containerId);
        if (!el || typeof L === "undefined") return;

        if (this.map) {
            this.map.remove();
            this.map = null;
        }

        // Initialize Leaflet map centered at global maritime crossroads (Middle East / Indian Ocean)
        this.map = L.map(this.containerId, {
            center: [20.0, 60.0],
            zoom: 3,
            minZoom: 2,
            maxZoom: 11,
            zoomControl: false,
            attributionControl: false
        });

        // Add CartoDB Dark Matter tile layer with retina support
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
            subdomains: "abcd",
            maxZoom: 19,
            detectRetina: true
        }).addTo(this.map);

        // Add sleek zoom control in top-right
        L.control.zoom({ position: "topright" }).addTo(this.map);

        this.isInitialized = true;
        await this.loadTelemetry();

        // Invalidate size once rendered to ensure crisp tile layout
        setTimeout(() => {
            if (this.map) this.map.invalidateSize();
        }, 150);
    }

    async loadTelemetry() {
        try {
            const data = await window.apiClient.getMaritimeTelemetry();
            this.currentData = data;
            this.render(data);
        } catch (e) {
            console.error("Failed to load maritime telemetry:", e);
        }
    }

    render(data) {
        if (!data || !this.map) return;
        this.currentData = data;

        // 1. Render Choke Point Zones
        this.renderChokePoints(data.chokePoints || []);

        // 2. Render Vessels
        this.renderVessels(data.vessels || []);

        // 3. Update Floating Stats Bar
        this.updateStatsBar(data.summary || {});
    }

    renderChokePoints(chokePoints) {
        // Clear existing choke markers
        this.chokeMarkers.forEach(m => this.map.removeLayer(m));
        this.chokeMarkers = [];

        chokePoints.forEach(cp => {
            const circle = L.circle([cp.lat, cp.lon], {
                color: cp.riskLevel === "CRITICAL" ? "#f43f5e" : (cp.riskLevel === "HIGH" ? "#ffaa00" : "#06b6d4"),
                fillColor: cp.riskLevel === "CRITICAL" ? "#f43f5e" : (cp.riskLevel === "HIGH" ? "#ffaa00" : "#06b6d4"),
                fillOpacity: 0.18,
                radius: 130000,
                weight: 1.5,
                dashArray: "4, 4"
            }).addTo(this.map);

            circle.bindTooltip(`
                <div style="font-family:var(--font-mono); font-size:10px; font-weight:700;">
                    <span class="text-amber">⚓ ${cp.name}</span><br>
                    <span class="text-dim">Transit: ${cp.oilFlowMbd} mb/d (${cp.shareOfGlobalSeaborneOilPct || '21%'} Seaborne Oil)</span><br>
                    <span class="${cp.riskLevel === 'CRITICAL' ? 'text-red' : 'text-amber'}">Risk: ${cp.riskLevel}</span>
                </div>
            `, { permanent: false, direction: "top", className: "maritime-hud-popup" });

            this.chokeMarkers.push(circle);
        });
    }

    renderVessels(vessels) {
        const filtered = vessels.filter(v => {
            if (this.activeFilter === "ALL") return true;
            return v.typeCategory === this.activeFilter;
        });

        const currentImos = new Set(filtered.map(v => v.imo));

        // Remove markers no longer in filtered set
        for (const [imo, marker] of this.vesselMarkers.entries()) {
            if (!currentImos.has(imo)) {
                this.map.removeLayer(marker);
                this.vesselMarkers.delete(imo);
            }
        }

        filtered.forEach(v => {
            const blipClass = v.typeCategory === "CRUDE" ? "vessel-blip-crude" :
                             (v.typeCategory === "LNG" ? "vessel-blip-lng" :
                             (v.typeCategory === "CONTAINER" ? "vessel-blip-container" : "vessel-blip-bulk"));

            const iconHtml = `
                <div class="vessel-marker-icon" style="transform: rotate(${v.course || 0}deg);" title="${v.name} (${v.vesselType})">
                    <div class="vessel-radar-blip ${blipClass}">
                        <div class="vessel-course-arrow"></div>
                    </div>
                </div>
            `;

            const customIcon = L.divIcon({
                html: iconHtml,
                className: "vessel-custom-leaflet-icon",
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });

            if (this.vesselMarkers.has(v.imo)) {
                const marker = this.vesselMarkers.get(v.imo);
                marker.setLatLng([v.lat, v.lon]);
                marker.setIcon(customIcon);
                marker.setPopupContent(this.buildVesselPopup(v));
            } else {
                const marker = L.marker([v.lat, v.lon], { icon: customIcon }).addTo(this.map);
                marker.bindPopup(this.buildVesselPopup(v), { className: "maritime-hud-popup", minWidth: 260 });
                this.vesselMarkers.set(v.imo, marker);
            }
        });
    }

    buildVesselPopup(v) {
        const formatUsd = (val) => val ? `$${(val / 1e6).toFixed(1)}M` : "N/A";
        return `
            <div style="font-family:var(--font-mono); font-size:11px; padding:6px; min-width:240px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:5px; margin-bottom:6px;">
                    <span class="text-amber text-bold font-display" style="font-size:12px;">🚢 ${v.name}</span>
                    <span class="status-pill live" style="font-size:9px;">${v.flagName || v.flag}</span>
                </div>
                <div style="display:grid; grid-template-columns:1fr; gap:3px; font-size:10.5px;">
                    <div><span class="text-dim">Classification:</span> <span class="text-bold">${v.vesselType}</span></div>
                    <div><span class="text-dim">MMSI / IMO:</span> <span>${v.mmsi} / ${v.imo}</span></div>
                    <div><span class="text-dim">Speed / Course:</span> <span class="text-cyan text-bold">${v.speed} kts @ ${v.course}°</span></div>
                    <div><span class="text-dim">Deadweight / Draught:</span> <span>${(v.dwt || 0).toLocaleString()} DWT | ${v.draught}m</span></div>
                    <div style="margin-top:4px; padding-top:4px; border-top:1px dashed var(--border-subtle);">
                        <span class="text-dim">Voyage Transit:</span> <span class="text-green">${v.originPort}</span> ➔ <span class="text-amber text-bold">${v.destinationPort}</span>
                    </div>
                    <div><span class="text-dim">Destination ETA:</span> <span class="text-bold">${v.eta}</span></div>
                    <div style="background:rgba(255,170,0,0.08); border-left:2px solid var(--accent-amber); padding:4px 6px; margin-top:4px; border-radius:2px;">
                        <span class="text-dim">Cargo Payload:</span> <span class="text-amber text-bold">${v.cargoPayload}</span><br>
                        <span class="text-dim">Estimated Cargo Value:</span> <span class="text-green text-bold">${formatUsd(v.cargoValueUsd)}</span>
                    </div>
                    ${v.nearChokePoint ? `<div style="margin-top:4px; color:#f43f5e; font-weight:700; font-size:9.5px;">⚠️ Critical Transit: Near ${v.nearChokePoint} Choke Point</div>` : ''}
                </div>
            </div>
        `;
    }

    updateStatsBar(summary) {
        const bar = document.getElementById("maritimeStatsBar");
        if (bar) {
            bar.innerHTML = `
                <span>TRACKED: <b class="text-amber">${summary.activeVesselsTracked || 0} FLEET</b></span>
                <span>SEABORNE OIL: <b class="text-green">${((summary.totalCrudeOilInTransitBbl || 0) / 1e6).toFixed(1)}M bbl</b></span>
                <span>LNG: <b class="text-cyan">${((summary.totalLngInTransitM3 || 0) / 1e3).toFixed(0)}k m³</b></span>
                <span>CARGO VALUE: <b class="text-green">$${((summary.totalCargoValueUsd || 0) / 1e9).toFixed(2)}B</b></span>
                <span>CHOKE ALERTS: <b class="text-red">${summary.criticalChokeAlerts || 0} HIGH</b></span>
            `;
        }
    }

    setFilter(category) {
        this.activeFilter = category;
        const btns = document.querySelectorAll(".maritime-filter-btn");
        btns.forEach(b => {
            if (b.dataset.filter === category) b.classList.add("active");
            else b.classList.remove("active");
        });
        if (this.currentData) {
            this.renderVessels(this.currentData.vessels || []);
        }
    }

    jumpToChokePoint(chokeId) {
        if (!this.map || !this.currentData) return;
        const cp = (this.currentData.chokePoints || []).find(c => c.id === chokeId);
        if (cp) {
            this.map.flyTo([cp.lat, cp.lon], 6, { duration: 1.2 });
        }
    }

    invalidateSize() {
        if (this.map) {
            setTimeout(() => {
                if (this.map) this.map.invalidateSize();
            }, 100);
        }
    }
}

window.MaritimeMapController = MaritimeMapController;
