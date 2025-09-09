from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit, join_room, leave_room
import json
import os
import threading
import time
from datetime import datetime, timezone
import logging

# Import our custom modules
from ingest.news_ingest import NewsIngestionService
from pipelines.threat_classification import ThreatClassificationPipeline
from websocket_handler import threat_monitor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Initialize services
news_service = NewsIngestionService()
threat_pipeline = ThreatClassificationPipeline()

# Global cache for threat events
threat_events_cache = []
last_update_time = None
update_interval = 300  # 5 minutes in seconds

def update_threat_events():
    """Update threat events from news sources"""
    global threat_events_cache, last_update_time
    
    try:
        logger.info("Updating threat events from news sources...")
        
        # Fetch recent news events
        news_events = news_service.fetch_recent_events(limit=20)
        
        if news_events:
            # Classify the events
            classified_events = threat_pipeline.process_news_events(news_events)
            
            # Update cache
            threat_events_cache = classified_events
            last_update_time = datetime.now(timezone.utc)
            
            # Save to cache file
            news_service.save_events_to_cache(classified_events)
            
            logger.info(f"Updated threat events cache with {len(classified_events)} events")
        else:
            logger.warning("No news events fetched")
            
    except Exception as e:
        logger.error(f"Error updating threat events: {str(e)}")

def background_updater():
    """Background thread to update threat events periodically"""
    while True:
        try:
            update_threat_events()
            time.sleep(update_interval)
        except Exception as e:
            logger.error(f"Error in background updater: {str(e)}")
            time.sleep(60)  # Wait 1 minute before retrying

# Start background updater
updater_thread = threading.Thread(target=background_updater, daemon=True)
updater_thread.start()

# Start threat monitoring
threat_monitor.set_emitter(socketio)
threat_monitor.start_monitoring(news_service, threat_pipeline)

# Load initial events from cache
try:
    cached_events = news_service.get_cached_events()
    if cached_events:
        threat_events_cache = threat_pipeline.process_news_events(cached_events)
        last_update_time = datetime.now(timezone.utc)
        logger.info(f"Loaded {len(threat_events_cache)} events from cache")
except Exception as e:
    logger.error(f"Error loading cached events: {str(e)}")

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now(timezone.utc).isoformat(),
        'events_count': len(threat_events_cache),
        'last_update': last_update_time.isoformat() if last_update_time else None
    })

@app.route('/api/threats', methods=['GET'])
def get_threats():
    """Get all threat events"""
    try:
        limit = request.args.get('limit', 10, type=int)
        threat_type = request.args.get('type', None)
        min_score = request.args.get('min_score', 0, type=float)
        
        # Filter events
        filtered_events = threat_events_cache.copy()
        
        if threat_type:
            filtered_events = [e for e in filtered_events if e.get('type', '').lower() == threat_type.lower()]
        
        if min_score > 0:
            filtered_events = [e for e in filtered_events if e.get('score', 0) >= min_score]
        
        # Limit results
        filtered_events = filtered_events[:limit]
        
        return jsonify({
            'events': filtered_events,
            'total': len(filtered_events),
            'last_update': last_update_time.isoformat() if last_update_time else None
        })
        
    except Exception as e:
        logger.error(f"Error getting threats: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/threats/<threat_id>', methods=['GET'])
def get_threat(threat_id):
    """Get a specific threat event by ID"""
    try:
        threat = next((e for e in threat_events_cache if e.get('id') == threat_id), None)
        
        if not threat:
            return jsonify({'error': 'Threat not found'}), 404
        
        return jsonify(threat)
        
    except Exception as e:
        logger.error(f"Error getting threat {threat_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/threats/refresh', methods=['POST'])
def refresh_threats():
    """Manually refresh threat events"""
    try:
        update_threat_events()
        
        return jsonify({
            'message': 'Threat events refreshed successfully',
            'events_count': len(threat_events_cache),
            'last_update': last_update_time.isoformat() if last_update_time else None
        })
        
    except Exception as e:
        logger.error(f"Error refreshing threats: {str(e)}")
        return jsonify({'error': 'Failed to refresh threats'}), 500

@app.route('/api/threats/stats', methods=['GET'])
def get_threat_stats():
    """Get threat statistics"""
    try:
        if not threat_events_cache:
            return jsonify({
                'total_events': 0,
                'by_type': {},
                'by_severity': {},
                'breaking_news': 0,
                'avg_score': 0
            })
        
        # Count by type
        type_counts = {}
        severity_counts = {}
        breaking_count = 0
        total_score = 0
        
        for event in threat_events_cache:
            # Count by type
            event_type = event.get('type', 'Unknown')
            type_counts[event_type] = type_counts.get(event_type, 0) + 1
            
            # Count by severity
            severity = event.get('severity', 'Unknown')
            severity_counts[severity] = severity_counts.get(severity, 0) + 1
            
            # Count breaking news
            if event.get('is_breaking', False):
                breaking_count += 1
            
            # Sum scores
            total_score += event.get('score', 0)
        
        avg_score = total_score / len(threat_events_cache) if threat_events_cache else 0
        
        return jsonify({
            'total_events': len(threat_events_cache),
            'by_type': type_counts,
            'by_severity': severity_counts,
            'breaking_news': breaking_count,
            'avg_score': round(avg_score, 2),
            'last_update': last_update_time.isoformat() if last_update_time else None
        })
        
    except Exception as e:
        logger.error(f"Error getting threat stats: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/sources', methods=['GET'])
def get_sources():
    """Get available news sources"""
    return jsonify({
        'sources': list(news_service.news_sources.keys()),
        'description': 'Available news sources for threat detection'
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

# WebSocket event handlers
@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    threat_monitor.add_client(request.sid)
    emit('connected', {'message': 'Connected to threat monitoring'})
    logger.info(f"Client connected: {request.sid}")

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    threat_monitor.remove_client(request.sid)
    logger.info(f"Client disconnected: {request.sid}")

@socketio.on('join_monitoring')
def handle_join_monitoring():
    """Handle client joining threat monitoring"""
    join_room('threat_monitoring')
    emit('joined_monitoring', {'message': 'Joined threat monitoring room'})

@socketio.on('leave_monitoring')
def handle_leave_monitoring():
    """Handle client leaving threat monitoring"""
    leave_room('threat_monitoring')
    emit('left_monitoring', {'message': 'Left threat monitoring room'})

@socketio.on('request_status')
def handle_status_request():
    """Handle status request"""
    status = threat_monitor.get_status()
    emit('status_update', status)

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Ensure data directory exists
    os.makedirs('/home/sathvik/Desktop/SentinelStream/sentinel-stream-ui/backend/data', exist_ok=True)
    
    # Run initial update
    update_threat_events()
    
    # Start Flask app with SocketIO
    socketio.run(app, host='0.0.0.0', port=5000, debug=True, allow_unsafe_werkzeug=True)
