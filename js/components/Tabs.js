/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Tabs Component

   Features
   - Dynamic tabs
   - Closable tabs
   - Enable/Disable
   - Events
========================================================== */

"use strict";

class Tabs {

    constructor(options = {}) {

        this.tabs = [];

        this.activeIndex = -1;

        this.element = null;

        this.header = null;

        this.content = null;

        this.onChange =
            options.onChange ?? null;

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

        this.element.className = "tabs";

        this.header =
            document.createElement("div");

        this.header.className =
            "tabs-header";

        this.content =
            document.createElement("div");

        this.content.className =
            "tabs-content";

        this.element.appendChild(
            this.header
        );

        this.element.appendChild(
            this.content
        );

        return this.element;

    }

    /* ======================================================
       ADD TAB
    ====================================================== */

    add(options = {}) {

        const tab = {

            title:
                options.title ?? "Tab",

            content:
                options.content ?? "",

            closable:
                options.closable ?? false,

            enabled:
                true

        };

        this.tabs.push(tab);

        this.renderTab(

            tab,

            this.tabs.length - 1

        );

        if (this.activeIndex === -1) {

            this.select(0);

        }

        return tab;

    }

    renderTab(tab, index) {

        const button =
            document.createElement("button");

        button.className =
            "tab-button";

        button.dataset.index =
            index;

        const title =
            document.createElement("span");

        title.textContent =
            tab.title;

        button.appendChild(title);

        if (tab.closable) {

            const close =
                document.createElement("span");

            close.className =
                "tab-close";

            close.innerHTML = " ×";

            close.addEventListener(

                "click",

                event => {

                    event.stopPropagation();

                    this.remove(index);

                }

            );

            button.appendChild(close);

        }

        button.addEventListener(

            "click",

            () => this.select(index)

        );

        this.header.appendChild(button);

    }

    /* ======================================================
       SELECT
    ====================================================== */

    select(index) {

        if (

            index < 0 ||

            index >= this.tabs.length

        ) {

            return;

        }

        if (

            !this.tabs[index].enabled

        ) {

            return;

        }

        this.activeIndex = index;

        Array.from(

            this.header.children

        ).forEach((button, i) => {

            button.classList.toggle(

                "active",

                i === index

            );

        });

        this.content.innerHTML = "";

        const value =

            this.tabs[index].content;

        if (

            value instanceof Node

        ) {

            this.content.appendChild(

                value

            );

        }

        else {

            this.content.innerHTML =

                value;

        }

        if (

            typeof this.onChange ===

            "function"

        ) {

            this.onChange(

                this.tabs[index],

                index

            );

        }

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(index) {

        if (

            index < 0 ||

            index >= this.tabs.length

        ) {

            return;

        }

        this.tabs.splice(index, 1);

        this.header.innerHTML = "";

        this.content.innerHTML = "";

        const tabs = [...this.tabs];

        this.tabs = [];

        this.activeIndex = -1;

        tabs.forEach(tab => this.add(tab));

    }

    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */

    enable(index) {

        if (this.tabs[index]) {

            this.tabs[index].enabled = true;

        }

    }

    disable(index) {

        if (this.tabs[index]) {

            this.tabs[index].enabled = false;

        }

    }

    /* ======================================================
       UTILITIES
    ====================================================== */

    getActive() {

        if (

            this.activeIndex === -1

        ) {

            return null;

        }

        return this.tabs[

            this.activeIndex

        ];

    }

    clear() {

        this.tabs = [];

        this.activeIndex = -1;

        this.header.innerHTML = "";

        this.content.innerHTML = "";

    }

    destroy() {

        this.element?.remove();

        this.element = null;

    }

}

window.Tabs = Tabs;