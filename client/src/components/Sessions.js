import React, { useState } from 'react';
import SessionForm from './SessionForm';
import SessionCard from './SessionCard';
import './Sessions.css';

const Sessions = ({ currentUser, sessions, onSessionSelect, onSessionUpdate, onJoinSession }) => {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');

  const filteredSessions = sessions.filter(session => {
    if (filter === 'upcoming') return session.status === 'upcoming';
    if (filter === 'completed') return session.status === 'completed';
    if (filter === 'my-sessions') {
      return currentUser.role === 'alumni' 
        ? session.alumniId === currentUser.id
        : session.participants.includes(currentUser.id);
    }
    return true;
  });

  const handleCreateSession = async (sessionData) => {
    try {
      const response = await fetch('http://localhost:5000/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData)
      });
      
      if (response.ok) {
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  const handleJoinSession = async (sessionId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/sessions/${sessionId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      
      if (response.ok) {
        const updatedSession = await response.json();
        onSessionUpdate(prev => prev.map(s => s.id === sessionId ? updatedSession : s));
        onJoinSession(updatedSession);
      }
    } catch (error) {
      console.error('Error joining session:', error);
    }
  };

  return (
    <div className="sessions">
      <div className="sessions-header">
        <h2>Mentoring Sessions</h2>
        <div className="sessions-controls">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Sessions</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="my-sessions">My Sessions</option>
          </select>
          
          {currentUser.role === 'alumni' && (
            <button 
              className="create-session-btn"
              onClick={() => setShowForm(true)}
            >
              <i className="fas fa-plus"></i> Schedule Session
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <SessionForm 
          onSubmit={handleCreateSession}
          onCancel={() => setShowForm(false)}
          alumniId={currentUser.id}
        />
      )}

      <div className="sessions-grid">
        {filteredSessions.map(session => (
          <SessionCard
            key={session.id}
            session={session}
            currentUser={currentUser}
            users={[]} // Would need users prop passed down
            onSelect={onSessionSelect}
            onJoin={handleJoinSession}
          />
        ))}
      </div>

      {filteredSessions.length === 0 && (
        <div className="no-sessions">
          <i className="fas fa-calendar-times"></i>
          <p>No sessions found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Sessions;