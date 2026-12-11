const express = require("express");
const router = express.Router();
const userControllers = require("../controllers/userControllers.js");
const auth = require("../auth.js");


// Sign Up
router.post("/register", (req, res) => {
    userControllers.registerUser(req.body).then((result) => res.send(result));
});


// Sign In
router.post("/login", (req, res) => {
    userControllers.loginUser(req.body).then((result) => res.send(result));
});


// User Profile (requires a token)
router.get("/details", auth.verify, (req, res) => {
    userControllers.getProfile(req.user.id).then((result) => res.send(result));
});


module.exports = router;
