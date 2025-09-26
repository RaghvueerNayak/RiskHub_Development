import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import  store  from './store/store'
import { Provider } from 'react-redux'
import { EventType, PublicClientApplication, AuthenticationResult} from '@azure/msal-browser';
import { msalConfig } from './auth-config';
import { MsalProvider } from '@azure/msal-react';
import { ThemeContextProvider } from './components/side-navigation/themeContext';
import { Auth0Provider } from '@auth0/auth0-react';
import { SnackbarProvider } from './common/components/snackbar/CustomizedSnackbarNew';
// 1. Core grid structure (Required)
import "ag-grid-community/styles/ag-grid.css";

// 2. The theme you want to use (Required)
import "ag-grid-community/styles/ag-theme-balham.css";

// 3. Your custom theme overrides (Optional, but you have it)
import "./global.css"; 

//MSAL Azure AD
//MSAL should instantiated outside of component tree so that at time of rerendering it will not re-instantiated
export const instance = new PublicClientApplication(msalConfig);

if (!instance.getActiveAccount() && instance.getAllAccounts().length > 0) {
  instance.setActiveAccount(instance.getAllAccounts()[0]);
}

//Listen for sign-in event and set active account
instance.addEventCallback((event)=>{
  if (event.eventType === EventType.LOGIN_SUCCESS) {
    const payload = event.payload as AuthenticationResult; // Narrow the type

    if (payload && payload.account) {
      instance.setActiveAccount(payload.account);
    }
  }
})


const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

switch(process.env.REACT_APP_AUTHENTICATION){
  case 'azureAd':
    root.render(
      <React.StrictMode>
        <MsalProvider instance={instance}>
          <Provider store={store}>
            <SnackbarProvider>
            <ThemeContextProvider>
              <App/>
            </ThemeContextProvider>
            </SnackbarProvider>
          </Provider>
        </MsalProvider>
      </React.StrictMode>
    );
    break;
  case 'okta':
    root.render(
      <React.StrictMode>
        <Provider store={store}>
          <ThemeContextProvider>
            <App/>
          </ThemeContextProvider>
        </Provider>
      </React.StrictMode>
    );
    break;
  case 'auth0' :
    root.render(

      <React.StrictMode>
        <Auth0Provider
          domain={String(process.env.REACT_APP_AUTHO_DOMAIN_ID)}
          clientId={String(process.env.REACT_APP_AUTH0_CLIENT_ID)}
          authorizationParams={{
            audience: process.env.REACT_APP_AUTH0_AUDIENCE,
            redirect_uri: window.location.origin,
          }}
        >
          <Provider store={store}>
            <SnackbarProvider> 
            <ThemeContextProvider>
              <App/>
             </ThemeContextProvider>
             </SnackbarProvider>
          </Provider>
        </Auth0Provider>  
      </React.StrictMode>
      
    );
    break;
    default:
      root.render(
      <React.StrictMode>
        <MsalProvider instance={instance}>
          <Provider store={store}>
           <SnackbarProvider>
            <ThemeContextProvider>
              <App/>
            </ThemeContextProvider>
            </SnackbarProvider>
          </Provider>
        </MsalProvider>
      </React.StrictMode>
    );
    break;
}

reportWebVitals();
