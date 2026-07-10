/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Drag Manager

   Responsibilities
   - Drag any HTMLElement
   - Optional drag handle
   - Boundary constraints
   - Grid snapping
   - EventBus notifications
========================================================== */

"use strict";

class DragManager {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.items = new Map();

        this.gridSize =
            options.gridSize ?? 10;

        this.snapToGrid =
            options.snapToGrid ?? false;

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(element, options = {}) {

        if (!(element instanceof HTMLElement)) {

            throw new Error(
                "DragManager: Invalid element."
            );

        }

        const handle =
            options.handle instanceof HTMLElement
                ? options.handle
                : element;

        const config = {

            element,

            handle,

            bounds:
                options.bounds ?? null,

            enabled: true,

            dragging: false,

            startX: 0,

            startY: 0,

            offsetX: 0,

            offsetY: 0

        };

        this.items.set(element, config);

        this.attach(config);

        return config;

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    attach(config) {

        const {

            element,

            handle,

            bounds

        } = config;

        handle.style.cursor = "move";

        handle.addEventListener("mousedown", event => {

            if (!config.enabled) {

                return;

            }

            event.preventDefault();

            config.dragging = true;

            const rect =
                element.getBoundingClientRect();

            config.offsetX =
                event.clientX - rect.left;

            config.offsetY =
                event.clientY - rect.top;

            this.emit(
                "drag:start",
                element
            );

        });

        document.addEventListener("mousemove", event => {

            if (!config.dragging) {

                return;

            }

            let x =
                event.clientX -
                config.offsetX;

            let y =
                event.clientY -
                config.offsetY;

            if (bounds instanceof HTMLElement) {

                const b =
                    bounds.getBoundingClientRect();

                const e =
                    element.getBoundingClientRect();

                x = Math.max(
                    b.left,
                    Math.min(
                        x,
                        b.right - e.width
                    )
                );

                y = Math.max(
                    b.top,
                    Math.min(
                        y,
                        b.bottom - e.height
                    )
                );

            }

            if (this.snapToGrid) {

                x =
                    Math.round(
                        x / this.gridSize
                    ) * this.gridSize;

                y =
                    Math.round(
                        y / this.gridSize
                    ) * this.gridSize;

            }

            element.style.position = "absolute";
            element.style.left = `${x}px`;
            element.style.top = `${y}px`;

            this.emit(
                "drag:move",
                {
                    element,
                    x,
                    y
                }
            );

        });

        document.addEventListener("mouseup", () => {

            if (!config.dragging) {

                return;

            }

            config.dragging = false;

            this.emit(
                "drag:end",
                element
            );

        });

    }

    /* ======================================================
       ENABLE/DISABLE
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

    /* ======================================================
       UNREGISTER
    ====================================================== */

    unregister(element) {

        this.items.delete(element);

    }

    clear() {

        this.items.clear();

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

window.DragManager = DragManager;