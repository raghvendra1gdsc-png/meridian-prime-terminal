/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Indicator Worker

   Handles:
   - Background indicator calculations
   - Multi-symbol processing
   - Indicator engine execution
   - Worker messaging
========================================================== */

"use strict";


class IndicatorWorker {


    constructor(options = {}) {


        this.id =

            options.id ??

            "indicator-worker";


        this.engine =

            options.engine ?? null;


        this.jobs = new Map();


        this.running = false;


    }



    /* ======================================================
       INITIALIZE
    ====================================================== */


    initialize(engine) {


        this.engine = engine;


        this.running = true;


    }



    /* ======================================================
       PROCESS JOB
    ====================================================== */


    async process(job) {


        if (!this.engine) {


            throw new Error(

                "Indicator engine not initialized."

            );

        }



        const {

            id,

            symbol,

            candles,

            indicators

        } = job;



        this.jobs.set(

            id,

            job

        );



        for (

            const indicator of indicators

        ) {


            this.engine.createIndicator(

                indicator.id,

                indicator.name,

                indicator.options ?? {}

            );


        }



        const result =

            this.engine.calculate(

                candles

            );



        return {


            id,


            symbol,


            result,


            timestamp:

                Date.now()


        };


    }



    /* ======================================================
       STREAM UPDATE
    ====================================================== */


    async update(job) {


        const {

            id,

            candle

        } = job;



        const result =

            this.engine.update(

                candle

            );



        return {


            id,


            result,


            timestamp:

                Date.now()


        };


    }



    /* ======================================================
       MESSAGE HANDLER
    ====================================================== */


    async handleMessage(message) {


        if (

            !message ||

            !message.type

        ) {


            return null;

        }



        switch(message.type) {


            case "CALCULATE":


                return await this.process(

                    message.payload

                );



            case "UPDATE":


                return await this.update(

                    message.payload

                );



            case "RESET":


                this.engine.reset();


                return {


                    success:true


                };



            default:


                throw new Error(

                    `Unknown worker command ${message.type}`

                );


        }


    }



    /* ======================================================
       CANCEL JOB
    ====================================================== */


    cancel(id) {


        return this.jobs.delete(

            id

        );


    }



    /* ======================================================
       STATUS
    ====================================================== */


    getStatus() {


        return {


            id:

                this.id,


            running:

                this.running,


            jobs:

                this.jobs.size


        };


    }



    /* ======================================================
       SHUTDOWN
    ====================================================== */


    shutdown() {


        this.jobs.clear();


        this.running = false;


        this.engine = null;


    }


}


window.IndicatorWorker = IndicatorWorker;