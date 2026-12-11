import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api.js";


function SignUp() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [message, setMessage] = useState("");


    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };


    const handleSubmit = (event) => {
        event.preventDefault();

        if (form.password !== form.confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        apiRequest("/users/register", "POST", {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            password: form.password
        })
        .then((result) => {
            if (result.code === 201) {
                // Go to Sign In and show the success message there
                navigate("/signin", { state: { message: result.message } });
            } else {
                setMessage(result.message);
            }
        })
        .catch(() => setMessage("Cannot reach the server. Please try again."));
    };


    return (
        <main className="auth-page">
            <h1>Course Tracker</h1>
            <h2>Sign Up</h2>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="firstName">First Name</label>
                <input type="text" id="firstName" name="firstName"
                    value={form.firstName} onChange={handleChange} required />

                <label htmlFor="lastName">Last Name</label>
                <input type="text" id="lastName" name="lastName"
                    value={form.lastName} onChange={handleChange} required />

                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email"
                    value={form.email} onChange={handleChange} required />

                <label htmlFor="password">Password (at least 8 characters)</label>
                <input type="password" id="password" name="password" minLength={8}
                    value={form.password} onChange={handleChange} required />

                <label htmlFor="confirmPassword">Confirm Password</label>
                <input type="password" id="confirmPassword" name="confirmPassword" minLength={8}
                    value={form.confirmPassword} onChange={handleChange} required />

                <button type="submit">Sign Up</button>
            </form>

            {message && <p className="message" role="status">{message}</p>}

            <p>Already have an account? <Link to="/signin">Sign In</Link></p>
        </main>
    );
}

export default SignUp;
