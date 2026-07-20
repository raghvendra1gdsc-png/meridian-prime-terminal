/* ==========================================================

   Order Book Widget
========================================================== */

"use strict";

class OrderBookWidget {

    constructor(container, eventBus) {

        this.container = container || document.getElementById("orderBook");

        this.eventBus = eventBus || null;

        if (!this.container) {

            console.warn("orderBook container not found.");

            return;

        }

        const events = [

            "order:created",
            "order:filled",
            "order:cancelled",
            "trade:created"

        ];

        if (

            this.eventBus &&

            typeof this.eventBus.on === "function"

        ) {

            events.forEach(name => {

                this.eventBus.on(name, () => this.render());

            });

        }

        this.render();

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (!this.container) return;

        const open =

            typeof getOpenOrders === "function"

                ? getOpenOrders()

                : [];

        const filled =

            typeof getFilledOrders === "function"

                ? getFilledOrders()

                : [];

        if (!open.length && !filled.length) {

            this.container.innerHTML =

                "<div class='orderRow orderEmpty'>Waiting...</div>";

            return;

        }

        this.container.innerHTML = "";

        [...open, ...filled.slice(-10)].forEach(order => {

            this.container.appendChild(this.createRow(order));

        });

    }

    /* ======================================================
       ROW
    ====================================================== */

    createRow(order) {

        const row = document.createElement("div");

        row.className = "orderRow";

        const statusColor =

            order.status === "FILLED"

                ? "#00ff99"

                : order.status === "CANCELLED" ||

                  order.status === "REJECTED"

                ? "#ff4d4d"

                : "#ffaa00";

        row.innerHTML = `

            <span class="orderSymbol">${order.symbol}</span>

            <span class="orderSide">${order.side}</span>

            <span class="orderQty">${order.quantity}</span>

            <span class="orderStatus" style="color:${statusColor}">

                ${order.status}

            </span>

        `;

        return row;

    }

}

window.OrderBookWidget = OrderBookWidget;