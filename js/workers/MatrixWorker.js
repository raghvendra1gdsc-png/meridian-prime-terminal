/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Matrix Worker
========================================================== */

"use strict";

class MatrixWorker extends BaseWorker {

    constructor() {

        super("MatrixWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "multiply":
                return this.multiply(
                    payload.a,
                    payload.b
                );

            case "transpose":
                return this.transpose(
                    payload.matrix
                );

            case "identity":
                return this.identity(
                    payload.size
                );

            case "scalar":
                return this.scalarMultiply(
                    payload.matrix,
                    payload.scalar
                );

            case "add":
                return this.add(
                    payload.a,
                    payload.b
                );

            case "subtract":
                return this.subtract(
                    payload.a,
                    payload.b
                );

            default:

                throw new Error(

                    `Unknown matrix task: ${type}`

                );

        }

    }

    /* ======================================================
       MULTIPLY
    ====================================================== */

    multiply(a, b) {

        const rows = a.length;

        const cols = b[0].length;

        const common = b.length;

        const result = [];

        for (

            let i = 0;

            i < rows;

            i++

        ) {

            result[i] = [];

            for (

                let j = 0;

                j < cols;

                j++

            ) {

                let sum = 0;

                for (

                    let k = 0;

                    k < common;

                    k++

                ) {

                    sum +=

                        a[i][k] *

                        b[k][j];

                }

                result[i][j] = sum;

            }

        }

        return result;

    }

    /* ======================================================
       TRANSPOSE
    ====================================================== */

    transpose(matrix) {

        return matrix[0].map(

            (_, column) =>

                matrix.map(

                    row => row[column]

                )

        );

    }

    /* ======================================================
       IDENTITY
    ====================================================== */

    identity(size) {

        const matrix = [];

        for (

            let i = 0;

            i < size;

            i++

        ) {

            matrix[i] = [];

            for (

                let j = 0;

                j < size;

                j++

            ) {

                matrix[i][j] =

                    i === j

                        ? 1

                        : 0;

            }

        }

        return matrix;

    }

    /* ======================================================
       SCALAR MULTIPLY
    ====================================================== */

    scalarMultiply(

        matrix,

        scalar

    ) {

        return matrix.map(

            row =>

                row.map(

                    value =>

                        value * scalar

                )

        );

    }

    /* ======================================================
       ADD
    ====================================================== */

    add(a, b) {

        return a.map(

            (row, i) =>

                row.map(

                    (value, j) =>

                        value +

                        b[i][j]

                )

        );

    }

    /* ======================================================
       SUBTRACT
    ====================================================== */

    subtract(a, b) {

        return a.map(

            (row, i) =>

                row.map(

                    (value, j) =>

                        value -

                        b[i][j]

                )

        );

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const matrixWorker =

    new MatrixWorker();

new WorkerBootstrap(

    matrixWorker

);