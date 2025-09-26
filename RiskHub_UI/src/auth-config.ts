import { Configuration } from "@azure/msal-browser";
import { LogLevel } from "@azure/msal-browser";

export const msalConfig: Configuration = {
    auth: {
      clientId: String(process.env.REACT_APP_AZURE_AD_CLIENT_ID), 
      authority: String(process.env.REACT_APP_AZURE_AD_AUTHORITY), 
      redirectUri: "/", 
      postLogoutRedirectUri: "/",
      navigateToLoginRequestUrl: false
    },
    cache: {
      cacheLocation: "sessionStorage", 
      storeAuthStateInCookie: false,
    },
    system:{
        loggerOptions:{
            loggerCallback: (level, message, containsPii) =>{
                if(containsPii){
                    return;
                }
                switch(level){
                    case LogLevel.Error:
                        return;
                    case LogLevel.Info:
                        return;
                    case LogLevel.Verbose:
                        return;
                    case LogLevel.Warning:
                        return;
                    default:
                        return;
                }
            }
        }
    }
  };

  export const loginRequest = {
    scopes: [String(process.env.REACT_APP_AZURE_AD_SCOPE)], 
  };