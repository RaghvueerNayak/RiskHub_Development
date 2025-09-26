import getAzureADToken from "./getAzureADToken";


export const getAuthToken = async (): Promise<string | null | undefined> => {
  switch (process.env.REACT_APP_AUTHENTICATION) {
    case "azureAd":
    default:
      return await getAzureADToken();
    case "okta":
      return localStorage.getItem("oktaToken");
    case "auth0":
      return localStorage.getItem("auth0Token");
  }
};
