import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import AppRoutes from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SiteConfigProvider>
          <CartProvider>
            <WishlistProvider>
              <AuthProvider>
                <AppRoutes />
              </AuthProvider>
            </WishlistProvider>
          </CartProvider>
        </SiteConfigProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
