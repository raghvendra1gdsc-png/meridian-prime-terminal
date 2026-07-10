/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Base Strategy Class

   Handles:
   - Strategy lifecycle
   - Configuration
   - Signal processing
   - Position awareness
   - Enable/disable state
========================================================== */

"use strict";


class Strategy {


    constructor(options = {}) {


        if (

            new.target === Strategy

        ) {

            throw new Error(

                "Strategy is an abstract class."

            );

        }



        this.id =

            options.id ??

            this.generateId();



        this.name =

            options.name ??

            this.constructor.name;



        this.version =

            options.version ??

            "1.0.0";



        this.description =

            options.description ??

            "";



        this.parameters =

            options.parameters ??

            {};



        this.enabled =

            options.enabled ?? true;



        this.status =

            "CREATED";



        this.createdAt =

            Date.now();



        this.positions = new Map();


    }



    /* ======================================================
       CORE STRATEGY EXECUTION
    ====================================================== */


    analyze(context = {}) {


        throw new Error(

            `${this.name}.analyze() must be implemented.`

        );


    }



    generateSignal(context = {}) {


        throw new Error(

            `${this.name}.generateSignal() must be implemented.`

        );


    }



    onTick(data) {


        return null;


    }



    onBar(candle) {


        return null;


    }



    /* ======================================================
       LIFECYCLE
    ====================================================== */


    start() {


        this.status = "RUNNING";


    }



    stop() {


        this.status = "STOPPED";


    }



    pause() {


        this.status = "PAUSED";


    }



    resume() {


        this.status = "RUNNING";


    }



    isRunning() {


        return this.status === "RUNNING";


    }



    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */


    enable() {


        this.enabled = true;


    }



    disable() {


        this.enabled = false;


    }



    isEnabled() {


        return this.enabled;


    }



    /* ======================================================
       PARAMETERS
    ====================================================== */


    setParameter(

        key,

        value

    ) {


        this.parameters[key] = value;


    }



    getParameter(key) {


        return this.parameters[key];


    }



    setParameters(params = {}) {


        this.parameters = {


            ...

            this.parameters,


            ...

            params


        };


    }



    getParameters() {


        return {


            ...

            this.parameters


        };


    }



    /* ======================================================
       POSITION MANAGEMENT
    ====================================================== */


    addPosition(

        symbol,

        position

    ) {


        this.positions.set(

            symbol,

            position

        );


    }



    getPosition(symbol) {


        return (

            this.positions.get(

                symbol

            )

            ??

            null

        );


    }



    removePosition(symbol) {


        return this.positions.delete(

            symbol

        );


    }



    getPositions() {


        return Array.from(

            this.positions.entries()

        );


    }



    /* ======================================================
       METADATA
    ====================================================== */


    getInfo() {


        return {


            id:

                this.id,


            name:

                this.name,


            version:

                this.version,


            description:

                this.description,


            enabled:

                this.enabled,


            status:

                this.status,


            parameters:

                this.parameters



        };


    }



    /* ======================================================
       SERIALIZATION
    ====================================================== */


    serialize() {


        return {


            id:

                this.id,


            name:

                this.name,


            version:

                this.version,


            parameters:

                this.parameters,


            enabled:

                this.enabled,


            status:

                this.status



        };


    }



    restore(config = {}) {


        if (

            config.parameters

        ) {


            this.parameters = {


                ...

                config.parameters


            };


        }



        if (

            typeof config.enabled === "boolean"

        ) {


            this.enabled =

                config.enabled;


        }



    }



    /* ======================================================
       CLONE
    ====================================================== */


    clone() {


        return new this.constructor(

            {

                name:

                    this.name,


                parameters:

                    {

                        ...

                        this.parameters

                    }

            }

        );


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId() {


        return (

            "STRATEGY_" +

            Date.now()

            +

            "_"

            +

            Math.floor(

                Math.random()

                *

                100000

            )

        );


    }


}


window.Strategy = Strategy;