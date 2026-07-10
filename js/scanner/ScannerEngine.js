/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Engine
========================================================== */

"use strict";

class ScannerEngine {

    constructor(options = {}) {

        this.rules = [];

        this.results = [];

        this.history = [];

        this.running = false;

        this.lastRun = null;

        this.marketDataService =
            options.marketDataService || null;

        this.eventBus =
            options.eventBus || window.eventBus;

        this.logger =
            options.logger || window.Logger;

    }

    /* ======================================================
       RULE MANAGEMENT
    ====================================================== */

    addRule(rule) {

        this.rules.push(rule);

        this.eventBus?.emit(
            "scanner:ruleAdded",
            rule
        );

    }

    removeRule(id) {

        this.rules = this.rules.filter(

            rule => rule.id !== id

        );

        this.eventBus?.emit(
            "scanner:ruleRemoved",
            id
        );

    }

    clearRules() {

        this.rules = [];

    }

    getRules() {

        return [...this.rules];

    }

    /* ======================================================
       RUN SCAN
    ====================================================== */

    async scan(symbols = []) {

        this.running = true;

        this.results = [];

        this.lastRun = Date.now();

        this.eventBus?.emit(

            "scanner:started",

            {

                symbols:

                    symbols.length

            }

        );

        for (

            const symbol of symbols

        ) {

            try {

                const marketData =

                    await this.loadMarketData(

                        symbol

                    );

                if (!marketData)

                    continue;

                const matches =

                    this.evaluateRules(

                        symbol,

                        marketData

                    );

                this.results.push(

                    ...matches

                );

            }

            catch (error) {

                this.logger?.error?.(

                    error

                );

            }

        }

        this.running = false;

        this.history.push({

            timestamp:

                this.lastRun,

            symbols:

                symbols.length,

            matches:

                this.results.length

        });

        this.eventBus?.emit(

            "scanner:completed",

            this.results

        );

        return this.results;

    }

    /* ======================================================
       LOAD MARKET DATA
    ====================================================== */

    async loadMarketData(symbol) {

        if (

            !this.marketDataService

        ) {

            return null;

        }

        return await this.marketDataService

            .getQuote(symbol);

    }

    /* ======================================================
       RULE EVALUATION
    ====================================================== */

    evaluateRules(

        symbol,

        marketData

    ) {

        const matches = [];

        for (

            const rule of this.rules

        ) {

            if (

                rule.evaluate(

                    marketData

                )

            ) {

                matches.push({

                    symbol,

                    ruleId:

                        rule.id,

                    ruleName:

                        rule.name,

                    timestamp:

                        Date.now(),

                    data:

                        marketData

                });

            }

        }

        return matches;

    }

    /* ======================================================
       HISTORY
    ====================================================== */

    getHistory() {

        return [...this.history];

    }

    clearHistory() {

        this.history = [];

    }

    /* ======================================================
       RESULTS
    ====================================================== */

    getResults() {

        return [...this.results];

    }

    clearResults() {

        this.results = [];

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            running:

                this.running,

            rules:

                this.rules.length,

            results:

                this.results.length,

            lastRun:

                this.lastRun,

            history:

                this.history.length

        };

    }

}

window.ScannerEngine = ScannerEngine;