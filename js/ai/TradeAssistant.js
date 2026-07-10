/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Trade Assistant
   Helps size orders, set stops/targets, and manage
   open positions based on account risk parameters.
========================================================== */

"use strict";

class TradeAssistant {

    constructor(options = {}) {

        this.defaultRiskPercent = options.defaultRiskPercent || 1;

        this.defaultRewardRiskRatio = options.defaultRewardRiskRatio || 2;

    }

    /* ==========================================
       POSITION SIZING
       accountValue: total account equity
       entry / stop: prices
       riskPercent: % of account willing to risk (e.g. 1)
    ========================================== */

    sizePosition({

        symbol,

        accountValue,

        entry,

        stop,

        riskPercent = this.defaultRiskPercent

    }) {

        if (!accountValue || !entry || !stop || entry === stop) {

            return {

                symbol,

                quantity: 0,

                error: "Missing or invalid inputs for position sizing."

            };

        }

        const riskAmount = accountValue * (riskPercent / 100);

        const perShareRisk = Math.abs(entry - stop);

        const quantity = Math.floor(riskAmount / perShareRisk);

        return {

            symbol,

            quantity,

            riskAmount,

            perShareRisk,

            riskPercent

        };

    }

    /* ==========================================
       STOP-LOSS SUGGESTION (ATR based)
       direction: "long" | "short"
    ========================================== */

    suggestStopLoss({ entry, atr, direction = "long", multiplier = 2 }) {

        if (!entry || !atr) return null;

        const distance = atr * multiplier;

        return direction === "long"

            ? entry - distance

            : entry + distance;

    }

    /* ==========================================
       TAKE-PROFIT SUGGESTION
       Based on reward:risk ratio off the stop distance
    ========================================== */

    suggestTakeProfit({

        entry,

        stop,

        direction = "long",

        rewardRiskRatio = this.defaultRewardRiskRatio

    }) {

        if (!entry || !stop) return null;

        const riskDistance = Math.abs(entry - stop);

        const rewardDistance = riskDistance * rewardRiskRatio;

        return direction === "long"

            ? entry + rewardDistance

            : entry - rewardDistance;

    }

    /* ==========================================
       BUILD FULL TRADE PLAN
    ========================================== */

    buildTradePlan({

        symbol,

        accountValue,

        entry,

        atr,

        direction = "long",

        riskPercent = this.defaultRiskPercent,

        rewardRiskRatio = this.defaultRewardRiskRatio

    }) {

        const stop = this.suggestStopLoss({ entry, atr, direction });

        const target = this.suggestTakeProfit({

            entry,

            stop,

            direction,

            rewardRiskRatio

        });

        const sizing = this.sizePosition({

            symbol,

            accountValue,

            entry,

            stop,

            riskPercent

        });

        return {

            symbol,

            direction,

            entry,

            stop,

            target,

            quantity: sizing.quantity,

            riskPercent,

            rewardRiskRatio,

            riskAmount: sizing.riskAmount

        };

    }

    /* ==========================================
       TRAILING STOP UPDATE
       Ratchets a long stop up (never down), or a
       short stop down (never up).
    ========================================== */

    updateTrailingStop({

        currentStop,

        currentPrice,

        atr,

        direction = "long",

        multiplier = 2

    }) {

        const distance = atr * multiplier;

        if (direction === "long") {

            const proposed = currentPrice - distance;

            return Math.max(currentStop, proposed);

        }

        const proposed = currentPrice + distance;

        return Math.min(currentStop, proposed);

    }

    /* ==========================================
       POSITION HEALTH CHECK
       Flags whether an open position is near its stop
       or target, and reports unrealized P/L.
    ========================================== */

    checkPosition({

        symbol,

        entry,

        currentPrice,

        stop,

        target,

        quantity,

        direction = "long"

    }) {

        const unrealizedPnL =

            direction === "long"

                ? (currentPrice - entry) * quantity

                : (entry - currentPrice) * quantity;

        const percentToStop =

            direction === "long"

                ? ((currentPrice - stop) / (entry - stop)) * 100

                : ((stop - currentPrice) / (stop - entry)) * 100;

        const percentToTarget =

            direction === "long"

                ? ((currentPrice - entry) / (target - entry)) * 100

                : ((entry - currentPrice) / (entry - target)) * 100;

        let status = "holding";

        if (direction === "long" && currentPrice <= stop) status = "stop hit";

        if (direction === "long" && currentPrice >= target) status = "target hit";

        if (direction === "short" && currentPrice >= stop) status = "stop hit";

        if (direction === "short" && currentPrice <= target) status = "target hit";

        return {

            symbol,

            unrealizedPnL,

            percentToStop,

            percentToTarget,

            status

        };

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.TradeAssistant = TradeAssistant;