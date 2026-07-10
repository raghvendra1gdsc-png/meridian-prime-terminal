/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Alerts
========================================================== */

"use strict";

class ScannerAlerts {

    constructor(options = {}) {

        this.alerts = [];

        this.enabled = true;

        this.notificationManager =
            options.notificationManager ||
            window.notificationManager ||
            null;

        this.eventBus =
            options.eventBus ||
            window.eventBus;

    }

    /* ======================================================
       ALERT MANAGEMENT
    ====================================================== */

    add(alert) {

        alert.id ??= crypto.randomUUID();

        alert.enabled ??= true;

        alert.createdAt ??= Date.now();

        this.alerts.push(alert);

        this.eventBus?.emit(

            "scanner:alert:add",

            alert

        );

        return alert.id;

    }

    remove(id) {

        const index =

            this.alerts.findIndex(

                alert =>

                    alert.id === id

            );

        if (index === -1) {

            return false;

        }

        const removed =

            this.alerts.splice(

                index,

                1

            )[0];

        this.eventBus?.emit(

            "scanner:alert:remove",

            removed

        );

        return true;

    }

    clear() {

        this.alerts = [];

    }

    enable(id) {

        const alert = this.get(id);

        if (alert) {

            alert.enabled = true;

        }

    }

    disable(id) {

        const alert = this.get(id);

        if (alert) {

            alert.enabled = false;

        }

    }

    get(id) {

        return this.alerts.find(

            alert =>

                alert.id === id

        );

    }

    getAll() {

        return [...this.alerts];

    }

    /* ======================================================
       CHECK RESULTS
    ====================================================== */

    process(results = []) {

        if (!this.enabled) {

            return [];

        }

        const triggered = [];

        for (

            const result of results

        ) {

            for (

                const alert of this.alerts

            ) {

                if (

                    !alert.enabled

                ) {

                    continue;

                }

                if (

                    this.matches(

                        alert,

                        result

                    )

                ) {

                    const event = {

                        id: crypto.randomUUID(),

                        alertId:

                            alert.id,

                        symbol:

                            result.symbol,

                        rule:

                            result.ruleName,

                        timestamp:

                            Date.now(),

                        result

                    };

                    triggered.push(

                        event

                    );

                    this.notify(

                        event

                    );

                }

            }

        }

        return triggered;

    }

    /* ======================================================
       MATCH
    ====================================================== */

    matches(

        alert,

        result

    ) {

        if (

            alert.symbol &&

            alert.symbol !==

            result.symbol

        ) {

            return false;

        }

        if (

            alert.ruleName &&

            alert.ruleName !==

            result.ruleName

        ) {

            return false;

        }

        if (

            typeof alert.minimumScore ===

            "number" &&

            result.score <

            alert.minimumScore

        ) {

            return false;

        }

        return true;

    }

    /* ======================================================
       NOTIFY
    ====================================================== */

    notify(event) {

        this.notificationManager?.notify?.({

            title:

                "Scanner Alert",

            message:

                `${event.symbol} matched ${event.rule}`,

            type:

                "info"

        });

        this.eventBus?.emit(

            "scanner:alert:trigger",

            event

        );

    }

    /* ======================================================
       STATUS
    ====================================================== */

    count() {

        return this.alerts.length;

    }

    setEnabled(enabled) {

        this.enabled = !!enabled;

    }

}

window.ScannerAlerts = ScannerAlerts;