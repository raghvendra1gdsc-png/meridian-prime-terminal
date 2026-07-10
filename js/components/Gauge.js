/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Gauge Component

   Features
   - Canvas based
   - Animated value
   - Configurable colors
   - Min/Max support
========================================================== */

"use strict";

class Gauge {

    constructor(options = {}) {

        this.min =
            options.min ?? 0;

        this.max =
            options.max ?? 100;

        this.value =
            options.value ?? 0;

        this.width =
            options.width ?? 220;

        this.height =
            options.height ?? 130;

        this.thickness =
            options.thickness ?? 14;

        this.label =
            options.label ?? "";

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
            "gauge";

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
       VALUE
    ====================================================== */

    setValue(value) {

        value = Number(value);

        if (Number.isNaN(value)) {

            return;

        }

        this.value = Math.min(

            this.max,

            Math.max(

                this.min,

                value

            )

        );

        this.draw();

    }

    getValue() {

        return this.value;

    }

    /* ======================================================
       DRAW
    ====================================================== */

    draw() {

        if (!this.ctx) {

            return;

        }

        const ctx = this.ctx;

        const cx =
            this.width / 2;

        const cy =
            this.height - 12;

        const radius =
            Math.min(

                this.width / 2 - 12,

                this.height - 20

            );

        ctx.clearRect(

            0,

            0,

            this.width,

            this.height

        );

        ctx.lineWidth =
            this.thickness;

        /* background */

        ctx.beginPath();

        ctx.strokeStyle =
            "#2c2c2c";

        ctx.arc(

            cx,

            cy,

            radius,

            Math.PI,

            0

        );

        ctx.stroke();

        /* value */

        const percent =

            (this.value - this.min) /

            (this.max - this.min);

        let color = "#2ecc71";

        if (percent > 0.7) {

            color = "#e74c3c";

        }

        else if (

            percent > 0.4

        ) {

            color = "#f39c12";

        }

        ctx.beginPath();

        ctx.strokeStyle = color;

        ctx.arc(

            cx,

            cy,

            radius,

            Math.PI,

            Math.PI +

            percent * Math.PI

        );

        ctx.stroke();

        /* value */

        ctx.fillStyle = "#ffffff";

        ctx.font = "bold 20px Arial";

        ctx.textAlign = "center";

        ctx.fillText(

            this.value.toFixed(1),

            cx,

            cy - 20

        );

        /* label */

        if (this.label) {

            ctx.font =

                "12px Arial";

            ctx.fillStyle =

                "#bdbdbd";

            ctx.fillText(

                this.label,

                cx,

                cy + 5

            );

        }

    }

    /* ======================================================
       LABEL
    ====================================================== */

    setLabel(text) {

        this.label = text;

        this.draw();

    }

    /* ======================================================
       RANGE
    ====================================================== */

    setRange(min, max) {

        this.min = min;

        this.max = max;

        this.draw();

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
       DESTROY
    ====================================================== */

    destroy() {

        this.element?.remove();

        this.element = null;

        this.canvas = null;

        this.ctx = null;

    }

}

window.Gauge = Gauge;