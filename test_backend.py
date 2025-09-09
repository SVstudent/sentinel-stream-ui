#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.ingest.news_ingest import NewsIngestionService
from backend.pipelines.threat_classification import ThreatClassificationPipeline

def test_news_ingestion():
    print("🔍 Testing News Ingestion Service...")
    service = NewsIngestionService()
    events = service.fetch_recent_events(limit=5)
    
    print(f"✅ Fetched {len(events)} events")
    for i, event in enumerate(events[:3], 1):
        print(f"  {i}. {event['title'][:60]}...")
        print(f"     Type: {event['threat_type']}, Score: {event['threat_score']}")
        print(f"     Location: {event['location']}")
        print()

def test_threat_classification():
    print("🔍 Testing Threat Classification Pipeline...")
    pipeline = ThreatClassificationPipeline()
    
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
    
    print(f"✅ Classified {len(classified)} events")
    for event in classified:
        print(f"  - {event['title']}")
        print(f"    Type: {event['type']}, Score: {event['score']}, Severity: {event['severity']}")
        print(f"    Breaking: {event['is_breaking']}, Confidence: {event['confidence']}")
        print()

if __name__ == "__main__":
    print("🚀 Testing SentinelStream Backend Components\n")
    
    try:
        test_news_ingestion()
        test_threat_classification()
        print("✅ All tests passed! Backend is working correctly.")
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        import traceback
        traceback.print_exc()