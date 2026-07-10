/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Portfolio Dashboard

   Handles:
   - Portfolio summary
   - Positions
   - Equity
   - Exposure
   - Refresh
========================================================== */

"use strict";

class PortfolioDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.portfolio =
            options.portfolio ??
            null;

        this.positionManager =
            options.positionManager ??
            null;

        this.tradeHistory =
            options.tradeHistory ??
            null;

        this.riskEngine =
            options.riskEngine ??
            null;

        this.summary = {

            equity: 0,

            cash: 0,

            exposure: 0,

            unrealizedPnL: 0,

            realizedPnL: 0,

            positions: 0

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

        this.updateSummary();

        this.emit(

            "portfolio:updated",

            this.summary

        );

    }

    /* ======================================================
       SUMMARY
    ====================================================== */

    updateSummary() {

        if (

            this.portfolio &&

            typeof this.portfolio.getSummary === "function"

        ) {

            this.summary = {

                ...this.summary,

                ...this.portfolio.getSummary()

            };

        }

        if (

            this.positionManager &&

            typeof this.positionManager.getAll === "function"

        ) {

            const positions =

                this.positionManager.getAll();

            this.summary.positions =

                positions.length;

            if (

                typeof this.positionManager.exposure === "function"

            ) {

                this.summary.exposure =

                    this.positionManager.exposure();

            }

        }

        if (

            this.tradeHistory &&

            typeof this.tradeHistory.totalProfit === "function"

        ) {

            this.summary.realizedPnL =

                this.tradeHistory.totalProfit();

        }

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    getSummary() {

        return {

            ...this.summary

        };

    }

    getPositions() {

        if (

            !this.positionManager ||

            typeof this.positionManager.getAll !== "function"

        ) {

            return [];

        }

        return this.positionManager.getAll();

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

            "trade:executed",

            () => this.refresh()

        );

        this.eventBus.on(

            "portfolio:refresh",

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

            positions:

                this.summary.positions,

            exposure:

                this.summary.exposure,

            realizedPnL:

                this.summary.realizedPnL,

            equity:

                this.summary.equity

        };

    }

}

window.PortfolioDashboard = PortfolioDashboard;