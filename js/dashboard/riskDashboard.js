/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Risk Dashboard

   Handles:
   - Portfolio risk metrics
   - Risk engine integration
   - Risk statistics
========================================================== */

"use strict";

class RiskDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.riskEngine =
            options.riskEngine ??
            null;

        this.metrics = {

            var: 0,

            cvar: 0,

            volatility: 0,

            beta: 0,

            alpha: 0,

            sharpe: 0,

            sortino: 0,

            maxDrawdown: 0,

            correlation: 0,

            portfolioRisk: "LOW",

            lastUpdated: null

        };

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        this.refresh();

        return this;

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        this.collectMetrics();

        this.metrics.lastUpdated = Date.now();

        this.emit(

            "risk:updated",

            this.getMetrics()

        );

    }

    /* ======================================================
       COLLECT METRICS
    ====================================================== */

    collectMetrics() {

        if (

            !this.riskEngine

        ) {

            return;

        }

        const methods = {

            var: "getVaR",

            cvar: "getCVaR",

            volatility: "getVolatility",

            beta: "getBeta",

            alpha: "getAlpha",

            sharpe: "getSharpe",

            sortino: "getSortino",

            maxDrawdown: "getMaxDrawdown",

            correlation: "getCorrelation"

        };

        for (

            const [key, method]

            of Object.entries(methods)

        ) {

            if (

                typeof this.riskEngine[method] === "function"

            ) {

                this.metrics[key] =

                    this.riskEngine[method]();

            }

        }

        if (

            typeof this.riskEngine.getRiskLevel === "function"

        ) {

            this.metrics.portfolioRisk =

                this.riskEngine.getRiskLevel();

        }

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    getMetrics() {

        return {

            ...this.metrics

        };

    }

    getMetric(name) {

        return this.metrics[name];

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

            "portfolio:updated",

            () => this.refresh()

        );

        this.eventBus.on(

            "risk:refresh",

            () => this.refresh()

        );

        this.eventBus.on(

            "trade:executed",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        if (

            this.eventBus?.emit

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

            riskLevel:

                this.metrics.portfolioRisk,

            lastUpdated:

                this.metrics.lastUpdated

        };

    }

}

window.RiskDashboard = RiskDashboard;