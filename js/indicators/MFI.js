/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Money Flow Index (MFI)

   Volume-weighted momentum oscillator
   Range: 0 - 100
========================================================== */

"use strict";

class MFI extends Indicator {

    constructor(period = 14) {

        super("MFI");

        this.period = period;

    }

    /* ======================================================
       TYPICAL PRICE
    ====================================================== */

    typicalPrice(candle) {

        return (

            candle.high +

            candle.low +

            candle.close

        ) / 3;

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(candles = []) {

        if (

            !Array.isArray(candles) ||

            candles.length < this.period + 1

        ) {

            return [];

        }

        const positiveFlow = [];

        const negativeFlow = [];

        for (let i = 1; i < candles.length; i++) {

            const previousPrice =

                this.typicalPrice(

                    candles[i - 1]

                );

            const currentPrice =

                this.typicalPrice(

                    candles[i]

                );

            const moneyFlow =

                currentPrice *

                (candles[i].volume ?? 0);

            if (

                currentPrice >

                previousPrice

            ) {

                positiveFlow.push(moneyFlow);

                negativeFlow.push(0);

            }

            else if (

                currentPrice <

                previousPrice

            ) {

                positiveFlow.push(0);

                negativeFlow.push(moneyFlow);

            }

            else {

                positiveFlow.push(0);

                negativeFlow.push(0);

            }

        }

        const result = [

            null

        ];

        for (

            let i = 0;

            i < positiveFlow.length;

            i++

        ) {

            if (

                i < this.period - 1

            ) {

                result.push(null);

                continue;

            }

            let positive = 0;

            let negative = 0;

            for (

                let j =

                    i - this.period + 1;

                j <= i;

                j++

            ) {

                positive +=

                    positiveFlow[j];

                negative +=

                    negativeFlow[j];

            }

            if (negative === 0) {

                result.push(100);

                continue;

            }

            const ratio =

                positive /

                negative;

            const mfi =

                100 -

                (

                    100 /

                    (1 + ratio)

                );

            result.push(mfi);

        }

        return result;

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
       SIGNALS
    ====================================================== */

    signal(value) {

        if (value == null) {

            return "NEUTRAL";

        }

        if (value >= 80) {

            return "OVERBOUGHT";

        }

        if (value <= 20) {

            return "OVERSOLD";

        }

        return "NEUTRAL";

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

window.MFI = MFI;