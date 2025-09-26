// src/common/theme/themes.tsx
import { createTheme, Theme } from "@mui/material/styles";

const THEME_FONT_FAMILY = [
  "Fraktion Sans",
  "Helvetica Neue",
  "Helvetica",
  "sans-serif",
].join(", ");

export const lightTheme: Theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1976d2" },
    secondary: { main: "#9c27b0" },
    // Ensure text is readable on light bg
    text: {
      primary: "#000000",
      secondary: "#333333",
    },
  },
  typography: {
    fontFamily: THEME_FONT_FAMILY,
    h1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h3: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.15rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h4: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.10rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h5: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.05rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h6: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    subtitle1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.95rem",
    },
    subtitle2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.90rem",
    },
    body1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.85rem",
    },
    body2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.80rem",
    },
    button: {
      fontFamily: THEME_FONT_FAMILY,
    },
    caption: {
      fontFamily: THEME_FONT_FAMILY,
    },
    overline: {
      fontFamily: THEME_FONT_FAMILY,
    },
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary, // text color
          maxWidth: '268px !important'
        }),
        docked : ()=>({
          maxWidth: '268px !important'
        })
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary, // text color
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Remove uppercase text transformation
          borderRadius: 8, // Slightly rounded buttons
          backgroundColor: '#5c5c5c', // Primary button background
          color: '#ffffff', // Button text color
          '&:hover': {
            backgroundColor: '#858585', // Darker shade for hover effect
          },
          height: '1.5rem',
        },
      },
    },
    MuiToolbar:{
      styleOverrides: {
        root: {
          minHeight:'48px !important'
        }
      }
    }
  },
});


//Example for darkTheme with more explicit overrides
export const darkTheme: Theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#90caf9" },
    secondary: { main: "#f48fb1" },
    background: {
      default: "#121212",
      paper: "#1e1e1e",
    },
    text: {
      primary: "#ffffff", // Ensure very light text
      secondary: "#cccccc",
    },
    action: {
      active: '#ffffff',
      hover: 'rgba(255, 255, 255, 0.08)',
      hoverOpacity: 0.04,
      selected: 'rgba(255, 255, 255, 0.16)',//'rgba(0, 0, 0, 0.08)',
      selectedOpacity: 0.08,
      disabled: 'rgba(255, 255, 255, 0.3)',
      disabledBackground: 'rgba(255, 255, 255, 0.12)',
      disabledOpacity: 0.38,
      focus: 'rgba(255, 255, 255, 0.12)',
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
    }
  },
  typography: {
    fontFamily: THEME_FONT_FAMILY,
    h1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h3: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.15rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h4: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.10rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h5: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.05rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h6: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    subtitle1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.95rem",
    },
    subtitle2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.90rem",
    },
    body1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.85rem",
    },
    body2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.80rem",
    },
    button: {
      fontFamily: THEME_FONT_FAMILY,
    },
    caption: {
      fontFamily: THEME_FONT_FAMILY,
    },
    overline: {
      fontFamily: THEME_FONT_FAMILY,
    },
  },
  components: {
    MuiSelect: {
      styleOverrides: {
        select: ({ theme }) => ({ // Styles the displayed value in the Select input
          color: theme.palette.text.primary,
        }),
        icon: ({ theme }) => ({ // Styles the dropdown arrow icon
          color: theme.palette.action.active,
        }),
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        input: ({ theme }) => ({
          color: theme.palette.text.primary, // Ensures selected value text is correct
        }),
        notchedOutline: ({ theme }) => ({ // Your existing dark theme border is good
          borderColor: 'rgba(255, 255, 255, 0.23)',
          '&:hover': {
             borderColor: theme.palette.text.primary, // Or a slightly brighter border
          },
        }),
      }
    },
    MuiInput: { 
        styleOverrides: {
            input: ({ theme }) => ({
                color: theme.palette.text.primary,
            }),
            underline: () => ({
                '&:before': {
                    borderColor: 'rgba(255, 255, 255, 0.7)',
                },
            }),
        }
    },
    MuiFilledInput: { // For Select variant="filled"
        styleOverrides: {
            input: ({ theme }) => ({
                color: theme.palette.text.primary,
            }),
            root: () => ({ // Filled inputs have a background
              backgroundColor: 'rgba(255, 255, 255, 0.09)'
            }),
            underline: () => ({
                '&:before': {
                    borderColor: 'rgba(255, 255, 255, 0.7)',
                },
            }),
        }
    },
    // --- MenuItem styles (for the dropdown list) ---
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary,
          backgroundColor: 'transparent',
          '&.Mui-selected': {
            backgroundColor: theme.palette.action.selected,
          },
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        }),
      },
    },
    MuiPaper: { // Ensure dropdown paper background is correct
      styleOverrides:{
        root:({ theme }) => ({
          backgroundColor: theme.palette.background.paper
        })
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary,
          borderColor: 'rgba(255,255,255,0.12)'+ "!important",
          maxWidth: '268px !important'
        }),
        docked : ()=>({
          maxWidth: '268px !important'
        })
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary,
          borderColor: 'rgba(255,255,255,0.12)'+ "!important"
        }),
      },
    },
    // Ensure IconButtons and Icons pick up text color
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary + " !important",
        }),
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary + " !important",
        }),
      },
    },

    MuiTypography:{
      styleOverrides:{
        root:({theme})=>({
          color: theme.palette.text.primary + "!important"
        })
      }
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(25,118,210,0.08)', // Custom background color for selected state
            color: 'black', // Custom text color for selected state
            '&:hover': {
              backgroundColor: 'rgba(25,118,210,0.2)', // Custom hover color for selected state
            },
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root:({theme})=> ({
          '&.Mui-selected':{
            backgroundColor: theme.palette.action.selected  +"!important"
          },
          '&:hover':{
            backgroundColor: theme.palette.action.hover
          }
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Remove uppercase text transformation
          borderRadius: 8, // Slightly rounded buttons
          backgroundColor: '#5c5c5c', // Primary button background
          color: '#ffffff', // Button text color
          '&:hover': {
            backgroundColor: '#858585', // Darker shade for hover effect
          },
          height: '1.5rem',
        },
      },
    },
    MuiToolbar:{
      styleOverrides: {
        root: {
          minHeight:'48px !important'
        }
      }
    }
  },
});


export const blueTheme: Theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#3d5a8c', // Primary color
      light: '#5a729e', // A lighter shade of primary color
      dark: '#253855', // A darker shade of primary color
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#47b2e4', // Secondary color
      light: '#f4f7fa',//'#72c9f0', // A lighter shade of secondary color
      dark: '#2d84a8', // A darker shade of secondary color
      contrastText: '#ffffff', // Text color for secondary buttons, etc.
    },
    background: {
      //default: '#5a729e',//'#7a95c5',//'#f4f6f9', // Light background for the app
      paper: 'rgba(25,118,210,0.08)', // Background for cards and drawers
    },
    text: {
      primary: '#333333', // Primary text color
      secondary: '#666666', // Secondary text color
    },
    action: {
      active: '#37517e', // Active icons/buttons use primary color
      hover: 'rgba(55, 81, 126, 0.1)', // Light hover effect
      selected: 'rgba(55, 81, 126, 0.2)', // Selected elements
      disabled: 'rgba(55, 81, 126, 0.4)', // Disabled elements
      disabledBackground: 'rgba(55, 81, 126, 0.1)', // Disabled background
    },
    divider: 'rgba(0, 0, 0, 0.12)', // Divider color
  },
  typography: {
    fontFamily: THEME_FONT_FAMILY,
    h1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h3: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.15rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h4: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.10rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h5: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.05rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h6: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    subtitle1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.95rem",
    },
    subtitle2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.90rem",
    },
    body1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.85rem",
    },
    body2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.80rem",
    },
    button: {
      fontFamily: THEME_FONT_FAMILY,
    },
    caption: {
      fontFamily: THEME_FONT_FAMILY,
    },
    overline: {
      fontFamily: THEME_FONT_FAMILY,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          backgroundColor: 'rgb(61,90,140)', 
          color: '#ffffff', // Button text color
          '&:hover': {
            backgroundColor: 'rgb(55,81,126)', // Darker shade for hover effect
          },
          height: '1.5rem',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({theme}) =>({
          backgroundColor: '#3d5a8c',//'#37517e', // AppBar background color
          color: theme.palette.text.primary, // Text color in AppBar
        }),
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: ({theme}) =>({
          backgroundColor: '#f4f7fa',//'rgba(61,90,140,0.8)',//'#436399', // Drawer background color
          color: theme.palette.text.primary, // Drawer text color
          maxWidth: '268px !important'
        }),
        docked : ()=>({
          maxWidth: '268px !important'
        })
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          '&.Mui-selected .MuiTypography-root':{
            backgroundColor: 'rgba(55, 81, 126, 0.9) !important', // Selected background
            color: '#ffffff !important', // Selected text color
            '&:hover': {
              backgroundColor: 'rgb(55, 81, 126) !important', // Hover background when selected
            },
          },
          '&:hover': {
            backgroundColor: 'rgba(55, 81, 126, 0.1) !important', // Hover background
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          // Target the nested SvgIcon inside ListItemButton
          '.MuiSvgIcon-root': {
            color: '#000000 !important', // Custom icon color
            fontSize: '1.5rem', // Custom size for the icon
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({theme})=>({
          color: theme.palette.text.primary,//'#3d3d3d'//'#37517e', // Icon button color
        }),
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: ({theme})=>({
          '&.Mui-selected': {
            color: theme.palette.text.primary
          },
          color: theme.palette.text.primary,//'#3d3d3d'//'#37517e', // SVG icon color
        }),
      },
    },
    MuiPaper:{
      styleOverrides:{
        root:{
          backgroundColor:'#f5f7fb'
        }
      }
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(25,118,210,0.08)', // Custom background color for selected state
            color: 'black', // Custom text color for selected state
            '&:hover': {
              backgroundColor: 'rgba(25,118,210,0.2)', // Custom hover color for selected state
            },
            fontWeight:650
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          color: "#fff",          // Text color
          backgroundColor: "#333", // Background color
          fontSize: "14px",       // Font size
        },
      },
    },
    MuiToolbar:{
      styleOverrides: {
        root: {
          minHeight:'48px !important'
        }
      }
    }
  },
})

export const greenTheme: Theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#cbdbad', // Primary color
      dark: '#b9cf91',
      contrastText: '#000000', // Text color for primary buttons, etc.
    },
    secondary: {
      main: '#f6f9f1',//'#CDEDA3', // Secondary color
      contrastText: '#000000', // Text color for secondary buttons, etc.
    },
    background: {
      default: '#f6f6f3', // Light background to complement the primary color
      paper: '#f6f7f2', // Background for cards and drawers
    },
    text: {
      primary: '#000000', // Dark text for contrast on light backgrounds
      secondary: '#666666', // Secondary text color
    },
    action: {
      active: '#ce73f7', // Active icons/buttons match primary color
      hover: 'rgba(215,222,149,0.2)', // Light hover effect
      selected: 'rgba(187,199,75,0.3)', // Selected elements
      disabled: 'rgba(187,199,75,0.1)', // Disabled elements
      disabledBackground: 'rgba(206, 115, 247, 0.1)', // Disabled background
    },
  },
  typography: {
    fontFamily: THEME_FONT_FAMILY,
    h1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h3: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.15rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h4: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.10rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h5: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1.05rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h6: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "1rem",
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    subtitle1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.95rem",
    },
    subtitle2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.90rem",
    },
    body1: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.85rem",
    },
    body2: {
      fontFamily: THEME_FONT_FAMILY,
      fontSize: "0.80rem",
    },
    button: {
      fontFamily: THEME_FONT_FAMILY,
    },
    caption: {
      fontFamily: THEME_FONT_FAMILY,
    },
    overline: {
      fontFamily: THEME_FONT_FAMILY,
    },
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: ({theme})=>({
          backgroundColor: theme.palette.secondary.main,
          color: theme.palette.text.primary,
          maxWidth: '268px !important'
        }),
        docked : ()=>({
          maxWidth: '268px !important'
        })
      },
    },
    MuiButton: {
      styleOverrides: {
        root: ({theme})=>({
          textTransform: 'none', // Remove uppercase text transformation
          borderRadius: 8, // Slightly rounded buttons
          backgroundColor: theme.palette.primary.main, // Button background
          color: theme.palette.text.primary, // Button text color
          '&:hover': {
            backgroundColor: theme.palette.primary.dark,
          },
          height: '1.5rem',
        }),
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({theme})=>({
          backgroundColor: theme.palette.primary.main, // AppBar background color
          color: theme.palette.text.primary, // Text color in AppBar
        }),
      },
    },
  
    MuiListItemButton: {
      styleOverrides: {
        root:({theme})=> ({
          '&.Mui-selected':{
            backgroundColor: theme.palette.action.selected  +"!important",
            '&:hover':{
              backgroundColor: 'rgba(215,222,149,0.4)'+"!important"
            }
          },
          '&:hover':{
            backgroundColor: theme.palette.action.hover
          }
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({theme})=>({
          color: theme.palette.text.primary//'black',//'#ce73f7',
        }),
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: ({theme})=>({
          color: theme.palette.text.primary + "!important",//'black',//'#ce73f7',
        }),
      },
    },
    MuiPaper:{
      styleOverrides:{
        root:({ theme }) => ({
          backgroundColor: theme.palette.background.paper
        })
      }
    },
    MuiTypography:{
      styleOverrides:{
        root:({theme})=>({
          color: theme.palette.text.primary + "!important"
        })
      }
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({theme})=>({
          '&.Mui-selected': {
            backgroundColor: theme.palette.action.selected, // Custom background color for selected state
            color: theme.palette.text.primary, // Custom text color for selected state
            '&:hover': {
              backgroundColor: 'rgba(187,199,75,0.5)', // Custom hover color for selected state
            },
          },
          '&:hover': {
              backgroundColor: theme.palette.action.hover, // Custom hover color for selected state
            },
        }),
      },
    },
    MuiToolbar:{
      styleOverrides: {
        root: {
          minHeight:'48px !important'
        }
      }
    }
  },
});
