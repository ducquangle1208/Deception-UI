import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useNavigate } from 'react-router-dom';
import { gameApi } from '../services/api';
import Card from '../components/Card';
import './GameBoard.css';

const GameBoard = () => {
  const { gameState, playerId } = useGame();
  const navigate = useNavigate();

  const [selectedClue, setSelectedClue] = useState(null);
  const [selectedMeans, setSelectedMeans] = useState(null);
  const [hintSelections, setHintSelections] = useState({});
  const [replaceTileTarget, setReplaceTileTarget] = useState(null);
  const [replaceTileOption, setReplaceTileOption] = useState("");

  const [solveTarget, setSolveTarget] = useState(null);
  const [witnessTarget, setWitnessTarget] = useState(null);

  if (!gameState) {
    return (
      <div className="loading-container" style={{color: 'white', textAlign: 'center', marginTop: '50px'}}>
        <h2>Loading Game State...</h2>
        <button className="primary-btn" style={{width: 'auto'}} onClick={() => navigate('/')}>Back to Lobby</button>
      </div>
    );
  }

  const myPlayer = gameState.players[playerId];
  const isMurderer = myPlayer && myPlayer.role === 'MURDERER';
  const isFS = myPlayer && myPlayer.role === 'FORENSIC_SCIENTIST';
  const hasBadge = myPlayer && myPlayer.hasBadge;

  const handleCardClick = (card, type, ownerId) => {
    if (gameState.currentPhase === 'CRIME_SELECTION' && isMurderer && ownerId === playerId) {
      if (type === 'clue') setSelectedClue(card.id);
      if (type === 'means') setSelectedMeans(card.id);
    }
    else if (gameState.currentPhase === 'DISCUSSION_PRESENTATION' && solveTarget === ownerId) {
      if (type === 'clue') setSelectedClue(card.id);
      if (type === 'means') setSelectedMeans(card.id);
    }
  };

  const confirmCrime = () => {
    if (selectedClue && selectedMeans) {
      gameApi.selectCrime(playerId, selectedClue, selectedMeans)
        .catch(err => alert(err.response?.data || "Error selecting crime"));
    }
  };

  const attemptSolve = () => {
    if (solveTarget && selectedClue && selectedMeans) {
      gameApi.attemptToSolve(playerId, solveTarget, selectedClue, selectedMeans)
        .catch(err => alert(err.response?.data || "Error solving"));
      setSolveTarget(null);
      setSelectedClue(null);
      setSelectedMeans(null);
    }
  };

  const confirmReplaceTile = () => {
    if (replaceTileTarget && replaceTileOption) {
      gameApi.replaceTile(playerId, replaceTileTarget, replaceTileOption).catch(e => alert(e.response?.data));
    }
  };

  const confirmWitnessReversal = () => {
    if (witnessTarget) {
      gameApi.attemptWitnessReversal(playerId, witnessTarget).catch(e => alert(e.response?.data));
    }
  };

  return (
    <div className="game-board-container">
      <header className="game-header">
        <div className="phase-info">
          <h2>Phase: {gameState.currentPhase.replace(/_/g, ' ')}</h2>
          {gameState.currentPhase !== 'GAME_OVER' && <span>Round {gameState.currentRound}</span>}
        </div>

        <div className="action-panel">
          {gameState.currentPhase === 'CRIME_SELECTION' && isMurderer && (
             <div>
               <button className="primary-btn" disabled={!selectedClue || !selectedMeans} onClick={confirmCrime}>Confirm Crime</button>
             </div>
          )}
          
          {gameState.currentPhase === 'DISCUSSION_PRESENTATION' && (
             <div style={{display:'flex', gap:'10px'}}>
               {!isFS && hasBadge && !solveTarget && (
                  <button className="secondary-btn" onClick={() => setSolveTarget('SELECTING')}>Attempt to Solve</button>
               )}
               {solveTarget && solveTarget !== 'SELECTING' && (
                  <button className="primary-btn" disabled={!selectedClue || !selectedMeans} onClick={attemptSolve}>Submit Solution</button>
               )}
               {solveTarget && (
                  <button className="secondary-btn" onClick={() => {setSolveTarget(null); setSelectedClue(null); setSelectedMeans(null);}}>Cancel Solve</button>
               )}

               {!myPlayer.hasPresented && !isFS && !gameState.presentingPlayerId && (
                 <button className="primary-btn" onClick={() => gameApi.startPresentation(playerId).catch(e => alert(e.response?.data))}>Start Presentation</button>
               )}
               {gameState.presentingPlayerId === playerId && (
                 <button className="secondary-btn" onClick={() => gameApi.endPresentationEarly(playerId).catch(e => alert(e.response?.data))}>End Presentation</button>
               )}

               {isFS && (
                 <button className="primary-btn" onClick={() => gameApi.triggerNextRound(playerId).catch(e => alert(e.response?.data))}>Start Next Round</button>
               )}
             </div>
          )}

          {gameState.currentPhase === 'FS_REPLACING_HINT' && isFS && (
             <div style={{display:'flex', gap:'10px'}}>
               <input type="text" placeholder="Type new option..." value={replaceTileOption} onChange={e => setReplaceTileOption(e.target.value)} />
               <button className="primary-btn" disabled={!replaceTileTarget || !replaceTileOption} onClick={confirmReplaceTile}>Replace Target Tile</button>
             </div>
          )}

          {gameState.currentPhase === 'WITNESS_REVERSAL' && isMurderer && (
             <div style={{display:'flex', gap:'10px'}}>
               <button className="primary-btn" disabled={!witnessTarget} onClick={confirmWitnessReversal}>Confirm Target as Witness</button>
             </div>
          )}

          {gameState.currentPhase === 'GAME_OVER' && (
             <div>
               <h3 style={{color: gameState.winningSide === 'INVESTIGATOR' ? '#3a0ca3' : '#9e2a2b'}}>
                 WINNER: {gameState.winningSide}
               </h3>
             </div>
          )}
        </div>

        <div className="player-info">
          <span>You: <strong>{myPlayer ? myPlayer.role : "Spectator"}</strong></span>
        </div>
      </header>
      
      {gameState.presentingPlayerId && gameState.currentPhase === 'DISCUSSION_PRESENTATION' && (
         <div className="presentation-banner" style={{background:'#d4a373', color:'#000', padding:'10px', textAlign:'center', fontWeight:'bold', borderRadius:'4px'}}>
           Player {gameState.players[gameState.presentingPlayerId]?.playerName} is presenting!
         </div>
      )}

      {solveTarget === 'SELECTING' && (
        <div className="presentation-banner" style={{background:'#3a0ca3', color:'#fff', padding:'10px', textAlign:'center', fontWeight:'bold', borderRadius:'4px'}}>
           Click on a Player's Avatar to target them for solving!
         </div>
      )}

      {gameState.currentPhase === 'WITNESS_REVERSAL' && isMurderer && (
        <div className="presentation-banner" style={{background:'#9e2a2b', color:'#fff', padding:'10px', textAlign:'center', fontWeight:'bold', borderRadius:'4px'}}>
           Select who you think is the Witness! Click on their Avatar.
         </div>
      )}

      <main className="game-content">
        <section className="board-hints">
          <h3>Scene Tiles</h3>
          <div className="tiles-grid">
            {gameState.boardHints && gameState.boardHints.map((hint, idx) => (
              <div key={idx} className={`scene-tile ${replaceTileTarget === hint.sceneCard.id ? 'selected-for-replace' : ''}`}
                   onClick={() => {
                     if (gameState.currentPhase === 'FS_REPLACING_HINT' && isFS && hint.sceneCard.sceneType === 'RANDOM_SCENE') {
                       setReplaceTileTarget(hint.sceneCard.id);
                     }
                   }}
                   style={{cursor: gameState.currentPhase === 'FS_REPLACING_HINT' && isFS ? 'pointer' : 'default',
                           borderColor: replaceTileTarget === hint.sceneCard.id ? '#d4a373' : '#444'}}>
                <h4>{hint.sceneCard.name}</h4>
                <p>{hint.sceneCard.sceneType}</p>
                {hint.selectedOption ? (
                  <div className="selected-hint">Marker: <strong>{hint.selectedOption}</strong></div>
                ) : (
                  <div className="options-list" style={{marginTop: '10px'}}>
                    {gameState.currentPhase === 'FS_PLACING_HINTS' && isFS && hint.sceneCard.options.map(opt => (
                      <button key={opt} 
                        className="secondary-btn" 
                        style={{padding: '4px', fontSize: '0.7rem', margin: '2px'}}
                        onClick={(e) => { e.stopPropagation(); setHintSelections({...hintSelections, [hint.sceneCard.id]: opt}); }}
                        data-selected={hintSelections[hint.sceneCard.id] === opt}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          {gameState.currentPhase === 'FS_PLACING_HINTS' && isFS && (
             <button className="primary-btn" style={{marginTop: '15px'}} 
               onClick={() => gameApi.placeInitialHints(playerId, hintSelections).catch(e => alert(e.response?.data))}>
               Submit Hints
             </button>
          )}
        </section>

        <section className="players-area">
          <h3>Investigators</h3>
          <div className="players-grid">
            {Object.values(gameState.players).map(p => (
              <div key={p.playerId} 
                   className={`player-card ${p.playerId === playerId ? 'is-me' : ''} ${solveTarget === p.playerId ? 'solve-target' : ''} ${witnessTarget === p.playerId ? 'witness-target' : ''}`}
                   onClick={() => {
                     if (solveTarget === 'SELECTING' && p.playerId !== playerId) setSolveTarget(p.playerId);
                     if (gameState.currentPhase === 'WITNESS_REVERSAL' && isMurderer && p.playerId !== playerId) setWitnessTarget(p.playerId);
                   }}
                   style={{cursor: (solveTarget === 'SELECTING' || gameState.currentPhase === 'WITNESS_REVERSAL') ? 'pointer' : 'default',
                           borderColor: solveTarget === p.playerId ? '#3a0ca3' : witnessTarget === p.playerId ? '#9e2a2b' : ''}}>
                <h4>{p.playerName}</h4>
                {p.role && <p className="role-badge">{p.role}</p>}
                
                <div className="inventory">
                  <div className="clues">
                    <div style={{display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'5px'}}>
                      {p.clueCards && p.clueCards.map(c => (
                        <Card key={c.id} type="clue" name={c.name} 
                          isSelected={selectedClue === c.id && (gameState.currentPhase === 'CRIME_SELECTION' || solveTarget === p.playerId)}
                          onClick={() => handleCardClick(c, 'clue', p.playerId)} 
                        />
                      ))}
                    </div>
                  </div>
                  <div className="means">
                    <div style={{display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'5px'}}>
                      {p.meansCards && p.meansCards.map(m => (
                        <Card key={m.id} type="means" name={m.name} 
                          isSelected={selectedMeans === m.id && (gameState.currentPhase === 'CRIME_SELECTION' || solveTarget === p.playerId)}
                          onClick={() => handleCardClick(m, 'means', p.playerId)} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
                {p.hasBadge && <div className="badge">Badge Active</div>}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default GameBoard;
