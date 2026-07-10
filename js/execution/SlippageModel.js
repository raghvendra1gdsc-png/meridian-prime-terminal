/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Slippage Model
========================================================== */

"use strict";

class SlippageModel {

    constructor(config = {}) {

        this.baseSlippage =
            config.baseSlippage ?? 0.0005; // 0.05%

        this.volumeFactor =
            config.volumeFactor ?? 0.00001;

        this.volatilityFactor =
            config.volatilityFactor ?? 0.001;

        this.maximumSlippage =
            config.maximumSlippage ?? 0.02; // 2%
    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate({

        price,

        quantity,

        averageVolume = 1000000,

        volatility = 0.01

    }) {

        if (price <= 0) {

            throw new Error(
                "Invalid execution price."
            );

        }

        const volumeImpact =

            quantity /

            Math.max(

                averageVolume,

                1

            );

        let slippagePercent =

            this.baseSlippage +

            volumeImpact *

            this.volumeFactor +

            volatility *

            this.volatilityFactor;

        slippagePercent = Math.min(

            slippagePercent,

            this.maximumSlippage

        );

        const slippageAmount =

            price *

            slippagePercent;

        return {

            percent:

                slippagePercent,

            amount:

                Number(

                    slippageAmount.toFixed(4)

                ),

            executionPrice:

                Number(

                    (

                        price +

                        slippageAmount

                    ).toFixed(4)

                )

        };

    }

    /* ======================================================
       CONFIGURE
    ====================================================== */

    configure(options = {}) {

        Object.assign(

            this,

            options

        );

    }

    /* ======================================================
       CONFIG
    ====================================================== */

    config() {

        return {

            baseSlippage:

                this.baseSlippage,

            volumeFactor:

                this.volumeFactor,

            volatilityFactor:

                this.volatilityFactor,

            maximumSlippage:

                this.maximumSlippage

        };

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.baseSlippage = 0.0005;

        this.volumeFactor = 0.00001;

        this.volatilityFactor = 0.001;

        this.maximumSlippage = 0.02;

    }

}

window.SlippageModel = SlippageModel;