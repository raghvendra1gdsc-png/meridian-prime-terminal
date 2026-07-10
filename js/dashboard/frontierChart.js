/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Efficient Frontier Chart

   Handles:
   - Efficient Frontier visualization
   - Portfolio point
   - Optimal portfolio
========================================================== */

"use strict";

class FrontierChart {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.engine =
            options.engine ??
            null;

        this.points = [];

        this.currentPortfolio = null;

        this.optimalPortfolio = null;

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

        if (

            this.engine &&

            typeof this.engine.calculate === "function"

        ) {

            const result =

                this.engine.calculate();

            this.points =

                result.points ??

                [];

            this.currentPortfolio =

                result.current ??

                null;

            this.optimalPortfolio =

                result.optimal ??

                null;

        }

        this.emit(

            "frontier:updated",

            this.getData()

        );

    }

    /* ======================================================
       DATA
    ====================================================== */

    getData() {

        return {

            frontier:

                [...this.points],

            current:

                this.currentPortfolio,

            optimal:

                this.optimalPortfolio

        };

    }

    setCurrentPortfolio(portfolio) {

        this.currentPortfolio = portfolio;

    }

    setOptimalPortfolio(portfolio) {

        this.optimalPortfolio = portfolio;

    }

    clear() {

        this.points = [];

        this.currentPortfolio = null;

        this.optimalPortfolio = null;

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus?.on

        ) {

            return;

        }

        this.eventBus.on(

            "portfolio:updated",

            () => this.refresh()

        );

        this.eventBus.on(

            "frontier:refresh",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            frontierPoints:

                this.points.length,

            hasCurrent:

                this.currentPortfolio !== null,

            hasOptimal:

                this.optimalPortfolio !== null

        };

    }

}

window.FrontierChart = FrontierChart;