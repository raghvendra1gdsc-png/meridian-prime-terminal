/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Charts Dashboard

   Handles:
   - Chart registration
   - Active chart
   - Symbol switching
   - Timeframe switching
   - Refresh
========================================================== */

"use strict";

class ChartsDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.charts = new Map();

        this.activeChart = null;

        this.symbol =
            CONFIG.MARKET.DEFAULT_SYMBOL;

        this.interval =
            CONFIG.MARKET.DEFAULT_INTERVAL;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        return this;

    }

    /* ======================================================
       REGISTER CHART
    ====================================================== */

    register(name, chart) {

        this.charts.set(name, chart);

        if (!this.activeChart) {

            this.activeChart = chart;

        }

        return chart;

    }

    unregister(name) {

        if (

            this.activeChart ===

            this.charts.get(name)

        ) {

            this.activeChart = null;

        }

        return this.charts.delete(name);

    }

    /* ======================================================
       ACTIVE CHART
    ====================================================== */

    setActive(name) {

        const chart = this.charts.get(name);

        if (!chart) {

            return false;

        }

        this.activeChart = chart;

        this.emit(

            "chart:active",

            { name }

        );

        return true;

    }

    getActive() {

        return this.activeChart;

    }

    /* ======================================================
       SYMBOL
    ====================================================== */

    setSymbol(symbol) {

        this.symbol = symbol;

        for (const chart of this.charts.values()) {

            if (

                typeof chart.setSymbol === "function"

            ) {

                chart.setSymbol(symbol);

            }

        }

        this.emit(

            "market:symbol",

            { symbol }

        );

    }

    /* ======================================================
       INTERVAL
    ====================================================== */

    setInterval(interval) {

        this.interval = interval;

        for (const chart of this.charts.values()) {

            if (

                typeof chart.setInterval === "function"

            ) {

                chart.setInterval(interval);

            }

        }

        this.emit(

            "market:interval",

            { interval }

        );

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        for (const chart of this.charts.values()) {

            if (

                typeof chart.refresh === "function"

            ) {

                chart.refresh();

            }

        }

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus ||

            !this.eventBus.on

        ) {

            return;

        }

        this.eventBus.on(

            "market:update",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        if (

            this.eventBus &&

            this.eventBus.emit

        ) {

            this.eventBus.emit(

                event,

                payload

            );

        }

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            charts: this.charts.size,

            symbol: this.symbol,

            interval: this.interval,

            active:

                this.activeChart
                    ? true
                    : false

        };

    }

}

window.ChartsDashboard = ChartsDashboard;