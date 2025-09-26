// src/components/error-page/RouteErrorPage.tsx

import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import GppBadIcon from '@mui/icons-material/GppBad';

const RouteErrorPage: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh', // Takes up most of the viewport within your dashboard
        textAlign: 'center',
        p: 3, // Adds padding
      }}
    >
      <GppBadIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
        Access Denied
      </Typography>
      <Typography variant="h6" color="text.secondary">
        (Error 403)
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mt: 2, mb: 3, maxWidth: '400px' }}>
        Sorry, you do not have the necessary permissions to view this page. Please contact your administrator if you believe this is an error.
      </Typography>
      <Button
        variant="contained"
        component={Link}
        to="/"
        sx={{ textTransform: 'none', px: 4, py: 1 }}
      >
        Go to Homepage
      </Button>
    </Box>
  );
};

export default RouteErrorPage;