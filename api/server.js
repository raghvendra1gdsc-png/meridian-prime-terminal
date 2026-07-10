/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Backend Server

   Handles:
   - Express server
   - Static assets
   - REST APIs
   - WebSocket server
   - Health monitoring
========================================================== */

"use strict";

const path = require("path");
const http = require("http");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const WebSocket = require("ws");

dotenv.config();

const app = express();

const server = http.createServer(app);

const wss = new WebSocket.Server({
    server
});

const PORT =
    process.env.PORT || 3000;


/* ==========================================================
   MIDDLEWARE
========================================================== */

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use(morgan("dev"));


/* ==========================================================
   STATIC FILES
========================================================== */

app.use(

    express.static(

        path.join(__dirname, "..")

    )

);


/* ==========================================================
   REST ENDPOINTS
========================================================== */

app.get(

    "/api/health",

    (req, res) => {

        res.json({

            success: true,

            service: "JPMC Portfolio Tracker",

            status: "ONLINE",

            timestamp: Date.now(),

            websocketClients:

                wss.clients.size

        });

    }

);


app.get(

    "/api/version",

    (req, res) => {

        res.json({

            version: "1.0.0"

        });

    }

);


/* ==========================================================
   INDEX
========================================================== */

app.get(

    "*",

    (req, res) => {

        res.sendFile(

            path.join(

                __dirname,

                "..",

                "index.html"

            )

        );

    }

);


/* ==========================================================
   WEBSOCKET
========================================================== */

wss.on(

    "connection",

    socket => {

        console.log("Client connected.");


        socket.send(

            JSON.stringify({

                type: "CONNECTED",

                timestamp: Date.now()

            })

        );


        socket.on(

            "message",

            message => {

                console.log(

                    "WS:",

                    message.toString()

                );

            }

        );


        socket.on(

            "close",

            () => {

                console.log(

                    "Client disconnected."

                );

            }

        );

    }

);


/* ==========================================================
   BROADCAST
========================================================== */

function broadcast(type, payload = {}) {

    const message = JSON.stringify({

        type,

        timestamp: Date.now(),

        payload

    });


    wss.clients.forEach(client => {

        if (

            client.readyState ===

            WebSocket.OPEN

        ) {

            client.send(message);

        }

    });

}


/* ==========================================================
   SERVER
========================================================== */

server.listen(

    PORT,

    () => {

        console.log("");

        console.log("===================================");

        console.log(" JPMC Portfolio Tracker");

        console.log("===================================");

        console.log(`Server : http://localhost:${PORT}`);

        console.log(`WebSocket : ws://localhost:${PORT}`);

        console.log("===================================");

    }

);


/* ==========================================================
   EXPORTS
========================================================== */

module.exports = {

    app,

    server,

    wss,

    broadcast

};