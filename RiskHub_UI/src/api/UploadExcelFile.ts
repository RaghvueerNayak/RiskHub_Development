// UploadExcelFile.ts
import axios from "axios";
import { getAuthToken } from "./getAuthToken";

export const uploadExcelFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const response = await axios.post(
      `${process.env.REACT_APP_API_BASE_URL}preview-columns/`,
      formData,
      { headers }
    );
    return response.data?.data;
  } catch (error: any) {  
     console.log(" error", error)    
    console.log(" error.request?.responseText",  error.request?.responseText)
    throw new Error(
      error.response?.data?.data?.message || "Unexpected error!"
    );
  }
};
