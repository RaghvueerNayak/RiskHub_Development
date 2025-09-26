import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiClient from '../api/apiClient';
import getAzureADToken from '../api/getAzureADToken';
import { getAuthToken } from '../api/getAuthToken';

export const getAllPublicSchema = createAsyncThunk(
  'getAllSchema/getAllSchema',
  async (_, thunkAPI) => {

    try {
      const token = await getAuthToken();
      console.log("thunk call",apiClient);
      const response = await apiClient(token).get('/dbschema-inspect/list_objects/?schema=usercustom');
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue('Failed to fetch categories');
    }
  }
);

interface objectsType{
  name:string;
  type:string;
}
interface SchemaType {
  schema:string;
  objects:objectsType[]
}
interface SchemaState {
  getAllSchema: SchemaType | null;
  loading: boolean;
  error: string | null;
}
const initialState: SchemaState = {
  getAllSchema: null,
  loading: false,
  error: null,
};
const getAllSchemaSlice = createSlice({
  name: 'getAllSchema',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllPublicSchema.pending, (state) => {
        console.log("thunk call slice");
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllPublicSchema.fulfilled, (state, action) => {
        state.loading = false;
        state.getAllSchema = action.payload?.data;
      })
      .addCase(getAllPublicSchema.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ? String(action.payload) : null;
      });
  },
});

export default getAllSchemaSlice.reducer;