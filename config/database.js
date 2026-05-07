module.exports = {
    mongodb: {
        development: {
            username: process.env.MONGO_USERNAME || "",
            password: process.env.MONGO_PASSWORD || "",
            cluster: process.env.MONGO_CLUSTER || "",
            database: process.env.MONGO_DATABASE || ""
        }
    }
};