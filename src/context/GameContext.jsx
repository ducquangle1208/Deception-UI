import React, { createContext, useContext, useState, useEffect } from 'react';
import webSocketService from '../services/websocket';
import { gameApi } from '../services/api';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [lobbyState, setLobbyState] = useState(null);

  useEffect(() => {
    if (playerId) {
      webSocketService.connect(playerId, 
        (newState) => {
          console.log("Received new game state:", newState);
          setGameState(newState);
        },
        (lobbyMsg) => {
          console.log("Received lobby message:", lobbyMsg);
          if (lobbyMsg.type === 'LOBBY_UPDATE') {
            setLobbyState(lobbyMsg);
          } else if (lobbyMsg.type === 'GAME_STARTED') {
            setLobbyState(lobbyMsg);
            gameApi.getCurrentState(playerId).then(res => {
              setGameState(res.data);
            }).catch(err => console.error("Failed to fetch initial game state", err));
          }
        }
      );
    }

    return () => {
      webSocketService.disconnect();
    };
  }, [playerId]);

  const value = {
    gameState,
    playerId,
    lobbyState,
    setPlayerId,
    setGameState // allow manual update for immediate feedback or initial load
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
