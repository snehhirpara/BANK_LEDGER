const express = require("express");
const authController = require("../controllers/auth.controller")


const router = express.Router()

// post API ==> /api/auth/register
router.post("/register",authController.userRegisterController);

//post API ==> /api/auth/login
router.post("/login",authController.userLoginController);

//post API ==> /api/auth/logout
router.post("/logout",authController.userLogoutController);


module.exports = router;