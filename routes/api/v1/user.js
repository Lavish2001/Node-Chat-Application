const express = require("express");
const router = express.Router();
let user = controller("user");
let auth = middleware("auth");


// ----- User API Routes ----- //

router.post("/signup", (req, res) => {
    return user.signup(req, res);
});

router.post("/login", (req, res) => {
    return user.login(req, res);
});

router.post("/me", auth, (req, res) => {
    return user.me(req, res);
});


module.exports = router;