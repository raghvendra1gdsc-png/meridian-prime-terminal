/* ==========================================================
   QUANTTRACK TERMINAL X
   Phase 1 Bootstrap
========================================================== */

"use strict";

/* ==========================================
   TERMINAL STATE
========================================== */

const watchlist = [
    {symbol:"AAPL",price:214.82,change:1.24},
    {symbol:"MSFT",price:531.11,change:-0.42},
    {symbol:"NVDA",price:182.64,change:3.52},
    {symbol:"AMZN",price:238.12,change:0.85},
    {symbol:"META",price:742.33,change:-1.16},
    {symbol:"GOOGL",price:201.41,change:0.54},
    {symbol:"BTC",price:118520.12,change:2.94},
    {symbol:"ETH",price:3842.45,change:-0.61}
];

const portfolio=[
    {asset:"AAPL",qty:20,price:214.82,pnl:6.2},
    {asset:"BTC",qty:.50,price:118520.12,pnl:12.7},
    {asset:"NVDA",qty:12,price:182.64,pnl:-1.4}
];

const news=[
    {
        source:"Reuters",
        title:"Technology shares lead gains as AI demand remains strong.",
        time:"2 min ago"
    },
    {
        source:"CNBC",
        title:"Bitcoin trades above key resistance levels.",
        time:"6 min ago"
    },
    {
        source:"Bloomberg",
        title:"Federal Reserve signals cautious policy stance.",
        time:"11 min ago"
    }
];

const alerts=[
    "Portfolio volatility normal",
    "BTC crossed target level",
    "Market data connected"
];

/* ==========================================
   CLOCK
========================================== */

function updateClock(){

    const now=new Date();

    document.getElementById("clock").textContent=
        now.toLocaleTimeString();

}

setInterval(updateClock,1000);
updateClock();

/* ==========================================
   WATCHLIST
========================================== */



/* ==========================================
   PORTFOLIO
========================================== */

function renderPortfolio(){

    const tbody=document.querySelector("#portfolioTable tbody");

    tbody.innerHTML="";

    portfolio.forEach(row=>{

        tbody.innerHTML+=`

        <tr>

            <td>${row.asset}</td>

            <td>${row.qty}</td>

            <td>$${row.price.toFixed(2)}</td>

            <td class="${row.pnl>=0?"priceUp":"priceDown"}">

            ${row.pnl>=0?"+":""}${row.pnl.toFixed(2)}%

            </td>

        </tr>

        `;

    });

}

/* ==========================================
   NEWS
========================================== */

function renderNews(){

    const feed=document.getElementById("newsFeed");

    feed.innerHTML="";

    news.forEach(item=>{

        feed.innerHTML+=`

        <div class="newsItem">

            <div class="newsSource">${item.source}</div>

            <div class="newsHeadline">${item.title}</div>

            <div class="newsTime">${item.time}</div>

        </div>

        `;

    });

}

/* ==========================================
   ALERTS
========================================== */

function renderAlerts(){

    const panel=document.getElementById("alertsPanel");

    panel.innerHTML="";

    alerts.forEach(text=>{

        panel.innerHTML+=`

        <div class="alertItem alertSuccess">

            ${text}

        </div>

        `;

    });

}

/* ==========================================
   RISK
========================================== */

function renderRisk(){

    document.getElementById("riskMetrics").innerHTML=`

        <div class="metricCard">

            <div class="metricTitle">Portfolio Value</div>

            <div class="metricValue">$182,640</div>

        </div>

        <div class="metricCard">

            <div class="metricTitle">Sharpe Ratio</div>

            <div class="metricValue metricPositive">1.84</div>

        </div>

        <div class="metricCard">

            <div class="metricTitle">Beta</div>

            <div class="metricValue metricNeutral">0.91</div>

        </div>

        <div class="metricCard">

            <div class="metricTitle">VaR (95%)</div>

            <div class="metricValue metricNegative">$4,210</div>

        </div>

    `;

}

/* ==========================================
   AI PANEL
========================================== */

function renderAI(){

    document.getElementById("aiPanel").innerHTML=`

    <div class="aiMessage">

        <div class="aiTitle">

            AI COPILOT

        </div>

        Portfolio health is GOOD.

        Technology allocation is high.

        Consider increasing Healthcare and Energy exposure.

    </div>

    `;

}

/* ==========================================
   ORDER BOOK
========================================== */

function renderOrderBook(){

    const book=document.getElementById("orderBook");

    book.innerHTML="";

    for(let i=0;i<8;i++){

        book.innerHTML+=`

        <div class="orderRow ask">

            <span>${(215+i*0.05).toFixed(2)}</span>

            <span>${Math.floor(Math.random()*300)}</span>

        </div>

        `;

    }

    book.innerHTML+=`<div class="spread">Spread 0.03</div>`;

    for(let i=0;i<8;i++){

        book.innerHTML+=`

        <div class="orderRow bid">

            <span>${(214.95-i*0.05).toFixed(2)}</span>

            <span>${Math.floor(Math.random()*300)}</span>

        </div>

        `;

    }

}

/* ==========================================
   MARKET TICKER
========================================== */

function renderTicker(){

    let html="";

    watchlist.forEach(item=>{

        html+=`${item.symbol} $${item.price.toFixed(2)} ${item.change>=0?"▲":"▼"} ${Math.abs(item.change).toFixed(2)}% &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`;

    });

    document.getElementById("tickerContent").innerHTML=html;

}

/* ==========================================
   COMMAND BAR
========================================== */

document.getElementById("commandInput").addEventListener("keydown",e=>{

    if(e.key==="Enter"){
const cmd = e.target.value.trim().toUpperCase();

if(getAsset(cmd)){

    selectSymbol(cmd);

}

e.target.value="";
        

        e.target.value="";

    }

});

document.getElementById("consoleInput").addEventListener("keydown",e=>{

    if(e.key==="Enter"){

        alert("Terminal: "+e.target.value);

        e.target.value="";

    }

});

/* ==========================================
   LIVE PRICE SIMULATION
========================================== */

function simulateMarket(){

    watchlist.forEach(stock=>{

        let delta=(Math.random()-0.5)*0.8;

        stock.price+=delta;

        stock.change+=(Math.random()-0.5)*0.15;

    });

    renderWatchlist();

    renderTicker();

}

/* ==========================================
   INITIALIZE
========================================== */

function initializeTerminal(){

   
 initializeToolbar();

initializeLayout();

initializePortfolio();

initializeRiskEngine();

    window.renderWatchlist();
    

renderPortfolio();

    renderNews();

    renderAlerts();

    renderRisk();

    renderAI();

    renderOrderBook();

    renderTicker();

}
initializeTerminal();

startChartFeed();

startMarketEngine();