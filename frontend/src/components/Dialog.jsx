import { useEffect, useRef } from "react";


// How long the exit animation runs (matches --duration-fast plus a small margin)
const EXIT_MS = 160;


// Wraps the native <dialog> element, which already traps focus, closes on Escape,
// and returns focus to the button that opened it.
// variant "drawer" slides in from the right; "modal" sits in the center.
// The content stays rendered while the dialog animates out, so callers should keep
// their content state until the next open instead of clearing it on close.
function Dialog({ open, onClose, variant = "modal", labelledBy, children }) {
    const dialogRef = useRef(null);
    const openerRef = useRef(null);

    // Open or close the native dialog to match the open prop
    useEffect(() => {
        const dialog = dialogRef.current;

        if (open && dialog.open) {
            // Reopened while the exit animation was still running
            dialog.removeAttribute("data-closing");
        } else if (open) {
            // Remember the opener ourselves: Safari does not focus buttons on click,
            // so the browser's own focus restore is not enough there
            openerRef.current = document.activeElement;
            dialog.removeAttribute("data-closing");
            dialog.showModal();
            // Start on the field marked data-autofocus, if the content has one
            dialog.querySelector("[data-autofocus]")?.focus();
        } else if (!open && dialog.open) {
            // Play the exit animation, then close for real
            dialog.setAttribute("data-closing", "");
            const timer = setTimeout(() => {
                dialog.removeAttribute("data-closing");
                dialog.close();
                // Back to the control that opened it, if it is still on the page
                if (openerRef.current?.isConnected) {
                    openerRef.current.focus();
                }
            }, EXIT_MS);
            return () => clearTimeout(timer);
        }
    }, [open]);

    // Escape fires "cancel": let React state close it instead of the browser
    const handleCancel = (event) => {
        event.preventDefault();
        onClose();
    };

    // A click on the dialog element itself (not its content) is a click on the backdrop
    const handleClick = (event) => {
        if (event.target === dialogRef.current) {
            onClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={`dialog dialog--${variant}`}
            aria-labelledby={labelledBy}
            onCancel={handleCancel}
            onClick={handleClick}
        >
            <div className="dialog__panel">{children}</div>
        </dialog>
    );
}

export default Dialog;
