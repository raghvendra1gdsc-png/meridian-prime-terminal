/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Alerts Widget

   Responsibilities
   - Live alerts
   - Alert history
   - Severity filtering
   - Auto dismiss
   - EventBus integration
========================================================== */

"use strict";

class AlertsWidget {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.maxAlerts =
            options.maxAlerts ?? 100;

        this.autoDismiss =
            options.autoDismiss ?? false;

        this.dismissTime =
            options.dismissTime ?? 5000;

        this.alerts = [];

        this.element = null;

        this.list = null;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize(container = document.body) {

        if (!this.element) {

            this.render();

        }

        container.appendChild(this.element);

        this.registerEvents();

        return this;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.element =
            document.createElement("div");

        this.element.className =
            "alerts-widget";

        const header =
            document.createElement("div");

        header.className =
            "alerts-header";

        header.textContent =
            "Alerts";

        this.list =
            document.createElement("div");

        this.list.className =
            "alerts-list";

        this.element.appendChild(header);

        this.element.appendChild(this.list);

        return this.element;

    }

    /* ======================================================
       ADD ALERT
    ====================================================== */

    add(alert = {}) {

        const item = {

            id:
                alert.id ??
                crypto.randomUUID(),

            title:
                alert.title ??
                "Notification",

            message:
                alert.message ??
                "",

            severity:
                alert.severity ??
                "info",

            timestamp:
                alert.timestamp ??
                new Date()

        };

        this.alerts.unshift(item);

        if (

            this.alerts.length >

            this.maxAlerts

        ) {

            this.alerts.pop();

        }

        this.renderAlert(item);

        if (this.autoDismiss) {

            setTimeout(() => {

                this.remove(item.id);

            }, this.dismissTime);

        }

    }

    /* ======================================================
       ALERT CARD
    ====================================================== */

    renderAlert(alert) {

        const card =
            document.createElement("div");

        card.className =
            `alert-card ${alert.severity}`;

        card.dataset.id =
            alert.id;

        const title =
            document.createElement("div");

        title.className =
            "alert-title";

        title.textContent =
            alert.title;

        const message =
            document.createElement("div");

        message.className =
            "alert-message";

        message.textContent =
            alert.message;

        const footer =
            document.createElement("div");

        footer.className =
            "alert-footer";

        footer.textContent =
            new Date(alert.timestamp)
                .toLocaleTimeString();

        card.appendChild(title);

        card.appendChild(message);

        card.appendChild(footer);

        this.list.prepend(card);

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        this.alerts =
            this.alerts.filter(

                alert =>

                    alert.id !== id

            );

        const node =

            this.list.querySelector(

                `[data-id="${id}"]`

            );

        node?.remove();

    }

    /* ======================================================
       FILTER
    ====================================================== */

    filter(severity) {

        Array.from(

            this.list.children

        ).forEach(card => {

            if (

                severity === "all"

            ) {

                card.style.display = "";

                return;

            }

            card.style.display =

                card.classList.contains(

                    severity

                )

                    ? ""

                    : "none";

        });

    }

    /* ======================================================
       HISTORY
    ====================================================== */

    clear() {

        this.alerts = [];

        this.list.innerHTML = "";

    }

    getAlerts() {

        return [...this.alerts];

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus?.on) {

            return;

        }

        this.eventBus.on(

            "alert",

            alert => this.add(alert)

        );

        this.eventBus.on(

            "alert:clear",

            () => this.clear()

        );

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.clear();

        this.element?.remove();

    }

}

window.AlertsWidget = AlertsWidget;