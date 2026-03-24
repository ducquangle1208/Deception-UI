import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = 'http://localhost:8080/ws-game';

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.connected = false;
  }

  connect(playerId, onMessageReceived, onLobbyMessage, onError = null) {
    if (this.connected) return;

    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      debug: function (str) {
        console.log('STOMP: ' + str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.stompClient.onConnect = (frame) => {
      this.connected = true;
      console.log('Connected to WS');
      
      this.stompClient.subscribe(`/topic/game/player/${playerId}`, (message) => {
        if (message.body && onMessageReceived) {
          onMessageReceived(JSON.parse(message.body));
        }
      });

      this.stompClient.subscribe(`/topic/lobby`, (message) => {
        if (message.body && onLobbyMessage) {
          onLobbyMessage(JSON.parse(message.body));
        }
      });
    };

    this.stompClient.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
      if (onError) onError(frame);
    };

    this.stompClient.activate();
  }

  disconnect() {
    if (this.stompClient !== null && this.connected) {
      this.stompClient.deactivate();
      this.connected = false;
      console.log("Disconnected from WS");
    }
  }
}

const webSocketService = new WebSocketService();
export default webSocketService;
