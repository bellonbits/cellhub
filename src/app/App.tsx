import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { useStore } from '../store/useStore';

export const App: React.FC = () => {
  const { theme, setTheme } = useStore();

  useEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);

  return <RouterProvider router={router} />;
};

export default App;
