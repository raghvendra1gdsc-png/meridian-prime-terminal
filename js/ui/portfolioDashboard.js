/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Portfolio Dashboard
========================================================== */

"use strict";

class PortfolioDashboard {

    constructor(positionManager, marketDataService, eventBus) {

        this.positionManager = positionManager || null;
        this.marketDataService = marketDataService || null;
        this.eventBus = eventBus || null;

        this.table =
            document.getElementById("portfolioTable");

        if (!this.table) {

            console.warn(
                "Portfolio table not found."
            );

            return;
        }

        this.tbody =
            this.table.querySelector("tbody");

        if (
            this.eventBus &&
            typeof this.eventBus.on === "function"
        ) {

            this.eventBus.on(
                "portfolio:update",
                () => this.render()
            );

        }

        this.render();

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (!this.tbody) return;

        this.tbody.innerHTML = "";

        if (
            !this.positionManager ||
            !this.positionManager.positions
        ) {
            return;
        }

        const positions =

            [...this.positionManager.positions.values()];

        positions.forEach(position => {

            const quote =

                this.marketDataService?.getQuote?.(
                    position.symbol
                );

            const price =
                quote?.price ??
                position.averagePrice;

            const pnl =

                (price - position.averagePrice) *
                position.quantity;

            const row =
                document.createElement("tr");

            row.innerHTML = `

                <td>${position.symbol}</td>

                <td>${position.quantity}</td>

                <td>$${price.toFixed(2)}</td>

                <td style="
                    color:${
                        pnl >= 0
                        ? "#00ff99"
                        : "#ff4d4d"
                    }">

                    ${pnl >= 0 ? "+" : ""}

                    $${pnl.toFixed(2)}

                </td>

            `;

            this.tbody.appendChild(row);

        });

    }

}

window.PortfolioDashboard =
    PortfolioDashboard;