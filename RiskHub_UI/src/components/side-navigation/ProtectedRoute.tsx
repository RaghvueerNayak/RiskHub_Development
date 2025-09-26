// src/components/ProtectedRoute.tsx

import React from 'react';
import { useAuth0, withAuthenticationRequired } from '@auth0/auth0-react';
import RouteErrorPage from "./RouteErrorPage"; // Or your preferred "Access Denied" page

interface ProtectedRouteProps {
  component: React.ComponentType;
  requiredRole?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ component, requiredRole }) => {
  const { user, isLoading } = useAuth0();
  const namespace = 'https://www.riskhub.com/'; // Use your unique namespace
  const userRoles = user?.[`${namespace}roles`] || [];

  const Component = withAuthenticationRequired(component, {
    onRedirecting: () => <div>Loading...</div>,
  });

  if (isLoading) {
    return <div>Loading user information...</div>;
  }

  // If a role is required and the user doesn't have it, show an error page
  if (requiredRole && !userRoles.includes(requiredRole)) {
    return <RouteErrorPage />; // Or a component saying "Access Denied"
  }

  return <Component />;
};