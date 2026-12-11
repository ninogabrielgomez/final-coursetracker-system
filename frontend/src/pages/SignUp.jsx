import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import PasswordInput from "../components/PasswordInput.jsx";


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
    const [mismatch, setMismatch] = useState(false);
    const [submitting, setSubmitting] = useState(false);


    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
        if (event.target.name === "password" || event.target.name === "confirmPassword") {
            setMismatch(false);
        }
    };


    const handleSubmit = (event) => {
        event.preventDefault();

        if (form.password !== form.confirmPassword) {
            setMismatch(true);
            setMessage("");
            return;
        }

        setSubmitting(true);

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
                setSubmitting(false);
            }
        })
        .catch(() => {
            setMessage("Cannot reach the server. Please try again.");
            setSubmitting(false);
        });
    };


    return (
        <AuthLayout
            backdropTitle="Begin your term."
            backdropText="Every course, grade, and semester, kept in one record."
            title="Create an account"
            subtitle="Set up your record in under a minute."
            alert={message && <Alert tone="error">{message}</Alert>}
            switchPrompt={<>Already have an account? <Link to="/signin">Sign in</Link></>}
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="field-grid">
                    <div className="field">
                        <label htmlFor="firstName" className="field-label">First name</label>
                        <input type="text" id="firstName" name="firstName" className="input" autoComplete="given-name"
                            value={form.firstName} onChange={handleChange} required />
                    </div>

                    <div className="field">
                        <label htmlFor="lastName" className="field-label">Last name</label>
                        <input type="text" id="lastName" name="lastName" className="input" autoComplete="family-name"
                            value={form.lastName} onChange={handleChange} required />
                    </div>
                </div>

                <div className="field">
                    <label htmlFor="email" className="field-label">Email</label>
                    <input type="email" id="email" name="email" className="input" autoComplete="email"
                        value={form.email} onChange={handleChange} required />
                </div>

                <div className="field">
                    <label htmlFor="password" className="field-label">Password</label>
                    <PasswordInput id="password" name="password" minLength={8}
                        autoComplete="new-password" aria-describedby="password-hint"
                        value={form.password} onChange={handleChange} required />
                    <p id="password-hint" className="field-hint field-message">At least 8 characters.</p>
                </div>

                <div className="field">
                    <label htmlFor="confirmPassword" className="field-label">Confirm password</label>
                    <PasswordInput id="confirmPassword" name="confirmPassword" minLength={8}
                        autoComplete="new-password"
                        aria-invalid={mismatch || undefined}
                        aria-describedby={mismatch ? "confirm-error" : undefined}
                        value={form.confirmPassword} onChange={handleChange} required />
                    {/* Always rendered so the line is reserved; it only has text on a mismatch */}
                    <p id="confirm-error" className="field-error field-message" role="alert">
                        {mismatch ? "Passwords do not match." : ""}
                    </p>
                </div>

                <button type="submit" className="button button--primary button--block" disabled={submitting}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default SignUp;
