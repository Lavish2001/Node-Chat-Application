let mongoose = require("mongoose");
let { Schema } = mongoose;

let messageSchema = new Schema(
    {
        chatId: {
            type: Schema.Types.ObjectId,
            ref: 'Chat'
        },
        sender: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        text: {
            type: String,
            required: true
        },
        deletedFor: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User'
            }
        ]
    }, { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);