let { Chat } = model();
let { validateSchema, createJWT } = helper();

module.exports = class chatController {

    // Create Chat
    async get(req, res) {

        try {
            let user_id = req.user._id;
            let chats = await Chat.find({ participants: { $in: [user_id] } })
                .populate("participants")
                .populate("lastMessage")
                .sort({ updatedAt: -1 });
            return apiSuccess(res, 200, "User chats fetched succesfully", chats);
        } catch (err) {
            return apiError(res);
        };
    };

    async seen(req, res) {

        let input = req.body;
        let validate = validateSchema(["user_id"], req.body);
        if (validate.error) return apiError(res, 400, validate.message);

        try {
            let chat = await Chat.findOne({ participants: { $all: [req.user._id, input.user_id] } });
            if (!chat) return apiError(res, 400, "Chat Not Found");
            chat = await Chat.findByIdAndUpdate(chat._id,
                {
                    $set: { [`unreadCount.${req.user._id}`]: 0 },
                },
                { returnDocument: 'after' }
            )
                .populate("lastMessage")
                .populate("participants");

            return apiSuccess(res, 200, "Chats seen succesfully", chat);
        } catch (err) {
            return apiError(res);
        };
    };

};