// components/Login.js
import React, { useState } from 'react';
import './Login.css';

const Login = ({ users, onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    major: '',
    year: '',
    company: '',
    position: ''
  });

  const alumni = users.filter(user => user.role === 'alumni');
  const students = users.filter(user => user.role === 'student');

  const handleDemoLogin = (user) => {
    onLogin(user);
  };

  const handleFormLogin = async (e) => {
    e.preventDefault();
    // This would normally call your authentication API
    console.log('Login attempt:', loginData);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    // This would normally call your registration API
    console.log('Registration attempt:', registerData);
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>AlumniConnect</h1>
          <p>Bridge the gap between experience and aspiration</p>
        </div>

        <div className="auth-tabs">
          <button 
            className={`tab-btn ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button 
            className={`tab-btn ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </div>

        {isLogin ? (
          <form onSubmit={handleFormLogin} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                value={loginData.email}
                onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                required 
              />
            </div>
            <button type="submit" className="auth-btn">Login</button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                value={registerData.name}
                onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                value={registerData.email}
                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={registerData.password}
                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>I am a</label>
              <select 
                value={registerData.role}
                onChange={(e) => setRegisterData({...registerData, role: e.target.value})}
              >
                <option value="student">Student</option>
                <option value="alumni">Alumni</option>
              </select>
            </div>
            {registerData.role === 'student' ? (
              <>
                <div className="form-group">
                  <label>Major</label>
                  <input 
                    type="text" 
                    value={registerData.major}
                    onChange={(e) => setRegisterData({...registerData, major: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Year</label>
                  <select 
                    value={registerData.year}
                    onChange={(e) => setRegisterData({...registerData, year: e.target.value})}
                  >
                    <option value="">Select Year</option>
                    <option value="Freshman">Freshman</option>
                    <option value="Sophomore">Sophomore</option>
                    <option value="Junior">Junior</option>
                    <option value="Senior">Senior</option>
                    <option value="Graduate">Graduate</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Company</label>
                  <input 
                    type="text" 
                    value={registerData.company}
                    onChange={(e) => setRegisterData({...registerData, company: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <input 
                    type="text" 
                    value={registerData.position}
                    onChange={(e) => setRegisterData({...registerData, position: e.target.value})}
                  />
                </div>
              </>
            )}
            <button type="submit" className="auth-btn">Register</button>
          </form>
        )}

        <div className="demo-section">
          <div className="divider">
            <span>Or try demo login</span>
          </div>

          <div className="user-section">
            <h3>Alumni Demo Login</h3>
            <div className="user-grid">
              {alumni.map(user => (
                <div key={user._id || user.id} className="user-card" onClick={() => handleDemoLogin(user)}>
                  <div className="user-avatar">{user.avatar}</div>
                  <div className="user-info">
                    <h4>{user.name}</h4>
                    <p>{user.position} at {user.company}</p>
                    <div className="expertise-tags">
                      {user.expertise?.slice(0, 2).map((exp, idx) => (
                        <span key={idx} className="expertise-tag">{exp}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="user-section">
            <h3>Student Demo Login</h3>
            <div className="user-grid">
              {students.map(user => (
                <div key={user._id || user.id} className="user-card" onClick={() => handleDemoLogin(user)}>
                  <div className="user-avatar">{user.avatar}</div>
                  <div className="user-info">
                    <h4>{user.name}</h4>
                    <p>{user.year} - {user.major}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;