import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const gameApi = {
  joinLobby: (username) => api.post('/lobby/join', { username }),
  setReady: (playerId, isReady) => api.post('/lobby/ready', { playerId, isReady }),
  getCurrentState: (requesterId) => api.get(`/current-state/${requesterId}`),
  
  selectCrime: (playerId, clueId, meansId) => api.post('/action/select-crime', { playerId, clueId, meansId }),
  placeInitialHints: (playerId, hints) => api.post('/action/place-hints', { playerId, hints }),
  attemptToSolve: (playerId, targetPlayerId, clueId, meansId) => api.post('/action/solve-attempt', { playerId, targetPlayerId, clueId, meansId }),
  startPresentation: (playerId) => api.post(`/action/start-presentation/${playerId}`),
  endPresentationEarly: (playerId) => api.patch(`/action/end-presentation/${playerId}`),
  replaceTile: (playerId, oldCardId, newCardOption) => api.patch('/action/replace-tile', { playerId, oldCardId, newCardOption }),
  triggerNextRound: (playerId) => api.post(`/action/next-round/${playerId}`),
  attemptWitnessReversal: (playerId, suspectId) => api.post('/action/witness-reversal', { playerId, suspectId })
};

export default api;
