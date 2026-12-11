import { useState } from "react";


// A password field with a Show / Hide button inside it.
// Every other prop (id, name, value, onChange, aria-*) goes straight to the <input>.
function PasswordInput({ id, className = "input", ...inputProps }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="password-field">
            <input {...inputProps} id={id} type={visible ? "text" : "password"} className={className} />
            <button
                type="button"
                className="password-field__toggle"
                onClick={() => setVisible((shown) => !shown)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-controls={id}
            >
                {visible ? "Hide" : "Show"}
            </button>
        </div>
    );
}

export default PasswordInput;
