const express = require("express");
const router = express.Router();


// ----- Web Routes ----- //


router.get("/", (req, res) => {
    return res.redirect("/pages/index.html")
});


module.exports = router;