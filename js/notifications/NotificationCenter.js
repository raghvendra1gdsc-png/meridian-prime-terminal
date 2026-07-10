/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification Center
========================================================== */

"use strict";

class NotificationCenter {

    constructor(manager, container) {

        this.manager = manager;

        this.container = container;

        this.notifications = [];

        this.filter = "all";

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        eventBus.on(

            "notification:new",

            notification => {

                this.notifications.unshift({

                    ...notification,

                    read: false

                });

                this.render();

            }

        );

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (!this.container) {

            return;

        }

        this.container.innerHTML = "";

        const notifications =

            this.getFiltered();

        for (const notification of notifications) {

            this.container.appendChild(

                this.createCard(notification)

            );

        }

    }

    /* ======================================================
       CREATE CARD
    ====================================================== */

    createCard(notification) {

        const card =

            document.createElement("div");

        card.className =

            `notification-center-card ${notification.type}`;

        if (!notification.read) {

            card.classList.add("unread");

        }

        const time = new Date(

            notification.timestamp

        ).toLocaleTimeString();

        card.innerHTML = `

            <div class="notification-center-header">

                <strong>${notification.title}</strong>

                <span>${time}</span>

            </div>

            <div class="notification-center-body">

                ${notification.message}

            </div>

        `;

        card.onclick = () => {

            notification.read = true;

            this.render();

            eventBus.emit(

                "notification:selected",

                notification

            );

        };

        return card;

    }

    /* ======================================================
       FILTER
    ====================================================== */

    setFilter(filter) {

        this.filter = filter;

        this.render();

    }

    getFiltered() {

        if (this.filter === "all") {

            return this.notifications;

        }

        if (this.filter === "unread") {

            return this.notifications.filter(

                n => !n.read

            );

        }

        return this.notifications.filter(

            n => n.type === this.filter

        );

    }

    /* ======================================================
       MARK ALL READ
    ====================================================== */

    markAllRead() {

        this.notifications.forEach(

            n =>

                n.read = true

        );

        this.render();

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.notifications = [];

        this.render();

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        this.notifications =

            this.notifications.filter(

                n => n.id !== id

            );

        this.render();

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            total:

                this.notifications.length,

            unread:

                this.notifications.filter(

                    n => !n.read

                ).length,

            read:

                this.notifications.filter(

                    n => n.read

                ).length

        };

    }

}

window.NotificationCenter = NotificationCenter;