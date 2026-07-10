/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Aroon Indicator
========================================================== */

"use strict";

class Aroon {

    constructor(options = {}) {

        this.period = options.period ?? 25;

        this.name = "Aroon";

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


        const up =

            new Array(length)

            .fill(null);


        const down =

            new Array(length)

            .fill(null);


        const oscillator =

            new Array(length)

            .fill(null);



        for (

            let i = this.period - 1;

            i < length;

            i++

        ) {


            let highestIndex = i;

            let lowestIndex = i;


            let highest =

                candles[i].high;


            let lowest =

                candles[i].low;



            for (

                let j =

                    i -

                    this.period +

                    1;

                j <= i;

                j++

            ) {


                if (

                    candles[j].high >

                    highest

                ) {

                    highest =

                        candles[j].high;


                    highestIndex = j;

                }


                if (

                    candles[j].low <

                    lowest

                ) {

                    lowest =

                        candles[j].low;


                    lowestIndex = j;

                }

            }



            const periodsSinceHigh =

                i -

                highestIndex;


            const periodsSinceLow =

                i -

                lowestIndex;



            up[i] =

                (

                    (

                        this.period -

                        periodsSinceHigh

                    )

                    /

                    this.period

                )

                * 100;



            down[i] =

                (

                    (

                        this.period -

                        periodsSinceLow

                    )

                    /

                    this.period

                )

                * 100;



            oscillator[i] =

                up[i] -

                down[i];

        }


        return {

            up,

            down,

            oscillator

        };

    }


    /* ======================================================
       SIGNAL
    ====================================================== */

    signal(data) {


        if (

            !data

        ) {

            return "NEUTRAL";

        }



        if (

            data.up > 70 &&

            data.down < 30

        ) {

            return "BULLISH";

        }



        if (

            data.down > 70 &&

            data.up < 30

        ) {

            return "BEARISH";

        }



        return "SIDEWAYS";

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPeriod(period) {

        if (

            period <= 0

        ) {

            throw new Error(

                "Period must be positive."

            );

        }


        this.period = period;

    }


    getConfig() {

        return {

            name:

                this.name,

            period:

                this.period

        };

    }

}


window.Aroon = Aroon;