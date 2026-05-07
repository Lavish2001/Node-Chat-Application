let mongoose = require("mongoose");
let { Schema } = mongoose;

let chatSchema = new Schema(
    {
        participants: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true
            }
        ],
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        },
        lastMessage: {
            type: Schema.Types.ObjectId,
            ref: 'Message'
        },
        unreadCount: {
            type: Map,
            of: Number,
            default: {}
        },
        seenAt: {
            type: Map,
            of: Date,
            default: {}
        },
        deletedFor: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User'
            }
        ]
    }, { timestamps: true }
);

module.exports = mongoose.model("Chat", chatSchema);