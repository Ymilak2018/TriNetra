import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import useAuth from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Campaigns', href: '/campaigns' },
    { name: 'Clients', href: '/clients' },
    { name: 'Reports', href: '/reports' },
    { name: 'Settings', href: '/settings' },
  ];

  return (
    <nav
      className={`fixed top-4 left-0 right-0 z-50 transition-all duration-300 h-16 md:h-20 flex items-center px-4 md:px-8`}
    >
      <div className={`container-custom relative w-full flex items-center justify-end py-2 px-6 transition-all duration-300 bg-white/80 backdrop-blur-md rounded-full border border-black/5 shadow-sm`}>
        {/* Logo Section removed and moved to LandingPage */}

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-[0.9rem] font-medium text-black hover:text-[#ff8c00] transition-colors relative group"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard" className="relative group text-[0.85rem] font-medium text-black hover:text-[#ff8c00] transition-colors py-1">
              Dashboard
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
            </Link>
          ) : (
            <Link to="/login" className="relative group text-[0.85rem] font-medium text-black hover:text-[#ff8c00] transition-colors py-1">
              Login
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
            </Link>
          )}
        </div>


        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden p-2 text-black"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[280px] bg-white z-50 lg:hidden p-6 shadow-xl"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between mb-4">
                  <Logo className="w-[138px] h-[50px]" />
                  <button onClick={() => setIsMobileMenuOpen(false)}>
                    <X size={24} />
                  </button>
                </div>
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="relative group text-lg font-medium text-black hover:text-[#ff8c00] transition-colors w-max"
                  >
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
                  </Link>
                ))}
                <div className="flex flex-col gap-4 mt-8">
                  {isAuthenticated ? (
                    <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="relative group text-lg font-medium text-black hover:text-[#ff8c00] transition-colors w-max">
                      Go to Dashboard
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
                    </Link>
                  ) : (
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="relative group text-lg font-medium text-black hover:text-[#ff8c00] transition-colors w-max">
                      Login
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#ff8c00] transition-all duration-300 group-hover:w-full" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>

  );
};
