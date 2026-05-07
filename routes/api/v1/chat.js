const express = require("express");
const router = express.Router();
let chat = controller("chat");
let auth = middleware("auth");


// ----- Chat API Routes ----- //

router.post("/get", auth, (req, res) => {
    return chat.get(req, res);
});

router.post("/seen", auth, (req, res) => {
    return chat.seen(req, res);
});


module.exports = router;

/*
server/

├── src/
│
│   ├── config/
│   │   ├── db.js
│   │   ├── env.js
│   │   └── logger.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── session.controller.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── session.routes.js
│   │   └── index.js
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   └── session.model.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── validation.middleware.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   └── report.service.js
│   │
│   ├── helpers/
│   │   ├── hash.helper.js
│   │   ├── jwt.helper.js
│   │   └── response.helper.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   └── session.validator.js
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   └── date.util.js
│   │
│   ├── app.js
│   │
│   └── sockets/
│       └── socket.js
│
├── uploads/
│
├── logs/
│
├── tests/
│
├── .env
├── .gitignore
├── package.json
├── server.js
└── README.md
*/