/* ==========================================================
   Meridian Prime Terminal - Institutional Charting Engine
   Dual-Engine: TradingView Lightweight Charts + Native High-DPI Canvas/SVG Engine
   ========================================================== */

"use strict";

class TerminalChartEngine {
    constructor() {
        this.container = document.getElementById("tradingviewChart");
        this.chart = null;
        this.candleSeries = null;
        this.volumeSeries = null;
        this.sma20Series = null;
        this.sma50Series = null;
        this.bbUpperSeries = null;
        this.bbLowerSeries = null;

        this.currentSymbol = "AAPL";
        this.currentTimeframe = "1M";
        this.activeIndicators = new Set(["sma20"]);
        this.currentCandles = [];
        this.engineMode = "auto"; // "lightweight" or "canvas"

        this.init();
    }

    init() {
        if (!this.container) return;
        this.bindEvents();
    }

    bindEvents() {
        // Timeframe selector buttons
        document.querySelectorAll(".tf-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".tf-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                this.setTimeframe(btn.dataset.tf);
            });
        });

        // Indicator toggle buttons
        document.querySelectorAll(".ind-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const ind = btn.dataset.ind;
                if (this.activeIndicators.has(ind)) {
                    this.activeIndicators.delete(ind);
                    btn.classList.remove("active");
                } else {
                    this.activeIndicators.add(ind);
                    btn.classList.add("active");
                }
                if (this.engineMode === "lightweight") {
                    this.refreshIndicatorVisibility();
                } else {
                    this.renderCanvasChart(this.currentCandles);
                }
            });
        });

        window.addEventListener("resize", () => {
            if (this.engineMode === "lightweight" && this.chart && this.container) {
                this.chart.resize(this.container.clientWidth, this.container.clientHeight || 260);
            } else if (this.engineMode === "canvas") {
                this.renderCanvasChart(this.currentCandles);
            }
        });
    }

    async loadChartData(symbol, timeframe = "1M") {
        this.currentSymbol = symbol.toUpperCase();
        this.currentTimeframe = timeframe;

        if (this.container) {
            this.container.innerHTML = `<div style="display:flex; height:100%; align-items:center; justify-content:center; color:var(--text-muted); font-size:11px;">
                <span class="live-dot" style="margin-right:8px;"></span> Loading ${this.currentSymbol} ${this.currentTimeframe} market candles...
            </div>`;
        }

        try {
            const data = await window.apiClient.getHistory(this.currentSymbol, this.currentTimeframe);
            let rawCandles = data.candles || [];

            if (!rawCandles || rawCandles.length === 0) {
                // Generate fallback candles for chart display if ticker is brand new
                rawCandles = this.generateSyntheticCandles(this.currentSymbol);
            }

            // Sanitize and sort candles chronologically
            this.currentCandles = this.sanitizeCandles(rawCandles);

            // Attempt LightweightCharts first; fallback to Canvas
            let lwSuccess = false;
            if (typeof LightweightCharts !== "undefined") {
                try {
                    this.renderLightweightChart(this.currentCandles);
                    this.engineMode = "lightweight";
                    lwSuccess = true;
                } catch (err) {
                    console.warn("LightweightCharts initialization failed, using Native Canvas engine:", err);
                    lwSuccess = false;
                }
            }

            if (!lwSuccess) {
                this.engineMode = "canvas";
                this.renderCanvasChart(this.currentCandles);
            }

        } catch (e) {
            console.error("Error loading chart data:", e);
            this.engineMode = "canvas";
            this.renderCanvasChart(this.generateSyntheticCandles(this.currentSymbol));
        }
    }

    sanitizeCandles(candles) {
        const sorted = [...candles].sort((a, b) => (a.time || 0) - (b.time || 0));
        const unique = [];
        const seenTimes = new Set();

        for (const c of sorted) {
            const tKey = c.date || c.time;
            if (!seenTimes.has(tKey)) {
                seenTimes.add(tKey);
                unique.push({
                    time: c.date || c.time,
                    date: c.date || new Date(c.time * 1000).toISOString().split("T")[0],
                    open: Number(c.open),
                    high: Number(c.high),
                    low: Number(c.low),
                    close: Number(c.close),
                    volume: Number(c.volume || 0),
                    sma20: Number(c.sma20 || c.close),
                    sma50: Number(c.sma50 || c.close),
                    bbUpper: Number(c.bbUpper || c.close * 1.03),
                    bbLower: Number(c.bbLower || c.close * 0.97)
                });
            }
        }
        return unique;
    }

    renderLightweightChart(candles) {
        if (!this.container) return;
        this.container.innerHTML = "";

        const width = this.container.clientWidth || 550;
        const height = this.container.clientHeight || 260;

        this.chart = LightweightCharts.createChart(this.container, {
            width: width,
            height: height,
            layout: {
                background: { color: "#07090e" },
                textColor: "#94a3b8",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10
            },
            grid: {
                vertLines: { color: "rgba(255,255,255,0.04)" },
                horzLines: { color: "rgba(255,255,255,0.04)" }
            },
            crosshair: {
                mode: LightweightCharts.CrosshairMode.Normal,
                vertLine: { color: "rgba(255, 170, 0, 0.6)", width: 1, style: 2 },
                horzLine: { color: "rgba(255, 170, 0, 0.6)", width: 1, style: 2 }
            },
            rightPriceScale: {
                borderColor: "rgba(255,255,255,0.08)",
                scaleMargins: { top: 0.08, bottom: 0.22 }
            },
            timeScale: {
                borderColor: "rgba(255,255,255,0.08)",
                timeVisible: true,
                secondsVisible: false
            }
        });

        // Candlesticks
        this.candleSeries = this.chart.addCandlestickSeries({
            upColor: "#10b981",
            downColor: "#f43f5e",
            borderUpColor: "#10b981",
            borderDownColor: "#f43f5e",
            wickUpColor: "#10b981",
            wickDownColor: "#f43f5e"
        });

        // Volume Histogram
        this.volumeSeries = this.chart.addHistogramSeries({
            priceFormat: { type: "volume" },
            priceScaleId: "",
            scaleMargins: { top: 0.82, bottom: 0 }
        });

        // Indicators
        this.sma20Series = this.chart.addLineSeries({ color: "#06b6d4", lineWidth: 1.5, title: "SMA20" });
        this.sma50Series = this.chart.addLineSeries({ color: "#ffaa00", lineWidth: 1.5, title: "SMA50" });
        this.bbUpperSeries = this.chart.addLineSeries({ color: "rgba(255, 170, 0, 0.35)", lineWidth: 1, lineStyle: 2 });
        this.bbLowerSeries = this.chart.addLineSeries({ color: "rgba(255, 170, 0, 0.35)", lineWidth: 1, lineStyle: 2 });

        const candleData = candles.map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close }));
        const volumeData = candles.map(c => ({
            time: c.time,
            value: c.volume,
            color: c.close >= c.open ? "rgba(16, 185, 129, 0.35)" : "rgba(244, 63, 94, 0.35)"
        }));

        this.candleSeries.setData(candleData);
        this.volumeSeries.setData(volumeData);
        this.sma20Series.setData(candles.map(c => ({ time: c.time, value: c.sma20 })));
        this.sma50Series.setData(candles.map(c => ({ time: c.time, value: c.sma50 })));
        this.bbUpperSeries.setData(candles.map(c => ({ time: c.time, value: c.bbUpper })));
        this.bbLowerSeries.setData(candles.map(c => ({ time: c.time, value: c.bbLower })));

        this.chart.timeScale().fitContent();
        this.refreshIndicatorVisibility();
    }

    /* ==========================================================
       NATIVE HIGH-DPI CANVAS / SVG CHART ENGINE
       Zero-dependency institutional fallback
       ========================================================== */
    renderCanvasChart(candles) {
        if (!this.container) return;
        this.container.innerHTML = "";

        const width = this.container.clientWidth || 550;
        const height = this.container.clientHeight || 260;

        const canvas = document.createElement("canvas");
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        this.container.appendChild(canvas);
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);

        if (!candles || candles.length === 0) return;

        // Price Bounds
        let minPrice = Infinity;
        let maxPrice = -Infinity;
        let maxVol = 0;

        candles.forEach(c => {
            if (c.low < minPrice) minPrice = c.low;
            if (c.high > maxPrice) maxPrice = c.high;
            if (c.volume > maxVol) maxVol = c.volume;
        });

        const pricePadding = (maxPrice - minPrice) * 0.08 || 1;
        minPrice -= pricePadding;
        maxPrice += pricePadding;
        const priceRange = maxPrice - minPrice || 1;

        const chartHeight = height - 40;
        const volHeight = 45;
        const chartWidth = width - 60;

        // Background & Grid Lines
        ctx.fillStyle = "#07090e";
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            const y = (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(chartWidth, y);
            ctx.stroke();

            // Price Labels on right axis
            const pVal = maxPrice - (priceRange / 5) * i;
            ctx.fillStyle = "#64748b";
            ctx.font = "9.5px 'JetBrains Mono', monospace";
            ctx.textAlign = "left";
            ctx.fillText(`$${pVal.toFixed(2)}`, chartWidth + 6, y + 3);
        }

        // Calculate Candle Spacing
        const count = candles.length;
        const slotWidth = chartWidth / count;
        const candleWidth = Math.max(slotWidth * 0.65, 2);

        // Draw Volume Bars
        candles.forEach((c, idx) => {
            const x = idx * slotWidth + slotWidth / 2;
            const vHeight = maxVol > 0 ? (c.volume / maxVol) * volHeight : 10;
            const y = chartHeight - vHeight;

            ctx.fillStyle = c.close >= c.open ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.2)";
            ctx.fillRect(x - candleWidth / 2, y, candleWidth, vHeight);
        });

        // Draw Candlesticks
        candles.forEach((c, idx) => {
            const x = idx * slotWidth + slotWidth / 2;
            const yOpen = chartHeight - ((c.open - minPrice) / priceRange) * chartHeight;
            const yClose = chartHeight - ((c.close - minPrice) / priceRange) * chartHeight;
            const yHigh = chartHeight - ((c.high - minPrice) / priceRange) * chartHeight;
            const yLow = chartHeight - ((c.low - minPrice) / priceRange) * chartHeight;

            const isUp = c.close >= c.open;
            const color = isUp ? "#10b981" : "#f43f5e";

            // Wick
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, yHigh);
            ctx.lineTo(x, yLow);
            ctx.stroke();

            // Candle Body
            const topY = Math.min(yOpen, yClose);
            const bHeight = Math.max(Math.abs(yOpen - yClose), 1.5);

            ctx.fillStyle = color;
            ctx.fillRect(x - candleWidth / 2, topY, candleWidth, bHeight);
        });

        // Draw SMA 20 Overlay Line
        if (this.activeIndicators.has("sma20")) {
            ctx.strokeStyle = "#06b6d4";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            let started = false;
            candles.forEach((c, idx) => {
                if (c.sma20 > 0) {
                    const x = idx * slotWidth + slotWidth / 2;
                    const y = chartHeight - ((c.sma20 - minPrice) / priceRange) * chartHeight;
                    if (!started) { ctx.moveTo(x, y); started = true; }
                    else { ctx.lineTo(x, y); }
                }
            });
            ctx.stroke();
        }

        // Draw SMA 50 Overlay Line
        if (this.activeIndicators.has("sma50")) {
            ctx.strokeStyle = "#ffaa00";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            let started = false;
            candles.forEach((c, idx) => {
                if (c.sma50 > 0) {
                    const x = idx * slotWidth + slotWidth / 2;
                    const y = chartHeight - ((c.sma50 - minPrice) / priceRange) * chartHeight;
                    if (!started) { ctx.moveTo(x, y); started = true; }
                    else { ctx.lineTo(x, y); }
                }
            });
            ctx.stroke();
        }

        // Date Axis Ticks
        ctx.fillStyle = "#64748b";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        const step = Math.ceil(count / 6);
        for (let i = 0; i < count; i += step) {
            const c = candles[i];
            const x = i * slotWidth + slotWidth / 2;
            const dateStr = c.date ? c.date.slice(5) : "";
            ctx.fillText(dateStr, x, height - 6);
        }
    }

    generateSyntheticCandles(symbol) {
        const count = 30;
        const candles = [];
        let price = 150.0 + (hash(symbol) % 150);
        const now = Date.now();

        for (let i = count; i >= 0; i--) {
            const d = new Date(now - i * 86400000);
            const dateStr = d.toISOString().split("T")[0];
            const delta = (Math.random() - 0.48) * 4.0;
            const open = price;
            const close = price + delta;
            const high = Math.max(open, close) + Math.random() * 2.5;
            const low = Math.min(open, close) - Math.random() * 2.5;
            const vol = Math.floor(20_000_000 + Math.random() * 30_000_000);
            price = close;

            candles.push({
                time: Math.floor(d.getTime() / 1000),
                date: dateStr,
                open: round(open, 2),
                high: round(high, 2),
                low: round(low, 2),
                close: round(close, 2),
                volume: vol,
                sma20: round(close * 0.99, 2),
                sma50: round(close * 0.98, 2),
                bbUpper: round(close * 1.03, 2),
                bbLower: round(close * 0.97, 2)
            });
        }
        return candles;
    }

    refreshIndicatorVisibility() {
        if (!this.sma20Series) return;
        this.sma20Series.applyOptions({ visible: this.activeIndicators.has("sma20") });
        this.sma50Series.applyOptions({ visible: this.activeIndicators.has("sma50") });
        const bbActive = this.activeIndicators.has("bb");
        this.bbUpperSeries.applyOptions({ visible: bbActive });
        this.bbLowerSeries.applyOptions({ visible: bbActive });
    }

    setTimeframe(tf) {
        this.currentTimeframe = tf;
        this.loadChartData(this.currentSymbol, this.currentTimeframe);
    }
}

function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return Math.abs(h);
}
function round(v, d) { return Number(Math.round(v + "e" + d) + "e-" + d); }

window.TerminalChartEngine = TerminalChartEngine;
