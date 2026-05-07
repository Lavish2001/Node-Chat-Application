let chat = require('./chat');

module.exports = function(io) {
    chat(io.of("/chat"))
};