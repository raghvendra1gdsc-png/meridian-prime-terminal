/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Strategy Registry

   Handles:
   - Strategy registration
   - Strategy lookup
   - Category management
   - Dynamic creation
========================================================== */

"use strict";


class StrategyRegistry {


    constructor() {


        this.strategies = new Map();


        this.categories = new Map();


    }



    /* ======================================================
       REGISTER STRATEGY
    ====================================================== */


    register(

        name,

        strategyClass,

        options = {}

    ) {


        if (!name) {


            throw new Error(

                "Strategy name required."

            );


        }



        if (!strategyClass) {


            throw new Error(

                "Strategy class required."

            );


        }



        const key =

            name.toUpperCase();



        this.strategies.set(

            key,

            {

                class:

                    strategyClass,


                category:

                    options.category ??

                    "CUSTOM",


                metadata:

                    options.metadata ??

                    {}

            }

        );



        this.addCategory(

            options.category ??

            "CUSTOM",

            name

        );



        return true;


    }



    /* ======================================================
       REMOVE
    ====================================================== */


    remove(name) {


        return this.strategies.delete(

            name.toUpperCase()

        );


    }



    /* ======================================================
       EXISTS
    ====================================================== */


    exists(name) {


        return this.strategies.has(

            name.toUpperCase()

        );


    }



    /* ======================================================
       GET CLASS
    ====================================================== */


    get(name) {


        const strategy =

            this.strategies.get(

                name.toUpperCase()

            );



        return strategy

            ? strategy.class

            : null;


    }



    /* ======================================================
       CREATE INSTANCE
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        const StrategyClass =

            this.get(

                name

            );



        if (!StrategyClass) {


            throw new Error(

                `Strategy ${name} not found.`

            );


        }



        return new StrategyClass(

            options

        );


    }



    /* ======================================================
       LIST
    ====================================================== */


    list() {


        return Array.from(

            this.strategies.keys()

        );


    }



    /* ======================================================
       CATEGORY MANAGEMENT
    ====================================================== */


    addCategory(

        category,

        name

    ) {


        if (

            !this.categories.has(

                category

            )

        ) {


            this.categories.set(

                category,

                []

            );


        }



        this.categories

            .get(category)

            .push(name);


    }



    getByCategory(category) {


        return (

            this.categories.get(

                category

            )

            ??

            []

        );


    }



    getCategories() {


        return Array.from(

            this.categories.keys()

        );


    }



    /* ======================================================
       BULK REGISTER
    ====================================================== */


    registerMany(items = []) {


        for (

            const item of items

        ) {


            this.register(

                item.name,

                item.class,

                item.options

            );


        }


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.strategies.clear();


        this.categories.clear();


    }



    /* ======================================================
       STATISTICS
    ====================================================== */


    stats() {


        return {


            total:

                this.strategies.size,


            categories:

                this.categories.size


        };


    }


}


window.StrategyRegistry = StrategyRegistry;