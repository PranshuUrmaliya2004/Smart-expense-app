import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ darkMode, onToggle }) {
  return (
    <button
      className="top-icon-button theme-toggle"
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      onClick={onToggle}
    >
      {darkMode ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
