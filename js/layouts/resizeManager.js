/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Resize Manager

   Responsibilities
   - Resize HTML elements
   - Configurable handles
   - Min/Max constraints
   - EventBus notifications
========================================================== */

"use strict";

class ResizeManager {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.items = new Map();

        this.defaultHandleSize =
            options.handleSize ?? 8;

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(element, options = {}) {

        if (!(element instanceof HTMLElement)) {

            throw new Error(
                "ResizeManager: Invalid element."
            );

        }

        const config = {

            element,

            minWidth:
                options.minWidth ?? 200,

            minHeight:
                options.minHeight ?? 150,

            maxWidth:
                options.maxWidth ?? Number.MAX_SAFE_INTEGER,

            maxHeight:
                options.maxHeight ?? Number.MAX_SAFE_INTEGER,

            enabled: true,

            handles:
                options.handles ??
                ["right", "bottom", "corner"]

        };

        this.items.set(element, config);

        this.createHandles(config);

        return config;

    }

    /* ======================================================
       HANDLES
    ====================================================== */

    createHandles(config) {

        config.handles.forEach(position => {

            const handle =
                document.createElement("div");

            handle.className =
                `resize-handle resize-${position}`;

            handle.style.position = "absolute";

            handle.style.userSelect = "none";

            switch (position) {

                case "right":

                    handle.style.top = "0";
                    handle.style.right = "0";
                    handle.style.width =
                        this.defaultHandleSize + "px";
                    handle.style.height = "100%";
                    handle.style.cursor = "ew-resize";
                    break;

                case "bottom":

                    handle.style.left = "0";
                    handle.style.bottom = "0";
                    handle.style.width = "100%";
                    handle.style.height =
                        this.defaultHandleSize + "px";
                    handle.style.cursor = "ns-resize";
                    break;

                case "corner":

                    handle.style.right = "0";
                    handle.style.bottom = "0";
                    handle.style.width =
                        this.defaultHandleSize + "px";
                    handle.style.height =
                        this.defaultHandleSize + "px";
                    handle.style.cursor = "nwse-resize";
                    break;

            }

            config.element.appendChild(handle);

            this.attachHandle(
                config,
                handle,
                position
            );

        });

    }

    /* ======================================================
       HANDLE EVENTS
    ====================================================== */

    attachHandle(config, handle, position) {

        let resizing = false;

        let startX = 0;

        let startY = 0;

        let startWidth = 0;

        let startHeight = 0;

        handle.addEventListener("mousedown", event => {

            if (!config.enabled) {

                return;

            }

            event.preventDefault();

            resizing = true;

            const rect =
                config.element.getBoundingClientRect();

            startWidth = rect.width;

            startHeight = rect.height;

            startX = event.clientX;

            startY = event.clientY;

            this.emit(
                "resize:start",
                config.element
            );

        });

        document.addEventListener("mousemove", event => {

            if (!resizing) {

                return;

            }

            let width = startWidth;

            let height = startHeight;

            if (

                position === "right" ||

                position === "corner"

            ) {

                width +=
                    event.clientX - startX;

            }

            if (

                position === "bottom" ||

                position === "corner"

            ) {

                height +=
                    event.clientY - startY;

            }

            width = Math.max(

                config.minWidth,

                Math.min(

                    config.maxWidth,

                    width

                )

            );

            height = Math.max(

                config.minHeight,

                Math.min(

                    config.maxHeight,

                    height

                )

            );

            config.element.style.width =
                width + "px";

            config.element.style.height =
                height + "px";

            this.emit(
                "resize:move",
                {
                    element: config.element,
                    width,
                    height
                }
            );

        });

        document.addEventListener("mouseup", () => {

            if (!resizing) {

                return;

            }

            resizing = false;

            this.emit(
                "resize:end",
                config.element
            );

        });

    }

    /* ======================================================
       API
    ====================================================== */

    enable(element) {

        const item =
            this.items.get(element);

        if (item) {

            item.enabled = true;

        }

    }

    disable(element) {

        const item =
            this.items.get(element);

        if (item) {

            item.enabled = false;

        }

    }

    unregister(element) {

        const item =
            this.items.get(element);

        if (!item) {

            return;

        }

        item.element
            .querySelectorAll(".resize-handle")
            .forEach(handle => handle.remove());

        this.items.delete(element);

    }

    clear() {

        this.items.forEach((_, element) => {

            this.unregister(element);

        });

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    emit(event, payload) {

        this.eventBus?.emit?.(
            event,
            payload
        );

    }

}

window.ResizeManager = ResizeManager;