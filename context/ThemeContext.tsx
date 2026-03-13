import React, { createContext, useState, useContext } from "react";

const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children }: any) => {
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    setDarkMode((prev: boolean) => !prev);
  };

  const theme = darkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

const lightTheme = {
  background: "#f5f5f5",
  card: "#ffffff",
  text: "#000",
  secondaryText: "#777",
};

const darkTheme = {
  background: "#121212",
  card: "#1e1e1e",
  text: "#ffffff",
  secondaryText: "#aaaaaa",
};
