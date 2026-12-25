import React from 'react';
import { Routes, Route as ReactDOMRoute } from 'react-router';

import Route from './Route';
import SignIn from '../pages/SignIn';
import SignUp from '../pages/SignUp';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Profile from '../pages/Profile';

import Dashboard from '../pages/Dashboard';

const AppRoutes: React.FC = () => (
  <Routes>
    <ReactDOMRoute path='/' element={<Route component={SignIn} />} />
    <ReactDOMRoute path='/signup' element={<Route component={SignUp} />} />
    <ReactDOMRoute
      path='/forgot-password'
      element={<Route component={ForgotPassword} />}
    />
    <ReactDOMRoute
      path='/reset-password'
      element={<Route component={ResetPassword} />}
    />

    <ReactDOMRoute
      path='/dashboard'
      element={<Route component={Dashboard} isPrivate />}
    />
    <ReactDOMRoute
      path='/profile'
      element={<Route component={Profile} isPrivate />}
    />
  </Routes>
);

export default AppRoutes;
