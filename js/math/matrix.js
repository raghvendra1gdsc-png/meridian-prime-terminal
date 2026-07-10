/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Matrix Mathematics Library
========================================================== */

"use strict";

const Matrix = {

    /* ==========================================
       CREATE
    ========================================== */

    create(rows, cols, value = 0) {

        return Array.from({ length: rows }, () =>
            Array(cols).fill(value)
        );

    },

    /* ==========================================
       IDENTITY
    ========================================== */

    identity(size) {

        const matrix = this.create(size, size);

        for (let i = 0; i < size; i++) {

            matrix[i][i] = 1;

        }

        return matrix;

    },

    /* ==========================================
       TRANSPOSE
    ========================================== */

    transpose(matrix) {

        return matrix[0].map((_, col) =>
            matrix.map(row => row[col])
        );

    },

    /* ==========================================
       ADD
    ========================================== */

    add(A, B) {

        return A.map((row, i) =>
            row.map((value, j) => value + B[i][j])
        );

    },

    /* ==========================================
       SUBTRACT
    ========================================== */

    subtract(A, B) {

        return A.map((row, i) =>
            row.map((value, j) => value - B[i][j])
        );

    },

    /* ==========================================
       MULTIPLY
    ========================================== */

    multiply(A, B) {

        const rows = A.length;

        const cols = B[0].length;

        const shared = B.length;

        const result = this.create(rows, cols);

        for (let i = 0; i < rows; i++) {

            for (let j = 0; j < cols; j++) {

                for (let k = 0; k < shared; k++) {

                    result[i][j] +=

                        A[i][k] *

                        B[k][j];

                }

            }

        }

        return result;

    },

    /* ==========================================
       SCALAR MULTIPLY
    ========================================== */

    scalar(matrix, value) {

        return matrix.map(row =>

            row.map(cell =>

                cell * value

            )

        );

    },

    /* ==========================================
       VECTOR DOT PRODUCT
    ========================================== */

    dot(a, b) {

        return a.reduce(

            (sum, value, index) =>

                sum + value * b[index],

            0

        );

    },

    /* ==========================================
       VECTOR MAGNITUDE
    ========================================== */

    magnitude(vector) {

        return Math.sqrt(

            vector.reduce(

                (sum, value) =>

                    sum + value * value,

                0

            )

        );

    },

    /* ==========================================
       NORMALIZE
    ========================================== */

    normalize(vector) {

        const mag = this.magnitude(vector);

        if (mag === 0) return [...vector];

        return vector.map(v => v / mag);

    }

};

window.Matrix = Matrix;