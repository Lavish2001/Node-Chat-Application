let { verifyJWT } = helper();
let onlineUsers = new Map();

module.exports = async function (namespace) {
    namespace.on('connection', async (socket) => {

        let token = socket.handshake.auth.token;
        let { _id, firstName, lastName } = await verifyJWT(token);

        // get all online users
        let users = [...onlineUsers.values()];
        console.log(`${firstName} ${lastName} connected on chat with SOCKET ID : ${socket.id} and USER ID : ${_id}`);

        // Join own room for notifications
        socket.join(_id);

        // send full online users list to the newly connected user
        socket.emit("online-users", users);

        // notify other users that someone joined
        onlineUsers.set(_id, { _id, firstName, lastName });
        socket.broadcast.emit("user-joined", { _id, firstName, lastName });

        // get user message in private chat
        socket.on("send-message", (data) => {
            let participant = data.chat.participants.find((item) => item._id !== _id);
            let user = onlineUsers.get(participant._id);

            if (user) socket.to(participant._id).emit("receive-message", data);
        });

        // Filter Online Chat
        socket.on("send-chat", (data) => {
            let online = data.map((chat) => chat.participants.find((item) => item._id !== _id)._id)
                .filter((id) => onlineUsers.has(id));

            socket.emit("get-online-chat", online);
        });

        socket.on("typing", (current) => {
            if (onlineUsers.get(current)) socket.to(current).emit("start-typing", _id);
        });

        socket.on("stop-typing", (current) => {
            if (onlineUsers.get(current)) socket.to(current).emit("typing-end", _id);
        });

        // Disconnect Event
        socket.on("disconnect", () => {
            onlineUsers.delete(_id);
            namespace.emit("user-left", _id);
        });
    });
};