const mongoose = require("mongoose");


//Schema
const courseSchema = new mongoose.Schema({
    // The student (user) who owns this course
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required."]
    },
    courseCode: {
        type: String,
        required: [true, "Course code is required."],
        uppercase: true,
        trim: true
    },
    title: {
        type: String,
        required: [true, "Course title is required."],
        trim: true
    },
    instructor: {
        type: String,
        required: [true, "Instructor is required."],
        trim: true
    },
    semester: {
        type: String,
        required: [true, "Semester is required (e.g., Fall 2025)."],
        trim: true
    },
    credits: {
        type: Number,
        required: [true, "Credits are required."],
        min: [1, "Credits must be at least 1."]
    },
    grade: {
        type: Number,
        default: null,
        min: [0, "Grade cannot be less than 0."],
        max: [4, "Grade cannot exceed 4.0."]
    },
    status: {
        type: String,
        enum: ["Enrolled", "Completed", "Dropped"],
        default: "Enrolled"
    },
    isArchived: {
        type: Boolean,
        default: false
    }
});


//Model
module.exports = mongoose.model("Course", courseSchema);
