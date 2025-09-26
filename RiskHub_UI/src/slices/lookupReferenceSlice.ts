import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import getAzureADToken from "../api/getAzureADToken";
import apiClient from "../api/apiClient";
import { lookupValueType } from "../components/types/lookupReferenceType";
import { getAuthToken } from "../api/getAuthToken";


export type initialStateType = {
    lookupValues: lookupValueType[]
}

const initialState: initialStateType = {
    lookupValues: []
}

export const getLookupReference = createAsyncThunk(
    'lookup/getLookupReference', 
    async (_, thunkAPI) => {
const token = await getAuthToken(); 
      try {
        const response = await apiClient(token).get('lookups/');
        return response.data;
      } catch (error) {
        console.log('Failed to fetch Users');
        return thunkAPI.rejectWithValue('Failed to fetch Users');
      }
    }
);


const lookupReferenceSlice = createSlice({
    name:"lookupReference",
    initialState:{
        lookupValues:[]
    },
    reducers:{},
    extraReducers: (builder) => {
        builder
            .addCase(getLookupReference.pending, (state, action) => {

            })
            .addCase(getLookupReference.fulfilled, (state, action) => {
                const newLookupValues = action.payload.data.map((lookupVal)=>({
                    lookupId: lookupVal.lookup_id,
                    lookupCategory: lookupVal.lookup_category,
                    lookupValue: lookupVal.lookup_value,
                }));
                state.lookupValues = newLookupValues;
            })
            .addCase(getLookupReference.rejected, (state, action) => {

            })
    }
})

export default lookupReferenceSlice.reducer;
export const {} = lookupReferenceSlice.actions;