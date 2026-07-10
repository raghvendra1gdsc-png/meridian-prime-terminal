/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Average Directional Index (ADX)
========================================================== */

"use strict";

class ADX {

    constructor(options = {}) {

        this.period = options.period ?? 14;

        this.name = "ADX";

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(candles = []) {

        if (!Array.isArray(candles)) {

            throw new TypeError(
                "Candles must be an array."
            );

        }

        if (candles.length === 0) {

            return {

                plusDI: [],

                minusDI: [],

                dx: [],

                adx: []

            };

        }

        const length = candles.length;

        const tr = new Array(length).fill(0);

        const plusDM = new Array(length).fill(0);

        const minusDM = new Array(length).fill(0);

        for (

            let i = 1;

            i < length;

            i++

        ) {

            const current = candles[i];

            const previous = candles[i - 1];

            const upMove =

                current.high -

                previous.high;

            const downMove =

                previous.low -

                current.low;

            plusDM[i] =

                (

                    upMove >

                    downMove &&

                    upMove > 0

                )

                ? upMove

                : 0;

            minusDM[i] =

                (

                    downMove >

                    upMove &&

                    downMove > 0

                )

                ? downMove

                : 0;

            tr[i] = Math.max(

                current.high -

                current.low,

                Math.abs(

                    current.high -

                    previous.close

                ),

                Math.abs(

                    current.low -

                    previous.close

                )

            );

        }

        const plusDI =

            new Array(length)

            .fill(null);

        const minusDI =

            new Array(length)

            .fill(null);

        const dx =

            new Array(length)

            .fill(null);

        const adx =

            new Array(length)

            .fill(null);

        let atr = 0;

        let plus = 0;

        let minus = 0;

        for (

            let i = 1;

            i <= this.period;

            i++

        ) {

            atr += tr[i];

            plus += plusDM[i];

            minus += minusDM[i];

        }

        for (

            let i =

                this.period + 1;

            i < length;

            i++

        ) {

            atr =

                atr -

                atr /

                this.period +

                tr[i];

            plus =

                plus -

                plus /

                this.period +

                plusDM[i];

            minus =

                minus -

                minus /

                this.period +

                minusDM[i];

            const pdi =

                atr === 0

                    ? 0

                    : (

                        plus /

                        atr

                      ) * 100;

            const mdi =

                atr === 0

                    ? 0

                    : (

                        minus /

                        atr

                      ) * 100;

            plusDI[i] = pdi;

            minusDI[i] = mdi;

            const total =

                pdi + mdi;

            dx[i] =

                total === 0

                    ? 0

                    : (

                        Math.abs(

                            pdi - mdi

                        ) /

                        total

                      ) * 100;

        }

        let sum = 0;

        let count = 0;

        for (

            let i =

                this.period + 1;

            i < length;

            i++

        ) {

            if (

                dx[i] !== null

            ) {

                sum += dx[i];

                count++;

                if (

                    count ===

                    this.period

                ) {

                    adx[i] =

                        sum /

                        this.period;

                }

                else if (

                    count >

                    this.period

                ) {

                    adx[i] =

                        (

                            (

                                adx[i - 1] *

                                (

                                    this.period -

                                    1

                                )

                            ) +

                            dx[i]

                        ) /

                        this.period;

                }

            }

        }

        return {

            plusDI,

            minusDI,

            dx,

            adx

        };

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

    getConfig() {

        return {

            name: this.name,

            period: this.period

        };

    }

}

window.ADX = ADX;