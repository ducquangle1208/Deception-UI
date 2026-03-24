import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { gameApi } from '../services/api';

const Lobby = () => {
  const [loading, setLoading] = useState(false);
  const { playerId, setPlayerId, lobbyState } = useGame();
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (lobbyState && lobbyState.type === 'GAME_STARTED') {
      navigate('/game');
    }
  }, [lobbyState, navigate]);

  const handleJoinLobby = async (e) => {
    e.preventDefault();
    if (!username || username.trim() === "" || username.length > 10) {
      alert("Username must be between 1 and 10 characters.");
      return;
    }
    setLoading(true);
    try {
      const response = await gameApi.joinLobby(username.trim());
      setPlayerId(response.data.playerId);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message || "Failed to join lobby. It might be full.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleReady = async () => {
    if (!lobbyState || !playerId) return;
    const me = lobbyState.players?.find(p => p.playerId === playerId);
    if (!me) return;
    try {
      await gameApi.setReady(playerId, !me.ready);
    } catch(err) {
      console.error("Failed to toggle ready state:", err);
    }
  };

  if (!playerId) {
    return (
      <div className="lobby-container">
        <div className="lobby-panel">
          <h1>Deception: Murder in Hong Kong</h1>
          <p className="subtitle">Enter your username to join the waiting room.</p>
          <form className="join-form" onSubmit={handleJoinLobby}>
            <input 
              type="text" 
              maxLength="10" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              placeholder="Username (max 10 chars)" 
              required 
            />
            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? "Joining..." : "Join Game"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Waiting Room View
  if (lobbyState) {
    const players = lobbyState.players || [];
    const me = players.find(p => p.playerId === playerId);

    return (
      <div className="lobby-container">
        <div className="lobby-panel waiting-room">
          <h1>Waiting Room ({players.length}/6)</h1>
          <ul className="player-list" style={{ listStyle: 'none', padding: 0, textAlign: 'left', marginBottom: '20px' }}>
            {players.map(p => (
              <li key={p.playerId} style={{ padding: '8px', borderBottom: '1px solid #ccc', color: p.ready ? 'green' : 'orange' }}>
                <strong style={{color:'white'}}>{p.username} {p.playerId === playerId ? "(You)" : ""}</strong> - {p.ready ? "READY" : "WAITING"}
              </li>
            ))}
          </ul>
          <button 
             className={me?.ready ? "secondary-btn" : "primary-btn"} 
             onClick={handleToggleReady}
          >
            {me?.ready ? "Unready" : "I'm Ready"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby-container">
      <div className="lobby-panel">
        <h1>Connecting to Waiting Room...</h1>
      </div>
    </div>
  );
};

export default Lobby;
