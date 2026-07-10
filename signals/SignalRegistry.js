/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal Registry

   Handles:
   - Signal provider registration
   - Signal lookup
   - Signal categories
   - Dynamic loading
========================================================== */

"use strict";


class SignalRegistry {


    constructor() {


        this.signals = new Map();


        this.categories = new Map();


    }



    /* ======================================================
       REGISTER SIGNAL
    ====================================================== */


    register(

        name,

        signalProvider,

        options = {}

    ) {


        if (

            !name

        ) {


            throw new Error(

                "Signal name required."

            );


        }



        if (

            !signalProvider

        ) {


            throw new Error(

                "Signal provider required."

            );


        }



        const key =

            name.toUpperCase();



        this.signals.set(

            key,

            {

                provider:

                    signalProvider,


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
       REMOVE SIGNAL
    ====================================================== */


    remove(name) {


        return this.signals.delete(

            name.toUpperCase()

        );


    }



    /* ======================================================
       EXISTS
    ====================================================== */


    exists(name) {


        return this.signals.has(

            name.toUpperCase()

        );


    }



    /* ======================================================
       GET PROVIDER
    ====================================================== */


    get(name) {


        const item =

            this.signals.get(

                name.toUpperCase()

            );



        return item

            ? item.provider

            : null;


    }



    /* ======================================================
       CREATE SIGNAL PROVIDER
    ====================================================== */


    create(

        name,

        options = {}

    ) {


        const Provider =

            this.get(name);



        if (!Provider) {


            throw new Error(

                `Signal ${name} not found.`

            );


        }



        return new Provider(

            options

        );


    }



    /* ======================================================
       LIST SIGNALS
    ====================================================== */


    list() {


        return Array.from(

            this.signals.keys()

        );


    }



    /* ======================================================
       CATEGORY SYSTEM
    ====================================================== */


    addCategory(

        category,

        signal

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

            .push(signal);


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

                item.provider,

                item.options

            );


        }


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.signals.clear();


        this.categories.clear();


    }



    /* ======================================================
       STATISTICS
    ====================================================== */


    stats() {


        return {


            total:

                this.signals.size,


            categories:

                this.categories.size


        };


    }


}


window.SignalRegistry = SignalRegistry;