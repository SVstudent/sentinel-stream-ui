import { io, Socket } from 'socket.io-client';
import { ThreatEvent } from '@/data/mockThreats';

export interface ThreatNotification {
  type: 'high_threat_alert';
  timestamp: string;
  threats: ThreatEvent[];
  message: string;
  action: 'refresh_required';
}

export interface MonitoringStatus {
  monitoring: boolean;
  clients_connected: number;
  last_check: string;
  threat_threshold: number;
}

class NotificationService {
  private socket: Socket | null = null;
  private isConnected = false;
  private callbacks: {
    onThreatAlert?: (notification: ThreatNotification) => void;
    onStatusUpdate?: (status: MonitoringStatus) => void;
    onConnect?: () => void;
    onDisconnect?: () => void;
  } = {};

  constructor() {
    this.connect();
  }

  private connect() {
    try {
  // Connect using same origin + /socket.io so Vite dev proxy will forward to backend
  const baseUrl = (import.meta.env.VITE_API_BASE as string) || `${window.location.protocol}//${window.location.host}`;
      // Try websocket first, but allow polling fallback. If websocket fails, log detailed error
  this.socket = io(baseUrl, {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      this.socket.on('connect', () => {
        this.isConnected = true;
        console.log('🔌 Connected to threat monitoring service');
        this.callbacks.onConnect?.();
        
        // Join monitoring room
        this.socket?.emit('join_monitoring');
      });

      this.socket.on('disconnect', () => {
        this.isConnected = false;
        console.log('🔌 Disconnected from threat monitoring service');
        this.callbacks.onDisconnect?.();
      });

      this.socket.io.on('error', (err: any) => {
        console.error('Socket.IO engine error:', err);
      });

      this.socket.io.on('reconnect_error', (err: any) => {
        console.warn('Socket.IO reconnect_error:', err);
      });

      this.socket.on('connect_error', (err: any) => {
        console.error('Socket.IO connect_error:', err);
        // If websocket transport fails, attempt polling-only fallback once
        try {
          if (err && this.socket) {
            console.info('Attempting polling-only fallback for Socket.IO');
            this.socket.disconnect();
            this.socket = io(baseUrl + '/', { transports: ['polling'], timeout: 20000 });
            // rebind basic events to new socket instance
            this.socket.on('connect', () => {
              this.isConnected = true;
              this.callbacks.onConnect?.();
              this.socket?.emit('join_monitoring');
            });
            this.socket.on('disconnect', () => {
              this.isConnected = false;
              this.callbacks.onDisconnect?.();
            });
          }
        } catch (fallbackErr) {
          console.error('Polling fallback failed:', fallbackErr);
        }
      });

      this.socket.on('high_threat_alert', (notification: ThreatNotification) => {
        console.log('🚨 High threat alert received:', notification);
        this.callbacks.onThreatAlert?.(notification);
      });

      this.socket.on('status_update', (status: MonitoringStatus) => {
        console.log('📊 Status update received:', status);
        this.callbacks.onStatusUpdate?.(status);
      });

      this.socket.on('connected', (data) => {
        console.log('✅ Server connection confirmed:', data);
      });

      this.socket.on('joined_monitoring', (data) => {
        console.log('👁️ Joined threat monitoring room:', data);
      });

    } catch (error) {
      console.error('❌ Error connecting to notification service:', error);
    }
  }

  public onThreatAlert(callback: (notification: ThreatNotification) => void) {
    this.callbacks.onThreatAlert = callback;
  }

  public onStatusUpdate(callback: (status: MonitoringStatus) => void) {
    this.callbacks.onStatusUpdate = callback;
  }

  public onConnect(callback: () => void) {
    this.callbacks.onConnect = callback;
  }

  public onDisconnect(callback: () => void) {
    this.callbacks.onDisconnect = callback;
  }

  public requestStatus() {
    if (this.socket && this.isConnected) {
      this.socket.emit('request_status');
    }
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  public getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const notificationService = new NotificationService();