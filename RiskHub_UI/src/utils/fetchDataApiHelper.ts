import apiClient from "../api/apiClient";
import getAzureADToken from "../api/getAzureADToken";

export const fetchDataApiHelper = async (methodToCall: string) => {

  var token: string | undefined | null;
  switch (process.env.REACT_APP_AUTHENTICATION) {
    case 'azureAd':
      token = await getAzureADToken();
      break;
    case 'okta':
      token = localStorage.getItem("oktaToken");
      break;
    case 'auth0':
      token = localStorage.getItem("auth0Token");
      break;
    default:
      token = await getAzureADToken();
      break;
  }

  try {
    const response = await apiClient(token).get(methodToCall);
    return response.data.data;
  }
  catch (error: any) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(error.message || "Failed to fetch data");
  }
}

export const addDataApiHelper = async (methodToCall: string, dataToAdd: any) => {

  var token: string | undefined | null;
  switch (process.env.REACT_APP_AUTHENTICATION) {
    case 'azureAd':
      token = await getAzureADToken();
      break;
    case 'okta':
      token = localStorage.getItem("oktaToken");
      break;
    case 'auth0':
      token = localStorage.getItem("auth0Token");
      break;
    default:
      token = await getAzureADToken();
      break;
  }

  try {
    const response = await apiClient(token).post(methodToCall, dataToAdd);
    return response.data.data;
  }
  catch (error: any) {
    console.error("Error in addDataApiHelper:", error);
    let messageToThrow = "Failed to add data.";

    if (error.isAxiosError && error.response) {
      if (error.response.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'object' && errorData !== null) {
          messageToThrow = JSON.stringify(errorData, null, 2);
        }
        else if (typeof errorData === 'string' && errorData.trim() !== '') {
          messageToThrow = errorData;
        }
        else if (error.message) {
          messageToThrow = error.message;
        }
      } else if (error.message) {
        messageToThrow = error.message;
      }
    } else if (error.message) {
      messageToThrow = error.message;
    }

    throw new Error(messageToThrow);

  }
}

export const editDataApiHelper = async (methodToCall: string, dataToAdd: any) => {

  var token: string | undefined | null;
  switch (process.env.REACT_APP_AUTHENTICATION) {
    case 'azureAd':
      token = await getAzureADToken();
      break;
    case 'okta':
      token = localStorage.getItem("oktaToken");
      break;
    case 'auth0':
      token = localStorage.getItem("auth0Token");
      break;
    default:
      token = await getAzureADToken();
      break;
  }
  //const apiUrl = methodToCall+dataToAdd.id
  try {
    const response = await apiClient(token).put(methodToCall, dataToAdd);
    return response.data.data;
  }
  catch (error: any) {
    console.error("Error in addDataApiHelper:", error);
    let messageToThrow = "Failed to add data.";
    if (error.isAxiosError && error.response) {
      if (error.response.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'object' && errorData !== null) {
          messageToThrow = JSON.stringify(errorData, null, 2);
        }
        else if (typeof errorData === 'string' && errorData.trim() !== '') {
          messageToThrow = errorData;
        }
        else if (error.message) {
          messageToThrow = error.message;
        }
      } else if (error.message) {
        messageToThrow = error.message;
      }
    } else if (error.message) {
      messageToThrow = error.message;
    }

    throw new Error(messageToThrow);
  }
}

export const deleteDataApiHelper = async (methodToCall: string, dataToAdd: any) => {

  var token: string | undefined | null;
  switch (process.env.REACT_APP_AUTHENTICATION) {
    case 'azureAd':
      token = await getAzureADToken();
      break;
    case 'okta':
      token = localStorage.getItem("oktaToken");
      break;
    case 'auth0':
      token = localStorage.getItem("auth0Token");
      break;
    default:
      token = await getAzureADToken();
      break;
  }
  try {
    const response = await apiClient(token).delete(methodToCall, dataToAdd);
    return response.data.data;
  }
  catch (error: any) {
    console.error("Error in addDataApiHelper:", error);

    let messageToThrow = "Failed to add data.";

    if (error.isAxiosError && error.response) {
      if (error.response.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'object' && errorData !== null) {
          messageToThrow = JSON.stringify(errorData, null, 2);
        }
        else if (typeof errorData === 'string' && errorData.trim() !== '') {
          messageToThrow = errorData;
        }
        else if (error.message) {
          messageToThrow = error.message;
        }
      } else if (error.message) {
        messageToThrow = error.message;
      }
    } else if (error.message) {
      messageToThrow = error.message;
    }

    throw new Error(messageToThrow);
  }
}
