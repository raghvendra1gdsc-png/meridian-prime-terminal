/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market Data Engine
========================================================== */

"use strict";

/* ==========================================
   GLOBAL MARKET STORE
========================================== */

const MarketEngine = {

    assets: {

        AAPL: { symbol:"AAPL", price:214.82, change:1.24 },

        MSFT: { symbol:"MSFT", price:531.11, change:-0.42 },

        NVDA: { symbol:"NVDA", price:182.64, change:3.52 },

        AMZN: { symbol:"AMZN", price:238.12, change:0.85 },

        META: { symbol:"META", price:742.33, change:-1.16 },

        GOOGL:{ symbol:"GOOGL",price:201.41,change:0.54 },

        BTC:{ symbol:"BTC",price:118520.12,change:2.94 },

        ETH:{ symbol:"ETH",price:3842.45,change:-0.61 }

    }

};

/* ==========================================
   GETTERS
========================================== */

function getAsset(symbol){

    return MarketEngine.assets[symbol];

}

function getAllAssets(){

    return Object.values(MarketEngine.assets);

}

/* ==========================================
   PRICE SIMULATION
========================================== */

function updateMarketPrices(){

    Object.values(MarketEngine.assets).forEach(asset=>{

        const delta=(Math.random()-0.5)*0.8;

        asset.price+=delta;

        asset.change+=(Math.random()-0.5)*0.08;

    });

}

/* ==========================================
   SUBSCRIBERS
========================================== */

const listeners=[];

function subscribe(callback){

    listeners.push(callback);

}

function notify(){

    listeners.forEach(fn=>fn(MarketEngine.assets));

}

/*
   ENGINE LOOP
 */

function startMarketEngine(){

    setInterval(()=>{

        updateMarketPrices();

        notify();

    },1000);

}

/* ==========================================
   EXPORT
========================================== */

window.MarketEngine=MarketEngine;

window.getAsset=getAsset;

window.getAllAssets=getAllAssets;

window.subscribeMarket=subscribe;

window.startMarketEngine=startMarketEngine;