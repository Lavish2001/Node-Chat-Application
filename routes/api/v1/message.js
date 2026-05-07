const express = require("express");
const router = express.Router();
let message = controller("message");
let auth = middleware("auth");


// ----- Chat API Routes ----- //

router.post("/create", auth, (req, res) => {
    return message.create(req, res);
});

router.post("/get", auth, (req, res) => {
    return message.get(req, res);
});


module.exports = router;