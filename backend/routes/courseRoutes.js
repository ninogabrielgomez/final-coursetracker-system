const express = require("express");
const router = express.Router();
const courseControllers = require("../controllers/courseControllers.js");
const auth = require("../auth.js");


// Every course route requires a valid token.
// req.user.id is the signed-in student, so each student only works with their own courses.
router.use(auth.verify);


// GPA Aggregation (placed before /:id so "gpa" is not read as an id)
router.get("/gpa", (req, res) => {
    courseControllers.getGPA(req.user.id).then((result) => res.send(result));
});


// Search Courses (?keyword=)
router.get("/search", (req, res) => {
    courseControllers.searchCourses(req.user.id, req.query.keyword).then((result) => res.send(result));
});


// Sort Courses (?by= and ?order=)
router.get("/sort", (req, res) => {
    courseControllers.sortCourses(req.user.id, req.query.by, req.query.order).then((result) => res.send(result));
});


// Archive Semester
router.post("/archive-semester", (req, res) => {
    courseControllers.archiveSemester(req.user.id, req.body?.semester).then((result) => res.send(result));
});


// Add Course
router.post("/", (req, res) => {
    courseControllers.createCourse(req.user.id, req.body).then((result) => res.send(result));
});


// Get All Courses (?semester= and ?status= filters)
router.get("/", (req, res) => {
    courseControllers.getAllCourses(req.user.id, req.query).then((result) => res.send(result));
});


// Get Specific Course
router.get("/:id", (req, res) => {
    courseControllers.getSpecificCourse(req.user.id, req.params.id).then((result) => res.send(result));
});


// Update Course
router.put("/:id", (req, res) => {
    courseControllers.updateCourse(req.user.id, req.params.id, req.body).then((result) => res.send(result));
});


// Update Course (partial)
router.patch("/:id", (req, res) => {
    courseControllers.updateCourse(req.user.id, req.params.id, req.body).then((result) => res.send(result));
});


// Delete Course
router.delete("/:id", (req, res) => {
    courseControllers.deleteCourse(req.user.id, req.params.id).then((result) => res.send(result));
});


module.exports = router;
