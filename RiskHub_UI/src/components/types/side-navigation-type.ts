import { ReactNode } from "react";

export interface JwtPayload {
  sub: string; // Subject (usually the user ID)
  name: string; // User's name
  exp: number; // Expiration time
  roles: [];
  unique_name: string;
}


export type ThemeType = "light" | "dark" | "blue" | "green";

export interface ThemeContextProps {
  theme: ThemeType;
  toggleTheme: (themeName: ThemeType) => void;
}

export interface ThemeContextProviderProps {
  children: ReactNode;
}


