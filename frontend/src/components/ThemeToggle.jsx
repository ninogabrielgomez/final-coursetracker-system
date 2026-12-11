import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";


// Canvas colors for <meta name="theme-color">, so the browser bar matches the page
const themeColors = { dark: "#071310", light: "#F7F6F2" };

// How long colors cross-fade when the theme changes (matches --duration-base)
const FADE_MS = 220;
let fadeTimer;

const applyTheme = (theme) => {
    // A short-lived class lets every surface fade to the new colors instead of snapping
    const root = document.documentElement;
    root.classList.add("theme-fading");
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove("theme-fading"), FADE_MS);

    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[theme]);
};

const readStoredTheme = () => {
    try {
        const stored = localStorage.getItem("theme");
        return stored === "light" || stored === "dark" ? stored : null;
    } catch {
        return null;
    }
};


// Switches between the dark and light themes.
// The script in index.html sets the first theme before React loads, so this starts from that.
function ThemeToggle() {
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
    const isDark = theme === "dark";

    // Until the student picks a theme, follow the system setting when it changes
    useEffect(() => {
        const query = window.matchMedia("(prefers-color-scheme: light)");
        const followSystem = (event) => {
            if (readStoredTheme() === null) {
                const next = event.matches ? "light" : "dark";
                applyTheme(next);
                setTheme(next);
            }
        };
        query.addEventListener("change", followSystem);
        return () => query.removeEventListener("change", followSystem);
    }, []);

    const toggle = () => {
        const next = isDark ? "light" : "dark";
        applyTheme(next);
        setTheme(next);
        try {
            localStorage.setItem("theme", next);
        } catch {
            // Storage can be blocked (private mode); the theme still applies for this visit
        }
    };

    return (
        <button
            type="button"
            className="icon-button theme-toggle"
            onClick={toggle}
            aria-label="Dark mode"
            aria-pressed={isDark}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
            {/* Moon while dark mode is on, sun while light mode is on */}
            <Icon name={isDark ? "moon" : "sun"} />
        </button>
    );
}

export default ThemeToggle;
