import React, { useState } from 'react';
import axios from 'axios';

const Login = ({ onLogin, onShowRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      console.log("Login response:", response.data); // Debugging log
      localStorage.setItem('token', response.data.token);
       onLogin(response.data.user.role);
    } catch (err) {
      setError("Invalid email or password. Try again!");
    }
  };

  return (
    <div style={containerStyle}>
      <h2>TaskFlow Login</h2>
      <form onSubmit={handleLogin}>
        <input 
          type="email" placeholder="Email" 
          value={email} onChange={(e) => setEmail(e.target.value)} 
          style={inputStyle} required 
        />
        <input 
          type="password" placeholder="Password" 
          value={password} onChange={(e) => setPassword(e.target.value)} 
          style={inputStyle} required 
        />
        <button type="submit" style={buttonStyle}>Login</button>
      </form>

      <div style ={{marginTop: '15px', fontSize: '14px', color: '#666'}}>
      <span>or </span>
        <span 
          onClick={onShowRegister}
          style={{ color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}
        >
          register
        </span>
        <span> for an account now</span>
      </div>

      {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
    </div>
  );
};

// Quick styles to keep it clean
const containerStyle = { maxWidth: '300px', margin: '50px auto', textAlign: 'center', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' };
const inputStyle = { display: 'block', width: '100%', marginBottom: '10px', padding: '8px', boxSizing: 'border-box' };
const buttonStyle = { width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };

export default Login;