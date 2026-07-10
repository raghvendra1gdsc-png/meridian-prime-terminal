/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification Badge
========================================================== */

"use strict";

class NotificationBadge {

    constructor(element) {

        this.element = element;

        this.count = 0;

        this.unread = 0;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        eventBus.on(

            "notification:new",

            () => {

                this.unread++;

                this.count++;

                this.render();

            }

        );

        eventBus.on(

            "notification:selected",

            () => {

                if (this.unread > 0) {

                    this.unread--;

                }

                this.render();

            }

        );

        eventBus.on(

            "notification:clear",

            () => {

                this.reset();

            }

        );

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (!this.element) {

            return;

        }

        this.element.textContent =

            this.unread > 99

                ? "99+"

                : String(this.unread);

        this.element.style.display =

            this.unread > 0

                ? "inline-flex"

                : "none";

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.count = 0;

        this.unread = 0;

        this.render();

    }

    /* ======================================================
       MARK ALL READ
    ====================================================== */

    markAllRead() {

        this.unread = 0;

        this.render();

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    getUnreadCount() {

        return this.unread;

    }

    getTotalCount() {

        return this.count;

    }

    /* ======================================================
       SET COUNT
    ====================================================== */

    setUnread(count) {

        this.unread = Math.max(0, count);

        this.render();

    }

}
window.NotificationBadge = NotificationBadge;