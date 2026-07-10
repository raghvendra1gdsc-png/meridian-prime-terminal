/* ==========================================================
   JPMC PORTFOLIO TRACKER
   User Model

   Handles:
   - User identity
   - Roles
   - Account status
   - User metadata
========================================================== */

"use strict";


class User {


    constructor(options = {}) {


        this.id =

            options.id ??

            this.generateId();



        this.username =

            options.username ??

            "";



        this.email =

            options.email ??

            "";



        this.passwordHash =

            options.passwordHash ??

            null;



        this.role =

            options.role ??

            "USER";



        this.status =

            options.status ??

            "ACTIVE";



        this.permissions =

            options.permissions ??

            [];



        this.createdAt =

            options.createdAt ??

            Date.now();



        this.lastLogin =

            options.lastLogin ??

            null;



    }



    /* ======================================================
       ROLES
    ====================================================== */


    static ADMIN() {


        return "ADMIN";


    }



    static USER() {


        return "USER";


    }



    static ANALYST() {


        return "ANALYST";


    }



    /* ======================================================
       ACCOUNT STATUS
    ====================================================== */


    activate() {


        this.status = "ACTIVE";


    }



    deactivate() {


        this.status = "INACTIVE";


    }



    isActive() {


        return this.status === "ACTIVE";


    }



    /* ======================================================
       PERMISSIONS
    ====================================================== */


    addPermission(permission) {


        if (

            !this.permissions.includes(

                permission

            )

        ) {


            this.permissions.push(

                permission

            );


        }


    }



    removePermission(permission) {


        this.permissions =

            this.permissions.filter(

                item =>

                    item !== permission

            );


    }



    hasPermission(permission) {


        return this.permissions.includes(

            permission

        );


    }



    /* ======================================================
       LOGIN TRACKING
    ====================================================== */


    updateLoginTime() {


        this.lastLogin =

            Date.now();


    }



    /* ======================================================
       PASSWORD
    ====================================================== */


    setPasswordHash(hash) {


        this.passwordHash = hash;


    }



    verifyPasswordHash(hash) {


        return (

            this.passwordHash === hash

        );


    }



    /* ======================================================
       SERIALIZATION
    ====================================================== */


    serialize() {


        return {


            id:

                this.id,


            username:

                this.username,


            email:

                this.email,


            role:

                this.role,


            status:

                this.status,


            permissions:

                this.permissions,


            createdAt:

                this.createdAt,


            lastLogin:

                this.lastLogin



        };


    }



    /* ======================================================
       ID GENERATOR
    ====================================================== */


    generateId() {


        return (

            "USER_" +

            Date.now()

            +

            "_"

            +

            Math.floor(

                Math.random()

                *

                100000

            )

        );


    }


}


window.User = User;