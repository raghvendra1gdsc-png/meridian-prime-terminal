/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Tooltip Manager
========================================================== */

"use strict";

class Tooltip {

    constructor() {

        this.element = null;

        this.visible = false;

        this.offset = 12;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.element = document.createElement("div");

        this.element.className = "tooltip";

        this.element.style.position = "fixed";

        this.element.style.display = "none";

        this.element.style.pointerEvents = "none";

        this.element.style.zIndex = "9999";

        document.body.appendChild(this.element);

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show(content, x, y) {

        this.element.innerHTML = content;

        this.element.style.display = "block";

        this.visible = true;

        this.move(x, y);

        eventBus.emit(

            "tooltip:shown",

            content

        );

    }

    /* ======================================================
       MOVE
    ====================================================== */

    move(x, y) {

        if (!this.visible) {

            return;

        }

        const rect =

            this.element.getBoundingClientRect();

        let left =

            x + this.offset;

        let top =

            y + this.offset;

        if (

            left + rect.width >

            window.innerWidth

        ) {

            left =

                x - rect.width - this.offset;

        }

        if (

            top + rect.height >

            window.innerHeight

        ) {

            top =

                y - rect.height - this.offset;

        }

        this.element.style.left =

            `${left}px`;

        this.element.style.top =

            `${top}px`;

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide() {

        this.visible = false;

        this.element.style.display = "none";

        eventBus.emit(

            "tooltip:hidden"

        );

    }

    /* ======================================================
       ATTACH
    ====================================================== */

    attach(element, provider) {

        element.addEventListener(

            "mouseenter",

            event => {

                const content =

                    typeof provider ===

                    "function"

                        ? provider(event)

                        : provider;

                this.show(

                    content,

                    event.clientX,

                    event.clientY

                );

            }

        );

        element.addEventListener(

            "mousemove",

            event => {

                this.move(

                    event.clientX,

                    event.clientY

                );

            }

        );

        element.addEventListener(

            "mouseleave",

            () => this.hide()

        );

    }

    /* ======================================================
       UPDATE
    ====================================================== */

    update(content) {

        if (!this.visible) {

            return;

        }

        this.element.innerHTML = content;

    }

    /* ======================================================
       IS VISIBLE
    ====================================================== */

    isVisible() {

        return this.visible;

    }

}

window.Tooltip = Tooltip;