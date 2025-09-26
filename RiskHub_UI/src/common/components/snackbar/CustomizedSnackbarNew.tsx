// src/contexts/SnackbarProvider.tsx

import React, { useState, createContext, useContext, useCallback, ReactNode, useMemo } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// Define the types for snackbar colors and context
type SnackbarColor = '#CCF7CF' | '#F7CCCC' | '#F7F4CC';
type SnackbarContextType = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
};

// Create the context with a default dummy value
const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

// Define props for the SnackbarProvider
type SnackbarProviderProps = {
  children: ReactNode;
};

// --- Your CustomizedSnackbar Component (slightly modified) ---
type CustomizedSnackbarProps = {
  open: boolean;
  message: string;
  color: SnackbarColor;
  handleClose: () => void;
};

const CustomizedSnackbarNew = (props: CustomizedSnackbarProps) => {
  const { open, message, color, handleClose } = props;
  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert
        elevation={6}
        onClose={handleClose}
        variant="filled"
        sx={{ width: '100%', backgroundColor: color, color: 'black' }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

// --- The Provider Component ---
export const SnackbarProvider = ({ children }: SnackbarProviderProps) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<SnackbarColor>('#CCF7CF');

  const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  const showSnackbar = useCallback((msg: string, color: SnackbarColor) => {
    setMessage(msg);
    setColor(color);
    setOpen(true);
  }, []);

    const value = useMemo(() => ({
    showSuccess: (msg: string) => showSnackbar(msg, '#CCF7CF'),
    showError: (msg: string) => showSnackbar(msg, '#F7CCCC'),
    showWarning: (msg: string) => showSnackbar(msg, '#F7F4CC'),
  }), [showSnackbar]);


  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <CustomizedSnackbarNew
        open={open}
        message={message}
        color={color}
        handleClose={handleClose}
      />
    </SnackbarContext.Provider>
  );
};

// --- The Custom Hook ---
export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (context === undefined) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};