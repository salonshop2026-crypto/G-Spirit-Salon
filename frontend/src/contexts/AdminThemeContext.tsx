import { useLocation } from 'react-router-dom';
import React, { createContext, useContext, useState, useEffect } from 'react';

export type AdminTheme = 'classic-gold' | 'hr-management' | 'royal-blue' | 'deep-indigo' | 'ocean-teal';

interface AdminThemeContextType {
  adminTheme: AdminTheme;
  setAdminTheme: (theme: AdminTheme) => void;
  toggleAdminTheme: () => void;
}

const AdminThemeContext = createContext<AdminThemeContextType | undefined>(undefined);

export const AdminThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const manager = /^\/manager(?:\/|$)/.test(pathname);
  const staff = /^\/staff(?:-dashboard)?(?:\/|$)/.test(pathname);
  const key = manager ? 'manager_adl_palette' : staff ? 'staff_adl_palette' : 'owner_adl_palette';
  const defaultPalette: AdminTheme = manager ? 'deep-indigo' : staff ? 'ocean-teal' : 'royal-blue';
  const storedPalette = (): AdminTheme => {
    if (typeof window !== 'undefined') {
      // Start each role in ADL 2.0 unless the user chose a palette for that role.
      const saved = localStorage.getItem(key);
      if (saved === defaultPalette || saved === 'classic-gold' || saved === 'hr-management') {
        return saved;
      }
    }
    return defaultPalette;
  };
  const [selection, setSelection] = useState(() => ({key, theme: storedPalette()}));
  const adminTheme = selection.key === key ? selection.theme : storedPalette();

  const setAdminTheme = (theme: AdminTheme) => {
    setSelection({key, theme});
    localStorage.setItem(key, theme);
  };

  const toggleAdminTheme = () => {
    const nextTheme = adminTheme === 'classic-gold' ? 'hr-management' : adminTheme === 'hr-management' ? defaultPalette : 'classic-gold';
    setAdminTheme(nextTheme);
  };

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (adminTheme === 'hr-management') {
      root.setAttribute('data-admin-theme', 'hr-management');
      body.setAttribute('data-admin-theme', 'hr-management');
      root.classList.add('admin-theme-hr');
      body.classList.add('admin-theme-hr');
    } else {
      root.removeAttribute('data-admin-theme');
      body.removeAttribute('data-admin-theme');
      root.classList.remove('admin-theme-hr');
      body.classList.remove('admin-theme-hr');
    }
  }, [adminTheme]);

  return (
    <AdminThemeContext.Provider value={{ adminTheme, setAdminTheme, toggleAdminTheme }}>
      {children}
    </AdminThemeContext.Provider>
  );
};

export const useAdminTheme = () => {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error('useAdminTheme must be used within an AdminThemeProvider');
  }
  return context;
};
