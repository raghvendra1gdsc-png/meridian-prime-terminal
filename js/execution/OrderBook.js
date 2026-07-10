/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Order Book
========================================================== */

"use strict";

class OrderBook {

    constructor() {

        this.buyOrders = [];

        this.sellOrders = [];

    }

    /* ======================================================
       ADD
    ====================================================== */

    add(order) {

        if (!(order instanceof Order)) {

            throw new Error("Invalid order.");

        }

        order.status = OrderStatus.PENDING;

        if (order.side === OrderSide.BUY) {

            this.buyOrders.push(order);

            this.sortBuy();

        }

        else {

            this.sellOrders.push(order);

            this.sortSell();

        }

        eventBus.emit(

            "orderbook:added",

            order

        );

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(orderId) {

        this.buyOrders =

            this.buyOrders.filter(

                o => o.id !== orderId

            );

        this.sellOrders =

            this.sellOrders.filter(

                o => o.id !== orderId

            );

        eventBus.emit(

            "orderbook:removed",

            orderId

        );

    }

    /* ======================================================
       GET
    ====================================================== */

    get(orderId) {

        return [

            ...this.buyOrders,

            ...this.sellOrders

        ].find(

            o => o.id === orderId

        );

    }

    /* ======================================================
       CANCEL
    ====================================================== */

    cancel(orderId) {

        const order =

            this.get(orderId);

        if (!order) {

            return false;

        }

        order.cancel();

        this.remove(orderId);

        return true;

    }

    /* ======================================================
       SORT BUY
       Highest Price First
       FIFO on same price
    ====================================================== */

    sortBuy() {

        this.buyOrders.sort(

            (a, b) =>

                b.limitPrice - a.limitPrice ||

                a.createdAt - b.createdAt

        );

    }

    /* ======================================================
       SORT SELL
      */ 
}