/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Backtest Worker
========================================================== */

"use strict";

class BacktestWorker extends BaseWorker {

    constructor() {

        super("BacktestWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "run":

                return this.run(payload);

            case "metrics":

                return this.metrics(payload);

            default:

                throw new Error(
                    `Unknown task: ${type}`
                );

        }

    }

    /* ======================================================
       BACKTEST
    ====================================================== */

    run({

        prices,

        signals,

        initialCapital = 100000

    }) {

        let cash = initialCapital;

        let shares = 0;

        const equityCurve = [];

        const trades = [];

        for (

            let i = 0;

            i < prices.length;

            i++

        ) {

            const price = prices[i];

            const signal = signals[i];

            if (

                signal === "BUY" &&

                shares === 0

            ) {

                shares = Math.floor(

                    cash / price

                );

                if (shares > 0) {

                    cash -=

                        shares * price;

                    trades.push({

                        type: "BUY",

                        price,

                        quantity: shares,

                        index: i

                    });

                }

            }

            else if (

                signal === "SELL" &&

                shares > 0

            ) {

                cash +=

                    shares * price;

                trades.push({

                    type: "SELL",

                    price,

                    quantity: shares,

                    index: i

                });

                shares = 0;

            }

            equityCurve.push(

                cash +

                shares * price

            );

        }

        const finalValue =

            equityCurve.at(-1);

        return {

            initialCapital,

            finalValue,

            profit:

                finalValue -

                initialCapital,

            returnPercent:

                (

                    (

                        finalValue -

                        initialCapital

                    ) /

                    initialCapital

                ) * 100,

            trades,

            equityCurve,

            metrics:

                this.metrics({

                    equityCurve,

                    trades

                })

        };

    }

    /* ======================================================
       METRICS
    ====================================================== */

    metrics({

        equityCurve,

        trades

    }) {

        let peak =

            equityCurve[0];

        let maxDrawdown = 0;

        for (

            const value of equityCurve

        ) {

            if (value > peak)

                peak = value;

            const dd =

                (

                    peak - value

                ) / peak;

            if (

                dd >

                maxDrawdown

            ) {

                maxDrawdown = dd;

            }

        }

        let wins = 0;

        let losses = 0;

        for (

            let i = 1;

            i < trades.length;

            i += 2

        ) {

            const buy =

                trades[i - 1];

            const sell =

                trades[i];

            if (!sell)

                break;

            const pnl =

                (

                    sell.price -

                    buy.price

                ) *

                buy.quantity;

            if (pnl >= 0)

                wins++;

            else

                losses++;

        }

        return {

            totalTrades:

                Math.floor(

                    trades.length / 2

                ),

            wins,

            losses,

            winRate:

                wins + losses === 0

                    ? 0

                    : (

                        wins /

                        (

                            wins +

                            losses

                        )

                      ) * 100,

            maxDrawdown:

                maxDrawdown * 100

        };

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const backtestWorker =

    new BacktestWorker();

new WorkerBootstrap(

    backtestWorker

);