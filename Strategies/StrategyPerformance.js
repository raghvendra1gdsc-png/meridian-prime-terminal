/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Strategy Performance

   Handles:
   - Strategy metrics
   - Trade results
   - Profit tracking
   - Drawdown
   - Sharpe estimation
========================================================== */

"use strict";


class StrategyPerformance {


    constructor(options = {}) {


        this.strategyId =

            options.strategyId ??

            null;



        this.trades = [];



        this.initialCapital =

            options.initialCapital ??

            100000;



        this.equity =

            this.initialCapital;



        this.peakEquity =

            this.initialCapital;



        this.maxDrawdown = 0;


    }



    /* ======================================================
       ADD TRADE RESULT
    ====================================================== */


    addTrade(trade = {}) {


        this.trades.push(

            {

                ...

                trade,


                timestamp:

                    Date.now()


            }

        );



        if (

            typeof trade.pnl === "number"

        ) {


            this.updateEquity(

                trade.pnl

            );


        }


    }



    /* ======================================================
       UPDATE EQUITY
    ====================================================== */


    updateEquity(pnl) {


        this.equity += pnl;



        if (

            this.equity >

            this.peakEquity

        ) {


            this.peakEquity =

                this.equity;


        }



        const drawdown =

            (

                (

                    this.peakEquity -

                    this.equity

                )

                /

                this.peakEquity

            )

            *

            100;



        if (

            drawdown >

            this.maxDrawdown

        ) {


            this.maxDrawdown = drawdown;


        }


    }



    /* ======================================================
       TOTAL PROFIT
    ====================================================== */


    totalProfit() {


        return (

            this.equity -

            this.initialCapital

        );


    }



    /* ======================================================
       WIN RATE
    ====================================================== */


    winRate() {


        if (

            this.trades.length === 0

        ) {


            return 0;


        }



        const wins =

            this.trades.filter(

                trade =>

                    trade.pnl > 0

            ).length;



        return (

            wins /

            this.trades.length

        )

        *

        100;


    }



    /* ======================================================
       PROFIT FACTOR
    ====================================================== */


    profitFactor() {


        let profit = 0;


        let loss = 0;



        for (

            const trade of this.trades

        ) {


            if (

                trade.pnl > 0

            ) {


                profit += trade.pnl;


            }

            else {


                loss += Math.abs(

                    trade.pnl

                );


            }


        }



        if (

            loss === 0

        ) {


            return profit;


        }



        return profit / loss;


    }



    /* ======================================================
       RETURNS
    ====================================================== */


    returns() {


        return (

            (

                this.equity -

                this.initialCapital

            )

            /

            this.initialCapital

        )

        *

        100;


    }



    /* ======================================================
       SHARPE RATIO APPROXIMATION
    ====================================================== */


    sharpeRatio() {


        const returns =

            this.trades.map(

                trade =>

                    trade.pnl

            );



        if (

            returns.length < 2

        ) {


            return 0;


        }



        const mean =

            returns.reduce(

                (

                    a,

                    b

                ) =>

                    a + b,

                0

            )

            /

            returns.length;



        const variance =

            returns.reduce(

                (

                    sum,

                    value

                ) => {


                    return sum +

                    Math.pow(

                        value -

                        mean,

                        2

                    );


                },

                0

            )

            /

            returns.length;



        const deviation =

            Math.sqrt(

                variance

            );



        if (

            deviation === 0

        ) {


            return 0;


        }



        return mean / deviation;


    }



    /* ======================================================
       SUMMARY
    ====================================================== */


    summary() {


        return {


            strategyId:

                this.strategyId,


            trades:

                this.trades.length,


            equity:

                this.equity,


            profit:

                this.totalProfit(),


            returnPercent:

                this.returns(),


            winRate:

                this.winRate(),


            profitFactor:

                this.profitFactor(),


            sharpe:

                this.sharpeRatio(),


            maxDrawdown:

                this.maxDrawdown



        };


    }



    /* ======================================================
       RESET
    ====================================================== */


    reset() {


        this.trades = [];


        this.equity =

            this.initialCapital;


        this.peakEquity =

            this.initialCapital;


        this.maxDrawdown = 0;


    }


}


window.StrategyPerformance = StrategyPerformance;