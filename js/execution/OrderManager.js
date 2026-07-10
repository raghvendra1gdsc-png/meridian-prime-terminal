/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Order Manager

   Handles:
   - Order lifecycle
   - Order storage
   - Status updates
   - Order tracking
========================================================== */

"use strict";


class OrderManager {


    constructor() {


        this.orders = new Map();


        this.sequence = 0;


    }



    /* ======================================================
       CREATE ORDER
    ====================================================== */


    create(order = {}) {


        const id =

            order.id ??

            this.generateId();



        const newOrder = {


            id,


            symbol:

                order.symbol ?? null,


            side:

                order.side ?? "BUY",


            type:

                order.type ?? "MARKET",


            quantity:

                order.quantity ?? 0,


            price:

                order.price ?? null,


            status:

                "PENDING",


            createdAt:

                Date.now(),


            updatedAt:

                Date.now()



        };



        this.orders.set(

            id,

            newOrder

        );



        return newOrder;


    }



    /* ======================================================
       GET ORDER
    ====================================================== */


    get(id) {


        return (

            this.orders.get(

                id

            )

            ??

            null

        );


    }



    /* ======================================================
       UPDATE STATUS
    ====================================================== */


    updateStatus(

        id,

        status

    ) {


        const order =

            this.get(

                id

            );



        if (!order) {


            return false;


        }



        order.status = status;


        order.updatedAt =

            Date.now();



        return true;


    }



    /* ======================================================
       CANCEL ORDER
    ====================================================== */


    cancel(id) {


        const order =

            this.get(

                id

            );



        if (!order) {


            return false;


        }



        if (

            order.status === "FILLED"

        ) {


            return false;


        }



        order.status =

            "CANCELLED";



        order.updatedAt =

            Date.now();



        return true;


    }



    /* ======================================================
       ACTIVE ORDERS
    ====================================================== */


    getActiveOrders() {


        return Array.from(

            this.orders.values()

        )

        .filter(

            order =>

                order.status === "PENDING"

        );


    }



    /* ======================================================
       ALL ORDERS
    ====================================================== */


    getAll() {


        return Array.from(

            this.orders.values()

        );


    }



    /* ======================================================
       SYMBOL ORDERS
    ====================================================== */


    getBySymbol(symbol) {


        return Array.from(

            this.orders.values()

        )

        .filter(

            order =>

                order.symbol === symbol

        );


    }



    /* ======================================================
       DELETE
    ====================================================== */


    remove(id) {


        return this.orders.delete(

            id

        );


    }



    /* ======================================================
       COUNT
    ====================================================== */


    count() {


        return this.orders.size;


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.orders.clear();


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId() {


        this.sequence++;



        return (

            "ORDER_" +

            Date.now()

            +

            "_"

            +

            this.sequence

        );


    }


}


window.OrderManager = OrderManager;