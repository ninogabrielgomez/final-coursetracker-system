import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { apiRequest } from "../api.js";
import Alert from "../components/Alert.jsx";
import Dialog from "../components/Dialog.jsx";
import Icon from "../components/Icon.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";


const emptyForm = {
    courseCode: "",
    title: "",
    instructor: "",
    semester: "",
    units: "",
    grade: "",
    status: "Enrolled"
};

const statuses = ["Enrolled", "Completed", "Dropped"];

const sortLabels = {
    grade: "Grade",
    units: "Units",
    courseCode: "Course code",
    title: "Title"
};

// Number columns read "highest first"; text columns read "Z to A"
const orderLabel = (by, order) => {
    const isText = by === "courseCode" || by === "title";
    if (order === "desc") {
        return isText ? "Z to A" : "Highest first";
    }
    return isText ? "A to Z" : "Lowest first";
};

// Grades are percentages (60 to 100); the GPA is on the 4.0 scale and shown as 3.50, 4.00, ...
const formatGrade = (grade) => (grade === null || grade === undefined ? null : String(grade));
const formatGPA = (gpa) => Number(gpa).toFixed(2);


function Courses() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [gpa, setGpa] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loaded, setLoaded] = useState(false);

    // Feedback banner: { text, tone } or null
    const [alert, setAlert] = useState(null);

    // Add / Edit drawer (editingId is null when adding a new course)
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    // Which list the table shows: all, filtered, searched, or sorted
    const [view, setView] = useState("/courses");
    const [activeTool, setActiveTool] = useState("all");
    const [refreshKey, setRefreshKey] = useState(0);

    // Toolbar and Archive inputs
    const [filter, setFilter] = useState({ semester: "", status: "" });
    const [keyword, setKeyword] = useState("");
    const [sort, setSort] = useState({ by: "grade", order: "desc" });
    const [archiveSemester, setArchiveSemester] = useState("");

    // Confirmation step before delete / archive: { kind, course | semester } or null
    const [confirm, setConfirm] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirming, setConfirming] = useState(false);


    const signOut = useCallback(() => {
        localStorage.removeItem("token");
        navigate("/signin", { replace: true });
    }, [navigate]);

    const showServerError = () => setAlert({ text: "Cannot reach the server. Please try again.", tone: "error" });

    // Shows the reply message, plus the validation details when there are any
    const resultText = (result) => (result.error ? `${result.message} ${result.error}` : result.message);

    // Reloads the table and the GPA
    const refresh = () => setRefreshKey((key) => key + 1);

    const showView = (path, tool) => {
        setView(path);
        setActiveTool(tool);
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
            setLoaded(true);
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


    // Success messages clear themselves; errors stay until dismissed
    useEffect(() => {
        if (alert?.tone !== "success") {
            return;
        }
        const timer = setTimeout(() => setAlert(null), 6000);
        return () => clearTimeout(timer);
    }, [alert]);


    // ---------- Add / Edit ----------

    const openAdd = () => {
        setEditingId(null);
        setForm(emptyForm);
        setFormError("");
        setDrawerOpen(true);
    };

    const startEdit = (course) => {
        setEditingId(course._id);
        setForm({
            courseCode: course.courseCode,
            title: course.title,
            instructor: course.instructor,
            semester: course.semester,
            units: String(course.units),
            grade: course.grade === null ? "" : String(course.grade),
            status: course.status
        });
        setFormError("");
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setSaving(false);
    };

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
            units: Number(form.units),
            grade: form.grade === "" ? null : Number(form.grade),
            status: form.status
        };

        const request = editingId
            ? apiRequest(`/courses/${editingId}`, "PUT", payload)
            : apiRequest("/courses", "POST", payload);

        setSaving(true);
        setFormError("");

        request
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }

            const saved = editingId ? result.code === 200 : result.code === 201;
            if (saved) {
                setDrawerOpen(false);
                setForm(emptyForm);
                setEditingId(null);
                setAlert({ text: resultText(result), tone: "success" });
                refresh();
            } else {
                // Keep the drawer open so the student can fix the problem
                setFormError(resultText(result));
            }
        })
        .catch(() => setFormError("Cannot reach the server. Please try again."))
        .finally(() => setSaving(false));
    };


    // ---------- Delete and Archive (both confirmed first) ----------

    const askDelete = (course) => {
        setConfirm({ kind: "delete", course: course });
        setConfirmOpen(true);
    };

    const askArchive = (event) => {
        event.preventDefault();
        setConfirm({ kind: "archive", semester: archiveSemester.trim() });
        setConfirmOpen(true);
    };

    // Only close: the text stays until the next open so the exit animation has content
    const closeConfirm = () => {
        setConfirmOpen(false);
        setConfirming(false);
    };

    const handleConfirm = () => {
        const request = confirm.kind === "delete"
            ? apiRequest(`/courses/${confirm.course._id}`, "DELETE")
            : apiRequest("/courses/archive-semester", "POST", { semester: confirm.semester });

        setConfirming(true);

        request
        .then((result) => {
            if (result.code === 401) {
                signOut();
                return;
            }

            const done = result.code === 200;
            setAlert({ text: resultText(result), tone: done ? "success" : "error" });

            if (done) {
                if (confirm.kind === "archive") {
                    setArchiveSemester("");
                }
                refresh();
            }
        })
        .catch(showServerError)
        .finally(closeConfirm);
    };


    // ---------- Filter / Search / Sort ----------
    // The server handles each one separately, so applying one clears the others.

    const handleFilter = (event) => {
        event.preventDefault();

        const params = new URLSearchParams();
        if (filter.semester.trim() !== "") {
            params.set("semester", filter.semester.trim());
        }
        if (filter.status !== "") {
            params.set("status", filter.status);
        }

        setKeyword("");
        if (params.toString()) {
            showView(`/courses?${params}`, "filter");
        } else {
            showView("/courses", "all");
        }
    };

    const handleSearch = (event) => {
        event.preventDefault();
        setFilter({ semester: "", status: "" });
        showView(`/courses/search?${new URLSearchParams({ keyword: keyword.trim() })}`, "search");
    };

    const handleSort = (event) => {
        event.preventDefault();
        setFilter({ semester: "", status: "" });
        setKeyword("");
        showView(`/courses/sort?${new URLSearchParams(sort)}`, "sort");
    };

    const showAll = () => {
        setFilter({ semester: "", status: "" });
        setKeyword("");
        showView("/courses", "all");
    };


    // ---------- Display helpers ----------

    // The server reports 0 when nothing is graded yet; show a dash instead of a 0.00 GPA
    const hasGpa = gpa !== null && gpa.totalUnitsEarned > 0;

    // Semesters already on record, offered as suggestions in every semester field
    const knownSemesters = [...new Set(courses.map((course) => course.semester))];

    const statusCounts = statuses
        .map((status) => ({ status: status, count: courses.filter((course) => course.status === status).length }))
        .filter((item) => item.count > 0);

    // Describe the list from the request that produced it, not from inputs still being edited
    const viewParams = new URLSearchParams(view.split("?")[1]);
    let viewDescription = "Showing all courses";
    if (activeTool === "filter") {
        const parts = [viewParams.get("semester"), viewParams.get("status")].filter(Boolean);
        viewDescription = `Filtered by ${parts.join(", ")}`;
    } else if (activeTool === "search") {
        viewDescription = `Search results for “${viewParams.get("keyword")}”`;
    } else if (activeTool === "sort") {
        const by = viewParams.get("by");
        viewDescription = `Sorted by ${sortLabels[by].toLowerCase()}, ${orderLabel(by, viewParams.get("order")).toLowerCase()}`;
    }

    const confirmCopy = confirm && (confirm.kind === "delete"
        ? {
            title: `Delete ${confirm.course.courseCode}?`,
            body: `${confirm.course.title} (${confirm.course.semester}) will be removed from your record. This cannot be undone.`,
            action: "Delete course"
        }
        : {
            title: `Archive ${confirm.semester}?`,
            body: `Every ${confirm.semester} course will be locked. Archived courses can no longer be edited or deleted, and archiving cannot be undone.`,
            action: "Archive semester"
        });


    return (
        <div className="app-shell">
            <header className="topbar">
                <div className="topbar__inner">
                    <span className="wordmark">Course Tracker</span>

                    <div className="topbar__user">
                        {user && (
                            <span className="topbar__name">
                                <span className="visually-hidden">Signed in as </span>
                                {user.firstName} {user.lastName}
                            </span>
                        )}
                        <ThemeToggle />
                        <button type="button" className="button button--quiet button--sm" onClick={signOut}>
                            Sign out
                        </button>
                    </div>
                </div>
            </header>


            <main className="courses-page">
                <div className="page-head">
                    <div>
                        <p className="eyebrow">Academic ledger</p>
                        <h1>My courses</h1>
                        <p className="page-head__sub">Your course record, grades, and standing.</p>
                    </div>
                    <button type="button" className="button button--primary" onClick={openAdd}>
                        <Icon name="plus" size={16} />
                        Add course
                    </button>
                </div>


                <section className="summary" aria-labelledby="summary-title">
                    <h2 id="summary-title" className="visually-hidden">Academic summary</h2>
                    <dl className="summary__grid">
                        <div className="summary__item">
                            <dt>Overall GPA</dt>
                            <dd className="num summary__value">{hasGpa ? formatGPA(gpa.overallGPA) : "—"}</dd>
                            <dd className="summary__note">{hasGpa ? "Completed, graded courses" : "No graded courses yet"}</dd>
                        </div>
                        <div className="summary__item">
                            <dt>Units earned</dt>
                            <dd className="num summary__value">{gpa ? gpa.totalUnitsEarned : "—"}</dd>
                            <dd className="summary__note">Counted toward GPA</dd>
                        </div>
                        <div className="summary__item">
                            <dt>{activeTool === "all" ? "Courses on record" : "Courses shown"}</dt>
                            <dd className="num summary__value">{loaded ? courses.length : "—"}</dd>
                            <dd className="summary__note">
                                {statusCounts.length
                                    ? statusCounts.map((item) => `${item.count} ${item.status.toLowerCase()}`).join(" · ")
                                    : "None yet"}
                            </dd>
                        </div>
                    </dl>
                </section>


                <section className="card" aria-labelledby="courses-title">
                    <h2 id="courses-title" className="visually-hidden">Course list</h2>

                    <div className="toolbar">
                        <form className="toolbar__group toolbar__group--search" onSubmit={handleSearch} role="search"
                            data-active={activeTool === "search"}>
                            <div className="toolbar__head">
                                <label htmlFor="keyword" className="field-label">Search</label>
                                {activeTool === "search" && <span className="pill">Active</span>}
                            </div>
                            <div className="toolbar__controls">
                                <input type="search" id="keyword" className="input" placeholder="Code, title, or instructor"
                                    value={keyword} onChange={(event) => setKeyword(event.target.value)} required />
                                <button type="submit" className="button button--secondary">Search</button>
                            </div>
                        </form>

                        <form className="toolbar__group" onSubmit={handleFilter} data-active={activeTool === "filter"}>
                            <div className="toolbar__head">
                                <span className="field-label" id="filter-label">Filter</span>
                                {activeTool === "filter" && <span className="pill">Active</span>}
                            </div>
                            <div className="toolbar__controls" role="group" aria-labelledby="filter-label">
                                <label htmlFor="filterSemester" className="visually-hidden">Semester</label>
                                <input type="text" id="filterSemester" className="input input--semester toolbar__lead" placeholder="Semester"
                                    list="semester-options" value={filter.semester}
                                    onChange={(event) => setFilter({ ...filter, semester: event.target.value })} />

                                <label htmlFor="filterStatus" className="visually-hidden">Status</label>
                                <select id="filterStatus" className="input select" value={filter.status}
                                    onChange={(event) => setFilter({ ...filter, status: event.target.value })}>
                                    <option value="">Any status</option>
                                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                </select>

                                <button type="submit" className="button button--secondary">Filter</button>
                            </div>
                        </form>

                        <form className="toolbar__group" onSubmit={handleSort} data-active={activeTool === "sort"}>
                            <div className="toolbar__head">
                                <span className="field-label" id="sort-label">Sort</span>
                                {activeTool === "sort" && <span className="pill">Active</span>}
                            </div>
                            <div className="toolbar__controls" role="group" aria-labelledby="sort-label">
                                <label htmlFor="sortBy" className="visually-hidden">Sort by</label>
                                <select id="sortBy" className="input select toolbar__lead" value={sort.by}
                                    onChange={(event) => setSort({ ...sort, by: event.target.value })}>
                                    {Object.entries(sortLabels).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>

                                <label htmlFor="sortOrder" className="visually-hidden">Order</label>
                                <select id="sortOrder" className="input select" value={sort.order}
                                    onChange={(event) => setSort({ ...sort, order: event.target.value })}>
                                    <option value="desc">{orderLabel(sort.by, "desc")}</option>
                                    <option value="asc">{orderLabel(sort.by, "asc")}</option>
                                </select>

                                <button type="submit" className="button button--secondary">Sort</button>
                            </div>
                        </form>
                    </div>

                    <div className="view-bar">
                        <p className="view-bar__text">{viewDescription}</p>
                        <button type="button" className="button button--link" onClick={showAll}
                            disabled={activeTool === "all"}>
                            Reset to all courses
                        </button>
                    </div>


                    {!loaded && <p className="table-status">Loading courses…</p>}

                    {loaded && courses.length === 0 && (
                        <div className="empty-state">
                            {activeTool === "all" ? (
                                <>
                                    <h3>No courses yet</h3>
                                    <p>Add the courses you are taking or have finished. Your GPA updates as you record grades.</p>
                                    <button type="button" className="button button--primary" onClick={openAdd}>Add your first course</button>
                                </>
                            ) : (
                                <>
                                    <h3>No matching courses</h3>
                                    <p>Nothing in your record matches this {activeTool}. Try different terms, or go back to the full list.</p>
                                    <button type="button" className="button button--secondary" onClick={showAll}>Show all courses</button>
                                </>
                            )}
                        </div>
                    )}

                    {loaded && courses.length > 0 && (
                        <div className="table-wrap">
                            <table className="course-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Code</th>
                                        <th scope="col">Title</th>
                                        <th scope="col">Instructor</th>
                                        <th scope="col">Semester</th>
                                        <th scope="col" className="align-end">Units</th>
                                        <th scope="col" className="align-end">Grade</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="align-end"><span className="visually-hidden">Actions</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {courses.map((course) => (
                                        <tr key={course._id} className={course.isArchived ? "is-archived" : undefined}>
                                            <td data-label="Code" className="cell-code">{course.courseCode}</td>
                                            <td data-label="Title" className="cell-title">{course.title}</td>
                                            <td data-label="Instructor">{course.instructor}</td>
                                            <td data-label="Semester">{course.semester}</td>
                                            <td data-label="Units" className="align-end num">{course.units}</td>
                                            <td data-label="Grade" className="align-end num">
                                                {formatGrade(course.grade) ?? (
                                                    <span className="text-faint" aria-label="No grade">—</span>
                                                )}
                                            </td>
                                            <td data-label="Status">
                                                <span className="badge-row">
                                                    <span className={`badge badge--${course.status.toLowerCase()}`}>{course.status}</span>
                                                    {course.isArchived && (
                                                        <span className="badge badge--archived"><Icon name="lock" size={12} />Archived</span>
                                                    )}
                                                </span>
                                            </td>
                                            <td className="align-end cell-actions">
                                                {course.isArchived ? (
                                                    <span className="text-faint locked-note">Locked</span>
                                                ) : (
                                                    <span className="row-actions">
                                                        <button type="button" className="button button--ghost button--sm"
                                                            onClick={() => startEdit(course)}
                                                            aria-label={`Edit ${course.courseCode}`}>
                                                            Edit
                                                        </button>
                                                        <button type="button" className="button button--ghost-danger button--sm"
                                                            onClick={() => askDelete(course)}
                                                            aria-label={`Delete ${course.courseCode}`}>
                                                            Delete
                                                        </button>
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>


                <section className="card archive-panel" aria-labelledby="archive-title">
                    <div className="archive-panel__copy">
                        <h2 id="archive-title">Archive a semester</h2>
                        <p>Lock a finished semester so its courses and grades stay as recorded. Archived courses can no longer be edited or deleted.</p>
                    </div>

                    <form className="archive-panel__form" onSubmit={askArchive}>
                        <label htmlFor="archiveSemester" className="field-label">Semester</label>
                        <div className="toolbar__controls">
                            <input type="text" id="archiveSemester" className="input input--semester" placeholder="1st Semester - 2025"
                                list="semester-options" value={archiveSemester}
                                onChange={(event) => setArchiveSemester(event.target.value)} required />
                            <button type="submit" className="button button--danger-outline"><Icon name="archive" size={16} />Archive…</button>
                        </div>
                    </form>
                </section>

                <datalist id="semester-options">
                    {knownSemesters.map((semester) => <option key={semester} value={semester} />)}
                </datalist>
            </main>


            {/* Fixed toast area: messages float over the page instead of shifting it */}
            <div className="toast-region">
                {alert && (
                    <Alert tone={alert.tone} onDismiss={() => setAlert(null)}>{alert.text}</Alert>
                )}
            </div>


            <Dialog open={drawerOpen} onClose={closeDrawer} variant="drawer" labelledBy="drawer-title">
                <form className="drawer-form" onSubmit={handleSubmit}>
                    <div className="dialog__header">
                        <div>
                            <h2 id="drawer-title">{editingId ? `Edit ${form.courseCode}` : "Add a course"}</h2>
                            <p className="dialog__sub">
                                {editingId ? "Update the details and save." : "Grades are optional until the course is complete."}
                            </p>
                        </div>
                        <button type="button" className="icon-button" onClick={closeDrawer} aria-label="Close">
                            <Icon name="close" />
                        </button>
                    </div>

                    <div className="dialog__body">
                        <div className="field-grid">
                            <div className="field">
                                <label htmlFor="courseCode" className="field-label">Course code</label>
                                <input type="text" id="courseCode" name="courseCode" className="input input--mono"
                                    placeholder="CS101" autoComplete="off" data-autofocus
                                    value={form.courseCode} onChange={handleFormChange} required />
                            </div>
                            <div className="field">
                                <label htmlFor="semester" className="field-label">Semester</label>
                                <input type="text" id="semester" name="semester" className="input" placeholder="1st Semester - 2025"
                                    list="semester-options" autoComplete="off"
                                    value={form.semester} onChange={handleFormChange} required />
                            </div>
                            <div className="field field--full">
                                <label htmlFor="title" className="field-label">Title</label>
                                <input type="text" id="title" name="title" className="input"
                                    value={form.title} onChange={handleFormChange} required />
                            </div>
                            <div className="field field--full">
                                <label htmlFor="instructor" className="field-label">Instructor</label>
                                <input type="text" id="instructor" name="instructor" className="input"
                                    value={form.instructor} onChange={handleFormChange} required />
                            </div>
                            <div className="field">
                                <label htmlFor="units" className="field-label">Units</label>
                                <input type="number" id="units" name="units" className="input input--mono" min="1"
                                    inputMode="numeric" value={form.units} onChange={handleFormChange} required />
                            </div>
                            <div className="field">
                                <label htmlFor="grade" className="field-label">
                                    Grade <span className="field-hint">60 to 100, optional</span>
                                </label>
                                <input type="number" id="grade" name="grade" className="input input--mono"
                                    min="60" max="100" step="0.01" inputMode="decimal"
                                    value={form.grade} onChange={handleFormChange} />
                            </div>
                            <div className="field field--full">
                                <label htmlFor="status" className="field-label">Status</label>
                                <select id="status" name="status" className="input select"
                                    value={form.status} onChange={handleFormChange}>
                                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="dialog__footer">
                        {formError && <Alert tone="error">{formError}</Alert>}
                        <div className="dialog__actions">
                            <button type="button" className="button button--secondary" onClick={closeDrawer}>Cancel</button>
                            <button type="submit" className="button button--primary" disabled={saving}>
                                {saving ? "Saving…" : editingId ? "Save changes" : "Add course"}
                            </button>
                        </div>
                    </div>
                </form>
            </Dialog>


            <Dialog open={confirmOpen} onClose={closeConfirm} labelledBy="confirm-title">
                {confirmCopy && (
                    <div className="confirm">
                        <h2 id="confirm-title">{confirmCopy.title}</h2>
                        <p>{confirmCopy.body}</p>
                        <div className="confirm__actions">
                            <button type="button" className="button button--secondary" onClick={closeConfirm} data-autofocus>
                                Cancel
                            </button>
                            <button type="button" className="button button--danger" onClick={handleConfirm} disabled={confirming}>
                                {confirming ? "Working…" : confirmCopy.action}
                            </button>
                        </div>
                    </div>
                )}
            </Dialog>
        </div>
    );
}

export default Courses;
