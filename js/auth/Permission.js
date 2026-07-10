/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Permission System

   Handles:
   - Roles
   - Permission definitions
   - Access control
========================================================== */

"use strict";


class Permission {


    /* ======================================================
       PERMISSION CONSTANTS
    ====================================================== */


    static VIEW_PORTFOLIO =

        "VIEW_PORTFOLIO";



    static MANAGE_PORTFOLIO =

        "MANAGE_PORTFOLIO";



    static VIEW_MARKET_DATA =

        "VIEW_MARKET_DATA";



    static RUN_SCANNER =

        "RUN_SCANNER";



    static CREATE_STRATEGY =

        "CREATE_STRATEGY";



    static MANAGE_USERS =

        "MANAGE_USERS";



    static SYSTEM_CONFIG =

        "SYSTEM_CONFIG";



    /* ======================================================
       ROLE PERMISSIONS
    ====================================================== */


    static roles = {


        ADMIN: [

            "VIEW_PORTFOLIO",

            "MANAGE_PORTFOLIO",

            "VIEW_MARKET_DATA",

            "RUN_SCANNER",

            "CREATE_STRATEGY",

            "MANAGE_USERS",

            "SYSTEM_CONFIG"

        ],



        ANALYST: [

            "VIEW_PORTFOLIO",

            "VIEW_MARKET_DATA",

            "RUN_SCANNER",

            "CREATE_STRATEGY"

        ],



        USER: [

            "VIEW_PORTFOLIO",

            "VIEW_MARKET_DATA"

        ]


    };



    /* ======================================================
       CHECK ROLE ACCESS
    ====================================================== */


    static hasRolePermission(

        role,

        permission

    ) {


        const permissions =

            this.roles[role];



        if (!permissions) {


            return false;


        }



        return permissions.includes(

            permission

        );


    }



    /* ======================================================
       GET ROLE PERMISSIONS
    ====================================================== */


    static getPermissions(role) {


        return (

            this.roles[role]

            ??

            []

        );


    }



    /* ======================================================
       ADD CUSTOM ROLE
    ====================================================== */


    static addRole(

        role,

        permissions = []

    ) {


        this.roles[role] = permissions;


    }



    /* ======================================================
       REMOVE ROLE
    ====================================================== */


    static removeRole(role) {


        delete this.roles[role];


    }



    /* ======================================================
       LIST ROLES
    ====================================================== */


    static getRoles() {


        return Object.keys(

            this.roles

        );


    }


}


window.Permission = Permission;