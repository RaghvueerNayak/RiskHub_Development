
import axios from "axios";
import { getAuthToken } from "./getAuthToken";
interface FileConnectionPayload {
  path: string;
  file_type: string;
  file:File,
  fileEncoding?: string;
  // Excel specific
  sheet_name?: string;
  named_range?: string;
  header?: boolean;
  // CSV/TXT specific
  delimiter?: string;
   excelUseSpecificRange?:boolean;
        excelSpecificRange?:string;
}
const LoadExcelColumns = async (payload: FileConnectionPayload) => {
  console.log("FileConnectionPayload payload",payload)
  try {
    const formData = new FormData();
    Object.keys(payload).forEach(key => {
      const value = payload[key as keyof FileConnectionPayload];
      if (value instanceof File) {
        formData.append(key, value, value.name);
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });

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
     console.log("error", error)
    console.log(" error.response?.data?.message", error.response?.data?.message)
    throw new Error(
      error.response?.data?.data?.message || "Unexpected error!"
    );
  }
};

export default LoadExcelColumns;








