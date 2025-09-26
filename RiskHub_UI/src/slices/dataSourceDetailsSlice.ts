import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import apiClient from "../api/apiClient";
import getAzureADToken from "../api/getAzureADToken";
import {
  dataSourceType,
  FetchedDataSource,
  NewDataSourcePayload,
} from "../components/types/data-source-type";
import { getAuthToken } from "../api/getAuthToken";


type initialStateType = {
  containerDataSourceList: dataSourceType[];
  isLoading: boolean;
  isSuccess: boolean;
  errorMessage: string | null;
  selectedDataSource: FetchedDataSource | null;
  isFetchingDetails: boolean;
};

const initialState: initialStateType = {
  containerDataSourceList: [],
  isLoading: false,
  isSuccess: false,
  errorMessage: null,
  selectedDataSource: null,
  isFetchingDetails: false,
};

export const addDataSourceDetails = createAsyncThunk(
  "datasources/add",
  async (sourceData: NewDataSourcePayload, { rejectWithValue }) => {
    try {
      const token = await getAuthToken();
      const response = await apiClient(token).post(
        "/source_configurations/",
        sourceData
      );
      return response.data;
     } catch (error: any) {
      const errorData = error.response?.data?.error?.message;
      return rejectWithValue(errorData || "Unexpected error");
    }
  }
);

export const editDataSourceDetails = createAsyncThunk(
  "datasources/edit",
  async (sourceData: NewDataSourcePayload, { rejectWithValue }) => {

    try {
      const token = await getAuthToken();
      const response = await apiClient(token).put(
        `/source_configurations/${sourceData.id}/`,
        sourceData
      );
      return response.data;
    } catch (error: any) {
      const errorData = error.response?.data?.error?.message;
      console.log("error",error);
      console.log("errorData",errorData);
      return rejectWithValue(errorData || "Unexpected error");
    }
  }
);

export const deleteDataSourceDetails = createAsyncThunk(
  "datasources/delete",
  async (source_id: number, { rejectWithValue }) => {
    try {
      const token = await getAuthToken();
      const response = await apiClient(token).delete(
        "/source_configurations/" + source_id + "/"
      );
      return response.data;
     } catch (error: any) {
      const errorData = error.response?.data?.error?.message;
      return rejectWithValue(errorData || "Unexpected error");
    }
  }
);

export const getDataSourceDetailsById = createAsyncThunk(
  "datasources/editById",
  async (source_id:any, { rejectWithValue }) => {
    try {
      const token = await getAuthToken();
      const response = await apiClient(token).get(
        "/source_configurations/" + source_id + "/"
      );
      return response.data;
  } catch (error: any) {
      const errorData = error.response?.data?.error?.message;
      return rejectWithValue(errorData || "Unexpected error");
    }
  }
);

export const getDataSourceDetails = createAsyncThunk(
  "datasources/get",
  async (_, { rejectWithValue }) => {
    try {
      const token = await getAuthToken();
      console.log("token",token);
      const response = await apiClient(token).get("/source_configurations");
      return response.data;
    } catch (error: any) {
      const errorData = error.response?.data?.error?.message;
      return rejectWithValue(errorData || "Unexpected error");
    }
  }
);

const dataSourceDetailsSlice = createSlice({
  name: "dataSourceDetails",
  initialState,
  reducers: {
    updateDataSourceVariable: (state) => {
      state.isSuccess = false;
      state.isLoading = false;
      state.errorMessage = null;
    },
      clearSelectedDataSource: (state) => {
            state.selectedDataSource = null;
            state.errorMessage = null;
        }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDataSourceDetails.pending, (state) => {
        //state.isSuccess = false;
        //state.isLoading = true;
        //state.errorMessage = null;
      })
      .addCase(getDataSourceDetails.fulfilled, (state, action) => {
        //state.isSuccess = true;
        //state.isLoading = false;
        state.containerDataSourceList = action.payload?.data;
        console.log("containerDataSourceList", action.payload);
      })
      .addCase(getDataSourceDetails.rejected, (state, action) => {
        //state.isSuccess = false;
        //state.isLoading = false;
        state.errorMessage = action.payload ? String(action.payload) : null;
      })
      .addCase(addDataSourceDetails.pending, (state) => {
        state.isSuccess = false;
        state.isLoading = true;
        state.errorMessage = null;
      })
      .addCase(addDataSourceDetails.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.isLoading = false;
        state.errorMessage = null;
      })
      .addCase(addDataSourceDetails.rejected, (state, action) => {
        state.isSuccess = false;
        state.isLoading = false;
        state.errorMessage = action.payload ? String(action.payload) : null;
      })
      .addCase(editDataSourceDetails.pending, (state) => {
        state.isSuccess = false;
        state.isLoading = true;
        state.errorMessage = null;
      })
      .addCase(editDataSourceDetails.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.isLoading = false;
        state.errorMessage = null;
      })
      .addCase(editDataSourceDetails.rejected, (state, action) => {
        state.isSuccess = false;
        state.isLoading = false;
        state.errorMessage = action.payload ? String(action.payload) : null;
      })
      .addCase(deleteDataSourceDetails.pending, (state) => {
        state.isSuccess = false;
        state.isLoading = true;
        state.errorMessage = null;
      })
      .addCase(deleteDataSourceDetails.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.isLoading = false;
      })
      .addCase(deleteDataSourceDetails.rejected, (state, action) => {
        state.isSuccess = false;
        state.isLoading = false;
        state.errorMessage = action.payload ? String(action.payload) : null;
      })
      .addCase(getDataSourceDetailsById.pending, (state) => {
        state.isFetchingDetails = true;
        state.errorMessage = null;
      })
      .addCase(getDataSourceDetailsById.fulfilled, (state, action) => {
        state.isFetchingDetails = false;
        state.selectedDataSource = action.payload.data; // Store the fetched record here
      })
      .addCase(getDataSourceDetailsById.rejected, (state, action) => {
        state.isFetchingDetails = false;
        state.errorMessage = action.payload ? String(action.payload) : null;
      });
  },
});

export default dataSourceDetailsSlice.reducer;
export const { updateDataSourceVariable,clearSelectedDataSource  } = dataSourceDetailsSlice.actions;
