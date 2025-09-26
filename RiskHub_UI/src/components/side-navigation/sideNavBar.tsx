import { useAuth0 } from '@auth0/auth0-react';
import { useMsal } from '@azure/msal-react';
import * as Icons from "@mui/icons-material";
import DashboardIcon from '@mui/icons-material/Dashboard';
import DescriptionIcon from '@mui/icons-material/Description';
import { CssBaseline, Stack, Typography } from '@mui/material';
import { useOktaAuth } from '@okta/okta-react';
import { AppProvider, Navigation, type Session } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import { jwtDecode } from "jwt-decode";
import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { loginRequest } from '../../auth-config';
import { modulePermissionType, updateUserRole } from '../../slices/getUserPermissionSlice';
import { AppDispatch, RootState } from '../../store/store';
import CustomToolbarActions from './CustomToolbarActions';
import { ThemeContextProvider } from './themeContext';
import { JwtPayload } from '../types/side-navigation-type';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';


function useDemoRouter() {
  const location = useLocation();
  const navigate = useNavigate();

  return {
    pathname: location.pathname,
    searchParams: new URLSearchParams(location.search),
    navigate: (path: string | URL) => navigate(path),
  };
}

function CustomAppTitle() {
  const currentTheme = useSelector( (state:RootState)=>state.themeContext.currentTheme ); 

  if(currentTheme === 'green' || currentTheme==='light'){
    return (
      <Stack direction='row' spacing={2}>
        <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%", // Adjust as needed
              height: "100%", // Adjust as needed
            }}
          >
            <img
              src="CESLogoBlack.png"
              alt="Gen logo"
              style={{
                width:"30px",
                height:"30px",
              }}
            />
        </div>
        <Typography 
          variant="h6" 
          color='#000000' 
          sx={{display:'flex', alignItems:'center', fontWeight:'700'}}
        >
          RiskHub
        </Typography>
      </Stack>
    )
  }
  else{
    return (
      <Stack direction='row' spacing={2}>
        <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%", // Adjust as needed
              height: "100%", // Adjust as needed
            }}
          >
            <img
              src="CESLogo.png"
              alt="Gen logo"
              style={{
                width:"30px",
                height:"30px",
              }}
            />
        </div>
        <Typography 
          variant="h6" 
          color='#ffffff'
          sx={{display:'flex', alignItems:'center', fontWeight:'700'}}
        >
          RiskHub
        </Typography>
      </Stack>
    )
  }
}



export default function DashboardLayoutBasic() {
  
  const dispatch = useDispatch<AppDispatch>();
  //MSAL Azure AD Auth
  const { instance } = useMsal();
  //Okta Auth
  const oktaAuthResult = useOktaAuth();
  const { oktaAuth, authState } = oktaAuthResult || {};
  //Auth0 Auth
  const { user, isAuthenticated, isLoading, logout } = useAuth0();

  const {modulePermission} = useSelector((state: RootState)=>state.userPermission);
  const {modulesDetail} = useSelector((state: RootState) => state.dashboardLayout);


  const [role, setRole] = React.useState<keyof modulePermissionType>('everyone');

  
  const router = useDemoRouter();
  
  React.useEffect(() => {
    
    switch(process.env.REACT_APP_AUTHENTICATION){
      case 'azureAd' :
        const fetchAccessToken = async () => {
          try {
            const tokenResponse = await instance.acquireTokenSilent(loginRequest);
            const azureADToken = tokenResponse.accessToken;
  
            // Decode the token to extract roles
            const decoded: JwtPayload= jwtDecode(azureADToken);

            const userRoles = decoded.roles || [];
            const newRole: any = userRoles.pop();
            if(newRole !== undefined && newRole !== null){
              setRole(newRole.toLowerCase());
              dispatch(updateUserRole(newRole.toLowerCase()));
            }
            setSession({
              user: {
                name: decoded.name,
                email: decoded.unique_name,
                image: 'LoggedUser.jpg',
              },
            });
            localStorage.setItem("userEmailId",decoded.unique_name);
          } catch (error) {
            console.error("Error fetching access token", error);
          }
        };
        fetchAccessToken();
        break;
      case 'okta' :
        if(oktaAuth!=null && authState!=null && !authState?.isAuthenticated){
          oktaAuth.signInWithRedirect({ originalUri: "/",});
        };
        
        if(authState!=null && authState?.isAuthenticated){
          var newRole = (authState.accessToken?.claims.roles)?.toLocaleString().split(",")[1];
          newRole = newRole?.toLowerCase().trim();
          if (newRole !== undefined){
            setRole(newRole as keyof modulePermissionType);
          }
          dispatch(updateUserRole(newRole));
          setSession({
            user: {
              name: authState.idToken?.claims.name,
              email: authState.idToken?.claims.email,
              image: 'https://avatars.githubusercontent.com/u/19550456',
            },
          });
          localStorage.setItem("oktaToken", String(authState?.accessToken?.accessToken));
          localStorage.setItem("userEmailId", authState.idToken?.claims.email);
        }
        break;
      case 'auth0' :
        if (!isLoading && isAuthenticated && user) {
          setSession({
            user: {
              name: user.name || "",
              email: user.email || "",
              image: user.picture || "",
            },
          });
          localStorage.setItem("userEmailId",user.email);
        } else {
          // If not authenticated or still loading, clear the session
          setSession(null);
        }
        break; 
      default :
        const fetchAccessTokens = async () => {
          try {
            const tokenResponse = await instance.acquireTokenSilent(loginRequest);
            const azureADToken = tokenResponse.accessToken;

            // Decode the token to extract roles
            const decoded: JwtPayload= jwtDecode(azureADToken);
            const userRoles = decoded.roles || [];
            const newRole: any = userRoles.pop();
            if(newRole !== undefined && newRole !== null){
              setRole(newRole.toLowerCase());
              dispatch(updateUserRole(newRole.toLowerCase()));
            }
            setSession({
              user: {
                name: decoded.name,
                email: decoded.unique_name,
                image: 'LoggedUser.jpg',
              },
            });
            localStorage.setItem("userEmailId",decoded.unique_name);
          } catch (error) {
            console.error("Error fetching access token", error);
          }
        };
        fetchAccessTokens();
       break;
    }

  }, [authState, isLoading, isAuthenticated, user]);

  const [session, setSession] = React.useState<Session | null>(null);

  const authentication = React.useMemo(() => {
    
    return {
      signIn: () => {
        setSession({
          user: {
            name: 'Vaibhav Mahajan',
            email: 'vaibhavmahajan@outlook.com',
            image: 'LoggedUser.jpg',
          },
        });
      },
      signOut: () => {
        setSession(null);
        switch(process.env.REACT_APP_AUTHENTICATION){
          case 'azureAd' :
            instance.logout();
            break;
          case 'okta':
            oktaAuth.signOut();
            break;
          case 'auth0' :
            logout({
              logoutParams: {
                returnTo: window.location.origin, // Must have "window."
              },
            });
            break;
          default:
            instance.logout();
            break;
        }
      },
    };
  }, [session]);
  
  const navigation = React.useMemo(() => {
    let NAVIGATION: Navigation = [];
  
    modulePermission?.forEach((per) => {
  
      // if (per.module.toLowerCase() === "dashboard" && roleCheck) {
      //   NAVIGATION.push({
      //     segment: "",
      //     title: "Dashboard",
      //     icon: <DashboardIcon />,
      //   });
      // }
      // if (per.module.toLowerCase() === "layout" && roleCheck) {
      //   NAVIGATION.push({
      //     segment: "dashboardLayoutDesigner",
      //     title: "Dashboard Layout Designer",
      //     icon: <DashboardIcon />,
      //   });
      // }
  
    });

    NAVIGATION.push({
      segment: "dataSource",
      title: "Data Source",
      icon: <DashboardIcon />,
    });
    NAVIGATION.push({
      segment: "layoutDesigner",
      title: "Layout Designer",
      icon: <DashboardCustomizeIcon />,
    });

    modulesDetail?.forEach((details) => {

      const IconComponent = (Icons as any)[details.screen_title_icon];
  
      if(details.module_name==='RiskHub Dashboard'){
        NAVIGATION.push({
          segment: `${details.module_name.toLowerCase()}`,
          title: details.module_name,
          icon: IconComponent ? <IconComponent /> : <DescriptionIcon/>,
        });
      }
      else{
        NAVIGATION.push({
          segment: `${details.module_name.toLowerCase()}/${details.module_id}/${details.module_name}`,
          title: details.module_name,
          icon: IconComponent ? <IconComponent /> : <DescriptionIcon/>,
        });
      }
      
    });
  
    return NAVIGATION;
  }, [modulePermission, role, modulesDetail]); // Dependencies
  

  return (    
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={navigation}
      branding={{
        logo: (<div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%", // Adjust as needed
            height: "100%", // Adjust as needed
          }}
        >
          <img
            src="CESLogo.png"
            alt="Gen logo"
            style={{
              width:"30px",
              height:"30px",
            }}
          />
        </div>),
        title:'RiskHub',
        
      }}
      router={router}
    >
      <ThemeContextProvider>
        <CssBaseline />
        <DashboardLayout 
          pathname={router.pathname}
          slots={{
            appTitle: CustomAppTitle,
            toolbarActions: CustomToolbarActions,
          }}
        >
            <Outlet/>
        </DashboardLayout>
      </ThemeContextProvider>
    </AppProvider>
  );
}

