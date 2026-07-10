/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Implied Volatility Analytics
========================================================== */

"use strict";

class ImpliedVolatility {

    /* ======================================================
       CALCULATE USING NEWTON-RAPHSON
    ====================================================== */

    static calculate(
        marketPrice,
        S,
        K,
        T,
        r,
        type = "call",
        tolerance = 1e-6,
        maxIterations = 100
    ) {

        let sigma = 0.20;

        for (let i = 0; i < maxIterations; i++) {

            const price =
                BlackScholes.calculate(
                    S,
                    K,
                    T,
                    r,
                    sigma,
                    type
                );

            const greeks =
                Greeks.calculate(
                    S,
                    K,
                    T,
                    r,
                    sigma,
                    type
                );

            const diff =
                price - marketPrice;

            if (
                Math.abs(diff) < tolerance
            ) {

                return sigma;

            }

            if (
                Math.abs(greeks.vega) < 1e-10
            ) {

                break;

            }

            sigma =
                sigma -
                diff /
                (greeks.vega * 100);

            sigma = Math.max(
                sigma,
                0.0001
            );

        }

        return sigma;

    }

    /* ======================================================
       PERCENTAGE
    ====================================================== */

    static percent(iv) {

        return iv * 100;

    }

    /* ======================================================
       ANALYSIS
    ====================================================== */

    static analyze(
        marketPrice,
        S,
        K,
        T,
        r,
        type = "call"
    ) {

        const iv =
            this.calculate(
                marketPrice,
                S,
                K,
                T,
                r,
                type
            );

        return {

            impliedVolatility: iv,

            percent:
                this.percent(iv)

        };

    }

}

window.ImpliedVolatility =
    ImpliedVolatility;