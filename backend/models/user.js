const mongoose = require("mongoose");


//Schema
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, "First name is required."],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, "Last name is required."],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required."],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address."]
    },
    // Stores the bcrypt hash, never the plain password
    password: {
        type: String,
        required: [true, "Password is required."]
    }
});


//Model
module.exports = mongoose.model("User", userSchema);
