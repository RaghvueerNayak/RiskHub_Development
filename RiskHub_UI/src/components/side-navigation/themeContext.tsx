import React, { createContext, useContext } from "react";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { blueTheme, darkTheme, greenTheme, lightTheme } from "./themes";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { updateCurrentTheme } from "../../slices/themeContextSlice";
import { ThemeContextProps, ThemeContextProviderProps, ThemeType } from "../types/side-navigation-type";

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);
const themeMap = {
  light: lightTheme,
  dark: darkTheme,
  blue: blueTheme,
  green: greenTheme,
};

export const ThemeContextProvider: React.FC<ThemeContextProviderProps> = ({ children }) => {
  
  const currentTheme = useSelector( (state: RootState)=> state.themeContext.currentTheme);
  const dispatch = useDispatch<AppDispatch>();

  const toggleTheme = (themeName: ThemeType) => {
    localStorage.setItem("currentTheme", themeName);
    dispatch(updateCurrentTheme(themeName));
  };

  const theme = themeMap[currentTheme] || lightTheme;

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, toggleTheme }}>
      <ThemeProvider theme={theme}>
        
          <div
            style={{
              backgroundColor: theme.palette.background.default,
              color: theme.palette.text.primary,
              padding: '0px',
            }}
          >
           <CssBaseline />
           {children}
          </div>
       
        
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeContext must be used within ThemeContextProvider");
  }
  return context;
};
