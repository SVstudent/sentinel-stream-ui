import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { createRoot } from 'react-dom/client';
import { ThreatEvent } from '@/data/mockThreats';
import { ThreatPin } from './ThreatPin';
import { Input } from '@/components/ui/input';
import { MapPin } from 'lucide-react';

interface ThreatMapProps {
  threats: ThreatEvent[];
  onThreatSelect: (threat: ThreatEvent) => void;
  selectedThreat?: ThreatEvent | null;
  className?: string;
}

export const ThreatMap = ({ threats, onThreatSelect, selectedThreat, className }: ThreatMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [isTokenSet, setIsTokenSet] = useState(false);

  // Initialize map when token is set
  useEffect(() => {
    if (!mapContainer.current || !isTokenSet || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [0, 20],
      zoom: 2,
      projection: 'globe'
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    // Add atmosphere for 3D globe effect
    map.current.on('style.load', () => {
      map.current?.setFog({
        color: 'rgb(40, 40, 50)',
        'high-color': 'rgb(100, 100, 120)',
        'horizon-blend': 0.1,
      });
    });

    // Cleanup
    return () => {
      map.current?.remove();
    };
  }, [isTokenSet, mapboxToken]);

  // Update markers when threats change
  useEffect(() => {
    if (!map.current || !isTokenSet) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current.clear();

    // Add new markers
    threats.forEach(threat => {
      const markerElement = document.createElement('div');
      const root = createRoot(markerElement);
      
      root.render(
        <ThreatPin 
          threat={threat}
          onClick={() => onThreatSelect(threat)}
          isSelected={selectedThreat?.id === threat.id}
        />
      );

      const marker = new mapboxgl.Marker({
        element: markerElement,
        anchor: 'bottom'
      })
        .setLngLat([threat.longitude, threat.latitude])
        .addTo(map.current!);

      markersRef.current.set(threat.id, marker);
    });
  }, [threats, onThreatSelect, selectedThreat, isTokenSet]);

  // Center map on selected threat
  useEffect(() => {
    if (!map.current || !selectedThreat || !isTokenSet) return;

    map.current.flyTo({
      center: [selectedThreat.longitude, selectedThreat.latitude],
      zoom: 10,
      duration: 1000
    });
  }, [selectedThreat, isTokenSet]);

  const handleTokenSubmit = () => {
    if (mapboxToken.trim()) {
      setIsTokenSet(true);
    }
  };

  if (!isTokenSet) {
    return (
      <div className={`${className} flex flex-col items-center justify-center bg-muted/20 rounded-lg border-2 border-dashed border-border`}>
        <div className="text-center space-y-4 p-8 max-w-md">
          <MapPin className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-semibold">Mapbox Token Required</h3>
          <p className="text-sm text-muted-foreground">
            To display the threat map, please enter your Mapbox public token. 
            You can get one from <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">mapbox.com</a>.
          </p>
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter your Mapbox public token..."
              value={mapboxToken}
              onChange={(e) => setMapboxToken(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTokenSubmit()}
            />
            <button
              onClick={handleTokenSubmit}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Load Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className} relative rounded-lg overflow-hidden shadow-lg`}>
      <div ref={mapContainer} className="absolute inset-0" />
      {threats.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="text-center">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No threats to display</p>
          </div>
        </div>
      )}
    </div>
  );
};