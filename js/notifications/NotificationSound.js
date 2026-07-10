/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Notification Sound Manager
========================================================== */

"use strict";

class NotificationSound {

    constructor(settings = null) {

        this.settings = settings;

        this.enabled = true;

        this.volume = 0.6;

        this.sounds = new Map();

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.loadDefaultSounds();

        eventBus.on(

            "notification:new",

            notification => {

                this.play(notification.type);

            }

        );

    }

    /* ======================================================
       LOAD DEFAULT SOUNDS
    ====================================================== */

    loadDefaultSounds() {

        this.register(

            "success",

            "assets/sounds/success.mp3"

        );

        this.register(

            "info",

            "assets/sounds/info.mp3"

        );

        this.register(

            "warning",

            "assets/sounds/warning.mp3"

        );

        this.register(

            "error",

            "assets/sounds/error.mp3"

        );

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(type, path) {

        this.sounds.set(type, path);

    }

    /* ======================================================
       PLAY
    ====================================================== */

    play(type = "info") {

        if (!this.enabled) {

            return;

        }

        if (

            this.settings &&

            !this.settings.get("sounds")

        ) {

            return;

        }

        const source =

            this.sounds.get(type);

        if (!source) {

            return;

        }

        try {

            const audio = new Audio(source);

            audio.volume = this.volume;

            audio.play().catch(() => {});

        }

        catch (e) {

            logger.error(e);

        }

    }

    /* ======================================================
       ENABLE
    ====================================================== */

    enable() {

        this.enabled = true;

    }

    /* ======================================================
       DISABLE
    ====================================================== */

    disable() {

        this.enabled = false;

    }

    /* ======================================================
       TOGGLE
    ====================================================== */

    toggle() {

        this.enabled = !this.enabled;

    }

    /* ======================================================
       SET VOLUME
    ====================================================== */

    setVolume(volume) {

        this.volume = Math.max(

            0,

            Math.min(1, volume)

        );

    }

    /* ======================================================
       GET VOLUME
    ====================================================== */

    getVolume() {

        return this.volume;

    }

    /* ======================================================
       LIST SOUNDS
    ====================================================== */

    list() {

        return [...this.sounds.keys()];

    }

}
window.NotificationSound = NotificationSound;