// context/ThemeContext.js
import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const lightTheme = {
    isDark: false,
    background: "#f9fafb",
    text: "#111827",
    textSecondary: "#6b7280",
    card: "#ffffff",
    secondaryCard: "#e7e1e1ff",
    box: "#f3f4f6",
    inputBox: "#f3f6f6ff",          
    inputBackground: "#f3f4f6",
    tagBackground: "#10b981",
    activeColor: "#ecfdf5",
    upcomingColor: "#eff6ff",
    completedColor: "#fef2f2"
  };

  const darkTheme = {
    isDark: true,
    background: "#111827",
    text: "#f9fafb",
    textSecondary:"#9ca3af",
    card: "#1f2937",
    secondaryCard: "#232727ee",
    box: "#394555ff",
    inputBox: "#60656bff",     
    inputBackground: "#374151", 
    tagBackground: "#047857",
    activeColor: "#1f2937",
    upcomingColor: "#1f2937",
    completedColor: "#1f2937"   
  };

  const theme = {
    isDark,
    colors: isDark
      ? darkTheme
      : lightTheme,
    toggleTheme: () => setIsDark((prev) => !prev),
  };

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

