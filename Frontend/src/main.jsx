import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './state/store';
import { Helmet } from 'react-helmet';
import { ToastProvider, ToastEventBridge } from './customer/components/Toast/ToastProvider';
import { GoogleOAuthProvider } from '@react-oauth/google';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <GoogleOAuthProvider clientId="697454810183-ob2h3lgvbd3knup1thqssb9hj99eg11n.apps.googleusercontent.com">
            <Provider store={store}>
                <ToastProvider>
                    <ToastEventBridge />
                    <App />
                </ToastProvider>
            </Provider>
        </GoogleOAuthProvider>
    </BrowserRouter>
);
