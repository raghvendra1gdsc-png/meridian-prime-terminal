/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Historical Market Data Engine
========================================================== */

"use strict";

const HistoryEngine = {

    candles:{},

    maxHistory:5000

};

/* ==========================================
   ADD CANDLE
========================================== */

function addCandle(symbol,candle){

    if(!HistoryEngine.candles[symbol]){

        HistoryEngine.candles[symbol]=[];

    }

    HistoryEngine.candles[symbol].push(candle);

    if(

        HistoryEngine.candles[symbol].length>

        HistoryEngine.maxHistory

    ){

        HistoryEngine.candles[symbol].shift();

    }

}

/* ==========================================
   GET HISTORY
========================================== */

function getHistory(symbol){

    return HistoryEngine.candles[symbol]||[];

}

/* ==========================================
   LATEST
========================================== */

function latestCandle(symbol){

    const history=getHistory(symbol);

    return history[history.length-1];

}

/* ==========================================
   CLEAR
========================================== */

function clearHistory(symbol){

    HistoryEngine.candles[symbol]=[];

}

/* ==========================================
   EXPORT
========================================== */

window.HistoryEngine=HistoryEngine;

window.addCandle=addCandle;

window.getHistory=getHistory;

window.latestCandle=latestCandle;

window.clearHistory=clearHistory;