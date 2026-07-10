/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Execution Simulator

   Handles:
   - Simulated exchange execution
   - Order fills
   - Slippage
   - Commission
   - Market/Limit orders
========================================================== */

"use strict";


class ExecutionSimulator {


    constructor(options = {}) {


        this.slippage =

            options.slippage ?? 0.001;



        this.commission =

            options.commission ?? 0.0005;



        this.executionDelay =

            options.executionDelay ?? 0;



        this.marketPriceProvider =

            options.marketPriceProvider ?? null;



        this.fills = [];


    }



    /* ======================================================
       EXECUTE ORDER
    ====================================================== */


    execute(order) {


        if (!order) {


            throw new Error(

                "Order required."

            );


        }



        const price =

            this.getExecutionPrice(

                order

            );



        const quantity =

            this.calculateFillQuantity(

                order

            );



        const commission =

            this.calculateCommission(

                price,

                quantity

            );



        const fill = {


            orderId:

                order.id,


            symbol:

                order.symbol,


            side:

                order.side,


            quantity,


            price,


            commission,


            status:

                "FILLED",


            timestamp:

                Date.now()



        };



        this.fills.push(

            fill

        );



        return fill;


    }



    /* ======================================================
       PRICE CALCULATION
    ====================================================== */


    getExecutionPrice(order) {


        let price =

            order.price;



        if (

            this.marketPriceProvider

        ) {


            price =

                this.marketPriceProvider(

                    order.symbol

                );


        }



        if (

            !price

        ) {


            throw new Error(

                "Market price unavailable."

            );


        }



        const adjustment =

            price *

            this.slippage;



        if (

            order.side === "BUY"

        ) {


            price += adjustment;


        }

        else {


            price -= adjustment;


        }



        return price;


    }



    /* ======================================================
       FILL QUANTITY
    ====================================================== */


    calculateFillQuantity(order) {


        if (

            order.quantity <= 0

        ) {


            return 0;


        }



        return order.quantity;


    }



    /* ======================================================
       COMMISSION
    ====================================================== */


    calculateCommission(

        price,

        quantity

    ) {


        return (

            price *

            quantity

        )

        *

        this.commission;


    }



    /* ======================================================
       CONFIGURATION
    ====================================================== */


    setSlippage(value) {


        this.slippage = value;


    }



    setCommission(value) {


        this.commission = value;


    }



    /* ======================================================
       HISTORY
    ====================================================== */


    getFills() {


        return [

            ...this.fills

        ];

    }



    clear() {


        this.fills = [];


    }


}


window.ExecutionSimulator = ExecutionSimulator;