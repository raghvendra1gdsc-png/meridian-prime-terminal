/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification History
========================================================== */

"use strict";

class NotificationHistory {

    constructor(storageKey = "jpmc-notification-history") {

        this.storageKey = storageKey;

        this.maxItems = 1000;

        this.history = [];

        this.load();

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        eventBus.on(

            "notification:new",

            notification => {

                this.add(notification);

            }

        );

    }

    /* ======================================================
       ADD
    ====================================================== */

    add(notification) {

        this.history.unshift({

            ...notification

        });

        if (

            this.history.length >

            this.maxItems

        ) {

            this.history.pop();

        }

        this.save();

    }

    /* ======================================================
       GET ALL
    ====================================================== */

    getAll() {

        return [...this.history];

    }

    /* ======================================================
       FILTER TYPE
    ====================================================== */

    byType(type) {

        return this.history.filter(

            item => item.type === type

        );

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    search(query) {

        if (!query) {

            return this.getAll();

        }

        query = query.toLowerCase();

        return this.history.filter(item =>

            (item.title || "")

                .toLowerCase()

                .includes(query)

            ||

            (item.message || "")

                .toLowerCase()

                .includes(query)

        );

    }

    /* ======================================================
       DATE RANGE
    ====================================================== */

    between(start, end) {

        return this.history.filter(item => {

            return (

                item.timestamp >= start &&

                item.timestamp <= end

            );

        });

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        this.history = this.history.filter(

            item => item.id !== id

        );

        this.save();

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.history = [];

        this.save();

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    export() {

        return JSON.stringify(

            this.history,

            null,

            2

        );

    }

    /* ======================================================
       SAVE
    ====================================================== */

    save() {

        try {

            localStorage.setItem(

                this.storageKey,

                JSON.stringify(

                    this.history

                )

            );

        }

        catch (e) {

            logger.error(e);

        }

    }

    /* ======================================================
       LOAD
    ====================================================== */

    load() {

        try {

            const data =

                localStorage.getItem(

                    this.storageKey

                );

            if (data) {

                this.history =

                    JSON.parse(data);

            }

        }

        catch (e) {

            logger.error(e);

        }

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            total:

                this.history.length,

            success:

                this.byType(

                    "success"

                ).length,

            warning:

                this.byType(

                    "warning"

                ).length,

            error:

                this.byType(

                    "error"

                ).length,

            info:

                this.byType(

                    "info"

                ).length

        };

    }

}

window.NotificationHistory = NotificationHistory;