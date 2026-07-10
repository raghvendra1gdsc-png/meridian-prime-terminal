/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Random Utilities

   Responsibilities
   - Uniform random numbers
   - Gaussian distribution
   - Random integers
   - Random choice
   - Shuffle
========================================================== */

"use strict";

class Random {

    /* ======================================================
       UNIFORM
    ====================================================== */

    static uniform(min = 0, max = 1) {

        return Math.random() * (max - min) + min;

    }

    /* ======================================================
       INTEGER
    ====================================================== */

    static integer(min, max) {

        min = Math.ceil(min);

        max = Math.floor(max);

        return Math.floor(

            Math.random() *

            (max - min + 1)

        ) + min;

    }

    /* ======================================================
       BERNOULLI
    ====================================================== */

    static bernoulli(probability = 0.5) {

        return Math.random() < probability;

    }

    /* ======================================================
       NORMAL (Box-Muller)
    ====================================================== */

    static normal(mean = 0, stdDev = 1) {

        let u = 0;
        let v = 0;

        while (u === 0) {

            u = Math.random();

        }

        while (v === 0) {

            v = Math.random();

        }

        const z =

            Math.sqrt(-2 * Math.log(u)) *

            Math.cos(2 * Math.PI * v);

        return mean + z * stdDev;

    }

    /* ======================================================
       CHOICE
    ====================================================== */

    static choice(array) {

        if (

            !Array.isArray(array) ||

            !array.length

        ) {

            return null;

        }

        return array[

            this.integer(

                0,

                array.length - 1

            )

        ];

    }

    /* ======================================================
       SAMPLE
    ====================================================== */

    static sample(array, count = 1) {

        const copy = [...array];

        this.shuffle(copy);

        return copy.slice(0, count);

    }

    /* ======================================================
       SHUFFLE
    ====================================================== */

    static shuffle(array) {

        for (

            let i = array.length - 1;

            i > 0;

            i--

        ) {

            const j =

                this.integer(0, i);

            [

                array[i],

                array[j]

            ] = [

                array[j],

                array[i]

            ];

        }

        return array;

    }

    /* ======================================================
       UUID
    ====================================================== */

    static uuid() {

        if (

            typeof crypto !== "undefined" &&

            crypto.randomUUID

        ) {

            return crypto.randomUUID();

        }

        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"

            .replace(/[xy]/g, c => {

                const r =

                    Math.random() * 16 | 0;

                const v =

                    c === "x"

                        ? r

                        : (r & 0x3 | 0x8);

                return v.toString(16);

            });

    }

    /* ======================================================
       RANDOM COLOR
    ====================================================== */

    static color() {

        return "#" +

            Math.floor(

                Math.random() * 16777215

            )

            .toString(16)

            .padStart(6, "0");

    }

}

window.Random = Random;