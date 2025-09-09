import json
import threading
import time
from datetime import datetime, timezone
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

class ThreatMonitor:
    def __init__(self):
        # Store Socket.IO session IDs for connected clients
        self.clients = []
        # Emitter will be a SocketIO instance set by the app
        self.socketio = None
        self.last_threats = []
        self.threat_threshold = 7.0  # Threshold for high-threat notifications
        self.monitoring = False
        self.monitor_thread = None
        
    def add_client(self, client):
        """Add a WebSocket client to monitor"""
        self.clients.append(client)
        logger.info(f"Client connected. Total clients: {len(self.clients)}")
        
    def remove_client(self, client):
        """Remove a WebSocket client"""
        if client in self.clients:
            self.clients.remove(client)
            logger.info(f"Client disconnected. Total clients: {len(self.clients)}")

    def set_emitter(self, socketio):
        """Inject the Socket.IO emitter instance"""
        self.socketio = socketio
    
    def start_monitoring(self, news_service, threat_pipeline):
        """Start monitoring for high-threat events"""
        if self.monitoring:
            return
            
        self.monitoring = True
        self.monitor_thread = threading.Thread(
            target=self._monitor_loop,
            args=(news_service, threat_pipeline),
            daemon=True
        )
        self.monitor_thread.start()
        logger.info("Threat monitoring started")
    
    def stop_monitoring(self):
        """Stop monitoring"""
        self.monitoring = False
        if self.monitor_thread:
            self.monitor_thread.join(timeout=1)
        logger.info("Threat monitoring stopped")
    
    def _monitor_loop(self, news_service, threat_pipeline):
        """Main monitoring loop"""
        while self.monitoring:
            try:
                # Fetch recent events
                news_events = news_service.fetch_recent_events(limit=20)
                
                if news_events:
                    # Classify events
                    classified_events = threat_pipeline.process_news_events(news_events)
                    
                    # Check for new high-threat events
                    new_high_threats = self._detect_new_high_threats(classified_events)
                    
                    if new_high_threats:
                        self._notify_clients(new_high_threats)
                    
                    # Update last threats
                    self.last_threats = classified_events
                
                # Wait before next check
                time.sleep(30)  # Check every 30 seconds
                
            except Exception as e:
                logger.error(f"Error in monitoring loop: {str(e)}")
                time.sleep(60)  # Wait longer on error
    
    def _detect_new_high_threats(self, current_threats: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Detect new high-threat events that weren't in the last check"""
        new_high_threats = []
        
        # Get current high-threat events
        current_high_threats = [
            t for t in current_threats 
            if t.get('score', 0) >= self.threat_threshold
        ]
        
        # Check if any are new
        for threat in current_high_threats:
            threat_id = threat.get('id')
            is_new = not any(
                last.get('id') == threat_id 
                for last in self.last_threats
            )
            
            if is_new:
                new_high_threats.append(threat)
        
        return new_high_threats
    
    def _notify_clients(self, high_threats: List[Dict[str, Any]]):
        """Send notifications to all connected clients"""
        if not self.clients or not high_threats:
            return
        
        notification = {
            'type': 'high_threat_alert',
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'threats': high_threats,
            'message': f"🚨 {len(high_threats)} new high-threat event(s) detected!",
            'action': 'refresh_required'
        }
        
        # Send to all clients via Socket.IO
        disconnected_clients = []
        for sid in list(self.clients):
            try:
                if self.socketio is not None:
                    self.socketio.emit('high_threat_alert', notification, to=sid)
                    logger.info(f"Sent notification to client {sid}: {len(high_threats)} high-threat events")
                else:
                    logger.warning("SocketIO emitter not set; cannot send notifications")
            except Exception as e:
                logger.error(f"Error sending notification to client {sid}: {str(e)}")
                disconnected_clients.append(sid)
        
        # Remove disconnected clients
        for sid in disconnected_clients:
            self.remove_client(sid)
    
    def get_status(self) -> Dict[str, Any]:
        """Get monitoring status"""
        return {
            'monitoring': self.monitoring,
            'clients_connected': len(self.clients),
            'last_check': datetime.now(timezone.utc).isoformat(),
            'threat_threshold': self.threat_threshold
        }

# Global threat monitor instance
threat_monitor = ThreatMonitor()