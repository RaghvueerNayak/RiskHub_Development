import * as React from 'react';
import { Box, IconButton, Tooltip, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Popover, Stack, useTheme } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import Notification from './Notification';
import { useThemeContext } from './themeContext';

const CustomToolbarActions: React.FC = () => {
  const { theme, toggleTheme } = useThemeContext();

  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = React.useState<HTMLElement | null>(null);
  const currentTheme = useTheme();

  const toggleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(isMenuOpen ? null : event.currentTarget);
    setIsMenuOpen((prev) => !prev);
  };

  const handleThemeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    toggleTheme(event.target.value as "light" | "dark" | "blue" | "green");
    localStorage.setItem("currentTheme", event.target.value as "light" | "dark" | "blue" | "green");
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Stack direction="row" spacing={1}>
         <Notification />
        <Tooltip title="Settings">
          <IconButton type="button" aria-label="settings" onClick={toggleMenu}>
            <SettingsIcon fontSize='medium'/>
          </IconButton>
        </Tooltip>
        <Popover
          open={isMenuOpen}
          anchorEl={menuAnchorEl}
          onClose={toggleMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Box sx={{ p: 2 }}>
            <FormControl>
              <FormLabel id="custom-theme-switcher-label">Theme</FormLabel>
              <RadioGroup
                aria-labelledby="custom-theme-switcher-label"
                name="custom-theme-switcher"
                value={theme} // Bind current theme to the RadioGroup
                onChange={handleThemeChange}
              >
                <FormControlLabel value="light" control={<Radio />} label="Light" />
                <FormControlLabel value="green" control={<Radio />} label="Green" />
                <FormControlLabel value="blue" control={<Radio />} label="Blue" />
                <FormControlLabel value="dark" control={<Radio />} label="Dark" />
              </RadioGroup>
            </FormControl>
          </Box>
        </Popover>
      </Stack>
    </Box>
  );
};

export default CustomToolbarActions;
