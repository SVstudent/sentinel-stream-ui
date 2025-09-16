import requests
import json
import time
import re
from datetime import datetime, timezone
from typing import List, Dict, Any
from dataclasses import dataclass
import logging
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup
import feedparser
import os
from pathlib import Path

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class NewsEvent:
    title: str
    summary: str
    url: str
    published: str
    source: str
    location: str
    latitude: float = None
    longitude: float = None

class NewsIngestionService:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })
        
        # News sources focused on US events
        self.news_sources = {
            'reuters': {
                'rss_url': 'https://feeds.reuters.com/reuters/domesticNews',
                'api_url': 'https://www.reuters.com/api/v1/feed/domestic-news',
                'base_url': 'https://www.reuters.com'
            },
            'ap_news': {
                'rss_url': 'https://feeds.apnews.com/rss/ap/topnews',
                'api_url': 'https://apnews.com/api/v1/feed/top-news',
                'base_url': 'https://apnews.com'
            },
            'cnn': {
                'rss_url': 'https://rss.cnn.com/rss/edition.rss',
                'api_url': 'https://edition.cnn.com/api/v1/feed/edition',
                'base_url': 'https://edition.cnn.com'
            },
            'bbc_us': {
                'rss_url': 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml',
                'api_url': 'https://www.bbc.com/api/v1/feed/world/us-and-canada',
                'base_url': 'https://www.bbc.com'
            }
        }
        
        # US state and city patterns for location detection
        self.us_locations = {
            'states': [
                'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
                'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
                'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
                'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
                'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
                'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
                'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
                'Wisconsin', 'Wyoming'
            ],
            'major_cities': [
                'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio',
                'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus',
                'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle', 'Denver', 'Washington', 'Boston',
                'El Paso', 'Nashville', 'Detroit', 'Oklahoma City', 'Portland', 'Las Vegas', 'Memphis',
                'Louisville', 'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Sacramento',
                'Mesa', 'Kansas City', 'Atlanta', 'Long Beach', 'Colorado Springs', 'Raleigh', 'Miami',
                'Virginia Beach', 'Omaha', 'Oakland', 'Minneapolis', 'Tulsa', 'Arlington', 'Tampa'
            ]
        }
        
        # Threat-related keywords
        self.threat_keywords = {
            'emergency': ['emergency', 'urgent', 'breaking', 'alert', 'warning', 'evacuation', 'crisis'],
            'violence': ['shooting', 'attack', 'violence', 'assault', 'bomb', 'explosion', 'terrorism', 'threat'],
            'disaster': ['fire', 'flood', 'earthquake', 'hurricane', 'tornado', 'storm', 'disaster', 'emergency'],
            'accident': ['crash', 'accident', 'collision', 'derailment', 'plane crash', 'train crash'],
            'protest': ['protest', 'demonstration', 'rally', 'march', 'unrest', 'riot', 'clash'],
            'cyber': ['cyber', 'hack', 'breach', 'malware', 'ransomware', 'ddos', 'attack'],
            'security': ['security', 'threat', 'suspicious', 'investigation', 'arrest', 'police']
        }

    def fetch_rss_feed(self, source_name: str) -> List[Dict[str, Any]]:
        """Fetch news from RSS feed"""
        try:
            source = self.news_sources[source_name]
            feed = feedparser.parse(source['rss_url'])
            
            articles = []
            for entry in feed.entries[:10]:  # Limit to 10 most recent
                article = {
                    'title': entry.get('title', ''),
                    'summary': entry.get('summary', ''),
                    'url': entry.get('link', ''),
                    'published': entry.get('published', ''),
                    'source': source_name
                }
                articles.append(article)
            
            logger.info(f"Fetched {len(articles)} articles from {source_name} RSS")
            return articles
            
        except Exception as e:
            logger.error(f"Error fetching RSS from {source_name}: {str(e)}")
            return []

    def extract_location_from_text(self, text: str) -> tuple:
        """Extract US location from text and return (location, lat, lng)"""
        text_lower = text.lower()
        
        # Check for US states
        for state in self.us_locations['states']:
            if state.lower() in text_lower:
                # Get approximate coordinates for state
                coords = self.get_state_coordinates(state)
                return f"{state}, US", coords[0], coords[1]
        
        # Check for major US cities
        for city in self.us_locations['major_cities']:
            if city.lower() in text_lower:
                coords = self.get_city_coordinates(city)
                return f"{city}, US", coords[0], coords[1]
        
        # Check for common US location patterns
        us_patterns = [
            r'(\w+),\s*(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)',
            r'(New York|Los Angeles|Chicago|Houston|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|San Jose|Austin|Jacksonville|Fort Worth|Columbus|Charlotte|San Francisco|Indianapolis|Seattle|Denver|Washington|Boston)'
        ]
        
        for pattern in us_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                location = match.group(1)
                coords = self.get_city_coordinates(location)
                return f"{location}, US", coords[0], coords[1]
        
        return "United States", 39.8283, -98.5795  # Default to center of US

    def get_state_coordinates(self, state: str) -> tuple:
        """Get approximate coordinates for US state"""
        state_coords = {
            'California': (36.7783, -119.4179),
            'Texas': (31.9686, -99.9018),
            'Florida': (27.7663, -82.6404),
            'New York': (42.1657, -74.9481),
            'Pennsylvania': (41.2033, -77.1945),
            'Illinois': (40.3363, -89.0022),
            'Ohio': (40.3888, -82.7649),
            'Georgia': (33.0406, -83.6431),
            'North Carolina': (35.6301, -79.8064),
            'Michigan': (43.3266, -84.5361)
        }
        return state_coords.get(state, (39.8283, -98.5795))

    def get_city_coordinates(self, city: str) -> tuple:
        """Get approximate coordinates for major US city"""
        city_coords = {
            'New York': (40.7128, -74.0060),
            'Los Angeles': (34.0522, -118.2437),
            'Chicago': (41.8781, -87.6298),
            'Houston': (29.7604, -95.3698),
            'Phoenix': (33.4484, -112.0740),
            'Philadelphia': (39.9526, -75.1652),
            'San Antonio': (29.4241, -98.4936),
            'San Diego': (32.7157, -117.1611),
            'Dallas': (32.7767, -96.7970),
            'San Jose': (37.3382, -121.8863),
            'Austin': (30.2672, -97.7431),
            'Jacksonville': (30.3322, -81.6557),
            'Fort Worth': (32.7555, -97.3308),
            'Columbus': (39.9612, -82.9988),
            'Charlotte': (35.2271, -80.8431),
            'San Francisco': (37.7749, -122.4194),
            'Indianapolis': (39.7684, -86.1581),
            'Seattle': (47.6062, -122.3321),
            'Denver': (39.7392, -104.9903),
            'Washington': (38.9072, -77.0369),
            'Boston': (42.3601, -71.0589)
        }
        return city_coords.get(city, (39.8283, -98.5795))

    def classify_threat_level(self, title: str, summary: str) -> tuple:
        """Classify threat level and type based on content"""
        text = f"{title} {summary}".lower()
        
        threat_scores = {}
        for category, keywords in self.threat_keywords.items():
            score = sum(1 for keyword in keywords if keyword in text)
            if score > 0:
                threat_scores[category] = score
        
        if not threat_scores:
            return 'General', 3.0
        
        # Get the category with highest score
        threat_type = max(threat_scores, key=threat_scores.get)
        max_score = threat_scores[threat_type]
        
        # Convert to 1-10 scale
        threat_score = min(10.0, 3.0 + (max_score * 2.0))
        
        # Map to threat types
        type_mapping = {
            'emergency': 'Security Alert',
            'violence': 'Security Alert',
            'disaster': 'Natural Disaster',
            'accident': 'Accident',
            'protest': 'Protest',
            'cyber': 'Cyber Attack',
            'security': 'Security Alert'
        }
        
        return type_mapping.get(threat_type, 'General'), threat_score

    def is_us_related(self, text: str) -> bool:
        """Check if the article is US-related"""
        text_lower = text.lower()
        
        # Check for US indicators
        us_indicators = [
            'united states', 'usa', 'us ', 'america', 'american',
            'washington', 'dc', 'capitol', 'white house', 'congress',
            'senate', 'house of representatives', 'federal', 'fbi', 'cia',
            'nsa', 'homeland security', 'department of justice'
        ]
        
        # Check for US states and cities
        us_locations = self.us_locations['states'] + self.us_locations['major_cities']
        
        return (any(indicator in text_lower for indicator in us_indicators) or
                any(location.lower() in text_lower for location in us_locations))

    def process_article(self, article: Dict[str, Any]) -> NewsEvent:
        """Process a single article and extract relevant information"""
        title = article.get('title', '')
        summary = article.get('summary', '')
        
        # Clean HTML from summary
        if summary:
            soup = BeautifulSoup(summary, 'html.parser')
            summary = soup.get_text().strip()
        
        # Extract location
        location, lat, lng = self.extract_location_from_text(f"{title} {summary}")
        
        return NewsEvent(
            title=title,
            summary=summary[:200] + "..." if len(summary) > 200 else summary,
            url=article.get('url', ''),
            published=article.get('published', ''),
            source=article.get('source', ''),
            location=location,
            latitude=lat,
            longitude=lng
        )

    def fetch_recent_events(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Fetch recent news events from all sources"""
        all_events = []
        
        for source_name in self.news_sources.keys():
            try:
                articles = self.fetch_rss_feed(source_name)
                
                for article in articles:
                    # Check if article is US-related
                    if self.is_us_related(f"{article['title']} {article['summary']}"):
                        event = self.process_article(article)
                        
                        # Classify threat level
                        threat_type, threat_score = self.classify_threat_level(
                            event.title, event.summary
                        )
                        
                        # Only include if it has some threat relevance
                        if threat_score >= 3.0:
                            event_dict = {
                                'id': f"news_{int(time.time())}_{len(all_events)}",
                                'title': event.title,
                                'summary': event.summary,
                                'url': event.url,
                                'published': event.published,
                                'source': event.source,
                                'location': event.location,
                                'latitude': event.latitude,
                                'longitude': event.longitude,
                                'threat_type': threat_type,
                                'threat_score': threat_score,
                                'timestamp': datetime.now(timezone.utc).isoformat()
                            }
                            all_events.append(event_dict)
                            
                            if len(all_events) >= limit:
                                break
                
                if len(all_events) >= limit:
                    break
                    
            except Exception as e:
                logger.error(f"Error processing {source_name}: {str(e)}")
                continue
        
        # Sort by threat score (highest first) and limit results
        all_events.sort(key=lambda x: x['threat_score'], reverse=True)
        return all_events[:limit]

    def save_events_to_cache(self, events: List[Dict[str, Any]]):
        """Save events to cache file"""
        try:
            # Use project-relative data directory so the code works regardless of absolute path
            repo_root = Path(__file__).resolve().parents[2]
            data_dir = repo_root / 'backend' / 'data'
            data_dir.mkdir(parents=True, exist_ok=True)
            cache_file = data_dir / 'events_cache.json'
            
            # Load existing cache
            try:
                with open(cache_file, 'r') as f:
                    existing_cache = json.load(f)
            except (FileNotFoundError, json.JSONDecodeError):
                existing_cache = []
            
            # Add new events
            existing_cache.extend(events)
            
            # Keep only last 100 events
            existing_cache = existing_cache[-100:]
            
            # Save updated cache
            with open(cache_file, 'w') as f:
                json.dump(existing_cache, f, indent=2)
                
            logger.info(f"Saved {len(events)} events to cache")
            
        except Exception as e:
            logger.error(f"Error saving events to cache: {str(e)}")

    def get_cached_events(self) -> List[Dict[str, Any]]:
        """Get events from cache"""
        try:
            repo_root = Path(__file__).resolve().parents[2]
            cache_file = repo_root / 'backend' / 'data' / 'events_cache.json'
            with open(cache_file, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return []

# Main function for testing
if __name__ == "__main__":
    service = NewsIngestionService()
    events = service.fetch_recent_events(limit=10)
    
    print(f"Fetched {len(events)} events:")
    for event in events:
        print(f"- {event['title']} ({event['threat_type']}, {event['threat_score']})")
        print(f"  Location: {event['location']}")
        print(f"  Source: {event['source']}")
        print()
    
    # Save to cache
    service.save_events_to_cache(events)
