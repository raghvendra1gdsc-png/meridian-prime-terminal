/* ==========================================================
   JPMC PORTFOLIO TRACKER
   P&L Dashboard

   Handles:
   - Realized P&L
   - Unrealized P&L
   - Total P&L
   - Trade statistics
========================================================== */

"use strict";

class PnLDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.tradeHistory =
            options.tradeHistory ??
            null;

        this.positionManager =
            options.positionManager ??
            null;

        this.marketData =
            options.marketData ??
            null;

        this.stats = {

            realizedPnL: 0,

            unrealizedPnL: 0,

            totalPnL: 0,

            trades: 0,

            wins: 0,

            losses: 0,

            winRate: 0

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

        this.emit(

            "pnl:updated",

            this.stats

        );

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate() {

        this.calculateRealized();

        this.calculateUnrealized();

        this.calculateTotals();

    }

    calculateRealized() {

        if (!this.tradeHistory) {

            return;

        }

        if (

            typeof this.tradeHistory.totalProfit === "function"

        ) {

            this.stats.realizedPnL =

                this.tradeHistory.totalProfit();

        }

        if (

            typeof this.tradeHistory.count === "function"

        ) {

            this.stats.trades =

                this.tradeHistory.count();

        }

        if (

            typeof this.tradeHistory.winRate === "function"

        ) {

            this.stats.winRate =

                this.tradeHistory.winRate();

        }

        const trades =

            this.tradeHistory.getAll?.() ?? [];

        this.stats.wins =

            trades.filter(t => t.pnl > 0).length;

        this.stats.losses =

            trades.filter(t => t.pnl < 0).length;

    }

    calculateUnrealized() {

        this.stats.unrealizedPnL = 0;

        if (

            !this.positionManager ||

            !this.marketData

        ) {

            return;

        }

        const positions =

            this.positionManager.getAll?.() ?? [];

        for (const position of positions) {

            const price =

                this.marketData.getPrice?.(

                    position.symbol

                );

            if (

                typeof price !== "number"

            ) {

                continue;

            }

            this.stats.unrealizedPnL +=

                this.positionManager.unrealizedPnL(

                    position.symbol,

                    price

                );

        }

    }

    calculateTotals() {

        this.stats.totalPnL =

            this.stats.realizedPnL +

            this.stats.unrealizedPnL;

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    getStats() {

        return {

            ...this.stats

        };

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

            "market:update",

            () => this.refresh()

        );

        this.eventBus.on(

            "portfolio:refresh",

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

            ...this.stats

        };

    }

}

window.PnLDashboard = PnLDashboard;