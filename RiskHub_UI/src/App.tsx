import { useAuth0 } from "@auth0/auth0-react";
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal,
} from "@azure/msal-react";
import OktaAuth, { toRelativeUrl } from "@okta/okta-auth-js";
import { LoginCallback, Security } from "@okta/okta-react";
import { useEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import "./App.css";
import { loginRequest } from "./auth-config";
import Dashboard from "./components/dashboard/Dashboard";
import DashboardLayoutDesign from "./components/dashboard-layout-design/DashboardLayoutDesign";
import DataSource from "./components/data-source/DataSource";
import ErrorPage from "./components/error-page/ErrorPage";
import RouteErrorPage from "./components/error-page/RouteErrorPage";
import ModuleGridView from "./components/layout-designer/ModuleGridView";
import ModuleRenderer from "./components/module-render/ModuleRenderer";
import RiskHubDashboard from "./components/module-render/RiskHubDashboard";
import DashboardLayoutBasic from "./components/side-navigation/sideNavBar";
import SignIn from "./components/sign-in/SignIn";
import { getColumnDefinitionConfigData } from "./slices/columnDefinitionConfigSlice";
import { getModulesDetail } from "./slices/dashboardLayoutSlice";
import { getDataSourceDetails } from "./slices/dataSourceDetailsSlice";
import { getLookupReference } from "./slices/lookupReferenceSlice";
import { AppDispatch, RootState } from "./store/store";
// 1. Core grid structure (Required)
import "ag-grid-community/styles/ag-grid.css";

// 2. The theme you want to use (Required)
import "ag-grid-community/styles/ag-theme-alpine.css";

// 3. Your custom theme overrides (Optional, but you have it)
import "./global.css";

const oktaAuth = new OktaAuth({
  issuer: String(process.env.REACT_APP_OKTA_ISSUER),
  clientId: String(process.env.REACT_APP_OKTA_CLIENT_ID),
  redirectUri:
    window.location.origin + String(process.env.REACT_APP_OKTA_REDIRECT_URI || '/callback'),
  scopes: ["openid", "profile", "email", "groups", "offline_access"],
  pkce: true,
  tokenManager: {
    storage: String(process.env.REACT_APP_OKTA_STORAGE || 'sessionStorage') as any,
  },
});

function App() {
  const { instance } = useMsal();
  const activeAccount = instance.getActiveAccount();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading, loginWithRedirect, user,getAccessTokenSilently  } = useAuth0();
  const { modulesDetail } = useSelector(
    (state: RootState) => state.dashboardLayout
  );

useEffect(() => {
  const fetchAndStoreToken = async () => {
    try {
      const token = await getAccessTokenSilently();
      localStorage.setItem('authToken', token);
      dispatch(getColumnDefinitionConfigData());
      dispatch(getModulesDetail());
      dispatch(getLookupReference());
      dispatch(getDataSourceDetails());

    } catch (e) {
      console.error("Error fetching and storing token:", e);
    }
  };
  if (isAuthenticated) {
    fetchAndStoreToken();
  }
}, [dispatch, isAuthenticated, getAccessTokenSilently]); // Add the correct dependencies
  const RestoreOriginalUriWrapper = () => {
    const navigate = useNavigate();

    const restoreOriginalUri = async (_oktaAuth: any, originalUri: any) => {
      navigate(toRelativeUrl(originalUri || "/", window.location.origin));
    };

    return (
      <Security restoreOriginalUri={restoreOriginalUri} oktaAuth={oktaAuth}>
        <Routes>
          <Route
            path="/"
            element={<DashboardLayoutBasic />}
            errorElement={<RouteErrorPage />}
          >
            <Route
              index
              element={<Dashboard />}
              errorElement={<RouteErrorPage />}
            />
            <Route path="/dataSource" element={<DataSource />} />
            <Route path="/layoutDesigner" element={<ModuleGridView />} />
          </Route>
          <Route path="/signIn" element={<SignIn />} />
          <Route path="/callback" Component={LoginCallback} />
        </Routes>
      </Security>
    );
  };

  useEffect(() => {
    if (
      isLoading != null &&
      isAuthenticated != null &&
      !isLoading &&
      !isAuthenticated
    ) {
      loginWithRedirect().catch((err) => console.error("Login error:", err));
    }
  }, [isLoading, isAuthenticated, loginWithRedirect]);
  
  // Fetch and cache Auth0 access token for API calls
  useEffect(() => {
    const cacheAuth0Token = async () => {
      if (process.env.REACT_APP_AUTHENTICATION === 'auth0' && isAuthenticated) {
        try {
          const token = await getAccessTokenSilently({
            authorizationParams: {
              audience: process.env.REACT_APP_AUTH0_AUDIENCE,
            },
          });
          if (token) {
            localStorage.setItem('auth0Token', token);
          }
        } catch (e) {
          console.error('Failed to get Auth0 token', e);
        }
      }
    };
    cacheAuth0Token();
  }, [isAuthenticated, getAccessTokenSilently]);
  useEffect(() => {
    dispatch(getColumnDefinitionConfigData());
    dispatch(getModulesDetail());
    dispatch(getLookupReference());
    dispatch(getDataSourceDetails());
  }, [dispatch]);

  switch (process.env.REACT_APP_AUTHENTICATION) {
    case "azureAd":
      return (
        <BrowserRouter>
          <AuthenticatedTemplate>
            {activeAccount ? (
              <ErrorBoundary
                FallbackComponent={ErrorPage}
                onReset={() => {}}
                resetKeys={["someKey"]}
              >
                <Routes>
                  <Route
                    path="/"
                    element={<DashboardLayoutBasic />}
                    errorElement={<RouteErrorPage />}
                  >
                    {}
                    <Route path="/dataSource" element={<DataSource />} />
                    <Route
                      path="/dashboardLayoutDesigner"
                      element={<DashboardLayoutDesign />}
                    />
                    <Route
                      path="/layoutDesigner"
                      element={<ModuleGridView />}
                    />
                    <Route path="/" element={<ModuleGridView />} />
                    {modulesDetail?.map((details) => {
                      if (details.module_name === "RiskHub Dashboard") {
                        return (
                          <Route
                            key={details.module_name}
                            path={`/${details.module_name.toLowerCase()}`}
                            element={<RiskHubDashboard />}
                          />
                        );
                      }
                      return (
                        <Route
                          key={details.module_name}
                          path={`/${details.module_name.toLowerCase()}/:moduleId/:moduleName`}
                          element={<ModuleRenderer key={details.module_name} />}
                        />
                      );
                    })}
                    <Route path="*" element={<RouteErrorPage />} />
                  </Route>
                  <Route path="/signIn" element={<SignIn />} />
                </Routes>
              </ErrorBoundary>
            ) : null}
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            <LoginRedirectComponent />
          </UnauthenticatedTemplate>
        </BrowserRouter>
      );
      break;
    case "okta":
      return (
        <BrowserRouter>
          <ErrorBoundary
            FallbackComponent={ErrorPage}
            onReset={() => {}}
            resetKeys={["someKey"]}
          >
            <RestoreOriginalUriWrapper />
          </ErrorBoundary>
        </BrowserRouter>
      );
      break;
    case "auth0":
      // 1. Handle the loading state
      if (isLoading) {
        return <div>Loading Auth0 session...</div>;
      }

      // 2. The useEffect above handles redirection, but this is a fallback state
      if (!isAuthenticated) {
        return <div>Redirecting to login...</div>;
      }

      // 3. Once authenticated, render the main application
      return (
        <BrowserRouter>
          <ErrorBoundary
            FallbackComponent={ErrorPage}
            onReset={() => {}}
            resetKeys={[user?.sub]} // Use a key from the user object
          >
          <Routes>
                  <Route
                    path="/"
                    element={<DashboardLayoutBasic />}
                    errorElement={<RouteErrorPage />}
                  >
                    {}
                    <Route path="/dataSource" element={<DataSource />} />
                    <Route
                      path="/dashboardLayoutDesigner"
                      element={<DashboardLayoutDesign />}
                    />
                    <Route
                      path="/layoutDesigner"
                      element={<ModuleGridView />}
                    />
                    <Route path="/" element={<ModuleGridView />} />
                    {modulesDetail?.map((details) => {
                      if (details.module_name === "RiskHub Dashboard") {
                        return (
                          <Route
                            key={details.module_name}
                            path={`/${details.module_name.toLowerCase()}`}
                            element={<RiskHubDashboard />}
                          />
                        );
                      }
                      return (
                        <Route
                          key={details.module_name}
                          path={`/${details.module_name.toLowerCase()}/:moduleId/:moduleName`}
                          element={<ModuleRenderer key={details.module_name} />}
                        />
                      );
                    })}
                    <Route path="*" element={<RouteErrorPage />} />
                  </Route>
                  <Route path="/signIn" element={<SignIn />} />
                </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      );
      break;
    default:
      return (
        <BrowserRouter>
          <AuthenticatedTemplate>
            {activeAccount ? (
              <ErrorBoundary
                FallbackComponent={ErrorPage}
                onReset={() => {}}
                resetKeys={["someKey"]}
              >
                <Routes>
                  <Route
                    path="/"
                    element={<DashboardLayoutBasic />}
                    errorElement={<RouteErrorPage />}
                  >
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/dataSource" element={<DataSource />} />
                    {}
                    <Route
                      path="/layoutDesigner"
                      element={<ModuleGridView />}
                    />
                    <Route path="*" element={<RouteErrorPage />} />
                  </Route>
                  <Route path="/signIn" element={<SignIn />} />
                </Routes>
              </ErrorBoundary>
            ) : null}
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            <LoginRedirectComponent />
          </UnauthenticatedTemplate>
        </BrowserRouter>
      );
      break;
  }
}

export default App;
export const LoginRedirectComponent = () => {
  const { instance } = useMsal();

  useEffect(() => {
    if (!instance.getActiveAccount()) {
      instance
        .loginRedirect({
          ...loginRequest,
          prompt: "select_account", // Replace 'created' with a valid value
        })
        .catch((error) => console.log("Login redirect error:", error));
    }
  }, [instance]);

  return <div>Redirecting to login...</div>;
};

