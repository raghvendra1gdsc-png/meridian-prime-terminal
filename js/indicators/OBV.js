/* ==========================================================
   JPMC PORTFOLIO TRACKER
   On Balance Volume (OBV)
========================================================== */

"use strict";

class OBV {

    constructor(options = {}) {

        this.source = options.source ?? "close";

        this.name = "OBV";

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

            return [];

        }

        const result = new Array(candles.length);

        result[0] = 0;

        for (

            let i = 1;

            i < candles.length;

            i++

        ) {

            const currentPrice =

                this.getPrice(

                    candles[i]

                );

            const previousPrice =

                this.getPrice(

                    candles[i - 1]

                );

            const volume =

                Number(

                    candles[i].volume ?? 0

                );

            if (

                currentPrice >

                previousPrice

            ) {

                result[i] =

                    result[i - 1] +

                    volume;

            }

            else if (

                currentPrice <

                previousPrice

            ) {

                result[i] =

                    result[i - 1] -

                    volume;

            }

            else {

                result[i] =

                    result[i - 1];

            }

        }

        return result;

    }

    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(

        previousOBV,

        previousCandle,

        currentCandle

    ) {

        const previousPrice =

            this.getPrice(

                previousCandle

            );

        const currentPrice =

            this.getPrice(

                currentCandle

            );

        const volume =

            Number(

                currentCandle.volume ?? 0

            );

        if (

            currentPrice >

            previousPrice

        ) {

            return previousOBV + volume;

        }

        if (

            currentPrice <

            previousPrice

        ) {

            return previousOBV - volume;

        }

        return previousOBV;

    }

    /* ======================================================
       PRICE SOURCE
    ====================================================== */

    getPrice(candle) {

        return Number(

            candle[this.source]

        );

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        return 0;

    }

    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setSource(source) {

        this.source = source;

    }

    getConfig() {

        return {

            name: this.name,

            source: this.source

        };

    }

}

window.OBV = OBV;