/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Parabolic SAR
========================================================== */

"use strict";

class ParabolicSAR {

    constructor(options = {}) {

        this.step = options.step ?? 0.02;

        this.maximum = options.maximum ?? 0.2;

        this.name = "ParabolicSAR";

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


        const sar =

            new Array(length)

            .fill(null);


        const trend =

            new Array(length)

            .fill(null);


        if (

            length < 2

        ) {

            return {

                sar,

                trend

            };

        }


        let bullish =

            candles[1].close >

            candles[0].close;


        let extremePoint =

            bullish

                ? candles[0].high

                : candles[0].low;


        let acceleration =

            this.step;


        sar[0] =

            candles[0].low;


        trend[0] =

            bullish

                ? "UP"

                : "DOWN";


        for (

            let i = 1;

            i < length;

            i++

        ) {


            let currentSAR =

                sar[i - 1] +

                acceleration *

                (

                    extremePoint -

                    sar[i - 1]

                );


            if (bullish) {


                currentSAR = Math.min(

                    currentSAR,

                    candles[i - 1].low,

                    i > 1

                        ? candles[i - 2].low

                        : candles[i - 1].low

                );


                if (

                    candles[i].low < currentSAR

                ) {


                    bullish = false;


                    currentSAR =

                        extremePoint;


                    extremePoint =

                        candles[i].low;


                    acceleration =

                        this.step;


                }

                else {


                    if (

                        candles[i].high >

                        extremePoint

                    ) {

                        extremePoint =

                            candles[i].high;


                        acceleration = Math.min(

                            acceleration +

                            this.step,

                            this.maximum

                        );

                    }

                }

            }

            else {


                currentSAR = Math.max(

                    currentSAR,

                    candles[i - 1].high,

                    i > 1

                        ? candles[i - 2].high

                        : candles[i - 1].high

                );


                if (

                    candles[i].high > currentSAR

                ) {


                    bullish = true;


                    currentSAR =

                        extremePoint;


                    extremePoint =

                        candles[i].high;


                    acceleration =

                        this.step;


                }

                else {


                    if (

                        candles[i].low <

                        extremePoint

                    ) {

                        extremePoint =

                            candles[i].low;


                        acceleration = Math.min(

                            acceleration +

                            this.step,

                            this.maximum

                        );

                    }

                }

            }


            sar[i] = currentSAR;


            trend[i] =

                bullish

                    ? "UP"

                    : "DOWN";

        }


        return {

            sar,

            trend

        };

    }


    /* ======================================================
       SIGNAL
    ====================================================== */

    signal(previous, current) {


        if (

            !previous ||

            !current

        ) {

            return "NEUTRAL";

        }


        if (

            previous.trend !==

            current.trend

        ) {

            return current.trend === "UP"

                ? "BUY"

                : "SELL";

        }


        return "HOLD";

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setParameters(

        step,

        maximum

    ) {

        this.step = step;

        this.maximum = maximum;

    }


    getConfig() {

        return {

            name:

                this.name,

            step:

                this.step,

            maximum:

                this.maximum

        };

    }

}


window.ParabolicSAR = ParabolicSAR;