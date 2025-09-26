import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import getAzureADToken from "../api/getAzureADToken";
import apiClient from "../api/apiClient";
import { getAuthToken } from "../api/getAuthToken";

interface ValidationData {
  success_count: number;
  fail_count: number;
  failed_rows: any[];
}

interface InsertionData {
  inserted: number;
  skipped: number;
}

interface IngestState {
  validation: ValidationData | null;
  insertion: InsertionData | null;
  loading: boolean;
  error: string | null;
}

const initialState: IngestState = {
  validation: null,
  insertion: null,
  loading: false,
  error: null,
};

export const fetchIngestResult = createAsyncThunk(
  "ingest/fetchResult",
  async (id: any, { rejectWithValue }) => {
    try {
const token = await getAuthToken();
      const response = await apiClient(token).post(
        "/ingest/" + id + "/"
      );

      const data = response.data;
      if (data.success) {
        return data.data;
      } else {
        console.log("data",data);
        return rejectWithValue(data.error || "Ingest failed");
      }
    } catch (error: any) {
      console.log("error",error);
      return rejectWithValue(error.response?.data?.data?.detail || "Unknown error occurred");
    }
  }
);

const ingestSlice = createSlice({
  name: "ingest",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngestResult.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIngestResult.fulfilled, (state, action) => {
        state.loading = false;
        state.validation = action.payload.validation;
        state.insertion = action.payload.insertion;
      })
      .addCase(fetchIngestResult.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default ingestSlice.reducer;
