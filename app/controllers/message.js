let { Chat, Message } = model();
let { validateSchema } = helper();

module.exports = class messageController {

    // Create Message
    async create(req, res) {

        let input = req.body;
        let validate = validateSchema(["to", "message"], req.body);
        if (validate.error) return apiError(res, 400, validate.message);

        try {
            let chat = await Chat.findOne({ participants: { $all: [req.user._id, input.to] } });
            if (!chat) {
                chat = await Chat.create({
                    participants: [req.user._id, input.to],
                    unreadCount: { [input.to]: 0, [req.user._id]: 0 },
                    createdBy: req.user._id
                });
            };

            let message = await Message.create({
                chatId: chat._id,
                sender: req.user._id,
                text: input.message
            });

            chat = await Chat.findByIdAndUpdate(chat._id,
                {
                    lastMessage: message._id,
                    $inc: { [`unreadCount.${input.to}`]: 1 },
                    $set: { [`unreadCount.${req.user._id}`]: 0 },
                    deletedFor: []
                },
                { returnDocument: 'after' }
            )
            .populate("lastMessage")
            .populate("participants");

            return apiSuccess(res, 201, "Message Sent Successfully", { chat, message });
        } catch (err) {
            console.log(err.message);
            return apiError(res);
        };
    };

    // Get Messages by sender and receiver id
    async get(req, res) {

        let input = req.body;
        let validate = validateSchema(["user_id"], req.body);
        if (validate.error) return apiError(res, 400, validate.message);

        try {
            let chat = await Chat.findOne({ participants: { $all: [req.user._id, input.user_id] }, deletedFor: { $nin: [req.user._id] } });
            if (!chat) return apiSuccess(res, 200, "No Mesages Found", []);

            let messages = await Message.find({
                chatId: chat._id,
                deletedFor: { $nin: [req.user._id] }
            });

            return apiSuccess(res, 200, "Messages Fetch Successfully", messages);
        } catch (err) {
            console.log(err.message);
            return apiError(res);
        };
    };

};