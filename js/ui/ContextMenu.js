/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Context Menu
========================================================== */

"use strict";

class ContextMenu {

    constructor() {

        this.menu = null;

        this.items = [];

        this.visible = false;

        this.create();

    }

    /* ======================================================
       CREATE
    ====================================================== */

    create() {

        this.menu = document.createElement("div");

        this.menu.className = "context-menu";

        this.menu.style.display = "none";

        document.body.appendChild(this.menu);

        document.addEventListener(

            "click",

            () => this.hide()

        );

        window.addEventListener(

            "resize",

            () => this.hide()

        );

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show(x, y, items = []) {

        this.items = items;

        this.render();

        this.menu.style.left = `${x}px`;

        this.menu.style.top = `${y}px`;

        this.menu.style.display = "block";

        this.visible = true;

        eventBus.emit(

            "contextmenu:shown"

        );

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide() {

        this.menu.style.display = "none";

        this.visible = false;

        eventBus.emit(

            "contextmenu:hidden"

        );

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.menu.innerHTML = "";

        this.items.forEach(item => {

            if (item.separator) {

                const hr =

                    document.createElement("hr");

                this.menu.appendChild(hr);

                return;

            }

            const div =

                document.createElement("div");

            div.className =

                "context-item";

            div.textContent =

                item.label;

            if (item.disabled) {

                div.classList.add(

                    "disabled"

                );

            }

            div.onclick = () => {

                if (item.disabled) {

                    return;

                }

                item.action?.();

                this.hide();

            };

            this.menu.appendChild(div);

        });

    }

    /* ======================================================
       ATTACH
    ====================================================== */

    attach(element, provider) {

        element.addEventListener(

            "contextmenu",

            event => {

                event.preventDefault();

                const items =

                    typeof provider ===

                    "function"

                        ? provider(event)

                        : provider;

                this.show(

                    event.pageX,

                    event.pageY,

                    items

                );

            }

        );

    }

    /* ======================================================
       ADD ITEM
    ====================================================== */

    addItem(item) {

        this.items.push(item);

        if (this.visible) {

            this.render();

        }

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.items = [];

        this.render();

    }

    /* ======================================================
       IS VISIBLE
    ====================================================== */

    isVisible() {

        return this.visible;

    }

}

window.ContextMenu = ContextMenu;