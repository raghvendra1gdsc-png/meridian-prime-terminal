/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Terminal Command Engine
========================================================== */

"use strict";

/* ==========================================
   AVAILABLE COMMANDS
========================================== */

const COMMANDS = {

    HELP() { /* unchanged */ },

    CLEAR() {
        console.clear();
        return "Developer console cleared.";
    },

    NEWS() {
        focusPanel("newsFeed");
        return "Focused News Terminal.";
    },

    PORT() {
        focusPanel("portfolioTable");
        return "Focused Portfolio Dashboard.";
    },

    RISK() {
        focusPanel("riskMetrics");
        return "Focused Risk Engine.";
    }

};

        /* ==========================================
   SYMBOL SELECTION
========================================== */

function selectSymbol(symbol) {

    const watchlist = document.getElementById("watchlist");

    if (watchlist) {

        watchlist.querySelectorAll("[data-symbol]").forEach(row => {
            row.classList.remove("symbol-active");
        });

        const match = watchlist.querySelector(`[data-symbol="${symbol}"]`);

        if (match) {
            match.classList.add("symbol-active");
            match.scrollIntoView({ behavior: "smooth", block: "center" });
        }

    }

    const chartContainer = document.getElementById("chartContainer");

    if (chartContainer) {
        chartContainer.classList.add("panel-flash");
        setTimeout(() => chartContainer.classList.remove("panel-flash"), 600);
    }

    if (window.app?.candlestickChart?.setSymbol) {
        window.app.candlestickChart.setSymbol(symbol);
    }

    if (window.app?.eventBus?.emit) {
        window.app.eventBus.emit("symbol:selected", symbol);
    }

}

window.selectSymbol = selectSymbol;

/* ==========================================
   PANEL FOCUS
========================================== */

function focusPanel(elementId) {

    const el = document.getElementById(elementId);

    if (!el) return;

    el.scrollIntoView({ behavior: "smooth", block: "center" });

    const widget = el.closest(".terminalWidget");

    if (widget) {
        widget.classList.add("panel-flash");
        setTimeout(() => widget.classList.remove("panel-flash"), 600);
    }

} 
/*===============================
JPMC TERMINAL COMMANDS
===============================/*

Assets:
AAPL
MSFT
NVDA
AMZN
META
GOOGL
BTC
ETH

System:
NEWS
PORT
RISK
HELP
CLEAR

===============================
`;

    },

    CLEAR() {

        console.clear();

        return "Developer console cleared.";

    },

    NEWS() {

        return "Opening News Terminal...";

    },

    PORT() {

        return "Opening Portfolio Dashboard...";

    },

    RISK() {

        return "Opening Risk Analytics...";

    }

};

/* ==========================================
   COMMAND EXECUTION
========================================== */

function executeCommand(command) {

    command = command.trim().toUpperCase();

    /* Empty */

    if (command === "") {

        return "";

    }

    /* Asset Symbol */

    if (typeof getAsset === "function" && getAsset(command)) {

        if (typeof selectSymbol === "function") {

            selectSymbol(command);

        }

        return `Loaded ${command}`;

    }

    /*Thia is for the shareholders to see.
    /* Built-in Commands */

    if (COMMANDS[command]) {

        return COMMANDS[command]();

    }

    return `Unknown Command: ${command}`;

}

/* 
   EXPORTS
 */

window.executeCommand = executeCommand;