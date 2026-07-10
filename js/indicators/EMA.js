/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Exponential Moving Average (EMA)
========================================================== */

"use strict";

class EMA {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.source = options.source ?? "close";

        this.name = "EMA";

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(data = []) {

        if (!Array.isArray(data)) {

            throw new TypeError(
                "Data must be an array."
            );

        }

        if (data.length === 0) {

            return [];

        }

        const prices = this.extractPrices(data);

        const result = new Array(prices.length).fill(null);

        if (prices.length < this.period) {

            return result;

        }

        const multiplier =

            2 / (this.period + 1);

        let sma = 0;

        for (

            let i = 0;

            i < this.period;

            i++

        ) {

            sma += prices[i];

        }

        sma /= this.period;

        result[this.period - 1] = sma;

        let previousEMA = sma;

        for (

            let i = this.period;

            i < prices.length;

            i++

        ) {

            const ema =

                (

                    prices[i] -

                    previousEMA

                ) *

                multiplier +

                previousEMA;

            result[i] = ema;

            previousEMA = ema;

        }

        return result;

    }

    /* ======================================================
       UPDATE (Streaming)
    ====================================================== */

    update(

        previousEMA,

        latestPrice

    ) {

        const multiplier =

            2 / (this.period + 1);

        return (

            (

                latestPrice -

                previousEMA

            ) *

            multiplier +

            previousEMA

        );

    }

    /* ======================================================
       PRICE EXTRACTION
    ====================================================== */

    extractPrices(data) {

        if (

            typeof data[0] === "number"

        ) {

            return data;

        }

        return data.map(

            candle =>

                Number(

                    candle[this.source]

                )

        );

    }

    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPeriod(period) {

        if (period <= 0) {

            throw new Error(

                "Period must be positive."

            );

        }

        this.period = period;

    }

    setSource(source) {

        this.source = source;

    }

    getConfig() {

        return {

            name: this.name,

            period: this.period,

            source: this.source

        };

    }

}

window.EMA = EMA;