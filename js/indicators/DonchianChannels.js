/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Donchian Channels
========================================================== */

"use strict";

class DonchianChannels {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.name = "DonchianChannels";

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


        const upper =

            new Array(length)

            .fill(null);


        const lower =

            new Array(length)

            .fill(null);


        const middle =

            new Array(length)

            .fill(null);


        for (

            let i = this.period - 1;

            i < length;

            i++

        ) {


            let highest = -Infinity;

            let lowest = Infinity;


            for (

                let j =

                    i -

                    this.period +

                    1;

                j <= i;

                j++

            ) {


                highest = Math.max(

                    highest,

                    candles[j].high

                );


                lowest = Math.min(

                    lowest,

                    candles[j].low

                );

            }


            upper[i] = highest;


            lower[i] = lowest;


            middle[i] =

                (

                    highest +

                    lowest

                ) / 2;

        }


        return {

            upper,

            middle,

            lower

        };

    }


    /* ======================================================
       BREAKOUT DETECTION
    ====================================================== */

    breakout(

        candle,

        channel

    ) {


        if (

            !channel

        ) {

            return "NONE";

        }


        if (

            candle.close >

            channel.upper

        ) {

            return "UP";

        }


        if (

            candle.close <

            channel.lower

        ) {

            return "DOWN";

        }


        return "NONE";

    }


    /* ======================================================
       POSITION
    ====================================================== */

    position(

        price,

        data

    ) {


        if (

            !data

        ) {

            return null;

        }


        const range =

            data.upper -

            data.lower;


        if (

            range === 0

        ) {

            return 50;

        }


        return (

            (

                price -

                data.lower

            )

            /

            range

        )

        * 100;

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


window.DonchianChannels = DonchianChannels;