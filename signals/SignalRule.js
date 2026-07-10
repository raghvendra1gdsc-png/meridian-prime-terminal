/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal Rule

   Handles:
   - Trading rule definition
   - Condition evaluation
   - Signal generation
   - Confidence scoring
========================================================== */

"use strict";


class SignalRule {


    constructor(options = {}) {


        this.name =

            options.name ??

            "Unnamed Rule";


        this.id =

            options.id ??

            this.generateId();



        this.conditions =

            options.conditions ??

            [];



        this.action =

            options.action ??

            "HOLD";



        this.confidence =

            options.confidence ??

            50;



        this.priority =

            options.priority ??

            0;



        this.enabled = true;


    }



    /* ======================================================
       ADD CONDITION
    ====================================================== */


    addCondition(condition) {


        this.conditions.push(

            condition

        );


    }



    /* ======================================================
       REMOVE CONDITION
    ====================================================== */


    removeCondition(index) {


        this.conditions.splice(

            index,

            1

        );


    }



    /* ======================================================
       CHECK CONDITIONS
    ====================================================== */


    evaluate(context = {}) {


        if (

            !this.enabled

        ) {


            return false;

        }



        for (

            const condition of this.conditions

        ) {


            if (

                !condition.evaluate(

                    context

                )

            ) {


                return false;

            }


        }



        return true;


    }



    /* ======================================================
       GENERATE SIGNAL
    ====================================================== */


    generate(context = {}) {


        const passed =

            this.evaluate(

                context

            );



        if (!passed) {


            return {


                type:

                    "HOLD",


                confidence:

                    0,


                rule:

                    this.name



            };


        }



        return {


            type:

                this.action,


            confidence:

                this.confidence,


            rule:

                this.name,



            timestamp:

                Date.now()



        };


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
       CONFIGURATION
    ====================================================== */


    setAction(action) {


        this.action = action;


    }



    setConfidence(value) {


        this.confidence = value;


    }



    getConfig() {


        return {


            id:

                this.id,


            name:

                this.name,


            action:

                this.action,


            confidence:

                this.confidence,


            priority:

                this.priority,


            conditions:

                this.conditions.length



        };


    }



    /* ======================================================
       ID
    ====================================================== */


    generateId() {


        return (

            "RULE_" +

            Date.now()

            +

            "_"

            +

            Math.floor(

                Math.random()

                *

                10000

            )

        );


    }


}


window.SignalRule = SignalRule;