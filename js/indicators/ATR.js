/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Average True Range (ATR)

   Measures market volatility using True Range.
========================================================== */

"use strict";

class ATR extends Indicator {

    constructor(period = 14) {

        super("ATR");

        this.period = period;

    }

    /* ======================================================
       TRUE RANGE
    ====================================================== */

    trueRange(current, previous) {

        if (!previous) {

            return current.high - current.low;

        }

        return Math.max(

            current.high - current.low,

            Math.abs(current.high - previous.close),

            Math.abs(current.low - previous.close)

        );

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(candles = []) {

        if (

            !Array.isArray(candles) ||

            candles.length < this.period

        ) {

            return [];

        }

        const trueRanges = [];

        for (let i = 0; i < candles.length; i++) {

            const current = candles[i];

            const previous =

                i > 0

                    ? candles[i - 1]

                    : null;

            trueRanges.push(

                this.trueRange(

                    current,

                    previous

                )

            );

        }

        const atr = [];

        let sum = 0;

        for (let i = 0; i < trueRanges.length; i++) {

            sum += trueRanges[i];

            if (i < this.period - 1) {

                atr.push(null);

                continue;

            }

            if (i === this.period - 1) {

                atr.push(

                    sum / this.period

                );

                continue;

            }

            const value =

                (

                    atr[i - 1] *

                    (this.period - 1) +

                    trueRanges[i]

                ) / this.period;

            atr.push(value);

        }

        return atr;

    }

    /* ======================================================
       LAST VALUE
    ====================================================== */

    last(candles = []) {

        const values =

            this.calculate(candles);

        return values.length

            ? values[values.length - 1]

            : null;

    }

    /* ======================================================
       SETTINGS
    ====================================================== */

    setPeriod(period) {

        if (period > 0) {

            this.period = period;

        }

    }

    getPeriod() {

        return this.period;

    }

}

window.ATR = ATR;