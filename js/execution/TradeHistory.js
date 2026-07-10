/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Trade History

   Handles:
   - Completed trade storage
   - Trade analytics
   - Performance tracking
========================================================== */

"use strict";


class TradeHistory {


    constructor(options = {}) {


        this.trades = [];


        this.maxSize =

            options.maxSize ??

            100000;


    }



    /* ======================================================
       ADD TRADE
    ====================================================== */


    add(trade = {}) {


        const record = {


            id:

                trade.id ??

                this.generateId(),



            orderId:

                trade.orderId ?? null,



            symbol:

                trade.symbol ?? null,



            side:

                trade.side ?? "BUY",



            quantity:

                trade.quantity ?? 0,



            price:

                trade.price ?? 0,



            pnl:

                trade.pnl ?? 0,



            timestamp:

                Date.now()



        };



        this.trades.push(

            record

        );



        this.trim();



        return record;


    }



    /* ======================================================
       GET ALL
    ====================================================== */


    getAll() {


        return [

            ...this.trades

        ];

    }



    /* ======================================================
       FIND TRADE
    ====================================================== */


    get(id) {


        return (

            this.trades.find(

                trade =>

                    trade.id === id

            )

            ??

            null

        );


    }



    /* ======================================================
       SYMBOL HISTORY
    ====================================================== */


    bySymbol(symbol) {


        return this.trades.filter(

            trade =>

                trade.symbol === symbol

        );


    }



    /* ======================================================
       PROFIT CALCULATION
    ====================================================== */


    totalProfit() {


        return this.trades.reduce(

            (

                total,

                trade

            ) =>


                total +

                trade.pnl,


            0

        );


    }



    /* ======================================================
       WIN RATE
    ====================================================== */


    winRate() {


        if (

            this.trades.length === 0

        ) {


            return 0;


        }



        const wins =

            this.trades.filter(

                trade =>

                    trade.pnl > 0

            ).length;



        return (

            wins /

            this.trades.length

        )

        *

        100;


    }



    /* ======================================================
       TRADE COUNT
    ====================================================== */


    count() {


        return this.trades.length;


    }



    /* ======================================================
       REMOVE OLD DATA
    ====================================================== */


    trim() {


        while (

            this.trades.length >

            this.maxSize

        ) {


            this.trades.shift();


        }


    }



    /* ======================================================
       EXPORT
    ====================================================== */


    serialize() {


        return {


            count:

                this.trades.length,


            trades:

                this.trades



        };


    }



    /* ======================================================
       RESTORE
    ====================================================== */


    restore(data = []) {


        if (

            Array.isArray(data)

        ) {


            this.trades = data;


        }


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.trades = [];


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId() {


        return (

            "TRADE_" +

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


window.TradeHistory = TradeHistory;