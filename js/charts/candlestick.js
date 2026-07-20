/* ==========================================================

   Professional Candlestick Engine
   Powered by TradingView Lightweight Charts
========================================================== */

"use strict";

class CandlestickChart {

    constructor(options = {}) {

        this.eventBus = options.eventBus ?? null;
        this.marketData = options.marketData ?? null;

        this.container = document.getElementById("chartContainer");

        this.chart = null;
        this.series = null;
        this.lastPrice = 210;

        if (!this.container) {

            console.warn("chartContainer not found.");

            return;

        }

        this.initializeChart();

        if (

            this.eventBus &&

            typeof this.eventBus.on === "function"

        ) {

            this.eventBus.on(

                "market:update",

                data => this.update(data)

            );

        }

        window.addEventListener(

            "resize",

            () => this.resize()

        );

    }

    /* ==========================================
       INITIALIZE CHART
    ========================================== */

    initializeChart() {

        this.container.innerHTML = "";

        this.chart = LightweightCharts.createChart(this.container, {

            width: this.container.clientWidth,

            height: this.container.clientHeight,

            layout: {

                background: { color: "#000000" },

                textColor: "#ffaa00"

            },

            grid: {

                vertLines: { color: "#151515" },

                horzLines: { color: "#151515" }

            },

            crosshair: { mode: 1 },

            rightPriceScale: { borderColor: "#333" },

            timeScale: {

                borderColor: "#333",

                timeVisible: true,

                secondsVisible: false

            }

        });

        this.series = this.createCandleSeries();

        if (!this.series) {

            this.container.innerHTML =

                "<div style='color:#ff4444;padding:12px;'>" +

                "Chart library version mismatch — see console." +

                "</div>";

            return;

        }

        const initial = this.generateInitialCandles();

        this.series.setData(initial);

        this.lastPrice = initial[initial.length - 1].close;

        this.chart.timeScale().fitContent();

    }

    /* ==========================================
       CANDLE SERIES (version-safe)
    ========================================== */

    createCandleSeries() {

        const seriesOptions = {

            upColor: "#00ff66",

            downColor: "#ff4444",

            borderVisible: false,

            wickUpColor: "#00ff66",

            wickDownColor: "#ff4444"

        };

        if (typeof this.chart.addCandlestickSeries === "function") {

            return this.chart.addCandlestickSeries(seriesOptions);

        }

        if (

            typeof this.chart.addSeries === "function" &&

            LightweightCharts.CandlestickSeries

        ) {

            return this.chart.addSeries(

                LightweightCharts.CandlestickSeries,

                seriesOptions

            );

        }

        console.error(

            "LightweightCharts: no compatible candlestick series method found.",

            "Loaded API keys:",

            Object.keys(LightweightCharts)

        );

        return null;

    }

    /* ==========================================
       SAMPLE DATA
    ========================================== */

    generateInitialCandles() {

        const data = [];

        let price = this.lastPrice;

        const start = Math.floor(Date.now() / 1000) - 300 * 60;

        for (let i = 0; i < 300; i++) {

            const open = price;

            const close = open + (Math.random() - 0.5) * 3;

            const high = Math.max(open, close) + Math.random() * 2;

            const low = Math.min(open, close) - Math.random() * 2;

            data.push({

                time: start + i * 60,

                open: Number(open.toFixed(2)),

                high: Number(high.toFixed(2)),

                low: Number(low.toFixed(2)),

                close: Number(close.toFixed(2))

            });

            price = close;

        }

        return data;

    }

    /* ==========================================
       LIVE UPDATE
    ========================================== */

    update(data) {

        if (!this.series) return;

        const price =

            data?.price ??

            data?.close ??

            null;

        const now = Math.floor(Date.now() / 1000);

        const open = this.lastPrice;

        const close =

            price !== null

                ? Number(price)

                : open + (Math.random() - 0.5) * 2;

        const high = Math.max(open, close) + Math.random();

        const low = Math.min(open, close) - Math.random();

        this.series.update({

            time: now,

            open: Number(open.toFixed(2)),

            high: Number(high.toFixed(2)),

            low: Number(low.toFixed(2)),

            close: Number(close.toFixed(2))

        });

        this.lastPrice = close;

    }

    /* ==========================================
       RENDER / RESIZE
    ========================================== */

    render() {

        this.resize();

    }

    resize() {

        if (!this.chart || !this.container) return;

        this.chart.applyOptions({

            width: this.container.clientWidth,

            height: this.container.clientHeight

        });

    }

}

window.CandlestickChart = CandlestickChart;