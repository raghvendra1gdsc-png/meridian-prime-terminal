/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Card Component

   Features
   - Header
   - Body
   - Footer
   - Loading State
   - Collapse
   - Refresh
   - Destroy
========================================================== */

"use strict";

class Card {

    constructor(options = {}) {

        this.id =
            options.id ??
            Utils.uuid("CARD");

        this.title =
            options.title ??
            "";

        this.subtitle =
            options.subtitle ??
            "";

        this.className =
            options.className ??
            "";

        this.collapsible =
            options.collapsible ?? true;

        this.refreshable =
            options.refreshable ?? true;

        this.loading = false;

        this.collapsed = false;

        this.element = null;

        this.header = null;

        this.body = null;

        this.footer = null;

        this.onRefresh =
            options.onRefresh ??
            null;

    }

    /* ======================================================
       CREATE
    ====================================================== */

    render() {

        if (this.element) {

            return this.element;

        }

        this.element =
            document.createElement("div");

        this.element.className =
            `terminal-card ${this.className}`;

        this.element.id = this.id;

        this.buildHeader();

        this.buildBody();

        this.buildFooter();

        return this.element;

    }

    /* ======================================================
       HEADER
    ====================================================== */

    buildHeader() {

        this.header =
            document.createElement("div");

        this.header.className =
            "card-header";

        const left =
            document.createElement("div");

        left.className =
            "card-header-left";

        const title =
            document.createElement("div");

        title.className =
            "card-title";

        title.textContent =
            this.title;

        const subtitle =
            document.createElement("div");

        subtitle.className =
            "card-subtitle";

        subtitle.textContent =
            this.subtitle;

        left.appendChild(title);

        if (this.subtitle) {

            left.appendChild(subtitle);

        }

        const right =
            document.createElement("div");

        right.className =
            "card-actions";

        if (this.refreshable) {

            const refresh =
                document.createElement("button");

            refresh.className =
                "card-btn";

            refresh.innerHTML = "⟳";

            refresh.title = "Refresh";

            refresh.addEventListener(

                "click",

                () => this.refresh()

            );

            right.appendChild(refresh);

        }

        if (this.collapsible) {

            const collapse =
                document.createElement("button");

            collapse.className =
                "card-btn";

            collapse.innerHTML = "—";

            collapse.title = "Collapse";

            collapse.addEventListener(

                "click",

                () => this.toggle()

            );

            right.appendChild(collapse);

        }

        this.header.appendChild(left);

        this.header.appendChild(right);

        this.element.appendChild(this.header);

    }

    /* ======================================================
       BODY
    ====================================================== */

    buildBody() {

        this.body =
            document.createElement("div");

        this.body.className =
            "card-body";

        this.element.appendChild(

            this.body

        );

    }

    /* ======================================================
       FOOTER
    ====================================================== */

    buildFooter() {

        this.footer =
            document.createElement("div");

        this.footer.className =
            "card-footer";

        this.footer.style.display =
            "none";

        this.element.appendChild(

            this.footer

        );

    }

    /* ======================================================
       CONTENT
    ====================================================== */

    setContent(content) {

        this.body.innerHTML = "";

        if (

            typeof content === "string"

        ) {

            this.body.innerHTML = content;

            return;

        }

        if (

            content instanceof Node

        ) {

            this.body.appendChild(content);

        }

    }

    append(content) {

        if (

            typeof content === "string"

        ) {

            this.body.insertAdjacentHTML(

                "beforeend",

                content

            );

            return;

        }

        if (

            content instanceof Node

        ) {

            this.body.appendChild(content);

        }

    }

    /* ======================================================
       FOOTER
    ====================================================== */

    setFooter(content) {

        this.footer.innerHTML = "";

        this.footer.style.display =
            "block";

        if (

            typeof content === "string"

        ) {

            this.footer.innerHTML = content;

            return;

        }

        if (

            content instanceof Node

        ) {

            this.footer.appendChild(content);

        }

    }

    hideFooter() {

        this.footer.style.display =
            "none";

    }

    /* ======================================================
       TITLE
    ====================================================== */

    setTitle(title) {

        this.title = title;

        const node =
            this.header.querySelector(

                ".card-title"

            );

        if (node) {

            node.textContent = title;

        }

    }

    /* ======================================================
       LOADING
    ====================================================== */

    showLoading() {

        this.loading = true;

        this.element.classList.add(

            "loading"

        );

    }

    hideLoading() {

        this.loading = false;

        this.element.classList.remove(

            "loading"

        );

    }

    /* ======================================================
       COLLAPSE
    ====================================================== */

    collapse() {

        this.collapsed = true;

        this.body.style.display =
            "none";

        this.footer.style.display =
            "none";

    }

    expand() {

        this.collapsed = false;

        this.body.style.display =
            "";

        if (

            this.footer.innerHTML

        ) {

            this.footer.style.display =
                "block";

        }

    }

    toggle() {

        if (

            this.collapsed

        ) {

            this.expand();

        }

        else {

            this.collapse();

        }

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        if (

            typeof this.onRefresh ===

            "function"

        ) {

            this.onRefresh(this);

        }

    }

    /* ======================================================
       VISIBILITY
    ====================================================== */

    show() {

        this.element.style.display =
            "";

    }

    hide() {

        this.element.style.display =
            "none";

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        if (

            this.element?.parentNode

        ) {

            this.element.parentNode.removeChild(

                this.element

            );

        }

        this.element = null;

    }

}

window.Card = Card;