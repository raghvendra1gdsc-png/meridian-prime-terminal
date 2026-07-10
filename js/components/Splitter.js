/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Splitter Component

   Features
   - Horizontal / Vertical layouts
   - Mouse drag resizing
   - Min panel sizes
   - Double-click reset
========================================================== */

"use strict";

class Splitter {

    constructor(options = {}) {

        this.direction =
            options.direction ?? "horizontal"; // horizontal | vertical

        this.position =
            options.position ?? 50; // %

        this.min =
            options.min ?? 15;

        this.max =
            options.max ?? 85;

        this.defaultPosition =
            this.position;

        this.element = null;

        this.firstPane = null;

        this.secondPane = null;

        this.handle = null;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (this.element) {

            return this.element;

        }

        this.element = document.createElement("div");

        this.element.className =
            `splitter splitter-${this.direction}`;

        this.firstPane = document.createElement("div");
        this.firstPane.className = "split-pane first";

        this.handle = document.createElement("div");
        this.handle.className = "split-handle";

        this.secondPane = document.createElement("div");
        this.secondPane.className = "split-pane second";

        this.element.appendChild(this.firstPane);
        this.element.appendChild(this.handle);
        this.element.appendChild(this.secondPane);

        this.updateLayout();

        this.attachEvents();

        return this.element;

    }

    /* ======================================================
       CONTENT
    ====================================================== */

    setFirst(content) {

        this.firstPane.innerHTML = "";

        if (typeof content === "string") {

            this.firstPane.innerHTML = content;

        } else if (content instanceof Node) {

            this.firstPane.appendChild(content);

        }

    }

    setSecond(content) {

        this.secondPane.innerHTML = "";

        if (typeof content === "string") {

            this.secondPane.innerHTML = content;

        } else if (content instanceof Node) {

            this.secondPane.appendChild(content);

        }

    }

    /* ======================================================
       LAYOUT
    ====================================================== */

    updateLayout() {

        if (!this.firstPane) return;

        if (this.direction === "horizontal") {

            this.firstPane.style.width =
                `${this.position}%`;

            this.secondPane.style.width =
                `${100 - this.position}%`;

        } else {

            this.firstPane.style.height =
                `${this.position}%`;

            this.secondPane.style.height =
                `${100 - this.position}%`;

        }

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    attachEvents() {

        let dragging = false;

        this.handle.addEventListener("mousedown", () => {

            dragging = true;

            document.body.style.userSelect = "none";

        });

        document.addEventListener("mouseup", () => {

            dragging = false;

            document.body.style.userSelect = "";

        });

        document.addEventListener("mousemove", event => {

            if (!dragging) return;

            const rect =
                this.element.getBoundingClientRect();

            let percent;

            if (this.direction === "horizontal") {

                percent =
                    ((event.clientX - rect.left) /
                    rect.width) * 100;

            } else {

                percent =
                    ((event.clientY - rect.top) /
                    rect.height) * 100;

            }

            percent = Math.max(
                this.min,
                Math.min(this.max, percent)
            );

            this.position = percent;

            this.updateLayout();

        });

        this.handle.addEventListener(

            "dblclick",

            () => {

                this.position =
                    this.defaultPosition;

                this.updateLayout();

            }

        );

    }

    /* ======================================================
       API
    ====================================================== */

    setPosition(percent) {

        this.position = Math.max(

            this.min,

            Math.min(this.max, percent)

        );

        this.updateLayout();

    }

    getPosition() {

        return this.position;

    }

    collapseFirst() {

        this.setPosition(this.min);

    }

    collapseSecond() {

        this.setPosition(this.max);

    }

    reset() {

        this.position =
            this.defaultPosition;

        this.updateLayout();

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.element?.remove();

        this.element = null;

        this.firstPane = null;

        this.secondPane = null;

        this.handle = null;

    }

}

window.Splitter = Splitter;