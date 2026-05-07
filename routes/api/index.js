const express = require("express");
const router = express.Router();
let v1 = require('./v1');


// ----- Application Routes ----- //


router.use("/v1", v1);


module.exports = router;