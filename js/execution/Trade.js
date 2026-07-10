/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Trade Model
========================================================== */

"use strict";

/* ==========================================================
   TRADE
========================================================== */

class Trade {

    constructor({

        id = crypto.randomUUID(),

        orderId,

        symbol,

        side,

        quantity,

        price,

        commission = 0,

        slippage = 0,

        exchange = "SIM",

        account = "DEFAULT",

        strategy = null,

        metadata = {}

    }) {

        if (!orderId)
            throw new Error("Trade requires orderId.");

        if (!symbol)
            throw new Error("Trade requires symbol.");

        if (quantity <= 0)
            throw new Error("Invalid trade quantity.");

        if (price <= 0)
            throw new Error("Invalid trade price.");

        this.id = id;

        this.orderId = orderId;

        this.symbol = symbol.toUpperCase();

        this.side = side;

        this.quantity = quantity;

        this.price = price;

        this.commission = commission;

        this.slippage = slippage;

        this.exchange = exchange;

        this.account = account;

        this.strategy = strategy;

        this.metadata = metadata;

        this.timestamp = Date.now();

    }

    /* ======================================================
       VALUES
    ====================================================== */

    grossValue() {

        return this.quantity * this.price;

    }

    netValue() {

        return (

            this.grossValue()

            + this.commission

            + this.slippage

        );

    }

    totalCost() {

        return this.netValue();

    }

    averagePrice() {

        return this.price;

    }

    /* ======================================================
       HELPERS
    ====================================================== */

    isBuy() {

        return this.side === OrderSide.BUY;

    }

    isSell() {

        return this.side === OrderSide.SELL;

    }

    clone() {

        return new Trade({

            id: this.id,

            orderId: this.orderId,

            symbol: this.symbol,

            side: this.side,

            quantity: this.quantity,

            price: this.price,

            commission: this.commission,

            slippage: this.slippage,

            exchange: this.exchange,

            account: this.account,

            strategy: this.strategy,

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

            orderId: this.orderId,

            symbol: this.symbol,

            side: this.side,

            quantity: this.quantity,

            price: this.price,

            commission: this.commission,

            slippage: this.slippage,

            exchange: this.exchange,

            account: this.account,

            strategy: this.strategy,

            metadata: this.metadata,

            timestamp: this.timestamp,

            grossValue: this.grossValue(),

            netValue: this.netValue()

        };

    }

}

/* ==========================================================
   EXPORT
========================================================== */

window.Trade = Trade;