let mongoose = require("mongoose");
let fs = require("fs");
const path = require("path");
let env = process.env.NODE_ENV || "development";
let { username, password, cluster, database } = getConfig("database")["mongodb"][env];

let connectDB = async () => {
    try {
        await mongoose.connect(`mongodb+srv://${username}:${password}@${cluster}/${database}`);
        return console.log("Connected To MongoDB Database Successfully");
    } catch (error) {
        return console.log(`Failed To Connect MongoDB Database: ${error.message}`);
    }
};

connectDB();

let models = {};

fs.readdirSync(__dirname).filter((item) => item.endsWith('.js') && item.split(".")[0] !== 'index')
.forEach(file => {
    let model = require(path.join(__dirname, file));
    models[model.modelName] = model;
});

module.exports = models;
