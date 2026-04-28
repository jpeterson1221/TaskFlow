import React, { useState } from 'react';
import axios from 'axios';

const Register = ({ onShowLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: ''
  });
  const [error, setError] = useState('');

 const handleRegister = async (e) => {
  e.preventDefault();
  try {
    await axios.post('/api/auth/register', formData); 
    alert("Registration successful! You can now log in.");
    onShowLogin();
  } catch (err) {
    // Use backend error message if available
    if (err.response && err.response.data) {
      setError(err.response.data);
    } else {
      setError("Registration failed. Email or Username might be taken.");
    }
    console.log(err);
  }
};
  return (
    <div style={containerStyle}>
      <img src="/logo.png" alt="Logo" style={{ width: '80px', marginBottom: '10px' }} />
      <h2>Create Account</h2>
      <form onSubmit={handleRegister}>
            <input 
                type="text" placeholder="Name" style={inputStyle} required
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
            <input 
                type="email" placeholder="Email" style={inputStyle} required
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
            <input 
                type="password" placeholder="Password" style={inputStyle} required
                onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
            <select
                style={inputStyle}
                required
                value={formData.role}
                onChange={e => setFormData({ ...formData, role: e.target.value })}
            >
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="member">Member</option>
            </select>
            <button type="submit" style={buttonStyle}>Register</button>
        </form>

      <div style={linkStyle}>
        <span>Already have an account? </span>
        <span onClick={onShowLogin} style={spanLinkStyle}>Login</span>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};

// Use the same styles from your Login.jsx
const containerStyle = { maxWidth: '300px', margin: '50px auto', textAlign: 'center', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' };
const inputStyle = { display: 'block', width: '100%', marginBottom: '10px', padding: '8px', boxSizing: 'border-box' };
const buttonStyle = { width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const linkStyle = { marginTop: '15px', fontSize: '14px', color: '#666' };
const spanLinkStyle = { color: '#007bff', cursor: 'pointer', textDecoration: 'underline' };

export default Register;