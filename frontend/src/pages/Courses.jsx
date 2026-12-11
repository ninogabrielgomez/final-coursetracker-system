import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { apiRequest } from "../api.js";


const emptyForm = {
    courseCode: "",
    title: "",
    instructor: "",
    semester: "",
    credits: "",
    grade: "",
    status: "Enrolled"
};


function Courses() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [gpa, setGpa] = useState(null);
    const [courses, setCourses] = useState([]);
    const [listMessage, setListMessage] = useState("");
    const [message, setMessage] = useState("");

    // Add / Edit form (editingId is null when adding a new course)
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    // Which list the table shows: all, filtered, searched, or sorted
    const [view, setView] = useState("/courses");
    const [refreshKey, setRefreshKey] = useState(0);

    // Find Courses and Archive inputs
    const [filter, setFilter] = useState({ semester: "", status: "" });
    const [keyword, setKeyword] = useState("");
    const [sort, setSort] = useState({ by: "grade", order: "desc" });
    const [archiveSemester, setArchiveSemester] = useState("");


    const signOut = useCallback(() => {
        localStorage.removeItem("token");
        navigate("/signin", { replace: true });
    }, [navigate]);

    const showServerError = () => setMessage("Cannot reach the server. Please try again.");

    // Shows the reply message, plus the validation details when there are any
    const showResult = (result) => {
        setMessage(result.error ? `${result.message} ${result.error}` : result.message);
    };

    // Reloads the table and the GPA
    const refresh = () => setRefreshKey((key) => key + 1);

    const showView = (path) => {
        setView(path);
        refresh();
    };


    // Load the signed-in student's name once
    useEffect(() => {
        apiRequest("/users/details")
        .then((result) => {
            if (result.code === 401) {
                signOut();
            } else if (result.code === 200) {
                setUser(result.data);
            }
        })
        .catch(showServerError);
    }, [signOut]);


    // Load the course table and the GPA whenever the view changes or data is saved
    useEffect(() => {
        apiRequest(view)
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }
            setCourses(result.data || []);
            setListMessage(result.message);
        })
        .catch(showServerError);

        apiRequest("/courses/gpa")
        .then((result) => {
            if (result.code === 200) {
                setGpa(result.data);
            }
        })
        .catch(showServerError);
    }, [view, refreshKey, signOut]);


    // ---------- Add / Edit ----------

    const handleFormChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const payload = {
            courseCode: form.courseCode,
            title: form.title,
            instructor: form.instructor,
            semester: form.semester,
            credits: Number(form.credits),
            grade: form.grade === "" ? null : Number(form.grade),
            status: form.status
        };

        const request = editingId
            ? apiRequest(`/courses/${editingId}`, "PUT", payload)
            : apiRequest("/courses", "POST", payload);

        request
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }
            showResult(result);

            const saved = editingId ? result.code === 200 : result.code === 201;
            if (saved) {
                setForm(emptyForm);
                setEditingId(null);
                refresh();
            }
        })
        .catch(showServerError);
    };

    const startEdit = (course) => {
        setEditingId(course._id);
        setForm({
            courseCode: course.courseCode,
            title: course.title,
            instructor: course.instructor,
            semester: course.semester,
            credits: String(course.credits),
            grade: course.grade === null ? "" : String(course.grade),
            status: course.status
        });
        setMessage(`Editing ${course.courseCode}.`);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
        setMessage("");
    };


    // ---------- Delete ----------

    const handleDelete = (course) => {
        if (!window.confirm(`Delete ${course.courseCode} (${course.semester})?`)) {
            return;
        }

        apiRequest(`/courses/${course._id}`, "DELETE")
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }
            showResult(result);

            if (result.code === 200) {
                if (editingId === course._id) {
                    setEditingId(null);
                    setForm(emptyForm);
                }
                refresh();
            }
        })
        .catch(showServerError);
    };


    // ---------- Filter / Search / Sort ----------

    const handleFilter = (event) => {
        event.preventDefault();

        const params = new URLSearchParams();
        if (filter.semester.trim() !== "") {
            params.set("semester", filter.semester.trim());
        }
        if (filter.status !== "") {
            params.set("status", filter.status);
        }

        showView(params.toString() ? `/courses?${params}` : "/courses");
    };

    const handleSearch = (event) => {
        event.preventDefault();
        showView(`/courses/search?${new URLSearchParams({ keyword: keyword.trim() })}`);
    };

    const handleSort = (event) => {
        event.preventDefault();
        showView(`/courses/sort?${new URLSearchParams(sort)}`);
    };

    const showAll = () => {
        setFilter({ semester: "", status: "" });
        setKeyword("");
        showView("/courses");
    };


    // ---------- Archive Semester ----------

    const handleArchive = (event) => {
        event.preventDefault();

        const semester = archiveSemester.trim();
        if (!window.confirm(`Archive all ${semester} courses? Archived courses can no longer be edited or deleted.`)) {
            return;
        }

        apiRequest("/courses/archive-semester", "POST", { semester: semester })
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }
            showResult(result);

            if (result.code === 200) {
                setArchiveSemester("");
                refresh();
            }
        })
        .catch(showServerError);
    };


    return (
        <main className="courses-page">
            <header className="page-header">
                <div>
                    <h1>Course Tracker</h1>
                    {user && <p>Welcome, {user.firstName} {user.lastName}!</p>}
                </div>
                <button type="button" onClick={signOut}>Sign Out</button>
            </header>

            {message && <p className="message" role="status">{message}</p>}


            <section className="panel">
                <h2>My GPA</h2>
                {gpa && (
                    <p>
                        Overall GPA: <strong>{gpa.overallGPA}</strong> ({gpa.totalCreditsEarned} credits earned)
                    </p>
                )}
            </section>


            <section className="panel">
                <h2>{editingId ? "Edit Course" : "Add a Course"}</h2>

                <form className="course-form" onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="courseCode">Course Code</label>
                        <input type="text" id="courseCode" name="courseCode"
                            value={form.courseCode} onChange={handleFormChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="title">Title</label>
                        <input type="text" id="title" name="title"
                            value={form.title} onChange={handleFormChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="instructor">Instructor</label>
                        <input type="text" id="instructor" name="instructor"
                            value={form.instructor} onChange={handleFormChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="semester">Semester</label>
                        <input type="text" id="semester" name="semester" placeholder="Fall 2025"
                            value={form.semester} onChange={handleFormChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="credits">Credits</label>
                        <input type="number" id="credits" name="credits" min="1"
                            value={form.credits} onChange={handleFormChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="grade">Grade (0 to 4.0, optional)</label>
                        <input type="number" id="grade" name="grade" min="0" max="4" step="0.01"
                            value={form.grade} onChange={handleFormChange} />
                    </div>
                    <div className="field">
                        <label htmlFor="status">Status</label>
                        <select id="status" name="status" value={form.status} onChange={handleFormChange}>
                            <option value="Enrolled">Enrolled</option>
                            <option value="Completed">Completed</option>
                            <option value="Dropped">Dropped</option>
                        </select>
                    </div>

                    <div className="form-actions">
                        <button type="submit">{editingId ? "Save Changes" : "Add Course"}</button>
                        {editingId && <button type="button" onClick={cancelEdit}>Cancel</button>}
                    </div>
                </form>
            </section>


            <section className="panel">
                <h2>Find Courses</h2>

                <form className="tool-row" onSubmit={handleFilter}>
                    <label htmlFor="filterSemester">Semester</label>
                    <input type="text" id="filterSemester" placeholder="Fall 2025"
                        value={filter.semester}
                        onChange={(event) => setFilter({ ...filter, semester: event.target.value })} />

                    <label htmlFor="filterStatus">Status</label>
                    <select id="filterStatus" value={filter.status}
                        onChange={(event) => setFilter({ ...filter, status: event.target.value })}>
                        <option value="">All</option>
                        <option value="Enrolled">Enrolled</option>
                        <option value="Completed">Completed</option>
                        <option value="Dropped">Dropped</option>
                    </select>

                    <button type="submit">Filter</button>
                </form>

                <form className="tool-row" onSubmit={handleSearch}>
                    <label htmlFor="keyword">Search</label>
                    <input type="text" id="keyword" placeholder="Code, title, or instructor"
                        value={keyword} onChange={(event) => setKeyword(event.target.value)} required />
                    <button type="submit">Search</button>
                </form>

                <form className="tool-row" onSubmit={handleSort}>
                    <label htmlFor="sortBy">Sort by</label>
                    <select id="sortBy" value={sort.by}
                        onChange={(event) => setSort({ ...sort, by: event.target.value })}>
                        <option value="grade">Grade</option>
                        <option value="credits">Credits</option>
                        <option value="courseCode">Course Code</option>
                        <option value="title">Title</option>
                    </select>

                    <label htmlFor="sortOrder">Order</label>
                    <select id="sortOrder" value={sort.order}
                        onChange={(event) => setSort({ ...sort, order: event.target.value })}>
                        <option value="desc">Highest to lowest</option>
                        <option value="asc">Lowest to highest</option>
                    </select>

                    <button type="submit">Sort</button>
                </form>

                <button type="button" onClick={showAll}>Show All Courses</button>
            </section>


            <section className="panel">
                <h2>My Courses</h2>
                <p>{listMessage}</p>

                {courses.length > 0 && (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Title</th>
                                    <th>Instructor</th>
                                    <th>Semester</th>
                                    <th>Credits</th>
                                    <th>Grade</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courses.map((course) => (
                                    <tr key={course._id}>
                                        <td>{course.courseCode}</td>
                                        <td>{course.title}</td>
                                        <td>{course.instructor}</td>
                                        <td>{course.semester}</td>
                                        <td>{course.credits}</td>
                                        <td>{course.grade === null ? "-" : course.grade}</td>
                                        <td>{course.status}</td>
                                        <td className="row-actions">
                                            {course.isArchived ? (
                                                <span>Archived</span>
                                            ) : (
                                                <>
                                                    <button type="button" onClick={() => startEdit(course)}>Edit</button>
                                                    <button type="button" onClick={() => handleDelete(course)}>Delete</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>


            <section className="panel">
                <h2>Archive a Semester</h2>
                <p>Archived courses can no longer be edited or deleted.</p>

                <form className="tool-row" onSubmit={handleArchive}>
                    <label htmlFor="archiveSemester">Semester</label>
                    <input type="text" id="archiveSemester" placeholder="Fall 2025"
                        value={archiveSemester} onChange={(event) => setArchiveSemester(event.target.value)} required />
                    <button type="submit">Archive</button>
                </form>
            </section>
        </main>
    );
}

export default Courses;
