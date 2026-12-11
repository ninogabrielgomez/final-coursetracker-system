import ThemeToggle from "./ThemeToggle.jsx";


// Shared split frame for Sign In and Sign Up.
// Left pane: the page's form. Right pane: the editorial backdrop with the page's headline.
function AuthLayout({ title, subtitle, alert, children, switchPrompt, backdropTitle, backdropText }) {
    return (
        <div className="auth-shell">
            <div className="auth-shell__top">
                <p className="wordmark">Course Tracker</p>
                <ThemeToggle />
            </div>

            <div className="auth-shell__center">
                <div className="auth-frame">
                    <main className="auth-pane">
                        <h1>{title}</h1>
                        <p className="auth-pane__sub">{subtitle}</p>

                        {/* Space is kept for the message so the form does not jump when one appears */}
                        <div className="auth-alert-slot">{alert}</div>

                        {children}

                        <p className="auth-pane__switch">{switchPrompt}</p>
                    </main>

                    <aside className="auth-backdrop">
                        <p className="eyebrow">Academic ledger</p>
                        <p className="auth-backdrop__title">{backdropTitle}</p>
                        <p className="auth-backdrop__text">{backdropText}</p>
                    </aside>
                </div>
            </div>
        </div>
    );
}

export default AuthLayout;
