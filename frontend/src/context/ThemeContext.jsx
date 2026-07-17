import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const useTheme = () => {
  return useContext(ThemeContext);
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(
    localStorage.getItem("chitchat-theme") || "glassmorphic"
  );

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    localStorage.setItem("chitchat-theme", newTheme);
  };

  useEffect(() => {
    // Remove previous theme classes
    const html = document.documentElement;
    html.classList.remove("theme-classic", "theme-glassmorphic", "theme-cyberpunk", "theme-forest");
    // Add new theme class
    html.classList.add(`theme-${theme}`);
    html.setAttribute("data-theme", theme); // useful if daisyui is active
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
