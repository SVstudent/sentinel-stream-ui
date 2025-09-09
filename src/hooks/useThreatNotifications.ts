import { useState, useEffect, useCallback } from 'react';
import { ThreatNotification, MonitoringStatus, notificationService } from '@/services/notificationService';

export const useThreatNotifications = () => {
  const [currentNotification, setCurrentNotification] = useState<ThreatNotification | null>(null);
  const [monitoringStatus, setMonitoringStatus] = useState<MonitoringStatus | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const handleThreatAlert = useCallback((notification: ThreatNotification) => {
    console.log('🚨 Threat alert received:', notification);
    setCurrentNotification(notification);
  }, []);

  const handleStatusUpdate = useCallback((status: MonitoringStatus) => {
    setMonitoringStatus(status);
  }, []);

  const handleConnect = useCallback(() => {
    setIsConnected(true);
    console.log('✅ Connected to threat monitoring');
  }, []);

  const handleDisconnect = useCallback(() => {
    setIsConnected(false);
    console.log('❌ Disconnected from threat monitoring');
  }, []);

  const dismissNotification = useCallback(() => {
    setCurrentNotification(null);
  }, []);

  const refreshPage = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    // Set up event listeners
    notificationService.onThreatAlert(handleThreatAlert);
    notificationService.onStatusUpdate(handleStatusUpdate);
    notificationService.onConnect(handleConnect);
    notificationService.onDisconnect(handleDisconnect);

    // Request initial status
    notificationService.requestStatus();

    // Cleanup on unmount
    return () => {
      notificationService.disconnect();
    };
  }, [handleThreatAlert, handleStatusUpdate, handleConnect, handleDisconnect]);

  return {
    currentNotification,
    monitoringStatus,
    isConnected,
    dismissNotification,
    refreshPage
  };
};