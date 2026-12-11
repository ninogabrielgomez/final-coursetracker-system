import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { apiRequest } from "../api.js";


function SignIn() {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });

    // Shows the "account created" message when coming from Sign Up
    const [message, setMessage] = useState(location.state?.message || "");


    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };


    const handleSubmit = (event) => {
        event.preventDefault();

        apiRequest("/users/login", "POST", form)
        .then((result) => {
            if (result.code === 200) {
                // Keep the token so every course request can send it
                localStorage.setItem("token", result.accessToken);
                navigate("/courses");
            } else {
                setMessage(result.message);
            }
        })
        .catch(() => setMessage("Cannot reach the server. Please try again."));
    };


    return (
        <main className="auth-page">
            <h1>Course Tracker</h1>
            <h2>Sign In</h2>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email"
                    value={form.email} onChange={handleChange} required />

                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password"
                    value={form.password} onChange={handleChange} required />

                <button type="submit">Sign In</button>
            </form>

            {message && <p className="message" role="status">{message}</p>}

            <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
        </main>
    );
}

export default SignIn;
