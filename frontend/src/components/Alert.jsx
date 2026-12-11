import Icon from "./Icon.jsx";


// Inline feedback message. tone is "success" or "error".
// Screen readers announce it politely; the close button is optional.
function Alert({ tone = "success", children, onDismiss }) {
    return (
        <div className={`alert alert--${tone}`} role="status" aria-live="polite">
            <Icon name={tone === "error" ? "alert" : "check"} className="alert__icon" />

            <p className="alert__text">{children}</p>

            {onDismiss && (
                <button type="button" className="icon-button alert__close" onClick={onDismiss} aria-label="Dismiss message">
                    <Icon name="close" size={16} />
                </button>
            )}
        </div>
    );
}

export default Alert;
