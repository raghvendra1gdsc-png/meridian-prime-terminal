/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Professional Watchlist Engine
========================================================== */

"use strict";

let selectedSymbol = "AAPL";

/* ==========================================
   RENDER WATCHLIST
========================================== */
function renderWatchlist() {

    const container = document.getElementById("watchlist");

    if (!container) return;

    container.innerHTML = "";

    const assets = window.marketDataService.getAllQuotes();

    assets.forEach(asset => {

        const change = asset.change ?? 0;

        const row = document.createElement("div");

        row.className = "watchItem";

        row.innerHTML = `
            <div>
                <div class="watchSymbol">${asset.symbol}</div>
                <div class="watchPrice">$${Number(asset.price).toFixed(2)}</div>
            </div>

            <div class="${change >= 0 ? "watchPositive" : "watchNegative"}">
                ${change >= 0 ? "+" : ""}${change.toFixed(2)}%
            </div>
        `;

        row.onclick = () => selectSymbol(asset.symbol);

        container.appendChild(row);

    });

}

/* ==========================================
   SELECT SYMBOL
========================================== */

function selectSymbol(symbol){

    selectedSymbol = symbol;

    console.log("Selected:",symbol);

    if(window.loadChartSymbol){

        loadChartSymbol(symbol);

    }

}

/* ==========================================
   SEARCH
========================================== */

function filterWatchlist(keyword){

    keyword = keyword.toUpperCase();

    document.querySelectorAll(".watchItem").forEach(item=>{

        item.style.display = item.dataset.symbol.includes(keyword)

            ? "flex"

            : "none";

    });

}

/* ==========================================
   MARKET SUBSCRIPTION
========================================== */

if (typeof eventBus !== "undefined") {

    eventBus.on("market:update", () => {

        renderWatchlist();

    });

}
else if (window.eventBus) {

    window.eventBus.on("market:update", () => {

        renderWatchlist();

    });

}

/* ==========================================
   EXPORT
========================================== */

window.renderWatchlist = renderWatchlist;

window.selectSymbol = selectSymbol;

window.filterWatchlist = filterWatchlist;