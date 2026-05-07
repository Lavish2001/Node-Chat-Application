let { User } = model();
let { validateSchema, createJWT } = helper();

module.exports = class userController {

    // User Signup
    async signup(req, res) {

        let input = req.body;
        let validate = validateSchema(["firstName", "lastName", "email", "password"], req.body);
        if(validate.error) return apiError(res, 400, validate.message);

        try {
            let user = await User.findOne({ email: input.email });
            if(user) return apiError(res, 400, "Email aleady exists");
            
            user = await User.create(input);
            let token = await createJWT({ _id: user._id, firstName: user.firstName, lastName: user.lastName });
            return apiSuccess(res, 201, "User created succesfully", token);
        } catch (err) {
            return apiError(res);
        };
    };

    // User Login
    async login(req, res) {

        let input = req.body;
        let validate = validateSchema(["email", "password"], input);
        if(validate.error) return apiError(res, 400, validate.message);

        try {

            let user = await User.findOne({ email: input.email }).select("+password");
            if(!user) return apiError(res, 400, "Invalid email");

            let validatePassword = await user.comparePassword(input.password);
            if(!validatePassword) return apiError(res, 400, "Invalid password");

            let token = await createJWT({ _id: user._id, firstName: user.firstName, lastName: user.lastName });
            return apiSuccess(res, 200, "User logged in successfully", token);
        } catch (err) {
            return apiError(res);
        };
    };

    // User details
    async me(req, res) {
        try {

            let _id = req.user._id;
            let user = await User.findById(_id);

            if(!user) return apiError(res, 400, "User not found or token is expired");
            return apiSuccess(res, 200, "User data fetched successfully", user);
        } catch (err) {
            return apiError(res);
        };
    };

};