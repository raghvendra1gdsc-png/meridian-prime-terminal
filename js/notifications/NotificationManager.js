/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification Manager
========================================================== */

"use strict";

class NotificationManager {

    constructor() {

        this.notifications = [];

        this.maxNotifications = 200;

        this.container = null;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.container = document.getElementById(

            "notification-container"

        );

        if (!this.container) {

            this.container = document.createElement("div");

            this.container.id =

                "notification-container";

            this.container.className =

                "notification-container";

            document.body.appendChild(

                this.container

            );

        }

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show({

        title = "",

        message = "",

        type = "info",

        duration = 5000

    }) {

        const notification = {

            id: crypto.randomUUID(),

            title,

            message,

            type,

            duration,

            timestamp: Date.now()

        };

        this.notifications.unshift(

            notification

        );

        while (

            this.notifications.length >

            this.maxNotifications

        ) {

            this.notifications.pop();

        }

        this.render(notification);

        eventBus.emit(

            "notification:new",

            notification

        );

        return notification.id;

    }

    /* ======================================================
       TYPES
    ====================================================== */

    success(title, message) {

        return this.show({

            title,

            message,

            type: "success"

        });

    }

    error(title, message) {

        return this.show({

            title,

            message,

            type: "error"

        });

    }

    warning(title, message) {

        return this.show({

            title,

            message,

            type: "warning"

        });

    }

    info(title, message) {

        return this.show({

            title,

            message,

            type: "info"

        });

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render(notification) {

        const element =

            document.createElement("div");

        element.className =

            `notification ${notification.type}`;

        element.dataset.id =

            notification.id;

        element.innerHTML = `

            <div class="notification-title">

                ${notification.title}

            </div>

            <div class="notification-message">

                ${notification.message}

            </div>

        `;

        this.container.prepend(element);

        setTimeout(() => {

            this.remove(notification.id);

        }, notification.duration);

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        const element =

            this.container.querySelector(

                `[data-id="${id}"]`

            );

        if (element) {

            element.remove();

        }

        this.notifications =

            this.notifications.filter(

                n => n.id !== id

            );

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.notifications = [];

        this.container.innerHTML = "";

    }

    /* ======================================================
       HISTORY
    ====================================================== */

    history() {

        return [...this.notifications];

    }

    /* ======================================================
       COUNT
    ====================================================== */

    count() {

        return this.notifications.length;

    }

}

window.NotificationManager = NotificationManager;