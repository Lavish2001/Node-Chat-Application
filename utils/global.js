let path = require("path");

// Get Base Directory
global.baseDir = () => {
    return path.join(__dirname, "../");
};
ret
// Get Base File
global.baseFile = (filename) => {
    return baseDir() + filename;
};

// Get Controller
global.controller = (c) => {
    let Controller = require(baseFile("app/controllers/" + c));
    let instance = new Controller;
    return instance;
};

// Fump And Die
global.dd = (...data) => {
    console.log(...data)
    process.exit(0);
};

// Get Config Variables
global.getConfig = (name) => {
    return require(baseFile("config/" + name));
};

// Get Models
global.model = (path = 'index') => {
    return require(baseFile("app/models/" + path));
};

// Get Helpers
global.helper = (path = 'index') => {
    return require(baseFile("utils/" + path));
};

// Get Middlewares
global.middleware = (m) => {
    return require(baseFile("app/middlewares/" + m));
};

// API Success
global.apiSuccess = (res, status, message, data) => {
    return res.status(status).json({ succcess: true, message, data });
};

// API Error
global.apiError = (res, status = 500, message = "Something went wrong!") => {
    return res.status(status).json({ succcess: false, message });
};