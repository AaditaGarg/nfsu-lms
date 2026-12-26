import { createContext, useContext, useEffect } from "react";

/**
 * The site is light-only. The provider stays so existing imports keep
 * working, but it always applies the light theme and clears any saved
 * "dark" preference from earlier versions.
 */
const ThemeContext = createContext({ theme: "light", setTheme: () => {}, toggleTheme: () => {} });

export function ThemeProvider({ children }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    window.localStorage.removeItem("nfsu-theme");
  }, []);
  return (
    <ThemeContext.Provider value={{ theme: "light", setTheme: () => {}, toggleTheme: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext);
}
