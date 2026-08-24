/* ==========================================================
   QuantTrack Bloomberg Terminal X - Ticker Tape & Market Sessions
   ========================================================== */

"use strict";

class TickerTapeController {
    constructor() {
        this.tapeTrack = document.getElementById("tapeTrack");
        this.marketClocks = {
            ny: document.getElementById("clockNY"),
            ldn: document.getElementById("clockLDN"),
            tko: document.getElementById("clockTKO"),
            hk: document.getElementById("clockHK")
        };
        this.items = [];
        this.init();
    }

    init() {
        this.startClocks();
        this.loadInitialTape();

        // Listen for WebSocket Ticker Tape updates
        if (window.apiClient) {
            window.apiClient.on("TICKER_TAPE", (data) => {
                if (data.tape) {
                    this.renderTape(data.tape);
                }
            });
        }
    }

    async loadInitialTape() {
        try {
            const data = await window.apiClient.getTickerTape();
            this.renderTape(data);
        } catch (e) {
            console.warn("Could not load initial tape:", e);
        }
    }

    renderTape(tapeData) {
        if (!this.tapeTrack || !tapeData || tapeData.length === 0) return;
        this.items = tapeData;

        // Duplicate array to achieve seamless infinite marquee loop
        const displayList = [...tapeData, ...tapeData];
        
        this.tapeTrack.innerHTML = displayList.map(item => {
            const change = item.change || 0;
            const changePct = item.changePct || 0;
            const isUp = change >= 0;
            const sign = isUp ? "+" : "";
            const colorClass = isUp ? "text-green" : "text-red";
            
            return `
                <div class="tape-item" onclick="window.terminalApp.setSymbol('${item.symbol}')">
                    <span class="tape-symbol">${item.symbol}</span>
                    <span class="tape-price ${colorClass}">$${Number(item.price).toFixed(2)}</span>
                    <span class="${colorClass}">${sign}${Number(changePct).toFixed(2)}%</span>
                </div>
            `;
        }).join("");
    }

    startClocks() {
        const updateClocks = () => {
            const now = new Date();
            
            // Time zones
            const nyTime = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
            const ldnTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/London" }));
            const tkoTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
            const hkTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Hong_Kong" }));

            this.updateClockElement("clockNY", "NY", nyTime, 9, 30, 16, 0);
            this.updateClockElement("clockLDN", "LDN", ldnTime, 8, 0, 16, 30);
            this.updateClockElement("clockTKO", "TKO", tkoTime, 9, 0, 15, 0);
            this.updateClockElement("clockHK", "HK", hkTime, 9, 30, 16, 0);
        };

        updateClocks();
        setInterval(updateClocks, 1000);
    }

    updateClockElement(elementId, label, dateObj, openHour, openMin, closeHour, closeMin) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const hours = dateObj.getHours();
        const mins = dateObj.getMinutes();
        const secs = dateObj.getSeconds();
        const day = dateObj.getDay(); // 0 = Sunday, 6 = Saturday

        const isWeekday = day >= 1 && day <= 5;
        const currentMins = hours * 60 + mins;
        const openTotalMins = openHour * 60 + openMin;
        const closeTotalMins = closeHour * 60 + closeMin;
        
        const isOpen = isWeekday && (currentMins >= openTotalMins && currentMins < closeTotalMins);

        const timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        const badgeClass = isOpen ? "clock-open" : "clock-closed";
        const statusText = isOpen ? "OPEN" : "CLOSED";

        el.innerHTML = `
            <span>${label}: ${timeStr}</span>
            <span class="clock-badge ${badgeClass}">${statusText}</span>
        `;
    }
}

window.TickerTapeController = TickerTapeController;
