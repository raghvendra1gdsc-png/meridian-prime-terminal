/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Portfolio Metrics Analytics
========================================================== */

"use strict";

class PortfolioMetrics {

    /* ======================================================
       TOTAL RETURN
    ====================================================== */

    static totalReturn(initialValue, currentValue) {

        if (initialValue === 0) return 0;

        return (

            (currentValue - initialValue)

            / initialValue

        ) * 100;

    }

    /* ======================================================
       CAGR
    ====================================================== */

    static cagr(

        initialValue,

        currentValue,

        years

    ) {

        if (

            initialValue <= 0 ||

            years <= 0

        ) {

            return 0;

        }

        return (

            Math.pow(

                currentValue / initialValue,

                1 / years

            ) - 1

        ) * 100;

    }

    /* ======================================================
       ANNUALIZED RETURN
    ====================================================== */

    static annualizedReturn(

        periodicReturn,

        periodsPerYear

    ) {

        return (

            Math.pow(

                1 + periodicReturn,

                periodsPerYear

            ) - 1

        ) * 100;

    }

    /* ======================================================
       VOLATILITY
    ====================================================== */

    static volatility(

        returns,

        periodsPerYear = 252

    ) {

        if (

            !returns ||

            returns.length < 2

        ) {

            return 0;

        }

        const mean =

            returns.reduce(

                (a, b) => a + b,

                0

            ) /

            returns.length;

        const variance =

            returns.reduce(

                (sum, value) =>

                    sum +

                    Math.pow(

                        value - mean,

                        2

                    ),

                0

            ) /

            (returns.length - 1);

        return (

            Math.sqrt(variance)

            *

            Math.sqrt(periodsPerYear)

        );

    }

    /* ======================================================
       SHARPE
    ====================================================== */

    static sharpe(

        returns,

        riskFreeRate = 0.02

    ) {

        const vol =

            this.volatility(returns);

        if (vol === 0) {

            return 0;

        }

        const avg =

            returns.reduce(

                (a, b) => a + b,

                0

            ) /

            returns.length;

        return (

            avg - riskFreeRate / 252

        ) / vol;

    }

    /* ======================================================
       SORTINO
    ====================================================== */

    static sortino(

        returns,

        riskFreeRate = 0.02

    ) {

        const downside =

            returns.filter(

                r => r < 0

            );

        if (

            downside.length === 0

        ) {

            return Infinity;

        }

        const downsideDeviation =

            this.volatility(

                downside

            );

        const avg =

            returns.reduce(

                (a, b) => a + b,

                0

            ) /

            returns.length;

        return (

            avg -

            riskFreeRate / 252

        ) /

        downsideDeviation;

    }

    /* ======================================================
       MAX DRAWDOWN
    ====================================================== */

    static maxDrawdown(values) {

        if (

            !values ||

            values.length === 0

        ) {

            return 0;

        }

        let peak = values[0];

        let drawdown = 0;

        for (

            let value of values

        ) {

            if (

                value > peak

            ) {

                peak = value;

            }

            drawdown = Math.min(

                drawdown,

                (

                    value - peak

                ) /

                peak

            );

        }

        return drawdown * 100;

    }

    /* ======================================================
       CALMAR
    ====================================================== */

    static calmar(

        annualReturn,

        maxDrawdown

    ) {

        if (

            maxDrawdown === 0

        ) {

            return 0;

        }

        return (

            annualReturn /

            Math.abs(maxDrawdown)

        );

    }

    /* ======================================================
       SUMMARY
    ====================================================== */

    static summary({

        initialValue,

        currentValue,

        years,

        returns,

        equityCurve,

        riskFreeRate = 0.02

    }) {

        const annualReturn =

            this.cagr(

                initialValue,

                currentValue,

                years

            );

        const maxDD =

            this.maxDrawdown(

                equityCurve

            );

        return {

            totalReturn:

                this.totalReturn(

                    initialValue,

                    currentValue

                ),

            cagr:

                annualReturn,

            volatility:

                this.volatility(

                    returns

                ),

            sharpe:

                this.sharpe(

                    returns,

                    riskFreeRate

                ),

            sortino:

                this.sortino(

                    returns,

                    riskFreeRate

                ),

            maxDrawdown:

                maxDD,

            calmar:

                this.calmar(

                    annualReturn,

                    maxDD

                )

        };

    }

}

window.PortfolioMetrics = PortfolioMetrics;