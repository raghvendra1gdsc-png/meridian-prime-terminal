/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Indicator Registry
========================================================== */

"use strict";


class IndicatorRegistry {


    constructor() {


        this.indicators = new Map();


        this.categories = new Map();


    }



    /* ======================================================
       REGISTER INDICATOR
    ====================================================== */


    register(

        name,

        indicator,

        options = {}

    ) {


        if (

            !name

        ) {


            throw new Error(

                "Indicator name required."

            );


        }



        if (

            !indicator

        ) {


            throw new Error(

                "Indicator class required."

            );


        }



        this.indicators.set(

            name.toUpperCase(),

            {

                class:

                    indicator,


                category:

                    options.category ??

                    "custom",


                metadata:

                    options.metadata ??

                    {}

            }

        );



        this.addCategory(

            options.category ??

            "custom",

            name

        );


        return true;


    }



    /* ======================================================
       REMOVE INDICATOR
    ====================================================== */


    remove(name) {


        const key =

            name.toUpperCase();



        return this.indicators.delete(

            key

        );


    }



    /* ======================================================
       CHECK EXISTS
    ====================================================== */


    exists(name) {


        return this.indicators.has(

            name.toUpperCase()

        );


    }



    /* ======================================================
       GET INDICATOR CLASS
    ====================================================== */


    get(name) {


        const item =

            this.indicators.get(

                name.toUpperCase()

            );



        if (!item) {


            return null;


        }



        return item.class;


    }



    /* ======================================================
       CREATE INSTANCE
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        const IndicatorClass =

            this.get(name);



        if (!IndicatorClass) {


            throw new Error(

                `Indicator ${name} not found.`

            );


        }



        return new IndicatorClass(

            options

        );


    }



    /* ======================================================
       LIST INDICATORS
    ====================================================== */


    list() {


        return Array.from(

            this.indicators.keys()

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

            !this.categories.has(category)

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

            this.categories.get(category)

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


    registerMany(list = []) {


        for (

            const item of list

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


        this.indicators.clear();


        this.categories.clear();


    }



    /* ======================================================
       STATISTICS
    ====================================================== */


    stats() {


        return {


            total:

                this.indicators.size,


            categories:

                this.categories.size


        };


    }



}


window.IndicatorRegistry = IndicatorRegistry;