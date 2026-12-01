import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import PwaInstallPrompt from '../common/PwaInstallPrompt';
import useScrollToTop from '../../hooks/useScrollToTop';

export const MainLayout = () => {
  useScrollToTop();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <PwaInstallPrompt />
    </div>
  );
};

export default MainLayout;
