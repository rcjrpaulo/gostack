import React from 'react';
import { Navigate, useLocation } from 'react-router';

import { useAuth } from '../hooks/auth';

interface RouteProps {
  isPrivate?: boolean;
  component: React.ComponentType;
}

const Route: React.FC<RouteProps> = ({
  isPrivate = false,
  component: Component,
}) => {
  const { user } = useAuth();
  const location = useLocation();

  return isPrivate === !!user ? (
    <Component />
  ) : (
    <Navigate
      to={{
        pathname: isPrivate ? '/' : '/dashboard',
      }}
      state={{ from: location }}
      replace
    />
  );
};

export default Route;
