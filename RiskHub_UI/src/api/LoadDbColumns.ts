import axios from 'axios';
import { getAuthToken } from './getAuthToken';
interface dbPayload {
  host: string,
  port: number,
  dbname: string,
  user: string,
  password: string,
  service_name: string,
  dsn: string,
  schema: string,
  object_name: string,
  object_type: string,
  preview: boolean

}
const LoadDbColumns = async (dbPayload: dbPayload) => {
  try {
    console.log("dbPayload", `${dbPayload}`);
    const token = await getAuthToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await axios.post(
      `${process.env.REACT_APP_API_BASE_URL}db-columns/`,
      dbPayload,
      { headers }
    );
    return response.data?.data;
  } catch (error: any) {
    console.log(" error", error)    
    console.log(" error.request?.responseText",  error.request?.responseText)
    console.log("error.response?.data?.data ",  error.response?.data?.data )
    let errorMessage = "Unexpected error!";
    
    if (error.response?.data?.data) {
      if (typeof error.response.data.data === 'object') {
        errorMessage = JSON.stringify(error.response.data.data);
        console.log("errorMessage",  errorMessage )
      } else {
        errorMessage = error.response.data.data;
      }
    }
    
    throw new Error(errorMessage);
  }
};

export default LoadDbColumns;
