/* ==========================================================
   JPMC PORTFOLIO TRACKER
   WebSocket Service
========================================================== */

"use strict";

class WebSocketService {

    constructor() {

        this.connections = new Map();

        this.handlers = new Map();

        this.reconnectAttempts = new Map();

        this.maxReconnectAttempts = 10;

        this.baseReconnectDelay = 1000;

    }

    /* ======================================================
       CONNECT
    ====================================================== */

    connect(name, url) {

        if (this.connections.has(name)) {

            return this.connections.get(name);

        }

        const socket = new WebSocket(url);

        socket.onopen = () => {

            logger.info(`${name} connected`);

            this.reconnectAttempts.set(name, 0);

            eventBus.emit("ws:connected", { name });

        };

        socket.onmessage = event => {

            this.routeMessage(name, event.data);

        };

        socket.onerror = error => {

            logger.error(`${name} socket error`, error);

        };

        socket.onclose = () => {

            logger.warn(`${name} disconnected`);

            eventBus.emit("ws:disconnected", { name });

            this.connections.delete(name);

            this.reconnect(name, url);

        };

        this.connections.set(name, socket);

        return socket;

    }

    /* ======================================================
       RECONNECT
    ====================================================== */

    reconnect(name, url) {

        const attempts =

            (this.reconnectAttempts.get(name) || 0) + 1;

        if (attempts > this.maxReconnectAttempts) {

            logger.error(`${name} reconnect limit reached`);

            return;

        }

        this.reconnectAttempts.set(name, attempts);

        const delay =

            this.baseReconnectDelay *

            Math.pow(2, attempts - 1);

        setTimeout(() => {

            this.connect(name, url);

        }, delay);

    }

    /* ======================================================
       SEND
    ====================================================== */

    send(name, message) {

        const socket = this.connections.get(name);

        if (!socket) return false;

        if (socket.readyState !== WebSocket.OPEN) {

            return false;

        }

        socket.send(JSON.stringify(message));

        return true;

    }

    /* ======================================================
       MESSAGE ROUTING
    ====================================================== */

    on(name, callback) {

        if (!this.handlers.has(name)) {

            this.handlers.set(name, new Set());

        }

        this.handlers.get(name).add(callback);

    }

    off(name, callback) {

        if (!this.handlers.has(name)) return;

        this.handlers.get(name).delete(callback);

    }

    routeMessage(name, raw) {

        let message = raw;

        try {

            message = JSON.parse(raw);

        } catch {}

        const handlers = this.handlers.get(name);

        if (!handlers) return;

        handlers.forEach(handler => {

            try {

                handler(message);

            }

            catch (error) {

                logger.error("WebSocket handler failed", error);

            }

        });

    }

    /* ======================================================
       DISCONNECT
    ====================================================== */

    disconnect(name) {

        const socket = this.connections.get(name);

        if (!socket) return;

        socket.close();

        this.connections.delete(name);

    }

    disconnectAll() {

        [...this.connections.keys()].forEach(name => {

            this.disconnect(name);

        });

    }

    /* ======================================================
       STATS
    ====================================================== */

    getStats() {

        return {

            connections: this.connections.size,

            handlers: [...this.handlers.values()]
                .reduce((sum, set) => sum + set.size, 0),

            reconnecting:

                [...this.reconnectAttempts.values()]
                    .filter(v => v > 0).length

        };

    }

}

/* ==========================================================
   GLOBAL INSTANCE
========================================================== */

const webSocketService =

    new WebSocketService();

window.WebSocketService =

    WebSocketService;

window.webSocketService =

    webSocketService;