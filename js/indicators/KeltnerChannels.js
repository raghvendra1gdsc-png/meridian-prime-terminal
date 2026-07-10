/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Keltner Channels
========================================================== */

"use strict";

class KeltnerChannels {

    constructor(options = {}) {

        this.emaPeriod =
            options.emaPeriod ?? 20;

        this.atrPeriod =
            options.atrPeriod ?? 10;

        this.multiplier =
            options.multiplier ?? 2;

        this.name = "KeltnerChannels";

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


        const ema =

            this.calculateEMA(

                candles

            );


        const atr =

            this.calculateATR(

                candles

            );


        const upper =

            new Array(

                candles.length

            )

            .fill(null);


        const lower =

            new Array(

                candles.length

            )

            .fill(null);


        const middle =

            new Array(

                candles.length

            )

            .fill(null);


        for (

            let i = 0;

            i < candles.length;

            i++

        ) {


            if (

                ema[i] === null ||

                atr[i] === null

            ) {

                continue;

            }


            middle[i] = ema[i];


            upper[i] =

                ema[i] +

                (

                    this.multiplier *

                    atr[i]

                );


            lower[i] =

                ema[i] -

                (

                    this.multiplier *

                    atr[i]

                );

        }


        return {

            upper,

            middle,

            lower

        };

    }


    /* ======================================================
       EMA
    ====================================================== */

    calculateEMA(candles) {

        const result =

            new Array(

                candles.length

            )

            .fill(null);


        const multiplier =

            2 /

            (

                this.emaPeriod +

                1

            );


        let sum = 0;


        for (

            let i = 0;

            i < this.emaPeriod;

            i++

        ) {

            sum += candles[i].close;

        }


        if (

            candles.length >=

            this.emaPeriod

        ) {

            let ema =

                sum /

                this.emaPeriod;


            result[

                this.emaPeriod - 1

            ] = ema;


            for (

                let i =

                    this.emaPeriod;

                i < candles.length;

                i++

            ) {


                ema =

                    (

                        candles[i].close -

                        ema

                    )

                    *

                    multiplier +

                    ema;


                result[i] = ema;

            }

        }


        return result;

    }


    /* ======================================================
       ATR
    ====================================================== */

    calculateATR(candles) {

        const tr = [];

        const atr =

            new Array(

                candles.length

            )

            .fill(null);


        for (

            let i = 0;

            i < candles.length;

            i++

        ) {


            if (

                i === 0

            ) {

                tr.push(

                    candles[i].high -

                    candles[i].low

                );

            }

            else {

                tr.push(

                    Math.max(

                        candles[i].high -

                        candles[i].low,

                        Math.abs(

                            candles[i].high -

                            candles[i-1].close

                        ),

                        Math.abs(

                            candles[i].low -

                            candles[i-1].close

                        )

                    )

                );

            }

        }


        if (

            candles.length <

            this.atrPeriod

        ) {

            return atr;

        }


        let value = 0;


        for (

            let i = 0;

            i < this.atrPeriod;

            i++

        ) {

            value += tr[i];

        }


        value /= this.atrPeriod;


        atr[

            this.atrPeriod - 1

        ] = value;


        for (

            let i =

                this.atrPeriod;

            i < candles.length;

            i++

        ) {


            value =

                (

                    (

                        value *

                        (

                            this.atrPeriod -

                            1

                        )

                    )

                    +

                    tr[i]

                )

                /

                this.atrPeriod;


            atr[i] = value;

        }


        return atr;

    }


    /* ======================================================
       SIGNAL
    ====================================================== */

    signal(price, channel) {

        if (!channel) {

            return "NONE";

        }


        if (

            price >

            channel.upper

        ) {

            return "BREAKOUT_UP";

        }


        if (

            price <

            channel.lower

        ) {

            return "BREAKOUT_DOWN";

        }


        return "INSIDE";

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    getConfig() {

        return {

            name:

                this.name,

            emaPeriod:

                this.emaPeriod,

            atrPeriod:

                this.atrPeriod,

            multiplier:

                this.multiplier

        };

    }

}


window.KeltnerChannels = KeltnerChannels;