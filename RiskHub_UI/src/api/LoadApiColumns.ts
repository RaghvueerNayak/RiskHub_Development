import axios from "axios";
import { getAuthToken } from "./getAuthToken";
interface APIPayload {
  base_url: string;
  auth_type: string;
  token: string;
  username?: string;
  password?: string;
  method: string;
  preview: boolean;
  download_format: string;
  endpoint:string;
  api_key_name?: string;
  api_key_in?: "header" | "query";
  headers?: Record<string, any>;
  apiRequestTimeout?: number;
  params?: Record<string, any>;
  data_key?: string;
  return_raw?: boolean;
}

const LoadApiColumns = async (APIPayload: APIPayload) => {
  try {
    console.log("APIPayload", `${APIPayload}`);
    const token = await getAuthToken();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await axios.post(
      `${process.env.REACT_APP_API_BASE_URL}preview-api-data/`,
      APIPayload,
      { headers }
    );
    // API responses are wrapped as { success, data, error }
    // Return the inner data object for consistency with existing callers
    return response.data?.data;
  } catch (error: any) {
    console.log(" error", error)    
    console.log(" error.request?.responseText",  error.request?.responseText)
    throw new Error(
      error.response?.data?.data?.message || "Unexpected error!"
    );
  }
};

export default LoadApiColumns;
