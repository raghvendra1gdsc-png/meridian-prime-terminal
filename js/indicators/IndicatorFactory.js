/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Indicator Factory
========================================================== */

"use strict";


class IndicatorFactory {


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
       CREATE INDICATOR
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        if (

            !this.registry

        ) {


            throw new Error(

                "Indicator registry not connected."

            );


        }



        const indicator =

            this.registry.create(

                name,

                options

            );



        const id =

            this.generateId(

                name

            );



        this.instances.set(

            id,

            indicator

        );



        return {


            id,


            indicator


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

                "Indicator name missing."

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

            this.instances.get(id)

            ??

            null

        );


    }



    /* ======================================================
       REMOVE INSTANCE
    ====================================================== */


    remove(id) {


        return this.instances.delete(

            id

        );


    }



    /* ======================================================
       CLEAR INSTANCES
    ====================================================== */


    clear() {


        this.instances.clear();


    }



    /* ======================================================
       LIST ACTIVE INSTANCES
    ====================================================== */


    list() {


        return Array.from(

            this.instances.entries()

        )

        .map(

            ([id, indicator]) => {


                return {


                    id,


                    name:

                        indicator.getName

                            ? indicator.getName()

                            : indicator.constructor.name


                };


            }

        );


    }



    /* ======================================================
       CLONE INDICATOR
    ====================================================== */


    clone(id) {


        const indicator =

            this.get(id);



        if (!indicator) {


            throw new Error(

                "Indicator instance not found."

            );


        }



        return indicator.clone();


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId(name) {


        return (

            name +

            "_" +

            Date.now()

            +

            "_" +

            Math.floor(

                Math.random() *

                10000

            )

        );


    }



}


window.IndicatorFactory = IndicatorFactory;