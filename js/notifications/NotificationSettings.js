/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification Settings
========================================================== */

"use strict";

class NotificationSettings {

    constructor(storageKey = "jpmc-notification-settings") {

        this.storageKey = storageKey;

        this.settings = {

            enabled: true,

            sounds: true,

            desktop: false,

            autoDismiss: true,

            duration: 5000,

            quietHours: {

                enabled: false,

                start: "22:00",

                end: "07:00"

            },

            types: {

                success: true,

                info: true,

                warning: true,

                error: true

            }

        };

        this.load();

    }

    /* ======================================================
       GET
    ====================================================== */

    get(key) {

        return this.settings[key];

    }

    /* ======================================================
       SET
    ====================================================== */

    set(key, value) {

        this.settings[key] = value;

        this.save();

        eventBus.emit(

            "notification:settings-changed",

            {

                key,

                value

            }

        );

    }

    /* ======================================================
       ENABLE TYPE
    ====================================================== */

    enableType(type) {

        if (

            this.settings.types.hasOwnProperty(type)

        ) {

            this.settings.types[type] = true;

            this.save();

        }

    }

    /* ======================================================
       DISABLE TYPE
    ====================================================== */

    disableType(type) {

        if (

            this.settings.types.hasOwnProperty(type)

        ) {

            this.settings.types[type] = false;

            this.save();

        }

    }

    /* ======================================================
       TYPE ENABLED
    ====================================================== */

    isTypeEnabled(type) {

        return !!this.settings.types[type];

    }

    /* ======================================================
       QUIET HOURS
    ====================================================== */

    inQuietHours() {

        if (

            !this.settings.quietHours.enabled

        ) {

            return false;

        }

        const now = new Date();

        const current =

            now.getHours() * 60 +

            now.getMinutes();

        const start =

            this.toMinutes(

                this.settings.quietHours.start

            );

        const end =

            this.toMinutes(

                this.settings.quietHours.end

            );

        if (start <= end) {

            return (

                current >= start &&

                current <= end

            );

        }

        return (

            current >= start ||

            current <= end

        );

    }

    /* ======================================================
       TO MINUTES
    ====================================================== */

    toMinutes(time) {

        const [

            hours,

            minutes

        ] = time

            .split(":")

            .map(Number);

        return (

            hours * 60 +

            minutes

        );

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        localStorage.removeItem(

            this.storageKey

        );

        location.reload();

    }

    /* ======================================================
       SAVE
    ====================================================== */

    save() {

        try {

            localStorage.setItem(

                this.storageKey,

                JSON.stringify(

                    this.settings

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

            const saved =

                localStorage.getItem(

                    this.storageKey

                );

            if (!saved) {

                return;

            }

            Object.assign(

                this.settings,

                JSON.parse(saved)

            );

        }

        catch (e) {

            logger.error(e);

        }

    }

}

window.NotificationSettings = NotificationSettings;