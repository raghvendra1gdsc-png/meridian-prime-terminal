/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Modal Component

   Features
   - Draggable
   - Closable
   - ESC support
   - Overlay
   - Custom footer
========================================================== */

"use strict";

class Modal {

    constructor(options = {}) {

        this.title =
            options.title ?? "Modal";

        this.width =
            options.width ?? "600px";

        this.closeOnOverlay =
            options.closeOnOverlay ?? true;

        this.closeOnEscape =
            options.closeOnEscape ?? true;

        this.draggable =
            options.draggable ?? true;

        this.onOpen =
            options.onOpen ?? null;

        this.onClose =
            options.onClose ?? null;

        this.overlay = null;

        this.modal = null;

        this.header = null;

        this.body = null;

        this.footer = null;

        this.visible = false;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (this.overlay) {

            return this.overlay;

        }

        this.overlay = document.createElement("div");
        this.overlay.className = "modal-overlay";

        this.modal = document.createElement("div");
        this.modal.className = "modal-window";
        this.modal.style.width = this.width;

        this.createHeader();
        this.createBody();
        this.createFooter();

        this.modal.appendChild(this.header);
        this.modal.appendChild(this.body);
        this.modal.appendChild(this.footer);

        this.overlay.appendChild(this.modal);

        this.attachEvents();

        return this.overlay;

    }

    /* ======================================================
       HEADER
    ====================================================== */

    createHeader() {

        this.header = document.createElement("div");
        this.header.className = "modal-header";

        const title = document.createElement("h3");
        title.className = "modal-title";
        title.textContent = this.title;

        const close = document.createElement("button");
        close.className = "modal-close";
        close.innerHTML = "&times;";

        close.addEventListener(
            "click",
            () => this.close()
        );

        this.header.appendChild(title);
        this.header.appendChild(close);

    }

    /* ======================================================
       BODY
    ====================================================== */

    createBody() {

        this.body = document.createElement("div");
        this.body.className = "modal-body";

    }

    /* ======================================================
       FOOTER
    ====================================================== */

    createFooter() {

        this.footer = document.createElement("div");
        this.footer.className = "modal-footer";

    }

    /* ======================================================
       CONTENT
    ====================================================== */

    setContent(content) {

        this.body.innerHTML = "";

        if (typeof content === "string") {

            this.body.innerHTML = content;

            return;

        }

        if (content instanceof Node) {

            this.body.appendChild(content);

        }

    }

    setFooter(content) {

        this.footer.innerHTML = "";

        if (typeof content === "string") {

            this.footer.innerHTML = content;

            return;

        }

        if (content instanceof Node) {

            this.footer.appendChild(content);

        }

    }

    addFooterButton(label, callback, className = "") {

        const button = document.createElement("button");

        button.className = className;

        button.textContent = label;

        button.addEventListener(
            "click",
            callback
        );

        this.footer.appendChild(button);

        return button;

    }

    /* ======================================================
       OPEN / CLOSE
    ====================================================== */

    open() {

        if (!this.overlay) {

            this.render();

        }

        if (!document.body.contains(this.overlay)) {

            document.body.appendChild(this.overlay);

        }

        this.visible = true;

        this.onOpen?.();

    }

    close() {

        this.overlay?.remove();

        this.visible = false;

        this.onClose?.();

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    attachEvents() {

        if (this.closeOnOverlay) {

            this.overlay.addEventListener(

                "click",

                event => {

                    if (

                        event.target === this.overlay

                    ) {

                        this.close();

                    }

                }

            );

        }

        if (this.closeOnEscape) {

            document.addEventListener(

                "keydown",

                event => {

                    if (

                        event.key === "Escape" &&

                        this.visible

                    ) {

                        this.close();

                    }

                }

            );

        }

        if (this.draggable) {

            this.makeDraggable();

        }

    }

    /* ======================================================
       DRAG
    ====================================================== */

    makeDraggable() {

        let dragging = false;

        let startX = 0;

        let startY = 0;

        let left = 0;

        let top = 0;

        this.header.style.cursor = "move";

        this.header.addEventListener("mousedown", event => {

            dragging = true;

            const rect = this.modal.getBoundingClientRect();

            left = rect.left;

            top = rect.top;

            startX = event.clientX;

            startY = event.clientY;

            this.modal.style.position = "fixed";

        });

        document.addEventListener("mousemove", event => {

            if (!dragging) return;

            this.modal.style.left =
                left + event.clientX - startX + "px";

            this.modal.style.top =
                top + event.clientY - startY + "px";

        });

        document.addEventListener("mouseup", () => {

            dragging = false;

        });

    }

    /* ======================================================
       UTILITIES
    ====================================================== */

    setTitle(title) {

        this.title = title;

        this.header.querySelector(".modal-title").textContent = title;

    }

    isOpen() {

        return this.visible;

    }

    destroy() {

        this.close();

        this.overlay = null;
        this.modal = null;
        this.header = null;
        this.body = null;
        this.footer = null;

    }

}

window.Modal = Modal;