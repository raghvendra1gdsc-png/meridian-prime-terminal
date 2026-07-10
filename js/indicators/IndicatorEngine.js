/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Indicator Engine

   Responsibilities:
   - Manage indicator lifecycle
   - Register active indicators
   - Execute calculations
   - Maintain cache
   - Stream updates
   - Provide results to:
        Scanner
        Strategy Engine
        Chart Engine
        Backtest Engine
========================================================== */

"use strict";


class IndicatorEngine {


    constructor(options = {}) {


        this.registry =

            options.registry ?? null;


        this.factory =

            options.factory ?? null;


        this.eventBus =

            options.eventBus ?? null;



        this.activeIndicators = new Map();


        this.resultsCache = new Map();


        this.marketData = [];


        this.running = false;


    }



    /* ======================================================
       INITIALIZATION
    ====================================================== */


    initialize(options = {}) {


        if (options.registry) {

            this.registry = options.registry;

        }


        if (options.factory) {

            this.factory = options.factory;

        }


        if (options.eventBus) {

            this.eventBus = options.eventBus;

        }


        this.running = true;


    }



    /* ======================================================
       ADD INDICATOR
    ====================================================== */


    addIndicator(

        id,

        indicator

    ) {


        if (!indicator) {


            throw new Error(

                "Indicator instance required."

            );

        }



        this.activeIndicators.set(

            id,

            indicator

        );


        this.resultsCache.set(

            id,

            null

        );


        return id;


    }



    /* ======================================================
       CREATE FROM FACTORY
    ====================================================== */


    createIndicator(

        id,

        name,

        options = {}

    ) {


        if (!this.factory) {


            throw new Error(

                "Indicator factory not connected."

            );

        }



        const result =

            this.factory.create(

                name,

                options

            );



        this.addIndicator(

            id,

            result.indicator

        );



        return result.indicator;


    }



    /* ======================================================
       REMOVE INDICATOR
    ====================================================== */


    removeIndicator(id) {


        this.activeIndicators.delete(

            id

        );


        this.resultsCache.delete(

            id

        );


    }



    /* ======================================================
       CALCULATE ALL
    ====================================================== */


    calculate(candles = []) {


        this.marketData = candles;


        const results = {};



        for (

            const [

                id,

                indicator

            ]

            of this.activeIndicators

        ) {



            if (

                !indicator.isEnabled ||

                indicator.isEnabled()

            ) {


                const value =

                    indicator.calculate(

                        candles

                    );



                this.resultsCache.set(

                    id,

                    value

                );


                results[id] = value;



                this.emit(

                    "indicator:update",

                    {

                        id,

                        value

                    }

                );


            }


        }



        return results;


    }



    /* ======================================================
       STREAM UPDATE
    ====================================================== */


    update(candle) {


        this.marketData.push(

            candle

        );



        const results = {};



        for (

            const [

                id,

                indicator

            ]

            of this.activeIndicators

        ) {



            let value;



            if (

                typeof indicator.update ===

                "function"

            ) {


                value =

                    indicator.update(

                        this.marketData

                    );


            }



            this.resultsCache.set(

                id,

                value

            );


            results[id] = value;



            this.emit(

                "indicator:update",

                {

                    id,

                    value

                }

            );


        }



        return results;


    }



    /* ======================================================
       GET RESULT
    ====================================================== */


    getResult(id) {


        return (

            this.resultsCache.get(

                id

            )

            ??

            null

        );


    }



    /* ======================================================
       GET ALL RESULTS
    ====================================================== */


    getAllResults() {


        return Object.fromEntries(

            this.resultsCache

        );


    }



    /* ======================================================
       ACTIVE INDICATORS
    ====================================================== */


    listIndicators() {


        return Array.from(

            this.activeIndicators.entries()

        )

        .map(

            ([id, indicator]) => ({


                id,


                name:

                    indicator.getName

                        ? indicator.getName()

                        : indicator.constructor.name



            })

        );


    }



    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */


    enable(id) {


        const indicator =

            this.activeIndicators.get(

                id

            );


        if (indicator?.enable) {


            indicator.enable();

        }


    }



    disable(id) {


        const indicator =

            this.activeIndicators.get(

                id

            );


        if (indicator?.disable) {


            indicator.disable();

        }


    }



    /* ======================================================
       RESET ENGINE
    ====================================================== */


    reset() {


        this.marketData = [];


        this.resultsCache.clear();



        for (

            const indicator

            of this.activeIndicators.values()

        ) {


            if (

                indicator.reset

            ) {


                indicator.reset();

            }


        }


    }



    /* ======================================================
       EVENT SYSTEM
    ====================================================== */


    emit(

        event,

        data

    ) {


        if (

            this.eventBus &&

            this.eventBus.emit

        ) {


            this.eventBus.emit(

                event,

                data

            );


        }


    }



    /* ======================================================
       STATUS
    ====================================================== */


    getStatus() {


        return {


            running:

                this.running,


            indicators:

                this.activeIndicators.size,


            candles:

                this.marketData.length


        };


    }



    /* ======================================================
       SHUTDOWN
    ====================================================== */


    shutdown() {


        this.reset();


        this.activeIndicators.clear();


        this.running = false;


    }


}


window.IndicatorEngine = IndicatorEngine;