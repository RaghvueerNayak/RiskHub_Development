import { createSlice } from "@reduxjs/toolkit";

export type ThemeType = "light" | "dark" | "blue" | "green";

type themeContextType = {
    currentTheme : ThemeType
}

const initialState: themeContextType = {
    currentTheme : (localStorage.getItem("currentTheme") as ThemeType) || 'light'
}

const themeContextSlice = createSlice({
    name:'themeContext',
    initialState,
    reducers:{
        updateCurrentTheme:(state, action)=>{
            state.currentTheme=action.payload;
        }
    }
});

export default themeContextSlice.reducer;
export const {updateCurrentTheme } = themeContextSlice.actions;