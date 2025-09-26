import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import getAzureADToken from "../api/getAzureADToken";
import apiClient from "../api/apiClient";
import { getAuthToken } from "../api/getAuthToken";

interface DataExportState {
  columns: string[];
  rows: any[];
  loading: boolean;
  error: string | null;
}

const initialState: DataExportState = {
  columns: [],
  rows: [],
  loading: false,
  error: null,
};

// Async thunk to fetch data export by ID
export const fetchDataExportById = createAsyncThunk(
  "dataExport/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
 const token = await getAuthToken();
      const response = await apiClient(token).post(
        "/data-source-export/" + id + "/"
      );

      const data = response.data;

      if (data.success) {
        return data.data;
      } else {
        return rejectWithValue(data.error || "Failed to fetch export data");
      }
    } catch (error: any) {
      return rejectWithValue(error.message || "Unknown error");
    }
  }
);

// Slice
const dataSourceExportSlice = createSlice({
  name: "dataExport",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDataExportById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDataExportById.fulfilled, (state, action) => {
        state.loading = false;
        state.columns = action.payload.columns;
        state.rows = action.payload.rows;
      })
      .addCase(fetchDataExportById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default dataSourceExportSlice.reducer;
