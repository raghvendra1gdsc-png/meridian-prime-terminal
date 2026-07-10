/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Alerts Dashboard

   Handles:
   - Scanner alerts
   - Risk alerts
   - News alerts
   - Notifications
========================================================== */

"use strict";

class AlertsDashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.maxAlerts =
            options.maxAlerts ??
            500;

        this.alerts = [];

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        return this;

    }

    /* ======================================================
       ADD ALERT
    ====================================================== */

    add(alert = {}) {

        const record = {

            id:

                alert.id ??

                Utils.uuid("ALERT"),

            type:

                alert.type ??

                "INFO",

            source:

                alert.source ??

                "SYSTEM",

            title:

                alert.title ??

                "",

            message:

                alert.message ??

                "",

            timestamp:

                alert.timestamp ??

                Date.now(),

            read:

                false

        };

        this.alerts.unshift(record);

        if (

            this.alerts.length >

            this.maxAlerts

        ) {

            this.alerts.pop();

        }

        this.emit(

            "alerts:updated",

            record

        );

        return record;

    }

    /* ======================================================
       READ
    ====================================================== */

    markRead(id) {

        const alert =

            this.alerts.find(

                a => a.id === id

            );

        if (!alert) {

            return false;

        }

        alert.read = true;

        return true;

    }

    markAllRead() {

        this.alerts.forEach(

            alert =>

                alert.read = true

        );

    }

    /* ======================================================
       FILTERS
    ====================================================== */

    getAll() {

        return [

            ...this.alerts

        ];

    }

    getUnread() {

        return this.alerts.filter(

            alert =>

                !alert.read

        );

    }

    getByType(type) {

        return this.alerts.filter(

            alert =>

                alert.type === type

        );

    }

    clear() {

        this.alerts = [];

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus ||

            !this.eventBus.on

        ) {

            return;

        }

        this.eventBus.on(

            "scanner:alert",

            alert =>

                this.add({

                    ...alert,

                    source: "SCANNER"

                })

        );

        this.eventBus.on(

            "risk:alert",

            alert =>

                this.add({

                    ...alert,

                    source: "RISK"

                })

        );

        this.eventBus.on(

            "news:alert",

            alert =>

                this.add({

                    ...alert,

                    source: "NEWS"

                })

        );

        this.eventBus.on(

            "notification",

            alert =>

                this.add({

                    ...alert,

                    source: "SYSTEM"

                })

        );

    }

    emit(event, payload) {

        if (

            this.eventBus?.emit

        ) {

            this.eventBus.emit(

                event,

                payload

            );

        }

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            total:

                this.alerts.length,

            unread:

                this.getUnread().length

        };

    }

}

window.AlertsDashboard = AlertsDashboard;