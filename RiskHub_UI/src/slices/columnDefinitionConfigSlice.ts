import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import apiClient from "../api/apiClient";
import getAzureADToken from "../api/getAzureADToken";
import { getAuthToken } from "../api/getAuthToken";

export const getColumnDefinitionConfigData = createAsyncThunk(
  "getConfig/getConfigData",
  async (_, thunkAPI) => {

    try {
      const token = await getAuthToken();
      const response = await apiClient(token).get(`userconfigs/`);
      return response.data;

    } catch (error) {
      console.error("Failed to fetch config data", error);
      return thunkAPI.rejectWithValue("Failed to fetch config data");
    }
  }
);

export const addColumnDefinitionConfigData = createAsyncThunk(
  "getConfig/addConfigData",
  async (configData:any, thunkAPI) => {
    let token;
    switch (process.env.REACT_APP_AUTHENTICATION) {
      case "azureAd":
        token = await getAzureADToken();
        break;
      case "okta":
        token = localStorage.getItem("oktaToken");
        break;
      default:
        token = await getAzureADToken();
        break;
    }

    try {
      const response = await apiClient(token).post("userconfigs/", configData);
      return response.data;
      
    } catch (error) {
      console.log("Failed to save config data");
      return thunkAPI.rejectWithValue("Failed to save config data");
    }
  }
);

const columnDefinitionConfigSlice = createSlice({
  name: "columnDefinitionConfig",
  initialState: {
    configData: [],
    loading: false,
    error: null,
    configStatus: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getColumnDefinitionConfigData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getColumnDefinitionConfigData.fulfilled, (state, action) => {
        state.loading = false;
        state.configData = action.payload?.data;
      })
      .addCase(getColumnDefinitionConfigData.rejected, (state, action) => {
        console.error("Failed to fetch config data");
        state.loading = false;
        state.configData = [];
        state.error = action.payload;
      })
      //addColumnDefinitionConfigData
      .addCase(addColumnDefinitionConfigData.pending, () => {
        console.log("Saving config data...");
        //state.configStatus = "saving";
      })
      .addCase(addColumnDefinitionConfigData.fulfilled, () => {
        console.log("Config data saved successfully.");
        //state.configStatus = "saved";
        //state.configData = action.payload;
        //thunkAPI.dispatch(getUsers());
      })
      .addCase(addColumnDefinitionConfigData.rejected, () => {
        //console.log("Failed to save config data");
        //state.configStatus = "error";
        //state.error = action.payload;
      });
  },
});

export default columnDefinitionConfigSlice.reducer;