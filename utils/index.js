let joi = require("joi");
let jwt = require("jsonwebtoken");
let { jwt_secret } = getConfig("app");

let validateSchema = (keys, body) => {
    let schema = {};

    for (let key of keys) {
        schema[key] = joi.string().required().messages({
            "string.base": `${key} shuold be a string`,
            "string.empty": `${key} shuold not be empty`,
            "any.required": `${key} shuold be required`
        })
    };
    
    let validate = joi.object(schema).validate(body);
    if (validate.error) return { error: true, message: validate.error.details[0].message };
    return { error: false };
};

let createJWT = async (data) => {
    let token = await jwt.sign(data, jwt_secret, { expiresIn: '7d' });
    return token;
};

let verifyJWT = async (token) => {
    let data = await jwt.verify(token, jwt_secret);
    return data;
};


module.exports = {
    validateSchema,
    createJWT,
    verifyJWT
};