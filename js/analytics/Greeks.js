/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Option Greeks Analytics
========================================================== */

"use strict";

class Greeks {

    static calculate(
        S,
        K,
        T,
        r,
        sigma,
        type = "call"
    ) {

        const sqrtT = Math.sqrt(T);

        const d1 =
            (
                Math.log(S / K) +
                (r + (sigma * sigma) / 2) * T
            ) /
            (sigma * sqrtT);

        const d2 =
            d1 - sigma * sqrtT;

        const pdf =
            Math.exp(-0.5 * d1 * d1) /
            Math.sqrt(2 * Math.PI);

        const Nd1 =
            BlackScholes.normalCDF(d1);

        const Nd2 =
            BlackScholes.normalCDF(d2);

        const NMinusD1 =
            BlackScholes.normalCDF(-d1);

        const NMinusD2 =
            BlackScholes.normalCDF(-d2);

        let delta;

        if (type === "call") {

            delta = Nd1;

        } else {

            delta = Nd1 - 1;

        }

        const gamma =
            pdf /
            (
                S *
                sigma *
                sqrtT
            );

        const vega =
            S *
            pdf *
            sqrtT /
            100;

        let theta;

        if (type === "call") {

            theta =
                (
                    -(S * pdf * sigma) /
                    (2 * sqrtT)
                    -
                    r *
                    K *
                    Math.exp(-r * T) *
                    Nd2
                ) / 365;

        } else {

            theta =
                (
                    -(S * pdf * sigma) /
                    (2 * sqrtT)
                    +
                    r *
                    K *
                    Math.exp(-r * T) *
                    NMinusD2
                ) / 365;

        }

        let rho;

        if (type === "call") {

            rho =
                (
                    K *
                    T *
                    Math.exp(-r * T) *
                    Nd2
                ) / 100;

        } else {

            rho =
                (
                    -K *
                    T *
                    Math.exp(-r * T) *
                    NMinusD2
                ) / 100;

        }

        return {

            delta,

            gamma,

            vega,

            theta,

            rho

        };

    }

}

window.Greeks = Greeks;