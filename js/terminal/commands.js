/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Terminal Command Engine
========================================================== */

"use strict";

/* ==========================================
   AVAILABLE COMMANDS
========================================== */

const COMMANDS = {

    HELP() {

        return `
===============================
JPMC TERMINAL COMMANDS
===============================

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