/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal Condition

   Handles:
   - Indicator comparisons
   - Price comparisons
   - Custom evaluations
========================================================== */

"use strict";


class SignalCondition {


    constructor(options = {}) {


        this.id =

            options.id ??

            this.generateId();



        this.name =

            options.name ??

            "Condition";



        this.left =

            options.left ??

            null;



        this.operator =

            options.operator ??

            "==";



        this.right =

            options.right ??

            null;



        this.custom =

            options.custom ??

            null;


    }



    /* ======================================================
       EVALUATE
    ====================================================== */


    evaluate(context = {}) {


        if (

            this.custom &&

            typeof this.custom === "function"

        ) {


            return this.custom(

                context

            );


        }



        const leftValue =

            this.resolve(

                this.left,

                context

            );



        const rightValue =

            this.resolve(

                this.right,

                context

            );



        return this.compare(

            leftValue,

            rightValue

        );


    }



    /* ======================================================
       RESOLVE VALUES
    ====================================================== */


    resolve(

        value,

        context

    ) {


        if (

            typeof value === "function"

        ) {


            return value(

                context

            );


        }



        if (

            typeof value === "string"

        ) {


            return context[value];

        }



        return value;


    }



    /* ======================================================
       OPERATORS
    ====================================================== */


    compare(

        left,

        right

    ) {


        switch (

            this.operator

        ) {


            case ">":


                return left > right;



            case "<":


                return left < right;



            case ">=":


                return left >= right;



            case "<=":


                return left <= right;



            case "==":


                return left == right;



            case "===":


                return left === right;



            case "!=":


                return left != right;



            case "!=":


                return left !== right;



            default:


                throw new Error(

                    `Unknown operator ${this.operator}`

                );


        }


    }



    /* ======================================================
       SPECIAL CROSSOVER CHECK
    ====================================================== */


    crossedAbove(

        previousA,

        previousB,

        currentA,

        currentB

    ) {


        return (

            previousA <= previousB &&

            currentA > currentB

        );


    }



    crossedBelow(

        previousA,

        previousB,

        currentA,

        currentB

    ) {


        return (

            previousA >= previousB &&

            currentA < currentB

        );


    }



    /* ======================================================
       CONFIGURATION
    ====================================================== */


    setOperator(operator) {


        this.operator = operator;


    }



    setValues(

        left,

        right

    ) {


        this.left = left;


        this.right = right;


    }



    getConfig() {


        return {


            id:

                this.id,


            name:

                this.name,


            operator:

                this.operator,


            left:

                this.left,


            right:

                this.right



        };


    }



    /* ======================================================
       ID
    ====================================================== */


    generateId() {


        return (

            "COND_" +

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


window.SignalCondition = SignalCondition;