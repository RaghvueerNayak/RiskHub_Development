import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import getAzureADToken from "../api/getAzureADToken";
import apiClient from "../api/apiClient";
import { masterDataType } from "../components/types/lookupReferenceType";
import { getAuthToken } from "../api/getAuthToken";


export type initialStateType = {
    masterData: masterDataType[]
}

const initialState: initialStateType = {
    masterData: []
}

export const getMasterData = createAsyncThunk(
    'masterData/getMasterData', 
    async (_, thunkAPI) => {
const token = await getAuthToken();
      try {
        const response = await apiClient(token).get('masters/');
        return response.data;
      } catch (error) {
        console.log('Failed to fetch Users');
        return thunkAPI.rejectWithValue('Failed to fetch Users');
      }
    }
);


const masterDataSlice = createSlice({
    name:"masterData",
    initialState:{
        masterData:[]
    },
    reducers:{},
    extraReducers: (builder) => {
        builder
            .addCase(getMasterData.pending, (state, action) => {

            })
            .addCase(getMasterData.fulfilled, (state, action) => {
                state.masterData = action.payload?.data;
            })
            .addCase(getMasterData.rejected, (state, action) => {

            })
    }
})

export default masterDataSlice.reducer;
export const {} = masterDataSlice.actions;