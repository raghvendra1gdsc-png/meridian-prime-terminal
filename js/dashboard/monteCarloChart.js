/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Monte Carlo Chart

   Handles:
   - Monte Carlo simulation results
   - Statistical summaries
   - Percentile paths
   - Chart data preparation
========================================================== */

"use strict";

class MonteCarloChart {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.engine =
            options.engine ??
            null;

        this.simulations = [];

        this.statistics = {};

        this.percentiles = {};

        this.lastRun = null;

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

            typeof this.engine.run === "function"

        ) {

            const result =

                this.engine.run();

            this.simulations =

                result.simulations ??

                [];

            this.statistics =

                result.statistics ??

                {};

            this.percentiles =

                result.percentiles ??

                {};

            this.lastRun = Date.now();

        }

        this.emit(

            "montecarlo:updated",

            this.getData()

        );

    }

    /* ======================================================
       DATA
    ====================================================== */

    getData() {

        return {

            simulations:

                [...this.simulations],

            statistics:

                {

                    ...this.statistics

                },

            percentiles:

                {

                    ...this.percentiles

                },

            lastRun:

                this.lastRun

        };

    }

    getSimulation(index) {

        return (

            this.simulations[index]

            ??

            null

        );

    }

    clear() {

        this.simulations = [];

        this.statistics = {};

        this.percentiles = {};

        this.lastRun = null;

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

            "montecarlo:refresh",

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

            simulations:

                this.simulations.length,

            lastRun:

                this.lastRun

        };

    }

}

window.MonteCarloChart = MonteCarloChart;