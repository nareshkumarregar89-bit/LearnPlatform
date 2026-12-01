import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Mail, ArrowUpRight } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';

export const Footer = () => {
  const { siteConfig, themePreset } = useSiteConfig();

  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 pb-10 border-b border-slate-800">
          {/* Col 1: Brand Info (2 cols wide on desktop) */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 text-white font-extrabold text-lg group">
              <div className={`w-8 h-8 rounded-lg text-white flex items-center justify-center ${themePreset.logoBg}`}>
                <BookOpen className="w-4 h-4" />
              </div>
              <span>{siteConfig.brand.name}</span>
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed">
              {siteConfig.footer.description}
            </p>

            <div className="pt-2 flex flex-col gap-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{siteConfig.brand.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Protected in-app reader with lifetime library access</span>
              </div>
            </div>
          </div>

          {/* Col 2: Catalog */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Explore Catalog
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/notes" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  <span>All Study Notes</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  <span>All Video Courses</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/dashboard/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Student Account */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Account & Access
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard/notes" className="hover:text-white transition-colors">
                  My Study Notes
                </Link>
              </li>
              <li>
                <Link to="/dashboard/courses" className="hover:text-white transition-colors">
                  My Enrolled Courses
                </Link>
              </li>
              <li>
                <Link to="/dashboard/orders" className="hover:text-white transition-colors">
                  Order History & UTR Status
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In with Google
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {siteConfig.brand.name}. All rights reserved.</p>
          <span>{siteConfig.footer.bottomNote}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
