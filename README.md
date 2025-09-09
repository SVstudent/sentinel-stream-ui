# SentinelStream - Real-Time Threat Intelligence System

A comprehensive real-time threat monitoring system that scrapes live news events, classifies threats, and provides instant notifications for high-priority security events in the United States.

## 🚀 Features

### Real-Time Threat Monitoring
- **Live News Scraping**: Automatically fetches breaking news from multiple sources (Reuters, AP News, CNN, BBC US)
- **US-Only Filtering**: Focuses exclusively on events within the United States
- **Threat Classification**: AI-powered threat scoring and categorization
- **Real-Time Notifications**: Instant alerts for high-threat events (score ≥ 7.0)

### Threat Hierarchy System
- **Automatic Replacement**: New high-threat events automatically replace the lowest-scoring threats
- **Smart Sorting**: Threats sorted by score (highest first), then by timestamp (newest first)
- **Capacity Management**: Maintains top 10 most critical threats at all times

### Interactive Dashboard
- **Live Threat Map**: Visual representation of threats with geographic markers
- **Event Feed**: Real-time scrolling feed of threat events
- **Advanced Filtering**: Filter by threat type, severity, location, and search terms
- **Responsive Design**: Works on desktop and mobile devices

## 🏗️ Architecture

### Backend (Python/Flask)
- **News Ingestion Service**: Scrapes RSS feeds and classifies US events
- **Threat Classification Pipeline**: AI-powered threat scoring and categorization
- **WebSocket Server**: Real-time communication for instant notifications
- **REST API**: RESTful endpoints for threat data and statistics

### Frontend (React/TypeScript)
- **Real-Time Updates**: WebSocket integration for live threat monitoring
- **Notification System**: Pop-up alerts for high-threat events with auto-refresh
- **Threat Hierarchy Management**: Automatic threat replacement and sorting
- **Modern UI**: Built with Tailwind CSS and shadcn/ui components

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd sentinel-stream-ui

# Make the startup script executable
chmod +x start.sh

# Start the entire system
./start.sh
```

### Manual Setup

#### Backend Setup
```bash
cd backend
pip3 install -r requirements.txt
python3 app.py
```

#### Frontend Setup
```bash
npm install
npm run dev
```

## 📡 API Endpoints

### REST API
- `GET /api/health` - System health check
- `GET /api/threats` - Get threat events (with filtering)
- `GET /api/threats/{id}` - Get specific threat event
- `POST /api/threats/refresh` - Manually refresh threat data
- `GET /api/threats/stats` - Get threat statistics
- `GET /api/sources` - Get available news sources

### WebSocket Events
- `connect` - Client connection
- `disconnect` - Client disconnection
- `join_monitoring` - Join threat monitoring room
- `high_threat_alert` - High-threat event notification
- `status_update` - Monitoring status update

## 🎯 Threat Classification

### Threat Types
- **Security Alert**: Violence, attacks, suspicious activities
- **Natural Disaster**: Fires, floods, earthquakes, storms
- **Accident**: Crashes, collisions, infrastructure failures
- **Protest**: Demonstrations, civil unrest, gatherings
- **Cyber Attack**: Hacks, breaches, malware, DDoS
- **Infrastructure**: Power outages, utility failures

### Scoring System
- **1-3**: Low threat (minimal impact)
- **4-6**: Medium threat (moderate impact)
- **7-8**: High threat (significant impact)
- **9-10**: Critical threat (severe impact)

### Severity Indicators
- **High**: Fatal, casualties, evacuation, emergency
- **Medium**: Damage, disruption, investigation
- **Low**: Reported, incident, monitoring

## 🔔 Notification System

### High-Threat Alerts
- **Threshold**: Events with score ≥ 7.0
- **Real-Time**: Instant WebSocket notifications
- **Auto-Refresh**: Page refreshes automatically after 10 seconds
- **Manual Dismiss**: Users can dismiss or refresh immediately

### Notification Features
- **Visual Alerts**: Prominent pop-up notifications
- **Threat Details**: Shows highest-threat event details
- **Source Links**: Direct links to original news articles
- **Auto-Refresh Timer**: Countdown to automatic page refresh

## 🗺️ Threat Hierarchy

### Automatic Management
- **Capacity**: Maintains top 10 threats at all times
- **Replacement**: New high-threat events replace lowest-scoring threats
- **Sorting**: Prioritizes by threat score, then by recency
- **Deduplication**: Prevents duplicate events

### Hierarchy Statistics
- **Total Threats**: Current number of tracked threats
- **Highest Score**: Maximum threat score in hierarchy
- **Lowest Score**: Minimum threat score in hierarchy
- **Average Score**: Mean threat score across all threats
- **High-Threat Count**: Number of threats with score ≥ 7.0

## 🌐 News Sources

### Supported Sources
- **Reuters**: Domestic news RSS feed
- **AP News**: Top news RSS feed
- **CNN**: Edition RSS feed
- **BBC US**: US and Canada news feed

### Location Detection
- **US States**: All 50 states with coordinates
- **Major Cities**: 50+ major US cities
- **Pattern Matching**: Regex patterns for US locations
- **Fallback**: Defaults to US center coordinates

## 🔧 Configuration

### Backend Configuration
```python
# Threat monitoring settings
THREAT_THRESHOLD = 7.0  # High-threat notification threshold
UPDATE_INTERVAL = 300   # Background update interval (seconds)
MONITOR_INTERVAL = 30   # Threat monitoring check interval (seconds)
MAX_EVENTS = 10         # Maximum events to maintain in hierarchy
```

### Frontend Configuration
```typescript
// WebSocket connection settings
const socketConfig = {
  transports: ['websocket', 'polling'],
  timeout: 20000,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
};
```

## 🚨 Security Features

### Data Protection
- **No Sensitive Data**: Only public news information
- **CORS Enabled**: Secure cross-origin requests
- **Input Validation**: All inputs are validated and sanitized
- **Error Handling**: Comprehensive error handling and logging

### Monitoring
- **Health Checks**: Regular system health monitoring
- **Connection Status**: Real-time connection status indicators
- **Error Logging**: Detailed logging for debugging and monitoring

## 📊 Performance

### Optimization
- **Caching**: News events cached for 5 minutes
- **Efficient Sorting**: Optimized threat sorting algorithms
- **WebSocket**: Real-time updates without polling
- **Lazy Loading**: Components load only when needed

### Scalability
- **Background Processing**: Non-blocking threat monitoring
- **Connection Pooling**: Efficient WebSocket connection management
- **Memory Management**: Automatic cleanup of old events

## 🐛 Troubleshooting

### Common Issues

#### Backend Not Starting
```bash
# Check Python dependencies
pip3 install -r backend/requirements.txt

# Check port availability
netstat -tulpn | grep :5000
```

#### Frontend Connection Issues
```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Check WebSocket connection
# Open browser dev tools and check console for errors
```

#### No Threat Events
- Check internet connection
- Verify news source availability
- Check backend logs for errors
- Ensure US-only filtering is working

### Debug Mode
```bash
# Backend debug mode
cd backend
python3 app.py  # Debug mode enabled by default

# Frontend debug mode
npm run dev  # Development mode with hot reload
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- News sources: Reuters, AP News, CNN, BBC
- UI components: shadcn/ui
- WebSocket: Socket.IO
- Icons: Lucide React

---

**⚠️ Disclaimer**: This system is for monitoring and awareness purposes only. It should not be used as the sole source for security decisions. Always verify information through official channels.# Real_SentinelAI
