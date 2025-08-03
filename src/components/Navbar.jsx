import React, { useContext, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/logo.png';
import { ThemeContext } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { Menu, X } from 'lucide-react';

// "Kullanıcılar" kaldırıldı
const navItems = [
  { label: 'Anasayfa', path: '/' },
  { label: 'Favoriler', path: '/favorites' },
];

const Navbar = () => {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const { currentUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100 }}
      className="px-6 py-4 shadow bg-white dark:bg-gray-800"
    >
      <div className="flex justify-between items-center max-w-screen-xl mx-auto">
        {/* Logo + Tema Butonu */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <motion.img
              src={logo}
              alt="MiniBlog Logo"
              className="h-8 w-8 object-contain rounded-sm"
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 100 }}
            />
            <span className="text-xl font-bold text-gray-800 dark:text-white">MiniBlog</span>
          </Link>

          <button
            onClick={toggleTheme}
            className="ml-4 border px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Tema Değiştir"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Masaüstü Menü */}
        <div className="hidden md:flex items-center gap-6 text-sm text-gray-700 dark:text-gray-200">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `transition-all duration-200 ${
                  isActive ? 'font-bold underline text-blue-600 dark:text-blue-400' : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {currentUser && (
            <>
              <NavLink to="/my-posts" className="hover:underline">
                Benim Postlarım
              </NavLink>
              <NavLink to="/profile" className="hover:underline">
                Profilim
              </NavLink>
            </>
          )}

          {!currentUser ? (
            <>
              <Link to="/login" className="hover:underline">
                Giriş Yap
              </Link>
              <Link to="/register" className="hover:underline">
                Kayıt Ol
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="border px-3 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Çıkış Yap
            </button>
          )}
        </div>

        {/* Mobil Menü Butonu */}
        <div className="md:hidden">
          <button onClick={() => setMenuOpen((prev) => !prev)}>
            {menuOpen ? (
              <X size={24} className="text-gray-800 dark:text-white" />
            ) : (
              <Menu size={24} className="text-gray-800 dark:text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Mobil Menü Açılır Panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex flex-col md:hidden gap-4 mt-4 text-sm text-gray-700 dark:text-gray-200"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-2 transition ${
                    isActive ? 'font-bold underline text-blue-600 dark:text-blue-400' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {currentUser && (
              <>
                <NavLink to="/my-posts" onClick={() => setMenuOpen(false)} className="px-4 py-2 hover:underline">
                  Benim Postlarım
                </NavLink>
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className="px-4 py-2 hover:underline">
                  Profilim
                </NavLink>
              </>
            )}

            {!currentUser ? (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="px-4 py-2">
                  Giriş Yap
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="px-4 py-2">
                  Kayıt Ol
                </Link>
              </>
            ) : (
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="mx-4 border px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Çıkış Yap
              </button>
            )}

            <button
              onClick={() => {
                toggleTheme();
                setMenuOpen(false);
              }}
              className="mx-4 border px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
