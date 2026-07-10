/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Order Model
========================================================== */

"use strict";

/* ==========================================================
   ENUMS
========================================================== */

const OrderSide = Object.freeze({
    BUY: "BUY",
    SELL: "SELL"
});

const OrderType = Object.freeze({
    MARKET: "MARKET",
    LIMIT: "LIMIT",
    STOP: "STOP",
    STOP_LIMIT: "STOP_LIMIT",
    TRAILING_STOP: "TRAILING_STOP"
});

const OrderStatus = Object.freeze({
    NEW: "NEW",
    PENDING: "PENDING",
    PARTIALLY_FILLED: "PARTIALLY_FILLED",
    FILLED: "FILLED",
    CANCELLED: "CANCELLED",
    REJECTED: "REJECTED",
    EXPIRED: "EXPIRED"
});

const TimeInForce = Object.freeze({
    DAY: "DAY",
    GTC: "GTC",
    IOC: "IOC",
    FOK: "FOK"
});

/* ==========================================================
   ORDER
========================================================== */

class Order {

    constructor({

        id = crypto.randomUUID(),

        symbol,

        side,

        type = OrderType.MARKET,

        quantity,

        limitPrice = null,

        stopPrice = null,

        timeInForce = TimeInForce.DAY,

        account = "DEFAULT",

        strategy = null,

        notes = "",

        metadata = {}

    }) {

        if (!symbol) {

            throw new Error("Order requires symbol.");

        }

        if (!quantity || quantity <= 0) {

            throw new Error("Quantity must be positive.");

        }

        if (!Object.values(OrderSide).includes(side)) {

            throw new Error("Invalid order side.");

        }

        if (!Object.values(OrderType).includes(type)) {

            throw new Error("Invalid order type.");

        }

        this.id = id;

        this.symbol = symbol.toUpperCase();

        this.side = side;

        this.type = type;

        this.quantity = quantity;

        this.filledQuantity = 0;

        this.remainingQuantity = quantity;

        this.limitPrice = limitPrice;

        this.stopPrice = stopPrice;

        this.averagePrice = 0;

        this.status = OrderStatus.NEW;

        this.timeInForce = timeInForce;

        this.account = account;

        this.strategy = strategy;

        this.notes = notes;

        this.metadata = metadata;

        this.createdAt = Date.now();

        this.updatedAt = this.createdAt;

    }

    /* ======================================================
       FILL
    ====================================================== */

    fill(quantity, price) {

        if (!this.isOpen()) {

            throw new Error("Order cannot be filled.");

        }

        if (quantity <= 0) {

            throw new Error("Invalid fill quantity.");

        }

        if (quantity > this.remainingQuantity) {

            throw new Error("Fill exceeds remaining quantity.");

        }

        const totalValue =

            this.averagePrice * this.filledQuantity +

            quantity * price;

        this.filledQuantity += quantity;

        this.remainingQuantity -= quantity;

        this.averagePrice =

            totalValue / this.filledQuantity;

        this.updatedAt = Date.now();

        if (this.remainingQuantity === 0) {

            this.status = OrderStatus.FILLED;

        }

        else {

            this.status =

                OrderStatus.PARTIALLY_FILLED;

        }

        eventBus.emit(

            "order:filled",

            this

        );

    }

    /* ======================================================
       CANCEL
    ====================================================== */

    cancel() {

        if (!this.isOpen()) {

            return false;

        }

        this.status = OrderStatus.CANCELLED;

        this.updatedAt = Date.now();

        eventBus.emit(

            "order:cancelled",

            this

        );

        return true;

    }

    /* ======================================================
       REJECT
    ====================================================== */

    reject(reason = "") {

        this.status = OrderStatus.REJECTED;

        this.rejectionReason = reason;

        this.updatedAt = Date.now();

        eventBus.emit(

            "order:rejected",

            this

        );

    }

    /* ======================================================
       EXPIRE
    ====================================================== */

    expire() {

        if (!this.isOpen()) {

            return;

        }

        this.status = OrderStatus.EXPIRED;

        this.updatedAt = Date.now();

        eventBus.emit(

            "order:expired",

            this

        );

    }

    /* ======================================================
       HELPERS
    ====================================================== */

    isFilled() {

        return this.status === OrderStatus.FILLED;

    }

    isOpen() {

        return [

            OrderStatus.NEW,

            OrderStatus.PENDING,

            OrderStatus.PARTIALLY_FILLED

        ].includes(this.status);

    }

    remaining() {

        return this.remainingQuantity;

    }

    fillPercentage() {

        return (

            this.filledQuantity /

            this.quantity

        ) * 100;

    }

    age() {

        return Date.now() - this.createdAt;

    }

    /* ======================================================
       CLONE
    ====================================================== */

    clone() {

        return new Order({

            id: this.id,

            symbol: this.symbol,

            side: this.side,

            type: this.type,

            quantity: this.quantity,

            limitPrice: this.limitPrice,

            stopPrice: this.stopPrice,

            timeInForce: this.timeInForce,

            account: this.account,

            strategy: this.strategy,

            notes: this.notes,

            metadata: {

                ...this.metadata

            }

        });

    }

    /* ======================================================
       SERIALIZATION
    ====================================================== */

    toJSON() {

        return {

            id: this.id,

            symbol: this.symbol,

            side: this.side,

            type: this.type,

            quantity: this.quantity,

            filledQuantity: this.filledQuantity,

            remainingQuantity: this.remainingQuantity,

            averagePrice: this.averagePrice,

            limitPrice: this.limitPrice,

            stopPrice: this.stopPrice,

            status: this.status,

            timeInForce: this.timeInForce,

            account: this.account,

            strategy: this.strategy,

            notes: this.notes,

            metadata: this.metadata,

            createdAt: this.createdAt,

            updatedAt: this.updatedAt

        };

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.Order = Order;

window.OrderSide = OrderSide;
window.OrderType = OrderType;
window.OrderStatus = OrderStatus;
window.TimeInForce = TimeInForce;