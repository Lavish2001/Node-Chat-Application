let mongoose = require("mongoose");
let { Schema } = mongoose;

let bcrypt = require("bcrypt");

let userSchema = new Schema(
    {
        firstName: String,
        lastName: String,
        email: {
            type: String,
            required: [true, "Email is required"]
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            select: false
        }
    }, { timestamps: true }
);

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.pre("save", async function () {
    let salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

module.exports = mongoose.model("User", userSchema);