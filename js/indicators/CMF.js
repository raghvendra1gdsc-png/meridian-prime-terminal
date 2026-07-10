/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Chaikin Money Flow (CMF)
========================================================== */

"use strict";

class CMF {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.name = "CMF";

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


        const result =

            new Array(length)

            .fill(null);



        const moneyFlowVolume = [];


        const volumes = [];



        for (

            const candle of candles

        ) {


            const range =

                candle.high -

                candle.low;



            const multiplier =

                range === 0

                    ? 0

                    :

                    (

                        (

                            candle.close -

                            candle.low

                        )

                        -

                        (

                            candle.high -

                            candle.close

                        )

                    )

                    /

                    range;



            const volume =

                Number(

                    candle.volume ?? 0

                );



            moneyFlowVolume.push(

                multiplier *

                volume

            );


            volumes.push(volume);

        }



        for (

            let i = this.period - 1;

            i < length;

            i++

        ) {


            let moneySum = 0;

            let volumeSum = 0;



            for (

                let j =

                    i -

                    this.period +

                    1;

                j <= i;

                j++

            ) {


                moneySum +=

                    moneyFlowVolume[j];


                volumeSum +=

                    volumes[j];

            }



            result[i] =

                volumeSum === 0

                    ? 0

                    :

                    moneySum /

                    volumeSum;

        }


        return result;

    }


    /* ======================================================
       STREAM UPDATE
    ====================================================== */

    update(value) {

        return value;

    }


    /* ======================================================
       SIGNALS
    ====================================================== */

    signal(value) {


        if (

            value == null

        ) {

            return "NEUTRAL";

        }



        if (

            value > 0

        ) {

            return "ACCUMULATION";

        }



        if (

            value < 0

        ) {

            return "DISTRIBUTION";

        }



        return "NEUTRAL";

    }


    isAccumulation(value) {

        return value > 0;

    }


    isDistribution(value) {

        return value < 0;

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


window.CMF = CMF;