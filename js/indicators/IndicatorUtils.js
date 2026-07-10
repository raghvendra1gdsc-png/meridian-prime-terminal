

"use strict";


class IndicatorUtils {

    static SMA(values, period) {


        const result =

            new Array(values.length)

            .fill(null);



        for (

            let i = period - 1;

            i < values.length;

            i++

        ) {


            let sum = 0;


            for (

                let j =

                    i -

                    period +

                    1;

                j <= i;

                j++

            ) {


                sum += values[j];


            }



            result[i] =

                sum /

                period;


        }


        return result;


    }



    /* ======================================================
       EXPONENTIAL MOVING AVERAGE
    ====================================================== */


    static EMA(values, period) {


        const result =

            new Array(values.length)

            .fill(null);



        if (

            values.length < period

        ) {

            return result;

        }



        let sum = 0;



        for (

            let i = 0;

            i < period;

            i++

        ) {


            sum += values[i];


        }



        let ema =

            sum /

            period;



        result[

            period - 1

        ] = ema;



        const multiplier =

            2 /

            (

                period +

                1

            );



        for (

            let i = period;

            i < values.length;

            i++

        ) {


            ema =

                (

                    values[i] -

                    ema

                )

                *

                multiplier

                +

                ema;



            result[i] = ema;


        }



        return result;


    }



    /* ======================================================
       WEIGHTED MOVING AVERAGE
    ====================================================== */


    static WMA(values, period) {


        const result =

            new Array(values.length)

            .fill(null);



        const denominator =

            (

                period *

                (

                    period + 1

                )

            )

            /

            2;



        for (

            let i = period - 1;

            i < values.length;

            i++

        ) {


            let sum = 0;



            for (

                let j = 0;

                j < period;

                j++

            ) {


                sum +=

                    values[i - j]

                    *

                    (

                        period - j

                    );


            }



            result[i] =

                sum /

                denominator;


        }



        return result;


    }



    /* ======================================================
       TRUE RANGE
    ====================================================== */


    static trueRange(candles) {


        const result = [];


        for (

            let i = 0;

            i < candles.length;

            i++

        ) {


            if (

                i === 0

            ) {


                result.push(

                    candles[i].high -

                    candles[i].low

                );


                continue;

            }



            result.push(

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


        return result;


    }



    /* ======================================================
       HIGHEST HIGH
    ====================================================== */


    static highest(values, period, index) {


        let high = -Infinity;



        const start =

            index -

            period +

            1;



        for (

            let i = start;

            i <= index;

            i++

        ) {


            high = Math.max(

                high,

                values[i]

            );


        }



        return high;


    }



    /* ======================================================
       LOWEST LOW
    ====================================================== */


    static lowest(values, period, index) {


        let low = Infinity;



        const start =

            index -

            period +

            1;



        for (

            let i = start;

            i <= index;

            i++

        ) {


            low = Math.min(

                low,

                values[i]

            );


        }



        return low;


    }



    /* ======================================================
       STANDARD DEVIATION
    ====================================================== */


    static standardDeviation(values, period) {


        const result =

            new Array(values.length)

            .fill(null);



        for (

            let i = period - 1;

            i < values.length;

            i++

        ) {


            let mean = 0;



            for (

                let j =

                    i -

                    period +

                    1;

                j <= i;

                j++

            ) {


                mean += values[j];


            }



            mean /= period;



            let variance = 0;



            for (

                let j =

                    i -

                    period +

                    1;

                j <= i;

                j++

            ) {


                variance +=

                    Math.pow(

                        values[j] -

                        mean,

                        2

                    );


            }



            result[i] =

                Math.sqrt(

                    variance /

                    period

                );


        }



        return result;


    }



    /* ======================================================
       PRICE EXTRACTION
    ====================================================== */


    static extractClose(candles) {


        return candles.map(

            candle =>

                candle.close

        );


    }



    static typicalPrice(candle) {


        return (

            candle.high +

            candle.low +

            candle.close

        )

        /

        3;


    }



    static typicalPrices(candles) {


        return candles.map(

            candle =>

                this.typicalPrice(

                    candle

                )

        );


    }



}


window.IndicatorUtils = IndicatorUtils;