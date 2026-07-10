/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Strategy Rule

   Handles:
   - Entry/exit rules
   - Condition evaluation
   - Trade actions
   - Risk configuration
========================================================== */

"use strict";


class StrategyRule {


    constructor(options = {}) {


        this.id =

            options.id ??

            this.generateId();



        this.name =

            options.name ??

            "Strategy Rule";



        this.type =

            options.type ??

            "ENTRY";



        this.conditions =

            options.conditions ??

            [];



        this.action =

            options.action ??

            "HOLD";



        this.risk =

            options.risk ??

            {

                stopLoss: 0,

                takeProfit: 0

            };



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


        if (!this.enabled) {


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
       EXECUTE RULE
    ====================================================== */


    execute(context = {}) {


        const valid =

            this.evaluate(

                context

            );



        if (!valid) {


            return {


                action:

                    "HOLD",


                rule:

                    this.name



            };


        }



        return {


            action:

                this.action,


            risk:

                this.risk,


            rule:

                this.name,


            timestamp:

                Date.now()



        };


    }



    /* ======================================================
       ENABLE/DISABLE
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
       RISK MANAGEMENT
    ====================================================== */


    setRisk(risk = {}) {


        this.risk = {


            ...

            this.risk,


            ...

            risk


        };


    }



    getRisk() {


        return {


            ...

            this.risk


        };


    }



    /* ======================================================
       CONFIGURATION
    ====================================================== */


    getConfig() {


        return {


            id:

                this.id,


            name:

                this.name,


            type:

                this.type,


            action:

                this.action,


            priority:

                this.priority,


            risk:

                this.risk,


            conditions:

                this.conditions.length



        };


    }



    /* ======================================================
       ID GENERATOR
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


window.StrategyRule = StrategyRule;