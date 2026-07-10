/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Bookmarks
========================================================== */

"use strict";

class NewsBookmarks {

    constructor(storageKey = "jpmc-news-bookmarks") {

        this.storageKey = storageKey;

        this.bookmarks = new Map();

        this.load();

    }

    /* ======================================================
       ADD
    ====================================================== */

    add(article, options = {}) {

        if (!article || !article.id) {

            return false;

        }

        this.bookmarks.set(article.id, {

            article,

            addedAt: Date.now(),

            tags: options.tags || [],

            notes: options.notes || "",

            folder: options.folder || "Default"

        });

        this.save();

        eventBus.emit(

            "news:bookmark-added",

            article

        );

        return true;

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(articleId) {

        const removed =

            this.bookmarks.delete(articleId);

        if (removed) {

            this.save();

            eventBus.emit(

                "news:bookmark-removed",

                articleId

            );

        }

        return removed;

    }

    /* ======================================================
       EXISTS
    ====================================================== */

    has(articleId) {

        return this.bookmarks.has(articleId);

    }

    /* ======================================================
       GET
    ====================================================== */

    get(articleId) {

        return this.bookmarks.get(articleId);

    }

    /* ======================================================
       ALL
    ====================================================== */

    getAll() {

        return Array.from(

            this.bookmarks.values()

        );

    }

    /* ======================================================
       BY FOLDER
    ====================================================== */

    getByFolder(folder) {

        return this.getAll().filter(

            item =>

                item.folder === folder

        );

    }

    /* ======================================================
       BY TAG
    ====================================================== */

    getByTag(tag) {

        return this.getAll().filter(

            item =>

                item.tags.includes(tag)

        );

    }

    /* ======================================================
       UPDATE NOTES
    ====================================================== */

    updateNotes(articleId, notes) {

        const item =

            this.bookmarks.get(articleId);

        if (!item) {

            return false;

        }

        item.notes = notes;

        this.save();

        return true;

    }

    /* ======================================================
       UPDATE TAGS
    ====================================================== */

    updateTags(articleId, tags) {

        const item =

            this.bookmarks.get(articleId);

        if (!item) {

            return false;

        }

        item.tags = tags;

        this.save();

        return true;

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.bookmarks.clear();

        this.save();

    }

    /* ======================================================
       SAVE
    ====================================================== */

    save() {

        try {

            localStorage.setItem(

                this.storageKey,

                JSON.stringify(

                    Array.from(

                        this.bookmarks.entries()

                    )

                )

            );

        } catch (e) {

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

            this.bookmarks =

                new Map(

                    JSON.parse(saved)

                );

        }

        catch (e) {

            logger.error(e);

        }

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        const folders =

            new Set();

        const tags =

            new Set();

        for (

            const item of

            this.bookmarks.values()

        ) {

            folders.add(

                item.folder

            );

            item.tags.forEach(

                tag =>

                    tags.add(tag)

            );

        }

        return {

            bookmarks:

                this.bookmarks.size,

            folders:

                folders.size,

            tags:

                tags.size

        };

    }

}

window.NewsBookmarks = NewsBookmarks;