// socket.js
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect() {
    if (this.socket && this.isConnected) return;

    this.socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.emit('socket:connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      this.isConnected = false;
      this.emit('socket:disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error.message);
      this.reconnectAttempts++;
      this.emit('socket:error', { error: error.message });
    });

    this.socket.on('monitoring:connected', (data) => {
      console.log('[Socket] Monitoring connected:', data);
      this.emit('monitoring:connected', data);
    });

    this.socket.on('monitoring:data', (data) => {
      this.emit('monitoring:data', data);
    });

    this.socket.on('monitoring:error', (error) => {
      console.error('[Socket] Monitoring error:', error);
      this.emit('monitoring:error', error);
    });
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  startMonitoring() {
    if (this.socket && this.isConnected) {
      this.socket.emit('monitoring:start');
    }
  }

  stopMonitoring() {
    if (this.socket && this.isConnected) {
      this.socket.emit('monitoring:stop');
    }
  }
}

export const socketService = new SocketService();
export default socketService;