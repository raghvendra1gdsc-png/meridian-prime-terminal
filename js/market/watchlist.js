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

    const assets = getAllAssets();

    assets.sort((a, b) => b.change - a.change);

    assets.forEach(asset => {

        const row = document.createElement("div");

        row.className = "watchItem";

        row.dataset.symbol = asset.symbol;

        row.innerHTML = `

            <div>

                <div class="watchSymbol">${asset.symbol}</div>

                <div class="watchPrice">$${asset.price.toFixed(2)}</div>

            </div>

            <div class="${asset.change >= 0 ? "watchPositive" : "watchNegative"}">

                ${asset.change >= 0 ? "+" : ""}${asset.change.toFixed(2)}%

            </div>

        `;

        row.onclick = () => {

            selectSymbol(asset.symbol);

        };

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

subscribeMarket(()=>{

    renderWatchlist();

});

/* ==========================================
   EXPORT
========================================== */

window.renderWatchlist = renderWatchlist;

window.selectSymbol = selectSymbol;

window.filterWatchlist = filterWatchlist;