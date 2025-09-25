import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Login from './components/Login.js';
import Dashboard from './components/Dashboard.js';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
    setupSocketListeners();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [usersRes, sessionsRes, resourcesRes] = await Promise.all([
        fetch('http://localhost:5000/api/users'),
        fetch('http://localhost:5000/api/sessions'),
        fetch('http://localhost:5000/api/resources')
      ]);

      const usersData = await usersRes.json();
      const sessionsData = await sessionsRes.json();
      const resourcesData = await resourcesRes.json();

      setUsers(usersData);
      setSessions(sessionsData);
      setResources(resourcesData);
    } catch (error) {
      console.error('Error fetching initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupSocketListeners = () => {
    socket.on('sessionCreated', (session) => {
      setSessions(prev => [...prev, session]);
    });

    socket.on('sessionUpdated', (updatedSession) => {
      setSessions(prev => prev.map(s => 
        s.id === updatedSession.id ? updatedSession : s
      ));
    });

    socket.on('newMessage', ({ sessionId, message }) => {
      console.log('New message received:', sessionId, message);
    });

    socket.on('resourceAdded', (resource) => {
      setResources(prev => [...prev, resource]);
    });
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    socket.emit('userConnected', { userId: user.id, userName: user.name });
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading Alumni Platform...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {!currentUser ? (
        <Login users={users} onLogin={handleLogin} />
      ) : (
        <Dashboard 
          currentUser={currentUser}
          users={users}
          sessions={sessions}
          resources={resources}
          socket={socket}
          onLogout={handleLogout}
          onSessionUpdate={setSessions}
          onResourceAdd={(resource) => setResources(prev => [...prev, resource])}
        />
      )}
    </div>
  );
}

export default App;