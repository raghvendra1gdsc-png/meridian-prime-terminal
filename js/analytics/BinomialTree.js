/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Binomial Tree Option Pricing
========================================================== */

"use strict";

class BinomialTree {

    /* ======================================================
       PRICE OPTION
    ====================================================== */

    static calculate(
        S,
        K,
        T,
        r,
        sigma,
        steps = 100,
        type = "call",
        american = false
    ) {

        const dt = T / steps;

        const u = Math.exp(sigma * Math.sqrt(dt));

        const d = 1 / u;

        const p =
            (Math.exp(r * dt) - d) /
            (u - d);

        const discount =
            Math.exp(-r * dt);

        const prices = [];

        const values = [];

        for (let i = 0; i <= steps; i++) {

            prices[i] =
                S *
                Math.pow(u, steps - i) *
                Math.pow(d, i);

            if (type === "call") {

                values[i] = Math.max(
                    prices[i] - K,
                    0
                );

            } else {

                values[i] = Math.max(
                    K - prices[i],
                    0
                );

            }

        }

        for (let step = steps - 1; step >= 0; step--) {

            for (let i = 0; i <= step; i++) {

                const continuation =
                    discount *
                    (
                        p * values[i] +
                        (1 - p) * values[i + 1]
                    );

                if (!american) {

                    values[i] = continuation;

                    continue;

                }

                const stock =
                    S *
                    Math.pow(u, step - i) *
                    Math.pow(d, i);

                const exercise =
                    type === "call"
                        ? Math.max(stock - K, 0)
                        : Math.max(K - stock, 0);

                values[i] =
                    Math.max(
                        continuation,
                        exercise
                    );

            }

        }

        return values[0];

    }

    /* ======================================================
       ANALYSIS
    ====================================================== */

    static analyze(
        S,
        K,
        T,
        r,
        sigma,
        steps = 100,
        type = "call"
    ) {

        return {

            european:

                this.calculate(
                    S,
                    K,
                    T,
                    r,
                    sigma,
                    steps,
                    type,
                    false
                ),

            american:

                this.calculate(
                    S,
                    K,
                    T,
                    r,
                    sigma,
                    steps,
                    type,
                    true
                )

        };

    }

}

window.BinomialTree = BinomialTree;