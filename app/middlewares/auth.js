let { verifyJWT } = helper();

module.exports = async (req, res, next) => {
    try {
        let { authorization } = req.headers;
        if (authorization && authorization.startsWith("Bearer")) {
            let token = authorization.split(" ")[1];
            req.user = await verifyJWT(token);
            return next();
        };

        return apiError(res, 400, "Unauthorized user or invalid token");
    } catch (err) {
        return apiError(res, 400, "Unauthorized user or invalid token");
    };
};