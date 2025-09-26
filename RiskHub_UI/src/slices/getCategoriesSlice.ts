import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiClient from '../api/apiClient';
import getAzureADToken from '../api/getAzureADToken';
import { getAuthToken } from '../api/getAuthToken';

export const getCategories = createAsyncThunk(
  'getCategories/getCategories',
  async (_, thunkAPI) => {

    try {
const token = await getAuthToken();
      const response = await apiClient(token).get('masters/');
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue('Failed to fetch categories');
    }
  }
);

const getCategoriesSlice = createSlice({
  name: 'getCategories',
  initialState: {
    categories: [],
    loading: false,
    error: '' as string | null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCategories.pending, (state) => {
        console.log("thunk call slice");
        state.loading = true;
        state.error = null;
      })
      .addCase(getCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload?.data;
      })
      .addCase(getCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ? String(action.payload) : null;
      });
  },
});

export default getCategoriesSlice.reducer;