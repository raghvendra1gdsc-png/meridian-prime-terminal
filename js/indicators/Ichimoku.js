/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Ichimoku Cloud
========================================================== */

"use strict";

class Ichimoku {

    constructor(options = {}) {

        this.conversionPeriod =
            options.conversionPeriod ?? 9;

        this.basePeriod =
            options.basePeriod ?? 26;

        this.spanPeriod =
            options.spanPeriod ?? 52;

        this.displacement =
            options.displacement ?? 26;

        this.name = "Ichimoku";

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


        const length = candles.length;


        const conversion =
            new Array(length)
            .fill(null);

        const base =
            new Array(length)
            .fill(null);

        const spanA =
            new Array(length)
            .fill(null);

        const spanB =
            new Array(length)
            .fill(null);

        const cloud = [];


        for (

            let i = 0;

            i < length;

            i++

        ) {


            if (

                i >= this.conversionPeriod - 1

            ) {

                conversion[i] =

                    this.midPoint(

                        candles,

                        i,

                        this.conversionPeriod

                    );

            }


            if (

                i >= this.basePeriod - 1

            ) {

                base[i] =

                    this.midPoint(

                        candles,

                        i,

                        this.basePeriod

                    );

            }


            if (

                conversion[i] !== null &&

                base[i] !== null

            ) {

                spanA[i] =

                    (

                        conversion[i] +

                        base[i]

                    ) / 2;

            }


            if (

                i >= this.spanPeriod - 1

            ) {

                spanB[i] =

                    this.midPoint(

                        candles,

                        i,

                        this.spanPeriod

                    );

            }


            cloud.push({

                conversion:

                    conversion[i],

                base:

                    base[i],

                spanA:

                    spanA[i],

                spanB:

                    spanB[i]

            });

        }


        return {

            conversion,

            base,

            spanA,

            spanB,

            cloud

        };

    }


    /* ======================================================
       MIDPOINT
    ====================================================== */

    midPoint(

        candles,

        index,

        period

    ) {

        let highest = -Infinity;

        let lowest = Infinity;


        for (

            let i =

                index -

                period +

                1;

            i <= index;

            i++

        ) {

            highest = Math.max(

                highest,

                candles[i].high

            );


            lowest = Math.min(

                lowest,

                candles[i].low

            );

        }


        return (

            highest +

            lowest

        ) / 2;

    }


    /* ======================================================
       TREND SIGNAL
    ====================================================== */

    trend(data, price) {

        if (

            !data

        ) {

            return "NEUTRAL";

        }


        const top = Math.max(

            data.spanA,

            data.spanB

        );


        const bottom = Math.min(

            data.spanA,

            data.spanB

        );


        if (

            price > top

        ) {

            return "BULLISH";

        }


        if (

            price < bottom

        ) {

            return "BEARISH";

        }


        return "CLOUD";

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    getConfig() {

        return {

            name:

                this.name,

            conversionPeriod:

                this.conversionPeriod,

            basePeriod:

                this.basePeriod,

            spanPeriod:

                this.spanPeriod,

            displacement:

                this.displacement

        };

    }

}


window.Ichimoku = Ichimoku;