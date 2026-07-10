/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal Engine

   Handles:
   - Signal execution
   - Signal aggregation
   - Confidence scoring
   - Conflict resolution
   - Signal lifecycle
========================================================== */

"use strict";


class SignalEngine {


    constructor(options = {}) {


        this.registry =

            options.registry ?? null;


        this.factory =

            options.factory ?? null;


        this.eventBus =

            options.eventBus ?? null;



        this.activeSignals = new Map();


        this.history = [];


        this.running = false;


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


        if (options.eventBus) {

            this.eventBus = options.eventBus;

        }


        this.running = true;


    }



    /* ======================================================
       ADD SIGNAL PROVIDER
    ====================================================== */


    addSignal(

        id,

        provider

    ) {


        this.activeSignals.set(

            id,

            provider

        );


    }



    /* ======================================================
       REMOVE SIGNAL
    ====================================================== */


    removeSignal(id) {


        this.activeSignals.delete(

            id

        );


    }



    /* ======================================================
       GENERATE SIGNALS
    ====================================================== */


    generate(context = {}) {


        const outputs = [];



        for (

            const [

                id,

                provider

            ]

            of this.activeSignals

        ) {



            if (

                typeof provider.generate !==

                "function"

            ) {

                continue;

            }



            const signal =

                provider.generate(

                    context

                );



            if (signal) {


                outputs.push(

                    {

                        id,

                        signal

                    }

                );


            }


        }



        const finalSignal =

            this.combine(

                outputs

            );



        this.store(

            finalSignal

        );


        return finalSignal;


    }



    /* ======================================================
       COMBINE SIGNALS
    ====================================================== */


    combine(signals = []) {


        if (

            signals.length === 0

        ) {


            return null;

        }



        let buy = 0;

        let sell = 0;

        let hold = 0;



        for (

            const item of signals

        ) {


            const type =

                item.signal.type;



            const confidence =

                item.signal.confidence ?? 0;



            if (

                type === "BUY"

            ) {


                buy += confidence;


            }

            else if (

                type === "SELL"

            ) {


                sell += confidence;


            }

            else {


                hold += confidence;


            }


        }



        let type = "HOLD";


        let confidence = hold;



        if (

            buy > sell &&

            buy > hold

        ) {


            type = "BUY";

            confidence = buy;


        }

        else if (

            sell > buy &&

            sell > hold

        ) {


            type = "SELL";

            confidence = sell;


        }



        const result = {


            type,


            confidence:


                Math.min(

                    confidence,

                    100

                ),



            sources:

                signals,


            timestamp:

                Date.now()


        };



        return result;


    }



    /* ======================================================
       STORE SIGNAL
    ====================================================== */


    store(signal) {


        if (!signal) {

            return;

        }



        this.history.push(

            signal

        );



        this.emit(

            "signal:new",

            signal

        );


    }



    /* ======================================================
       HISTORY
    ====================================================== */


    getHistory() {


        return [

            ...this.history

        ];


    }



    clearHistory() {


        this.history = [];


    }



    /* ======================================================
       EVENTS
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


            providers:

                this.activeSignals.size,


            signals:

                this.history.length


        };


    }



    /* ======================================================
       SHUTDOWN
    ====================================================== */


    shutdown() {


        this.activeSignals.clear();


        this.history = [];


        this.running = false;


    }


}

/*===FUCK-OFF====== */


window.SignalEngine = SignalEngine;
