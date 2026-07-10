/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Session Manager

   Handles:
   - User sessions
   - Token generation
   - Expiration
   - Session lifecycle
========================================================== */

"use strict";


class SessionManager {


    constructor(options = {}) {


        this.sessions = new Map();


        this.expiryTime =

            options.expiryTime ??

            3600000; // 1 hour



    }



    /* ======================================================
       CREATE SESSION
    ====================================================== */


    create(user) {


        if (!user) {


            throw new Error(

                "User required."

            );


        }



        const token =

            this.generateToken();



        const session = {


            token,


            userId:

                user.id,


            username:

                user.username,


            createdAt:

                Date.now(),


            expiresAt:

                Date.now()

                +

                this.expiryTime,


            active:

                true



        };



        this.sessions.set(

            token,

            session

        );



        user.updateLoginTime();



        return session;


    }



    /* ======================================================
       VALIDATE SESSION
    ====================================================== */


    validate(token) {


        const session =

            this.sessions.get(

                token

            );



        if (!session) {


            return false;


        }



        if (

            Date.now() >

            session.expiresAt

        ) {


            this.destroy(

                token

            );


            return false;


        }



        return session.active;


    }



    /* ======================================================
       GET SESSION
    ====================================================== */


    get(token) {


        if (

            !this.validate(

                token

            )

        ) {


            return null;


        }



        return this.sessions.get(

            token

        );


    }



    /* ======================================================
       DESTROY SESSION
    ====================================================== */


    destroy(token) {


        return this.sessions.delete(

            token

        );


    }



    /* ======================================================
       LOGOUT USER
    ====================================================== */


    logoutUser(userId) {


        for (

            const [

                token,

                session

            ]

            of this.sessions

        ) {


            if (

                session.userId === userId

            ) {


                this.sessions.delete(

                    token

                );


            }


        }


    }



    /* ======================================================
       ACTIVE SESSIONS
    ====================================================== */


    getActiveSessions() {


        return Array.from(

            this.sessions.values()

        )

        .filter(

            session =>

                this.validate(

                    session.token

                )

        );


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.sessions.clear();


    }



    /* ======================================================
       TOKEN GENERATOR
    ====================================================== */


    generateToken() {


        return (

            "SESSION_"

            +

            Date.now()

            +

            "_"

            +

            Math.random()

                .toString(36)

                .substring(2)

        );


    }


}


window.SessionManager = SessionManager;