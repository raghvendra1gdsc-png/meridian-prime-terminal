/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Commission Model
========================================================== */

"use strict";

class CommissionModel {

    constructor(config = {}) {

        this.minimumCommission =
            config.minimumCommission ?? 1;

        this.perShare =
            config.perShare ?? 0.005;

        this.percentage =
            config.percentage ?? 0;

        this.maximumCommission =
            config.maximumCommission ?? Infinity;

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(orderOrTrade) {

        if (!orderOrTrade) {

            throw new Error(
                "Order or Trade required."
            );

        }

        const quantity =
            orderOrTrade.quantity;

        const price =
            orderOrTrade.price ??
            orderOrTrade.limitPrice ??
            0;

        const tradeValue =
            quantity * price;

        const shareFee =
            quantity * this.perShare;

        const percentageFee =
            tradeValue * this.percentage;

        let commission =
            shareFee + percentageFee;

        commission = Math.max(

            this.minimumCommission,

            commission

        );

        commission = Math.min(

            this.maximumCommission,

            commission

        );

        return Number(

            commission.toFixed(2)

        );

    }

    /* ======================================================
       UPDATE CONFIG
    ====================================================== */

    configure(options = {}) {

        Object.assign(

            this,

            options

        );

    }

    /* ======================================================
       GET CONFIG
    ====================================================== */

    config() {

        return {

            minimumCommission:
                this.minimumCommission,

            perShare:
                this.perShare,

            percentage:
                this.percentage,

            maximumCommission:
                this.maximumCommission

        };

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.minimumCommission = 1;

        this.perShare = 0.005;

        this.percentage = 0;

        this.maximumCommission = Infinity;

    }

}

window.CommissionModel =
    CommissionModel;