/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Performance Dashboard

   Handles:
   - Portfolio performance
   - Strategy performance
   - Trade statistics
   - Performance metrics
========================================================== */

"use strict";

class PerformanceDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.strategy =
            options.strategy ??
            null;

        this.tradeHistory =
            options.tradeHistory ??
            null;

        this.portfolio =
            options.portfolio ??
            null;

        this.metrics = {

            totalReturn: 0,

            dailyReturn: 0,

            monthlyReturn: 0,

            annualReturn: 0,

            cagr: 0,

            trades: 0,

            wins: 0,

            losses: 0,

            winRate: 0,

            averageWin: 0,

            averageLoss: 0,

            profitFactor: 0,

            expectancy: 0,

            largestWin: 0,

            largestLoss: 0,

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

        this.calculate();

        this.metrics.lastUpdated = Date.now();

        this.emit(

            "performance:updated",

            this.getMetrics()

        );

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate() {

        const trades =

            this.tradeHistory?.getAll?.() ??

            [];

        this.metrics.trades =

            trades.length;

        const wins =

            trades.filter(

                trade => trade.pnl > 0

            );

        const losses =

            trades.filter(

                trade => trade.pnl < 0

            );

        this.metrics.wins =

            wins.length;

        this.metrics.losses =

            losses.length;

        this.metrics.winRate =

            trades.length

                ? (wins.length / trades.length) * 100

                : 0;

        const totalWin =

            wins.reduce(

                (sum, trade) => sum + trade.pnl,

                0

            );

        const totalLoss =

            Math.abs(

                losses.reduce(

                    (sum, trade) => sum + trade.pnl,

                    0

                )

            );

        this.metrics.averageWin =

            wins.length

                ? totalWin / wins.length

                : 0;

        this.metrics.averageLoss =

            losses.length

                ? totalLoss / losses.length

                : 0;

        this.metrics.profitFactor =

            totalLoss === 0

                ? 0

                : totalWin / totalLoss;

        this.metrics.expectancy =

            this.metrics.winRate / 100 *

            this.metrics.averageWin -

            (1 - this.metrics.winRate / 100) *

            this.metrics.averageLoss;

        this.metrics.largestWin =

            wins.length

                ? Math.max(...wins.map(t => t.pnl))

                : 0;

        this.metrics.largestLoss =

            losses.length

                ? Math.min(...losses.map(t => t.pnl))

                : 0;

        if (

            this.portfolio?.getSummary

        ) {

            const summary =

                this.portfolio.getSummary();

            this.metrics.totalReturn =

                summary.totalReturn ?? 0;

            this.metrics.dailyReturn =

                summary.dailyReturn ?? 0;

            this.metrics.monthlyReturn =

                summary.monthlyReturn ?? 0;

            this.metrics.annualReturn =

                summary.annualReturn ?? 0;

            this.metrics.cagr =

                summary.cagr ?? 0;

        }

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

            "trade:executed",

            () => this.refresh()

        );

        this.eventBus.on(

            "portfolio:updated",

            () => this.refresh()

        );

        this.eventBus.on(

            "performance:refresh",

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
       GETTERS
    ====================================================== */

    getMetrics() {

        return {

            ...this.metrics

        };

    }

    status() {

        return {

            trades:

                this.metrics.trades,

            winRate:

                this.metrics.winRate,

            totalReturn:

                this.metrics.totalReturn

        };

    }

}

window.PerformanceDashboard = PerformanceDashboard;