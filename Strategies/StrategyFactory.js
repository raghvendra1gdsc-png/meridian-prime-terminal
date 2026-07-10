/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Strategy Factory

   Handles:
   - Dynamic strategy creation
   - Configuration loading
   - Instance management
========================================================== */

"use strict";


class StrategyFactory {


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
       CREATE STRATEGY
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        if (!this.registry) {


            throw new Error(

                "Strategy registry not connected."

            );


        }



        const StrategyClass =

            this.registry.get(

                name

            );



        if (!StrategyClass) {


            throw new Error(

                `Strategy ${name} not registered.`

            );


        }



        const strategy =

            new StrategyClass(

                options

            );



        const id =

            this.generateId(

                name

            );



        this.instances.set(

            id,

            strategy

        );



        return {


            id,


            strategy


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

                "Strategy name missing."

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
       REMOVE INSTANCE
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

            ([id, strategy]) => {


                return {


                    id,


                    name:

                        strategy.name

                            ??

                        strategy.constructor.name



                };


            }

        );


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.instances.clear();


    }



    /* ======================================================
       CLONE STRATEGY
    ====================================================== */


    clone(id) {


        const strategy =

            this.get(id);



        if (!strategy) {


            throw new Error(

                "Strategy instance not found."

            );


        }



        if (

            strategy.clone

        ) {


            return strategy.clone();

        }



        return Object.assign(

            Object.create(

                Object.getPrototypeOf(

                    strategy

                )

            ),

            strategy

        );


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId(name) {


        return (

            "STRATEGY_" +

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


window.StrategyFactory = StrategyFactory;