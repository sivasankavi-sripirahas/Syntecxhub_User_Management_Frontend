import { useState } from 'react';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';

function App() {
  const [showRegister, setShowRegister] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  );

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setShowRegister(false);
  };

  if (isLoggedIn) {
    return <Dashboard onLogout={handleLogout} />;
  }

  return (
    <div>
      {showRegister ? (
        <Register
          onLoginClick={() => setShowRegister(false)}
        />
      ) : (
        <Login
  onRegisterClick={() => setShowRegister(true)}
  onLoginSuccess={() => setIsLoggedIn(true)}
/>
      )}
    </div>
  );
}

export default App;