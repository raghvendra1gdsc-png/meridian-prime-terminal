/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal Factory

   Handles:
   - Dynamic signal creation
   - Signal instance management
   - Configuration loading
========================================================== */

"use strict";


class SignalFactory {


    constructor(registry = null) {


        this.registry = registry;


        this.instances = new Map();


    }



    /* ======================================================
       SET REGISTRY
    ====================================================== */


    setRegistry(registry) {


        this.registry = registry;


    }



    /* ======================================================
       CREATE SIGNAL PROVIDER
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        if (!this.registry) {


            throw new Error(

                "Signal registry not connected."

            );


        }



        const Provider =

            this.registry.get(

                name

            );



        if (!Provider) {


            throw new Error(

                `Signal ${name} not registered.`

            );


        }



        const instance =

            new Provider(

                options

            );



        const id =

            this.generateId(

                name

            );



        this.instances.set(

            id,

            instance

        );



        return {


            id,


            signal:

                instance


        };


    }



    /* ======================================================
       CREATE FROM CONFIG
    ====================================================== */


    createFromConfig(config = {}) {


        if (

            !config.name

        ) {


            throw new Error(

                "Signal name missing."

            );


        }



        return this.create(

            config.name,

            config.options ??

            {}

        );


    }



    /* ======================================================
       CREATE MULTIPLE
    ====================================================== */


    createMany(configs = []) {


        return configs.map(

            config =>

                this.createFromConfig(

                    config

                )

        );


    }



    /* ======================================================
       GET INSTANCE
    ====================================================== */


    get(id) {


        return (

            this.instances.get(

                id

            )

            ??

            null

        );


    }



    /* ======================================================
       REMOVE
    ====================================================== */


    remove(id) {


        return this.instances.delete(

            id

        );


    }



    /* ======================================================
       LIST INSTANCES
    ====================================================== */


    list() {


        return Array.from(

            this.instances.entries()

        )

        .map(

            ([id, instance]) => ({


                id,


                name:

                    instance.constructor.name



            })

        );


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.instances.clear();


    }



    /* ======================================================
       CLONE
    ====================================================== */


    clone(id) {


        const instance =

            this.get(id);



        if (!instance) {


            throw new Error(

                "Signal instance not found."

            );


        }



        if (

            instance.clone

        ) {


            return instance.clone();

        }



        return Object.assign(

            Object.create(

                Object.getPrototypeOf(

                    instance

                )

            ),

            instance

        );


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId(name) {


        return (

            "SIGNAL_" +

            name +

            "_" +

            Date.now()

            +

            "_" +

            Math.floor(

                Math.random()

                *

                10000

            )

        );


    }



}


window.SignalFactory = SignalFactory;