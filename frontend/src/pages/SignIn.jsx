import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { apiRequest } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import PasswordInput from "../components/PasswordInput.jsx";


function SignIn() {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });
    const [submitting, setSubmitting] = useState(false);

    // Shows the "account created" message when coming from Sign Up
    const [message, setMessage] = useState(
        location.state?.message ? { text: location.state.message, tone: "success" } : null
    );


    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };


    const handleSubmit = (event) => {
        event.preventDefault();
        setSubmitting(true);

        apiRequest("/users/login", "POST", form)
        .then((result) => {
            if (result.code === 200) {
                // Keep the token so every course request can send it
                localStorage.setItem("token", result.accessToken);
                navigate("/courses");
            } else {
                setMessage({ text: result.message, tone: "error" });
                setSubmitting(false);
            }
        })
        .catch(() => {
            setMessage({ text: "Cannot reach the server. Please try again.", tone: "error" });
            setSubmitting(false);
        });
    };

    const hasError = message?.tone === "error";


    return (
        <AuthLayout
            backdropTitle="Settle in."
            backdropText="Your courses, grades, and GPA are where you left them."
            title="Welcome back"
            subtitle="Sign in with the email you registered with."
            alert={message && (
                <div id="signin-message">
                    <Alert tone={message.tone}>{message.text}</Alert>
                </div>
            )}
            switchPrompt={<>New here? <Link to="/signup">Create an account</Link></>}
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="field">
                    <label htmlFor="email" className="field-label">Email</label>
                    <input type="email" id="email" name="email" className="input" autoComplete="email"
                        aria-invalid={hasError || undefined}
                        aria-describedby={hasError ? "signin-message" : undefined}
                        value={form.email} onChange={handleChange} required />
                </div>

                <div className="field">
                    <label htmlFor="password" className="field-label">Password</label>
                    <PasswordInput id="password" name="password" autoComplete="current-password"
                        aria-invalid={hasError || undefined}
                        aria-describedby={hasError ? "signin-message" : undefined}
                        value={form.password} onChange={handleChange} required />
                </div>

                <button type="submit" className="button button--primary button--block" disabled={submitting}>
                    {submitting ? "Signing in…" : "Sign in"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default SignIn;
