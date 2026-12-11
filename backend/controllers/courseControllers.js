const mongoose = require("mongoose");
const Course = require("../models/course.js");


// 1. Create Course (saved under the signed-in user)
module.exports.createCourse = (userId, reqBody = {}) => {
    // Compare the code the same way it is saved (uppercase, no extra spaces)
    let courseCode = typeof reqBody.courseCode === "string" ? reqBody.courseCode.trim().toUpperCase() : reqBody.courseCode;
    let semester = typeof reqBody.semester === "string" ? reqBody.semester.trim() : reqBody.semester;

    return Course.findOne({ userId: userId, courseCode: courseCode, semester: semester })
    .then((result) => {
        if (result) {
            return {
                code: 200,
                message: "Oops! Duplicate course found for this semester!",
                data: result
            };
        } else {
            let newCourse = new Course({
                userId: userId,
                courseCode: reqBody.courseCode,
                title: reqBody.title,
                instructor: reqBody.instructor,
                semester: reqBody.semester,
                credits: reqBody.credits,
                grade: reqBody.grade,
                status: reqBody.status
            });


            return newCourse.save().then((savedCourse) => {
                return {
                    code: 201,
                    message: `${savedCourse.courseCode} is now added!`,
                    data: savedCourse
                };
            });
        }
    })
    .catch((err) => {
        return {
            code: 400,
            message: "There is a problem while saving the course.",
            error: err.message
        };
    });
};


// 2. Get All Courses (filter by semester and/or status)
module.exports.getAllCourses = (userId, reqQuery) => {
    let filter = { userId: userId };

    if (reqQuery.semester) {
        filter.semester = reqQuery.semester;
    }
    if (reqQuery.status) {
        filter.status = reqQuery.status;
    }

    return Course.find(filter)
    .then((result) => {
        if (!result || result.length === 0) {
            return {
                code: 200,
                message: "There is no course found."
            };
        } else {
            return {
                code: 200,
                message: "Getting all courses. Success!",
                count: result.length,
                data: result
            };
        }
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error fetching courses."
        };
    });
};


// 3. Get Specific Course
module.exports.getSpecificCourse = (userId, courseId) => {
    return Course.findOne({ _id: courseId, userId: userId })
    .then((result) => {
        if (!result) {
            return {
                code: 404,
                message: "Course not found."
            };
        }
        return {
            code: 200,
            message: "Course found successfully!",
            data: result
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error retrieving course."
        };
    });
};


// 4. Update Course (grades or credits)
module.exports.updateCourse = (userId, courseId, reqBody = {}) => {
    // These fields cannot be changed through an update
    let updates = { ...reqBody };
    delete updates._id;
    delete updates.userId;
    delete updates.isArchived;

    return Course.findOne({ _id: courseId, userId: userId })
    .then((result) => {
        if (!result) {
            return {
                code: 404,
                message: "Course not found."
            };
        }
        if (result.isArchived) {
            return {
                code: 400,
                message: "Cannot update an archived course."
            };
        }


        return Course.findOneAndUpdate(
            { _id: courseId, userId: userId },
            updates,
            { returnDocument: "after", runValidators: true }
        )
        .then((updatedCourse) => {
            return {
                code: 200,
                message: "Course updated successfully!",
                data: updatedCourse
            };
        });
    })
    .catch((err) => {
        return {
            code: 400,
            message: "Error updating course.",
            error: err.message
        };
    });
};


// 5. Delete Course
module.exports.deleteCourse = (userId, courseId) => {
    return Course.findOne({ _id: courseId, userId: userId })
    .then((result) => {
        if (!result) {
            return {
                code: 404,
                message: "Course not found."
            };
        }
        if (result.isArchived) {
            return {
                code: 400,
                message: "Cannot delete an archived course."
            };
        }


        return Course.findOneAndDelete({ _id: courseId, userId: userId })
        .then((deletedCourse) => {
            return {
                code: 200,
                message: "Course deleted successfully!",
                data: deletedCourse
            };
        });
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error deleting course."
        };
    });
};


// 6. Archive Semester
module.exports.archiveSemester = (userId, semester) => {
    if (!semester || typeof semester !== "string" || semester.trim() === "") {
        return Promise.resolve({
            code: 400,
            message: "Semester is required (e.g., Fall 2025)."
        });
    }


    return Course.updateMany(
        { userId: userId, semester: semester.trim(), isArchived: false },
        { isArchived: true }
    )
    .then((result) => {
        if (result.modifiedCount === 0) {
            return {
                code: 404,
                message: `No active courses found for ${semester}.`
            };
        }
        return {
            code: 200,
            message: `${semester} courses archived successfully!`,
            archivedCount: result.modifiedCount
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error archiving semester."
        };
    });
};


// 7. GPA Aggregation
module.exports.getGPA = (userId) => {
    return Course.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                status: "Completed",
                grade: { $ne: null }
            }
        },
        {
            $group: {
                _id: null,
                totalCreditsEarned: { $sum: "$credits" },
                totalGradePoints: { $sum: { $multiply: ["$grade", "$credits"] } }
            }
        },
        {
            $project: {
                _id: 0,
                totalCreditsEarned: 1,
                overallGPA: {
                    $round: [{ $divide: ["$totalGradePoints", "$totalCreditsEarned"] }, 2]
                }
            }
        }
    ])
    .then((result) => {
        if (!result || result.length === 0) {
            return {
                code: 200,
                message: "There are no completed courses with grades yet.",
                data: { totalCreditsEarned: 0, overallGPA: 0 }
            };
        }
        return {
            code: 200,
            message: "GPA calculated successfully!",
            data: result[0]
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error calculating GPA."
        };
    });
};


// 8. Search Courses (by course code, title, or instructor)
module.exports.searchCourses = (userId, keyword) => {
    if (!keyword || typeof keyword !== "string" || keyword.trim() === "") {
        return Promise.resolve({
            code: 400,
            message: "Keyword is required (e.g., ?keyword=data)."
        });
    }


    // Escape special characters so keywords like "C++" are searched as plain text
    let safeKeyword = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


    return Course.find({
        userId: userId,
        $or: [
            { courseCode: { $regex: safeKeyword, $options: "i" } },
            { title: { $regex: safeKeyword, $options: "i" } },
            { instructor: { $regex: safeKeyword, $options: "i" } }
        ]
    })
    .then((result) => {
        if (!result || result.length === 0) {
            return {
                code: 200,
                message: `No courses found for "${keyword.trim()}".`
            };
        }
        return {
            code: 200,
            message: `${result.length} course(s) found for "${keyword.trim()}".`,
            data: result
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error searching courses."
        };
    });
};


// 9. Sort Courses (by grade, credits, courseCode, or title)
module.exports.sortCourses = (userId, by, order) => {
    let allowedFields = ["grade", "credits", "courseCode", "title"];
    let sortOrder = order || "asc";

    if (!allowedFields.includes(by)) {
        return Promise.resolve({
            code: 400,
            message: "Invalid sort field. Allowed: grade, credits, courseCode, title."
        });
    }
    if (sortOrder !== "asc" && sortOrder !== "desc") {
        return Promise.resolve({
            code: 400,
            message: "Invalid order. Use asc or desc."
        });
    }


    // When sorting by grade, only include courses that already have a grade
    let filter = { userId: userId };
    if (by === "grade") {
        filter.grade = { $ne: null };
    }


    return Course.find(filter)
    .sort({ [by]: sortOrder === "asc" ? 1 : -1 })
    .then((result) => {
        if (!result || result.length === 0) {
            return {
                code: 200,
                message: "There is no course to sort."
            };
        }
        return {
            code: 200,
            message: `Courses sorted by ${by} (${sortOrder}).`,
            count: result.length,
            data: result
        };
    })
    .catch((err) => {
        return {
            code: 500,
            message: "Error sorting courses."
        };
    });
};
