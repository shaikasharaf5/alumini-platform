import React, { useState } from 'react';
import Header from './Header';
import Sessions from './Sessions';
import Chat from './Chat';
import AlumniDirectory from './AlumniDirectory';
import Resources from './Resources';
import './Dashboard.css';

const Dashboard = ({ 
  currentUser, 
  users, 
  sessions, 
  resources, 
  socket, 
  onLogout,
  onSessionUpdate,
  onResourceAdd 
}) => {
  const [activeTab, setActiveTab] = useState('sessions');
  const [activeSession, setActiveSession] = useState(null);

  const renderContent = () => {
    switch (activeTab) {
      case 'sessions':
        return (
          <Sessions 
            currentUser={currentUser}
            sessions={sessions}
            onSessionSelect={setActiveSession}
            onSessionUpdate={onSessionUpdate}
            onJoinSession={(session) => {
              setActiveSession(session);
              setActiveTab('chat');
            }}
          />
        );
      case 'chat':
        return (
          <Chat 
            currentUser={currentUser}
            activeSession={activeSession}
            users={users}
            socket={socket}
            onBack={() => setActiveTab('sessions')}
          />
        );
      case 'alumni':
        return <AlumniDirectory users={users.filter(u => u.role === 'alumni')} />;
      case 'resources':
        return <Resources resources={resources} currentUser={currentUser} onResourceAdd={onResourceAdd} />;
      default:
        return null;
    }
  };

  return (
    <div className="dashboard">
      <Header currentUser={currentUser} onLogout={onLogout} />
      
      <nav className="dashboard-nav">
        <button 
          className={`nav-btn ${activeTab === 'sessions' ? 'active' : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          <i className="fas fa-calendar-alt"></i>
          <span>Sessions</span>
        </button>
        
        <button 
          className={`nav-btn ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => activeSession && setActiveTab('chat')}
          disabled={!activeSession}
        >
          <i className="fas fa-comments"></i>
          <span>Chat</span>
        </button>
        
        <button 
          className={`nav-btn ${activeTab === 'alumni' ? 'active' : ''}`}
          onClick={() => setActiveTab('alumni')}
        >
          <i className="fas fa-users"></i>
          <span>Alumni</span>
        </button>
        
        <button 
          className={`nav-btn ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab('resources')}
        >
          <i className="fas fa-book"></i>
          <span>Resources</span>
        </button>
      </nav>

      <main className="dashboard-content">
        {renderContent()}
      </main>
    </div>
  );
};

export default Dashboard;