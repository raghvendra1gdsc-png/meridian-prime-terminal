/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Auth Manager

   Handles:
   - User registration
   - Login/logout
   - Authentication
   - Authorization
========================================================== */

"use strict";


class AuthManager {


    constructor(options = {}) {


        this.sessionManager =

            options.sessionManager ?? null;



        this.users = new Map();


    }



    /* ======================================================
       REGISTER USER
    ====================================================== */


    register(options = {}) {


        const user =

            new User(

                options

            );



        if (

            this.users.has(

                user.username

            )

        ) {


            throw new Error(

                "Username already exists."

            );


        }



        this.users.set(

            user.username,

            user

        );



        return user;


    }



    /* ======================================================
       FIND USER
    ====================================================== */


    findUser(username) {


        return (

            this.users.get(

                username

            )

            ??

            null

        );


    }



    /* ======================================================
       LOGIN
    ====================================================== */


    login(

        username,

        passwordHash

    ) {


        const user =

            this.findUser(

                username

            );



        if (!user) {


            throw new Error(

                "User not found."

            );


        }



        if (

            !user.isActive()

        ) {


            throw new Error(

                "Account inactive."

            );


        }



        if (

            !user.verifyPasswordHash(

                passwordHash

            )

        ) {


            throw new Error(

                "Invalid credentials."

            );


        }



        if (

            !this.sessionManager

        ) {


            throw new Error(

                "Session manager missing."

            );


        }



        return this.sessionManager.create(

            user

        );


    }



    /* ======================================================
       LOGOUT
    ====================================================== */


    logout(token) {


        if (

            !this.sessionManager

        ) {


            return false;


        }



        return this.sessionManager.destroy(

            token

        );


    }



    /* ======================================================
       AUTHENTICATE SESSION
    ====================================================== */


    authenticate(token) {


        if (

            !this.sessionManager

        ) {


            return null;


        }



        const session =

            this.sessionManager.get(

                token

            );



        if (!session) {


            return null;


        }



        return this.findUser(

            session.username

        );


    }



    /* ======================================================
       PERMISSION CHECK
    ====================================================== */


    hasPermission(

        user,

        permission

    ) {


        if (!user) {


            return false;


        }



        if (

            user.hasPermission(

                permission

            )

        ) {


            return true;


        }



        return Permission.hasRolePermission(

            user.role,

            permission

        );


    }



    /* ======================================================
       DELETE USER
    ====================================================== */


    removeUser(username) {


        return this.users.delete(

            username

        );


    }



    /* ======================================================
       LIST USERS
    ====================================================== */


    getUsers() {


        return Array.from(

            this.users.values()

        )

        .map(

            user =>

                user.serialize()

        );


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.users.clear();


    }


}


window.AuthManager = AuthManager;
