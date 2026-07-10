/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Strategy Engine

   Handles:
   - Strategy execution
   - Strategy lifecycle
   - Signal generation
   - Strategy management
========================================================== */

"use strict";


class StrategyEngine {


    constructor(options = {}) {


        this.registry =

            options.registry ?? null;


        this.factory =

            options.factory ?? null;


        this.signalEngine =

            options.signalEngine ?? null;


        this.eventBus =

            options.eventBus ?? null;



        this.strategies = new Map();


        this.running = false;


        this.marketData = [];


    }



    /* ======================================================
       INITIALIZE
    ====================================================== */


    initialize(options = {}) {


        if (options.registry) {

            this.registry = options.registry;

        }


        if (options.factory) {

            this.factory = options.factory;

        }


        if (options.signalEngine) {

            this.signalEngine = options.signalEngine;

        }


        if (options.eventBus) {

            this.eventBus = options.eventBus;

        }


        this.running = true;


    }



    /* ======================================================
       ADD STRATEGY
    ====================================================== */


    addStrategy(

        id,

        strategy

    ) {


        this.strategies.set(

            id,

            strategy

        );


        if (strategy.start) {

            strategy.start();

        }


    }



    /* ======================================================
       CREATE STRATEGY
    ====================================================== */


    createStrategy(

        id,

        name,

        options = {}

    ) {


        if (!this.factory) {


            throw new Error(

                "Strategy factory not connected."

            );


        }



        const result =

            this.factory.create(

                name,

                options

            );



        this.addStrategy(

            id,

            result.strategy

        );



        return result.strategy;


    }



    /* ======================================================
       REMOVE STRATEGY
    ====================================================== */


    removeStrategy(id) {


        const strategy =

            this.strategies.get(

                id

            );



        if (strategy?.stop) {

            strategy.stop();

        }



        return this.strategies.delete(

            id

        );


    }



    /* ======================================================
       PROCESS MARKET DATA
    ====================================================== */


    process(data) {


        this.marketData.push(

            data

        );



        const results = [];



        for (

            const [

                id,

                strategy

            ]

            of this.strategies

        ) {


            if (

                !strategy.isEnabled()

            ) {

                continue;

            }



            let output;



            if (

                strategy.analyze

            ) {


                output =

                    strategy.analyze(

                        {

                            data,

                            history:

                                this.marketData

                        }

                    );


            }



            if (output) {


                results.push(

                    {

                        id,

                        output

                    }

                );



                this.emit(

                    "strategy:signal",

                    {

                        id,

                        output

                    }

                );


            }


        }



        return results;


    }



    /* ======================================================
       EXECUTE SIGNAL
    ====================================================== */


    generateSignals(context = {}) {


        const signals = [];



        for (

            const [

                id,

                strategy

            ]

            of this.strategies

        ) {



            if (

                strategy.generateSignal

            ) {


                const signal =

                    strategy.generateSignal(

                        context

                    );



                if (signal) {


                    signals.push(

                        {

                            strategy:

                                id,


                            signal


                        }

                    );


                }


            }


        }



        return signals;


    }



  /*===========Kendall_rou======== */ 


    list() {


        return Array.from(

            this.strategies.entries()

        )

        .map(

            ([id, strategy]) => ({


                id,


                name:

                    strategy.name


            })

        );


    }



    /* ======================================================
       STATUS
    ====================================================== */


    status() {


        return {


            running:

                this.running,


            strategies:

                this.strategies.size,


            candles:

                this.marketData.length


        };


    }



    /* ======================================================
       EVENTS
    ====================================================== */


    emit(

        event,

        data

    ) {


        if (

            this.eventBus?.emit

        ) {


            this.eventBus.emit(

                event,

                data

            );


        }


    }



    /* ======================================================
       RESET
    ====================================================== */


    reset() {


        this.marketData = [];



        for (

            const strategy

            of this.strategies.values()

        ) {


            if (

                strategy.reset

            ) {


                strategy.reset();

            }


        }


    }



    /* ======================================================
       SHUTDOWN
    ====================================================== */


    shutdown() {


        for (

            const strategy

            of this.strategies.values()

        ) {


            if (

                strategy.stop

            ) {


                strategy.stop();

            }


        }



        this.strategies.clear();


        this.running = false;


    }


}


window.StrategyEngine = StrategyEngine;