/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Base Signal Class

   Handles:
   - Trading signal representation
   - Confidence
   - Metadata
   - Validation
   - Serialization
========================================================== */

"use strict";


class Signal {


    constructor(options = {}) {


        this.id =

            options.id ??

            this.generateId();



        this.symbol =

            options.symbol ??

            null;



        this.type =

            options.type ??

            "HOLD";



        this.direction =

            options.direction ??

            "NEUTRAL";



        this.price =

            options.price ??

            null;



        this.confidence =

            options.confidence ??

            0;



        this.reason =

            options.reason ??

            "";



        this.source =

            options.source ??

            "SYSTEM";



        this.metadata =

            options.metadata ??

            {};



        this.timestamp =

            options.timestamp ??

            Date.now();


    }



    /* ======================================================
       SIGNAL TYPES
    ====================================================== */


    static BUY() {

        return "BUY";

    }



    static SELL() {

        return "SELL";

    }



    static HOLD() {

        return "HOLD";

    }



    static CLOSE() {

        return "CLOSE";

    }



    /* ======================================================
       VALIDATION
    ====================================================== */


    validate() {


        const allowed = [


            "BUY",

            "SELL",

            "HOLD",

            "CLOSE"


        ];



        if (

            !allowed.includes(

                this.type

            )

        ) {


            throw new Error(

                "Invalid signal type."

            );


        }



        if (

            this.confidence < 0 ||

            this.confidence > 100

        ) {


            throw new Error(

                "Confidence must be between 0 and 100."

            );


        }



        return true;


    }



    /* ======================================================
       CHECKS
    ====================================================== */


    isBuy() {


        return this.type === "BUY";


    }



    isSell() {


        return this.type === "SELL";


    }



    isHold() {


        return this.type === "HOLD";


    }



    /* ======================================================
       UPDATE
    ====================================================== */


    update(data = {}) {


        Object.assign(

            this,

            data

        );


        this.timestamp =

            Date.now();


    }



    /* ======================================================
       SERIALIZATION
    ====================================================== */


    serialize() {


        return {


            id:

                this.id,


            symbol:

                this.symbol,


            type:

                this.type,


            direction:

                this.direction,


            price:

                this.price,


            confidence:

                this.confidence,


            reason:

                this.reason,


            source:

                this.source,


            metadata:

                this.metadata,


            timestamp:

                this.timestamp


        };


    }



    /* ======================================================
       CLONE
    ====================================================== */


    clone() {


        return new Signal(

            this.serialize()

        );


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId() {


        return (

            "SIG_" +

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


window.Signal = Signal;