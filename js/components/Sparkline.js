/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Sparkline Component

   Features
   - Lightweight Canvas rendering
   - Auto scaling
   - Positive/Negative coloring
   - Resize support
========================================================== */

"use strict";

class Sparkline {

    constructor(options = {}) {

        this.width =
            options.width ?? 140;

        this.height =
            options.height ?? 40;

        this.lineWidth =
            options.lineWidth ?? 2;

        this.padding =
            options.padding ?? 4;

        this.data =
            options.data ?? [];

        this.element = null;

        this.canvas = null;

        this.ctx = null;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (this.element) {

            return this.element;

        }

        this.element =
            document.createElement("div");

        this.element.className =
            "sparkline";

        this.canvas =
            document.createElement("canvas");

        this.canvas.width =
            this.width;

        this.canvas.height =
            this.height;

        this.ctx =
            this.canvas.getContext("2d");

        this.element.appendChild(
            this.canvas
        );

        this.draw();

        return this.element;

    }

    /* ======================================================
       DATA
    ====================================================== */

    setData(data = []) {

        this.data = [...data];

        this.draw();

    }

    append(value) {

        this.data.push(value);

        this.draw();

    }

    clear() {

        this.data = [];

        this.draw();

    }

    /* ======================================================
       DRAW
    ====================================================== */

    draw() {

        if (!this.ctx) {

            return;

        }

        const ctx = this.ctx;

        ctx.clearRect(
            0,
            0,
            this.width,
            this.height
        );

        if (this.data.length < 2) {

            return;

        }

        const min =
            Math.min(...this.data);

        const max =
            Math.max(...this.data);

        const range =
            max - min || 1;

        const step =
            (this.width - this.padding * 2) /
            (this.data.length - 1);

        const positive =
            this.data[this.data.length - 1] >=
            this.data[0];

        ctx.beginPath();

        ctx.lineWidth =
            this.lineWidth;

        ctx.strokeStyle =
            positive
                ? "#16c784"
                : "#ea3943";

        this.data.forEach((value, index) => {

            const x =
                this.padding +
                index * step;

            const y =
                this.height -
                this.padding -
                ((value - min) / range) *
                (this.height - this.padding * 2);

            if (index === 0) {

                ctx.moveTo(x, y);

            } else {

                ctx.lineTo(x, y);

            }

        });

        ctx.stroke();

    }

    /* ======================================================
       RESIZE
    ====================================================== */

    resize(width, height) {

        this.width = width;

        this.height = height;

        if (this.canvas) {

            this.canvas.width = width;

            this.canvas.height = height;

        }

        this.draw();

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    getData() {

        return [...this.data];

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.element?.remove();

        this.element = null;

        this.canvas = null;

        this.ctx = null;

    }

}

window.Sparkline = Sparkline;