/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Signal History

   Handles:
   - Signal storage
   - Signal tracking
   - Performance analysis
   - Historical queries
========================================================== */

"use strict";


class SignalHistory {


    constructor(options = {}) {


        this.maxSize =

            options.maxSize ??

            100000;



        this.history = [];


    }



    /* ======================================================
       ADD SIGNAL
    ====================================================== */


    add(signal) {


        if (!signal) {


            throw new Error(

                "Signal required."

            );


        }



        this.history.push(

            {

                ...signal,


                outcome:

                    null,


                closedAt:

                    null



            }

        );



        this.trim();


        return signal;


    }



    /* ======================================================
       UPDATE OUTCOME
    ====================================================== */


    updateOutcome(

        id,

        outcome,

        metadata = {}

    ) {


        const signal =

            this.history.find(

                item =>

                    item.id === id

            );



        if (!signal) {


            return false;


        }



        signal.outcome = outcome;


        signal.closedAt =

            Date.now();



        signal.metadata = {


            ...

            signal.metadata,


            ...

            metadata


        };



        return true;


    }



    /* ======================================================
       GET ALL
    ====================================================== */


    getAll() {


        return [

            ...this.history

        ];

    }



    /* ======================================================
       FIND BY ID
    ====================================================== */


    get(id) {


        return (

            this.history.find(

                item =>

                    item.id === id

            )

            ??

            null

        );


    }



    /* ======================================================
       FILTER
    ====================================================== */


    filter(criteria = {}) {


        return this.history.filter(

            signal => {


                for (

                    const key in criteria

                ) {


                    if (

                        signal[key] !==

                        criteria[key]

                    ) {


                        return false;


                    }


                }


                return true;


            }

        );


    }



    /* ======================================================
       SYMBOL HISTORY
    ====================================================== */


    bySymbol(symbol) {


        return this.history.filter(

            signal =>

                signal.symbol === symbol

        );


    }



    /* ======================================================
       PERFORMANCE
    ====================================================== */


    statistics() {


        const total =

            this.history.length;



        let wins = 0;

        let losses = 0;



        for (

            const signal of this.history

        ) {



            if (

                signal.outcome === "WIN"

            ) {


                wins++;


            }


            if (

                signal.outcome === "LOSS"

            ) {


                losses++;


            }


        }



        return {


            total,


            wins,


            losses,


            winRate:

                total === 0

                    ? 0

                    :

                    (

                        wins /

                        total

                    )

                    *

                    100



        };


    }



    /* ======================================================
       REMOVE OLD DATA
    ====================================================== */


    trim() {


        while (

            this.history.length >

            this.maxSize

        ) {


            this.history.shift();


        }


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.history = [];


    }



    /* ======================================================
       EXPORT
    ====================================================== */


    serialize() {


        return {


            count:

                this.history.length,


            data:

                this.history



        };


    }



    /* ======================================================
       IMPORT
    ====================================================== */


    restore(data = []) {


        if (

            Array.isArray(data)

        ) {


            this.history = data;


        }


    }



}


window.SignalHistory = SignalHistory;

/*====Drake-dick*/