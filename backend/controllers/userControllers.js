const bcrypt = require("bcryptjs");
const User = require("../models/user.js");
const auth = require("../auth.js");


// Checks that a value is a non-empty string
const isFilled = (value) => typeof value === "string" && value.trim() !== "";


// 1. Register User (Sign Up)
module.exports.registerUser = (reqBody = {}) => {
    if (!isFilled(reqBody.firstName) || !isFilled(reqBody.lastName) ||
        !isFilled(reqBody.email) || !isFilled(reqBody.password)) {
        return Promise.resolve({
            code: 400,
            message: "First name, last name, email, and password are required."
        });
    }
    if (reqBody.password.length < 8) {
        return Promise.resolve({
            code: 400,
            message: "Password must be at least 8 characters."
        });
    }


    let email = reqBody.email.trim().toLowerCase();

    return User.findOne({ email: email })
    .then((result) => {
        if (result) {
            return {
                code: 409,
                message: "This email is already registered."
            };
        }


        // Encrypt the password before saving (10 salt rounds)
        return bcrypt.hash(reqBody.password, 10).then((hashedPassword) => {
            let newUser = new User({
                firstName: reqBody.firstName,
                lastName: reqBody.lastName,
                email: email,
                password: hashedPassword
            });

            return newUser.save().then((savedUser) => {
                return {
                    code: 201,
                    message: `Welcome, ${savedUser.firstName}! Your account has been created.`,
                    data: {
                        id: savedUser._id,
                        firstName: savedUser.firstName,
                        lastName: savedUser.lastName,
                        email: savedUser.email
                    }
                };
            });
        });
    })
    .catch((err) => {
        if (err.code === 11000) {
            return {
                code: 409,
                message: "This email is already registered."
            };
        }
        return {
            code: 400,
            message: "There is a problem while registering.",
            error: err.message
        };
    });
};


// 2. Login User (Sign In)
module.exports.loginUser = (reqBody = {}) => {
    if (!isFilled(reqBody.email) || !isFilled(reqBody.password)) {
        return Promise.resolve({
            code: 400,
            message: "Email and password are required."
        });
    }


    return User.findOne({ email: reqBody.email.trim().toLowerCase() })
    .then((user) => {
        // Same message for a wrong email or a wrong password, so nobody can guess which emails exist
        if (!user) {
            return {
                code: 401,
                message: "Incorrect email or password."
            };
        }


        return bcrypt.compare(reqBody.password, user.password).then((isMatch) => {
            if (!isMatch) {
                return {
                    code: 401,
                    message: "Incorrect email or password."
                };
            }
            return {
                code: 200,
                message: `Sign in successful! Welcome back, ${user.firstName}.`,
                accessToken: auth.createAccessToken(user)
            };
        });
    })
    .catch((err) => {
        return {
            code: 500,
            message: "There is a problem while signing in."
        };
    });
};


// 3. Get User Profile (signed-in user only, password is never sent)
module.exports.getProfile = (userId) => {
    return User.findById(userId).select("-password")
    .then((result) => {
        if (!result) {
            return {
                code: 404,
                message: "User not found."
            };
        }
        return {
            code: 200,
            message: "Getting user profile. Success!",
            data: result
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error retrieving user profile."
        };
    });
};
