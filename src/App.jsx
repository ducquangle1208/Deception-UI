import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import Lobby from './pages/Lobby';
import GameBoard from './pages/GameBoard';

function App() {
  return (
    <GameProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/game" element={<GameBoard />} />
        </Routes>
      </Router>
    </GameProvider>
  );
}

export default App;
