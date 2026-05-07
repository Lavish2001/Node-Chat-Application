let express = require("express");
let router = express.Router();
let user = require("./user");
let chat = require("./chat");
let message = require("./message");


// ----- Merge V1 APIs Routes ----- //


router.use("/user", user);
router.use("/chat", chat);
router.use("/message", message);


module.exports = router;