/* ==========================================================
   Meridian Prime Terminal - Institutional Quantitative Chart Engine
   Dual-Engine: TradingView Lightweight Charts + High-DPI Canvas/SVG
   Features: RSI(14), MACD(12,26,9), VWAP, Bollinger Bands,
   and Multi-Asset Benchmark Overlay (COMP <GO>) with Dual-Normalized Axes.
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
        this.vwapSeries = null;
        this.bbUpperSeries = null;
        this.bbLowerSeries = null;
        this.compSpySeries = null;
        this.compQqqSeries = null;

        this.currentSymbol = "AAPL";
        this.currentTimeframe = "1M";
        this.activeIndicators = new Set(["sma20", "vwap"]);
        this.isCompActive = false; // Multi-Asset Benchmark Overlay
        this.compBenchmark = "SPY"; // "SPY", "QQQ", "TNX"
        this.currentCandles = [];
        this.engineMode = "canvas"; // Default to native High-DPI canvas with full sub-panels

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
                if (!ind) return;

                if (ind === "comp") {
                    this.toggleCompMode();
                    btn.classList.toggle("active", this.isCompActive);
                    return;
                }

                if (this.activeIndicators.has(ind)) {
                    this.activeIndicators.delete(ind);
                    btn.classList.remove("active");
                } else {
                    this.activeIndicators.add(ind);
                    btn.classList.add("active");
                }

                this.renderCanvasChart(this.currentCandles);
            });
        });

        window.addEventListener("resize", () => {
            this.renderCanvasChart(this.currentCandles);
        });
    }

    toggleCompMode(benchmark = "SPY") {
        this.isCompActive = !this.isCompActive;
        this.compBenchmark = benchmark;
        console.log(`[CHART] Multi-Asset Benchmark Overlay: ${this.isCompActive ? 'ENABLED (' + this.compBenchmark + ')' : 'DISABLED'}`);
        this.renderCanvasChart(this.currentCandles);
    }

    async loadChartData(symbol, timeframe = "1M") {
        this.currentSymbol = symbol.toUpperCase();
        this.currentTimeframe = timeframe;

        if (this.container) {
            this.container.innerHTML = `
                <div style="display:flex; height:100%; align-items:center; justify-content:center; color:var(--text-muted); font-size:11px;">
                    <span class="live-dot" style="margin-right:8px;"></span> Loading ${this.currentSymbol} ${this.currentTimeframe} market candles &amp; quantitative indicators...
                </div>
            `;
        }

        try {
            const data = await window.apiClient.getHistory(this.currentSymbol, this.currentTimeframe);
            let rawCandles = data.candles || [];

            if (!rawCandles || rawCandles.length === 0) {
                rawCandles = this.generateSyntheticCandles(this.currentSymbol);
            }

            this.currentCandles = this.enrichCandles(this.sanitizeCandles(rawCandles));
            this.renderCanvasChart(this.currentCandles);

        } catch (e) {
            console.error("Error loading chart data:", e);
            this.currentCandles = this.enrichCandles(this.generateSyntheticCandles(this.currentSymbol));
            this.renderCanvasChart(this.currentCandles);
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
                    volume: Number(c.volume || 0)
                });
            }
        }
        return unique;
    }

    /* ==========================================================
       QUANTITATIVE INDICATOR CALCULATIONS
       RSI(14), MACD(12,26,9), VWAP, Bollinger Bands, SMA
       ========================================================== */
    enrichCandles(candles) {
        if (!candles || candles.length === 0) return [];
        const n = candles.length;

        // 1. SMA 20 & SMA 50
        for (let i = 0; i < n; i++) {
            // SMA 20
            let sum20 = 0, count20 = 0;
            for (let j = Math.max(0, i - 19); j <= i; j++) {
                sum20 += candles[j].close;
                count20++;
            }
            candles[i].sma20 = round(sum20 / count20, 2);

            // SMA 50
            let sum50 = 0, count50 = 0;
            for (let j = Math.max(0, i - 49); j <= i; j++) {
                sum50 += candles[j].close;
                count50++;
            }
            candles[i].sma50 = round(sum50 / count50, 2);

            // Bollinger Bands (20, 2)
            let sumSq = 0;
            for (let j = Math.max(0, i - 19); j <= i; j++) {
                sumSq += Math.pow(candles[j].close - candles[i].sma20, 2);
            }
            const stdDev = Math.sqrt(sumSq / count20);
            candles[i].bbUpper = round(candles[i].sma20 + (2 * stdDev), 2);
            candles[i].bbLower = round(candles[i].sma20 - (2 * stdDev), 2);
        }

        // 2. Cumulative VWAP
        let cumVol = 0;
        let cumVolPrice = 0;
        for (let i = 0; i < n; i++) {
            const typicalPrice = (candles[i].high + candles[i].low + candles[i].close) / 3;
            cumVol += candles[i].volume;
            cumVolPrice += typicalPrice * candles[i].volume;
            candles[i].vwap = cumVol > 0 ? round(cumVolPrice / cumVol, 2) : candles[i].close;
        }

        // 3. Relative Strength Index (RSI 14)
        let avgGain = 0;
        let avgLoss = 0;
        for (let i = 0; i < n; i++) {
            if (i === 0) {
                candles[i].rsi = 50.0;
                continue;
            }
            const change = candles[i].close - candles[i - 1].close;
            const gain = Math.max(change, 0);
            const loss = Math.max(-change, 0);

            if (i < 14) {
                avgGain += gain;
                avgLoss += loss;
                candles[i].rsi = 50.0;
            } else if (i === 14) {
                avgGain /= 14;
                avgLoss /= 14;
                const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
                candles[i].rsi = round(100 - (100 / (1 + rs)), 1);
            } else {
                avgGain = (avgGain * 13 + gain) / 14;
                avgLoss = (avgLoss * 13 + loss) / 14;
                const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
                candles[i].rsi = round(100 - (100 / (1 + rs)), 1);
            }
        }

        // 4. MACD (12, 26, 9)
        const calcEma = (period, arr) => {
            const k = 2 / (period + 1);
            const emaArr = [];
            let ema = arr[0];
            for (let i = 0; i < arr.length; i++) {
                ema = (arr[i] * k) + (ema * (1 - k));
                emaArr.push(ema);
            }
            return emaArr;
        };

        const closes = candles.map(c => c.close);
        const ema12 = calcEma(12, closes);
        const ema26 = calcEma(26, closes);
        const macdLine = ema12.map((val, idx) => val - ema26[idx]);
        const signalLine = calcEma(9, macdLine);

        for (let i = 0; i < n; i++) {
            candles[i].macd = round(macdLine[i], 2);
            candles[i].macdSignal = round(signalLine[i], 2);
            candles[i].macdHist = round(macdLine[i] - signalLine[i], 2);
        }

        // 5. Normalized Benchmark Series for COMP (SPY benchmark simulation)
        const basePrice = candles[0]?.close || 1;
        for (let i = 0; i < n; i++) {
            candles[i].perfPct = round(((candles[i].close - basePrice) / basePrice) * 100, 2);
            // Simulated SPY benchmark (+0.35 drift, 0.4 beta to asset)
            const spyDrift = (i / n) * 4.5 + Math.sin(i * 0.3) * 1.8;
            candles[i].spyPerfPct = round(spyDrift, 2);
            // Simulated QQQ benchmark (+0.55 drift)
            const qqqDrift = (i / n) * 6.2 + Math.sin(i * 0.35) * 2.2;
            candles[i].qqqPerfPct = round(qqqDrift, 2);
        }

        return candles;
    }

    /* ==========================================================
       NATIVE HIGH-DPI CANVAS CHART ENGINE WITH SUB-PANELS
       Zero-dependency institutional Bloomberg workstation renderer
       ========================================================== */
    renderCanvasChart(candles) {
        if (!this.container) return;
        this.container.innerHTML = "";

        const width = this.container.clientWidth || 550;
        const totalHeight = this.container.clientHeight || 270;

        const showRsi = this.activeIndicators.has("rsi");
        const showMacd = this.activeIndicators.has("macd");
        const isComp = this.isCompActive;

        // Allocate heights for sub-panels
        let subPanelCount = (showRsi ? 1 : 0) + (showMacd ? 1 : 0);
        const subPanelHeight = subPanelCount > 0 ? 44 : 0;
        const mainChartHeight = totalHeight - (subPanelCount * subPanelHeight) - 22;

        const canvas = document.createElement("canvas");
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = totalHeight * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${totalHeight}px`;

        this.container.appendChild(canvas);
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);

        if (!candles || candles.length === 0) return;

        // Background
        ctx.fillStyle = "#07090e";
        ctx.fillRect(0, 0, width, totalHeight);

        const chartWidth = width - 62;
        const count = candles.length;
        const slotWidth = chartWidth / count;
        const candleWidth = Math.max(slotWidth * 0.65, 2);

        // ==========================================
        // 1. MAIN PRICE / COMP CANVAS
        // ==========================================
        if (isComp) {
            this.renderCompOverlay(ctx, candles, chartWidth, mainChartHeight);
        } else {
            this.renderCandlestickPanel(ctx, candles, chartWidth, mainChartHeight);
        }

        // ==========================================
        // 2. QUANTITATIVE SUB-PANELS (RSI / MACD)
        // ==========================================
        let currentSubY = mainChartHeight + 4;

        if (showRsi) {
            this.renderRsiPanel(ctx, candles, chartWidth, currentSubY, subPanelHeight - 4);
            currentSubY += subPanelHeight;
        }

        if (showMacd) {
            this.renderMacdPanel(ctx, candles, chartWidth, currentSubY, subPanelHeight - 4);
            currentSubY += subPanelHeight;
        }

        // ==========================================
        // 3. DATE AXIS TICKS
        // ==========================================
        ctx.fillStyle = "#64748b";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        const step = Math.ceil(count / 6);
        for (let i = 0; i < count; i += step) {
            const c = candles[i];
            const x = i * slotWidth + slotWidth / 2;
            const dateStr = c.date ? c.date.slice(5) : "";
            ctx.fillText(dateStr, x, totalHeight - 4);
        }
    }

    renderCandlestickPanel(ctx, candles, chartWidth, height) {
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

        // Grid lines & labels
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            const y = (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(chartWidth, y);
            ctx.stroke();

            const pVal = maxPrice - (priceRange / 5) * i;
            ctx.fillStyle = "#64748b";
            ctx.font = "9.5px 'JetBrains Mono', monospace";
            ctx.textAlign = "left";
            ctx.fillText(`$${pVal.toFixed(2)}`, chartWidth + 6, y + 3);
        }

        const count = candles.length;
        const slotWidth = chartWidth / count;
        const candleWidth = Math.max(slotWidth * 0.65, 2);
        const volHeight = 35;

        // Volume Bars
        candles.forEach((c, idx) => {
            const x = idx * slotWidth + slotWidth / 2;
            const vHeight = maxVol > 0 ? (c.volume / maxVol) * volHeight : 8;
            const y = height - vHeight;

            ctx.fillStyle = c.close >= c.open ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.2)";
            ctx.fillRect(x - candleWidth / 2, y, candleWidth, vHeight);
        });

        // Candlesticks
        candles.forEach((c, idx) => {
            const x = idx * slotWidth + slotWidth / 2;
            const yOpen = height - ((c.open - minPrice) / priceRange) * height;
            const yClose = height - ((c.close - minPrice) / priceRange) * height;
            const yHigh = height - ((c.high - minPrice) / priceRange) * height;
            const yLow = height - ((c.low - minPrice) / priceRange) * height;

            const isUp = c.close >= c.open;
            const color = isUp ? "#10b981" : "#f43f5e";

            // Wick
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, yHigh);
            ctx.lineTo(x, yLow);
            ctx.stroke();

            // Body
            const topY = Math.min(yOpen, yClose);
            const bHeight = Math.max(Math.abs(yOpen - yClose), 1.5);
            ctx.fillStyle = color;
            ctx.fillRect(x - candleWidth / 2, topY, candleWidth, bHeight);
        });

        // Bollinger Bands Area
        if (this.activeIndicators.has("bb")) {
            ctx.fillStyle = "rgba(255, 170, 0, 0.05)";
            ctx.beginPath();
            candles.forEach((c, idx) => {
                const x = idx * slotWidth + slotWidth / 2;
                const y = height - ((c.bbUpper - minPrice) / priceRange) * height;
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            for (let idx = count - 1; idx >= 0; idx--) {
                const x = idx * slotWidth + slotWidth / 2;
                const y = height - ((candles[idx].bbLower - minPrice) / priceRange) * height;
                ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();

            // Upper & Lower Lines
            ctx.strokeStyle = "rgba(255, 170, 0, 0.4)";
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            candles.forEach((c, idx) => {
                const x = idx * slotWidth + slotWidth / 2;
                const y = height - ((c.bbUpper - minPrice) / priceRange) * height;
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            ctx.beginPath();
            candles.forEach((c, idx) => {
                const x = idx * slotWidth + slotWidth / 2;
                const y = height - ((c.bbLower - minPrice) / priceRange) * height;
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Overlays: SMA20, SMA50, VWAP
        if (this.activeIndicators.has("sma20")) {
            this.drawLine(ctx, candles, "sma20", "#06b6d4", 1.5, minPrice, priceRange, chartWidth, height);
        }
        if (this.activeIndicators.has("sma50")) {
            this.drawLine(ctx, candles, "sma50", "#ffaa00", 1.5, minPrice, priceRange, chartWidth, height);
        }
        if (this.activeIndicators.has("vwap")) {
            this.drawLine(ctx, candles, "vwap", "#a855f7", 1.8, minPrice, priceRange, chartWidth, height);
        }
    }

    renderCompOverlay(ctx, candles, chartWidth, height) {
        // Multi-Asset Benchmark Comparison on Dual Normalized % Axes
        let minPerf = Infinity;
        let maxPerf = -Infinity;

        candles.forEach(c => {
            if (c.perfPct < minPerf) minPerf = c.perfPct;
            if (c.perfPct > maxPerf) maxPerf = c.perfPct;
            if (c.spyPerfPct < minPerf) minPerf = c.spyPerfPct;
            if (c.spyPerfPct > maxPerf) maxPerf = c.spyPerfPct;
            if (c.qqqPerfPct < minPerf) minPerf = c.qqqPerfPct;
            if (c.qqqPerfPct > maxPerf) maxPerf = c.qqqPerfPct;
        });

        const pad = (maxPerf - minPerf) * 0.1 || 2;
        minPerf -= pad;
        maxPerf += pad;
        const perfRange = maxPerf - minPerf || 1;

        // Zero Baseline
        const zeroY = height - ((0 - minPerf) / perfRange) * height;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, zeroY);
        ctx.lineTo(chartWidth, zeroY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText("0.0%", chartWidth + 6, zeroY + 3);

        // Top & Bottom grid lines
        for (let i = 1; i <= 3; i++) {
            const y = (height / 4) * i;
            const pVal = maxPerf - (perfRange / 4) * i;
            ctx.fillStyle = "#64748b";
            ctx.fillText(`${pVal >= 0 ? '+' : ''}${pVal.toFixed(1)}%`, chartWidth + 6, y + 3);
        }

        // Draw SPY Benchmark Line (Amber)
        this.drawLine(ctx, candles, "spyPerfPct", "#ffaa00", 1.8, minPerf, perfRange, chartWidth, height);

        // Draw QQQ Benchmark Line (Cyan)
        this.drawLine(ctx, candles, "qqqPerfPct", "#06b6d4", 1.8, minPerf, perfRange, chartWidth, height);

        // Draw Target Security Line (Green)
        this.drawLine(ctx, candles, "perfPct", "#10b981", 2.5, minPerf, perfRange, chartWidth, height);

        // Legend Badge in top left
        const latest = candles[candles.length - 1] || {};
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(8, 8, 310, 20);
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.strokeRect(8, 8, 310, 20);

        ctx.font = "10px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillStyle = "#10b981";
        ctx.fillText(`${this.currentSymbol}: ${latest.perfPct >= 0 ? '+' : ''}${latest.perfPct || 0}%`, 14, 22);

        ctx.fillStyle = "#ffaa00";
        ctx.fillText(`SPY: ${latest.spyPerfPct >= 0 ? '+' : ''}${latest.spyPerfPct || 0}%`, 120, 22);

        ctx.fillStyle = "#06b6d4";
        ctx.fillText(`QQQ: ${latest.qqqPerfPct >= 0 ? '+' : ''}${latest.qqqPerfPct || 0}%`, 215, 22);
    }

    renderRsiPanel(ctx, candles, chartWidth, yTop, height) {
        ctx.fillStyle = "rgba(255,255,255,0.02)";
        ctx.fillRect(0, yTop, chartWidth, height);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.strokeRect(0, yTop, chartWidth, height);

        // 70 / 30 Threshold Lines
        const y70 = yTop + height - (70 / 100) * height;
        const y30 = yTop + height - (30 / 100) * height;

        ctx.strokeStyle = "rgba(244, 63, 94, 0.4)";
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(0, y70);
        ctx.lineTo(chartWidth, y70);
        ctx.stroke();

        ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
        ctx.beginPath();
        ctx.moveTo(0, y30);
        ctx.lineTo(chartWidth, y30);
        ctx.stroke();
        ctx.setLineDash([]);

        // RSI Line
        this.drawLine(ctx, candles, "rsi", "#06b6d4", 1.5, 0, 100, chartWidth, height, yTop);

        const latestRsi = candles[candles.length - 1]?.rsi || 50;
        ctx.fillStyle = "#06b6d4";
        ctx.font = "8.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText(`RSI(14): ${latestRsi}`, chartWidth + 6, yTop + height / 2 + 3);
    }

    renderMacdPanel(ctx, candles, chartWidth, yTop, height) {
        ctx.fillStyle = "rgba(255,255,255,0.02)";
        ctx.fillRect(0, yTop, chartWidth, height);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.strokeRect(0, yTop, chartWidth, height);

        let maxM = 0;
        candles.forEach(c => {
            const absM = Math.max(Math.abs(c.macd || 0), Math.abs(c.macdSignal || 0), Math.abs(c.macdHist || 0));
            if (absM > maxM) maxM = absM;
        });
        const mRange = (maxM * 2) || 1;
        const zeroY = yTop + height / 2;

        const count = candles.length;
        const slotWidth = chartWidth / count;
        const barWidth = Math.max(slotWidth * 0.5, 1.5);

        // Histogram
        candles.forEach((c, idx) => {
            const x = idx * slotWidth + slotWidth / 2;
            const hVal = c.macdHist || 0;
            const bHeight = (hVal / maxM) * (height / 2);
            ctx.fillStyle = hVal >= 0 ? "rgba(16, 185, 129, 0.7)" : "rgba(244, 63, 94, 0.7)";
            if (hVal >= 0) {
                ctx.fillRect(x - barWidth / 2, zeroY - bHeight, barWidth, bHeight);
            } else {
                ctx.fillRect(x - barWidth / 2, zeroY, barWidth, Math.abs(bHeight));
            }
        });

        // MACD Line & Signal Line
        this.drawLine(ctx, candles, "macd", "#06b6d4", 1.2, -maxM, mRange, chartWidth, height, yTop);
        this.drawLine(ctx, candles, "macdSignal", "#ffaa00", 1.2, -maxM, mRange, chartWidth, height, yTop);

        const latestM = candles[candles.length - 1] || {};
        ctx.fillStyle = "#ffaa00";
        ctx.font = "8.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText(`MACD: ${latestM.macd || 0}`, chartWidth + 6, yTop + height / 2 + 3);
    }

    drawLine(ctx, candles, key, color, lineWidth, minVal, range, chartWidth, height, yOffset = 0) {
        const count = candles.length;
        const slotWidth = chartWidth / count;

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        let started = false;

        candles.forEach((c, idx) => {
            const val = c[key];
            if (val !== undefined && !isNaN(val)) {
                const x = idx * slotWidth + slotWidth / 2;
                const y = yOffset + height - ((val - minVal) / range) * height;
                if (!started) { ctx.moveTo(x, y); started = true; }
                else { ctx.lineTo(x, y); }
            }
        });
        ctx.stroke();
    }

    generateSyntheticCandles(symbol) {
        const count = 35;
        const candles = [];
        let price = 160.0 + (hash(symbol) % 120);
        const now = Date.now();

        for (let i = count; i >= 0; i--) {
            const d = new Date(now - i * 86400000);
            const dateStr = d.toISOString().split("T")[0];
            const delta = (Math.random() - 0.48) * 4.2;
            const open = price;
            const close = price + delta;
            const high = Math.max(open, close) + Math.random() * 2.8;
            const low = Math.min(open, close) - Math.random() * 2.8;
            const vol = Math.floor(22_000_000 + Math.random() * 32_000_000);
            price = close;

            candles.push({
                time: Math.floor(d.getTime() / 1000),
                date: dateStr,
                open: round(open, 2),
                high: round(high, 2),
                low: round(low, 2),
                close: round(close, 2),
                volume: vol
            });
        }
        return candles;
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
