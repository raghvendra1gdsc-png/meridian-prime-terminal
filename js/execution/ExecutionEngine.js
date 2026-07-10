/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Execution Engine

   Handles:
   - Order execution workflow
   - Order routing
   - Simulator connection
   - Position updates
   - Trade recording
   - Execution lifecycle
========================================================== */

"use strict";


class ExecutionEngine {


    constructor(options = {}) {


        this.orderManager =

            options.orderManager ?? null;



        this.positionManager =

            options.positionManager ?? null;



        this.simulator =

            options.simulator ?? null;



        this.tradeHistory =

            options.tradeHistory ?? null;



        this.eventBus =

            options.eventBus ?? null;



        this.running = false;


    }



    /* ======================================================
       INITIALIZE
    ====================================================== */


    initialize(options = {}) {


        if (options.orderManager) {

            this.orderManager =

                options.orderManager;

        }



        if (options.positionManager) {

            this.positionManager =

                options.positionManager;

        }



        if (options.simulator) {

            this.simulator =

                options.simulator;

        }



        if (options.tradeHistory) {

            this.tradeHistory =

                options.tradeHistory;

        }



        if (options.eventBus) {

            this.eventBus =

                options.eventBus;

        }



        this.running = true;


    }



    /* ======================================================
       SUBMIT ORDER
    ====================================================== */


    submitOrder(order) {


        if (!this.running) {


            throw new Error(

                "Execution engine not running."

            );


        }



        if (!this.orderManager) {


            throw new Error(

                "Order manager missing."

            );


        }



        const createdOrder =

            this.orderManager.create(

                order

            );



        this.emit(

            "order:created",

            createdOrder

        );



        return this.execute(

            createdOrder.id

        );


    }



    /* ======================================================
       EXECUTE ORDER
    ====================================================== */


    execute(orderId) {


        const order =

            this.orderManager.get(

                orderId

            );



        if (!order) {


            throw new Error(

                "Order not found."

            );


        }



        let fill;



        if (

            this.simulator

        ) {


            fill =

                this.simulator.execute(

                    order

                );


        }

        else {


            fill = {


                status:

                    "FILLED",


                quantity:

                    order.quantity,


                price:

                    order.price,


                timestamp:

                    Date.now()


            };


        }



        this.orderManager.updateStatus(

            orderId,

            fill.status

        );



        if (

            fill.status === "FILLED"

        ) {


            this.handleFill(

                order,

                fill

            );


        }



        return fill;


    }



    /* ======================================================
       HANDLE FILLED ORDER
    ====================================================== */


    handleFill(

        order,

        fill

    ) {


        const trade = {


            orderId:

                order.id,


            symbol:

                order.symbol,


            side:

                order.side,


            quantity:

                fill.quantity,


            price:

                fill.price,


            timestamp:

                Date.now()



        };



        if (

            this.positionManager

        ) {


            this.positionManager.update(

                trade

            );


        }



        if (

            this.tradeHistory

        ) {


            this.tradeHistory.add(

                trade

            );


        }



        this.emit(

            "trade:executed",

            trade

        );


    }



    /* ======================================================
       CANCEL ORDER
    ====================================================== */


    cancelOrder(id) {


        const result =

            this.orderManager.cancel(

                id

            );



        this.emit(

            "order:cancelled",

            {

                id

            }

        );



        return result;


    }



    /* ======================================================
       GET STATUS
    ====================================================== */


    getStatus() {


        return {


            running:

                this.running,


            orders:

                this.orderManager

                    ?

                    this.orderManager.count()

                    :

                    0



        };


    }



    /* ======================================================
       EVENT EMITTER
    ====================================================== */


    emit(

        event,

        data

    ) {


        if (

            this.eventBus &&

            this.eventBus.emit

        ) {


            this.eventBus.emit(

                event,

                data

            );


        }


    }



    /* ======================================================
       RESET
    ====================================================== */


    reset() {


        if (

            this.orderManager

        ) {


            this.orderManager.clear();

        }



        if (

            this.positionManager

        ) {


            this.positionManager.clear();

        }


    }



    /* ======================================================
       SHUTDOWN
    ====================================================== */


    shutdown() {


        this.reset();


        this.running = false;


    }


}


window.ExecutionEngine = ExecutionEngine;