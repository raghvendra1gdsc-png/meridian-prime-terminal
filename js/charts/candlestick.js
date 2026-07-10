/* ==========================================================
   JPMC Portfolio Tracker
   Professional Candlestick Engine
   Powered by TradingView Lightweight Charts
========================================================== */

"use strict";

let marketChart = null;
let candleSeries = null;

/* ==========================================
   INITIALIZE CHART
========================================== */

function initializeChart(){

    const container = document.getElementById("chartContainer");

    if(!container) return;

    container.innerHTML = "";

    marketChart = LightweightCharts.createChart(container,{

        width:container.clientWidth,

        height:container.clientHeight,

        layout:{

            background:{
                color:"#000000"
            },

            textColor:"#ffaa00"

        },

        grid:{

            vertLines:{
                color:"#151515"
            },

            horzLines:{
                color:"#151515"
            }

        },

        crosshair:{

            mode:1

        },

        rightPriceScale:{

            borderColor:"#333"

        },

        timeScale:{

            borderColor:"#333",

            timeVisible:true,

            secondsVisible:false

        }

    });

    candleSeries = marketChart.addCandlestickSeries({

        upColor:"#00ff66",

        downColor:"#ff4444",

        borderVisible:false,

        wickUpColor:"#00ff66",

        wickDownColor:"#ff4444"

    });

    candleSeries.setData(generateInitialCandles());

}

/* ==========================================
   SAMPLE DATA
========================================== */

function generateInitialCandles(){

    let data=[];

    let price=210;

    const start=Math.floor(Date.now()/1000)-300*60;

    for(let i=0;i<300;i++){

        let open=price;

        let close=open+(Math.random()-0.5)*3;

        let high=Math.max(open,close)+Math.random()*2;

        let low=Math.min(open,close)-Math.random()*2;

        data.push({

            time:start+i*60,

            open:Number(open.toFixed(2)),

            high:Number(high.toFixed(2)),

            low:Number(low.toFixed(2)),

            close:Number(close.toFixed(2))

        });

        price=close;

    }

    return data;

}

/* ==========================================
   LIVE UPDATE
========================================== */

function updateLastCandle(){

    if(!candleSeries) return;

    const now=Math.floor(Date.now()/1000);

    const base=210+Math.random()*10;

    const open=base;

    const close=open+(Math.random()-0.5)*2;

    const high=Math.max(open,close)+Math.random();

    const low=Math.min(open,close)-Math.random();

    candleSeries.update({

        time:now,

        open:Number(open.toFixed(2)),

        high:Number(high.toFixed(2)),

        low:Number(low.toFixed(2)),

        close:Number(close.toFixed(2))

    });

}

/* ==========================================
   RESIZE
========================================== */

window.addEventListener("resize",()=>{

    if(!marketChart) return;

    const container=document.getElementById("chartContainer");

    marketChart.applyOptions({

        width:container.clientWidth,

        height:container.clientHeight

    });

});

/* 
   START
 */

window.initializeChart=initializeChart;

window.startChartFeed=function(){

    initializeChart();

    setInterval(updateLastCandle,1000);

};