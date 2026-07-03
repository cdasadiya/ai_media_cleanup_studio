import { useState, useEffect } from 'react';
import { db } from './db';
import { User } from './types';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';

type Screen = 'landing' | 'auth' | 'dashboard';

function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [user, setUser] = useState<User | null>(null);

  // Sync current user on mount
  useEffect(() => {
    const currentUser = db.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setScreen('dashboard');
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setScreen('dashboard');
  };

  const handleLogout = () => {
    db.logout();
    setUser(null);
    setScreen('landing');
  };

  const navigateTo = (targetScreen: Screen) => {
    setScreen(targetScreen);
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col">
      {screen === 'landing' && (
        <LandingPage 
          onNavigateAuth={() => navigateTo('auth')} 
          onNavigateDashboard={() => navigateTo('dashboard')}
          isLoggedIn={!!user}
        />
      )}
      
      {screen === 'auth' && (
        <AuthPage 
          onLoginSuccess={handleLogin}
          onNavigateHome={() => navigateTo('landing')}
        />
      )}
      
      {screen === 'dashboard' && user && (
        <Dashboard 
          user={user} 
          onLogout={handleLogout}
          onNavigateHome={() => navigateTo('landing')}
        />
      )}
    </div>
  );
}

export default App;
