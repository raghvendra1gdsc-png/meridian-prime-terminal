/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Professional Toolbar
========================================================== */

"use strict";

/* ==========================================
   TOOLBAR CONFIG
========================================== */

const Toolbar = {

    currentTimeframe: "1D",

    currentTheme: "dark",

    indicators: {

        EMA: true,

        SMA: false,

        RSI: false,

        MACD: false,

        VWAP: false

    }

};

/* ==========================================
   CREATE TOOLBAR
========================================== */

function initializeToolbar() {

    const statusBar = document.getElementById("statusBar");

    if (!statusBar) return;

    const toolbar = document.createElement("div");

    toolbar.id = "terminalToolbar";

    toolbar.innerHTML = `

<div class="toolbar-left">

    <button class="toolbar-btn" data-action="refresh">
        🔄 Refresh
    </button>

    <button class="toolbar-btn timeframe" data-timeframe="1m">1m</button>

    <button class="toolbar-btn timeframe" data-timeframe="5m">5m</button>

    <button class="toolbar-btn timeframe" data-timeframe="15m">15m</button>

    <button class="toolbar-btn timeframe" data-timeframe="1H">1H</button>

    <button class="toolbar-btn timeframe" data-timeframe="4H">4H</button>

    <button class="toolbar-btn timeframe active">1D</button>

</div>

<div class="toolbar-center">

    <button class="toolbar-btn indicator">EMA</button>

    <button class="toolbar-btn indicator">SMA</button>

    <button class="toolbar-btn indicator">RSI</button>

    <button class="toolbar-btn indicator">MACD</button>

    <button class="toolbar-btn indicator">VWAP</button>

</div>

<div class="toolbar-right">

    <button class="toolbar-btn">💾 Save</button>

    <button class="toolbar-btn">📤 Export</button>

    <button class="toolbar-btn">🌓 Theme</button>

    <button class="toolbar-btn">⛶ Fullscreen</button>

</div>

`;

    statusBar.insertAdjacentElement("afterend", toolbar);

    bindToolbar();

}

/* ==========================================
   EVENTS
========================================== */

function bindToolbar() {

    document.querySelectorAll(".timeframe").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".timeframe").forEach(b => {

                b.classList.remove("active");

            });

            button.classList.add("active");

            Toolbar.currentTimeframe = button.dataset.timeframe;

            publishEvent("timeframe:changed", Toolbar.currentTimeframe);

            console.log("Timeframe:", Toolbar.currentTimeframe);

        });

    });

    document.querySelectorAll(".indicator").forEach(button => {

        button.addEventListener("click", () => {

            button.classList.toggle("active");

            const indicator = button.textContent;

            Toolbar.indicators[indicator] = button.classList.contains("active");

            publishEvent("indicator:changed", Toolbar.indicators);

            console.log(Toolbar.indicators);

        });

    });

}

/* ==========================================
   EXPORT
========================================== */

window.initializeToolbar = initializeToolbar;
window.Toolbar = Toolbar;