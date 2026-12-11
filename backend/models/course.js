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
        required: [true, "Semester is required (e.g., 1st Semester - 2025)."],
        trim: true
    },
    units: {
        type: Number,
        required: [true, "Units are required."],
        min: [1, "Units must be at least 1."]
    },
    // Percentage grade; converted to the 4.0 scale when computing the GPA
    grade: {
        type: Number,
        default: null,
        min: [60, "Grade cannot be less than 60."],
        max: [100, "Grade cannot exceed 100."]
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
