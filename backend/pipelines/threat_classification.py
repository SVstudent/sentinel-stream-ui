import re
import json
from typing import Dict, List, Tuple, Any
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)

class ThreatClassificationPipeline:
    def __init__(self):
        # Enhanced threat classification patterns
        self.threat_patterns = {
            'Security Alert': {
                'keywords': [
                    'shooting', 'attack', 'violence', 'assault', 'bomb', 'explosion', 
                    'terrorism', 'threat', 'suspicious', 'investigation', 'arrest', 
                    'police', 'fbi', 'cia', 'homeland security', 'emergency', 'alert',
                    'warning', 'evacuation', 'crisis', 'hostage', 'standoff', 'active shooter'
                ],
                'weight': 1.0
            },
            'Natural Disaster': {
                'keywords': [
                    'fire', 'wildfire', 'flood', 'earthquake', 'hurricane', 'tornado', 
                    'storm', 'disaster', 'emergency', 'evacuation', 'damage', 'destruction',
                    'landslide', 'avalanche', 'tsunami', 'drought', 'blizzard', 'hail'
                ],
                'weight': 0.9
            },
            'Accident': {
                'keywords': [
                    'crash', 'accident', 'collision', 'derailment', 'plane crash', 
                    'train crash', 'car accident', 'fatal', 'injured', 'casualties',
                    'emergency response', 'rescue', 'investigation'
                ],
                'weight': 0.8
            },
            'Protest': {
                'keywords': [
                    'protest', 'demonstration', 'rally', 'march', 'unrest', 'riot', 
                    'clash', 'gathering', 'crowd', 'mob', 'civil unrest', 'disruption',
                    'blockade', 'occupation', 'strike', 'walkout'
                ],
                'weight': 0.7
            },
            'Cyber Attack': {
                'keywords': [
                    'cyber', 'hack', 'breach', 'malware', 'ransomware', 'ddos', 
                    'attack', 'data breach', 'security breach', 'phishing', 'scam',
                    'fraud', 'identity theft', 'cybercrime', 'vulnerability'
                ],
                'weight': 0.8
            },
            'Infrastructure': {
                'keywords': [
                    'power outage', 'blackout', 'grid failure', 'water main', 'gas leak',
                    'bridge collapse', 'building collapse', 'structural damage', 'infrastructure',
                    'utility failure', 'transportation', 'traffic', 'road closure'
                ],
                'weight': 0.6
            }
        }
        
        # Severity indicators
        self.severity_indicators = {
            'high': ['fatal', 'death', 'killed', 'injured', 'casualties', 'evacuation', 
                    'emergency', 'urgent', 'breaking', 'crisis', 'disaster', 'mass'],
            'medium': ['damage', 'disruption', 'investigation', 'response', 'alert', 'warning'],
            'low': ['reported', 'incident', 'situation', 'monitoring', 'update']
        }
        
        # Location-based threat multipliers
        self.location_threat_multipliers = {
            'high_risk': ['times square', 'wall street', 'capitol', 'white house', 'pentagon', 
                         'airport', 'subway', 'stadium', 'school', 'hospital'],
            'medium_risk': ['downtown', 'city center', 'business district', 'shopping center'],
            'low_risk': ['residential', 'suburb', 'rural', 'highway']
        }

    def extract_keywords(self, text: str) -> List[str]:
        """Extract relevant keywords from text"""
        text_lower = text.lower()
        keywords = []
        
        for category, patterns in self.threat_patterns.items():
            for keyword in patterns['keywords']:
                if keyword in text_lower:
                    keywords.append(keyword)
        
        return keywords

    def calculate_base_threat_score(self, text: str) -> float:
        """Calculate base threat score from 1-10"""
        text_lower = text.lower()
        total_score = 0.0
        total_weight = 0.0
        
        for category, patterns in self.threat_patterns.items():
            category_score = 0
            for keyword in patterns['keywords']:
                if keyword in text_lower:
                    # Count occurrences
                    count = text_lower.count(keyword)
                    category_score += count
            
            if category_score > 0:
                weighted_score = category_score * patterns['weight']
                total_score += weighted_score
                total_weight += patterns['weight']
        
        if total_weight == 0:
            return 1.0
        
        # Normalize to 1-10 scale
        normalized_score = (total_score / total_weight) * 3.0 + 1.0
        return min(10.0, max(1.0, normalized_score))

    def apply_severity_multiplier(self, base_score: float, text: str) -> float:
        """Apply severity multiplier based on text content"""
        text_lower = text.lower()
        
        for severity, indicators in self.severity_indicators.items():
            for indicator in indicators:
                if indicator in text_lower:
                    if severity == 'high':
                        return min(10.0, base_score * 1.5)
                    elif severity == 'medium':
                        return min(10.0, base_score * 1.2)
                    elif severity == 'low':
                        return max(1.0, base_score * 0.8)
        
        return base_score

    def apply_location_multiplier(self, base_score: float, location: str) -> float:
        """Apply location-based threat multiplier"""
        location_lower = location.lower()
        
        for risk_level, locations in self.location_threat_multipliers.items():
            for loc in locations:
                if loc in location_lower:
                    if risk_level == 'high_risk':
                        return min(10.0, base_score * 1.3)
                    elif risk_level == 'medium_risk':
                        return min(10.0, base_score * 1.1)
                    elif risk_level == 'low_risk':
                        return max(1.0, base_score * 0.9)
        
        return base_score

    def classify_threat_type(self, text: str) -> str:
        """Classify the type of threat"""
        text_lower = text.lower()
        category_scores = {}
        
        for category, patterns in self.threat_patterns.items():
            score = 0
            for keyword in patterns['keywords']:
                if keyword in text_lower:
                    score += text_lower.count(keyword) * patterns['weight']
            category_scores[category] = score
        
        if not category_scores or max(category_scores.values()) == 0:
            return 'General'
        
        return max(category_scores, key=category_scores.get)

    def is_breaking_news(self, text: str, published_time: str = None) -> bool:
        """Determine if this is breaking news"""
        text_lower = text.lower()
        breaking_indicators = [
            'breaking', 'urgent', 'just in', 'developing', 'live', 'update',
            'emergency', 'alert', 'warning', 'crisis'
        ]
        
        has_breaking_keywords = any(indicator in text_lower for indicator in breaking_indicators)
        
        # Check if published recently (within last 2 hours)
        is_recent = False
        if published_time:
            try:
                # Parse various time formats
                published_dt = None
                for fmt in ['%a, %d %b %Y %H:%M:%S %Z', '%Y-%m-%dT%H:%M:%S%z', '%Y-%m-%d %H:%M:%S']:
                    try:
                        published_dt = datetime.strptime(published_time, fmt)
                        break
                    except ValueError:
                        continue
                
                if published_dt:
                    now = datetime.now(timezone.utc)
                    time_diff = (now - published_dt).total_seconds()
                    is_recent = time_diff < 7200  # 2 hours
            except:
                pass
        
        return has_breaking_keywords or is_recent

    def classify_event(self, title: str, summary: str, location: str = "", 
                      published_time: str = None) -> Dict[str, Any]:
        """Main classification function"""
        text = f"{title} {summary}".strip()
        
        # Calculate base threat score
        base_score = self.calculate_base_threat_score(text)
        
        # Apply severity multiplier
        severity_score = self.apply_severity_multiplier(base_score, text)
        
        # Apply location multiplier
        final_score = self.apply_location_multiplier(severity_score, location)
        
        # Classify threat type
        threat_type = self.classify_threat_type(text)
        
        # Check if breaking news
        is_breaking = self.is_breaking_news(text, published_time)
        
        # Extract keywords
        keywords = self.extract_keywords(text)
        
        return {
            'threat_type': threat_type,
            'threat_score': round(final_score, 1),
            'is_breaking': is_breaking,
            'keywords': keywords,
            'severity': self.get_severity_level(final_score),
            'confidence': self.calculate_confidence(text, keywords)
        }

    def get_severity_level(self, score: float) -> str:
        """Get severity level based on score"""
        if score >= 8.0:
            return 'High'
        elif score >= 6.0:
            return 'Medium'
        elif score >= 4.0:
            return 'Low'
        else:
            return 'Minimal'

    def calculate_confidence(self, text: str, keywords: List[str]) -> float:
        """Calculate confidence in classification"""
        if not keywords:
            return 0.1
        
        # More keywords = higher confidence
        keyword_ratio = len(keywords) / len(text.split())
        confidence = min(0.9, 0.3 + (keyword_ratio * 2.0))
        
        return round(confidence, 2)

    def process_news_events(self, events: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process a list of news events and classify them"""
        classified_events = []
        
        for event in events:
            try:
                classification = self.classify_event(
                    title=event.get('title', ''),
                    summary=event.get('summary', ''),
                    location=event.get('location', ''),
                    published_time=event.get('published', '')
                )
                
                # Create threat event
                threat_event = {
                    'id': event.get('id', ''),
                    'title': event.get('title', ''),
                    'summary': event.get('summary', ''),
                    'url': event.get('url', ''),
                    'source': event.get('source', ''),
                    'location': event.get('location', ''),
                    'latitude': event.get('latitude', 0.0),
                    'longitude': event.get('longitude', 0.0),
                    'timestamp': event.get('timestamp', ''),
                    'type': classification['threat_type'],
                    'score': classification['threat_score'],
                    'is_breaking': classification['is_breaking'],
                    'keywords': classification['keywords'],
                    'severity': classification['severity'],
                    'confidence': classification['confidence'],
                    'image_url': '/placeholder.svg'  # Default placeholder
                }
                
                classified_events.append(threat_event)
                
            except Exception as e:
                logger.error(f"Error classifying event {event.get('id', 'unknown')}: {str(e)}")
                continue
        
        # Sort by threat score (highest first)
        classified_events.sort(key=lambda x: x['score'], reverse=True)
        
        return classified_events

# Main function for testing
if __name__ == "__main__":
    pipeline = ThreatClassificationPipeline()
    
    # Test with sample events
    test_events = [
        {
            'id': 'test1',
            'title': 'Breaking: Active shooter reported at downtown mall',
            'summary': 'Police are responding to reports of an active shooter at the downtown shopping mall. Multiple casualties reported.',
            'location': 'New York, NY',
            'published': '2025-01-01T15:30:00Z'
        },
        {
            'id': 'test2',
            'title': 'Wildfire spreads rapidly in California hills',
            'summary': 'A wildfire is spreading rapidly through the hills of California, forcing evacuations of nearby communities.',
            'location': 'Los Angeles, CA',
            'published': '2025-01-01T14:00:00Z'
        }
    ]
    
    classified = pipeline.process_news_events(test_events)
    
    for event in classified:
        print(f"Event: {event['title']}")
        print(f"Type: {event['type']}, Score: {event['score']}, Severity: {event['severity']}")
        print(f"Keywords: {event['keywords']}")
        print(f"Confidence: {event['confidence']}")
        print()