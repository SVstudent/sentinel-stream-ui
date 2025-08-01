import { LucideIcon } from "lucide-react";
import { AlertTriangle, Flame, Car, Mountain, Shield, Wifi } from "lucide-react";
import { ThreatEvent, getThreatColor } from "@/data/mockThreats";

interface ThreatPinProps {
  threat: ThreatEvent;
  onClick: () => void;
  isSelected?: boolean;
}

const getIconForThreatType = (type: ThreatEvent['type']): LucideIcon => {
  switch (type) {
    case 'Fire':
      return Flame;
    case 'Accident':
      return Car;
    case 'Natural Disaster':
      return Mountain;
    case 'Security Alert':
      return Shield;
    case 'Cyber Attack':
      return Wifi;
    case 'Protest':
    default:
      return AlertTriangle;
  }
};

export const ThreatPin = ({ threat, onClick, isSelected = false }: ThreatPinProps) => {
  const Icon = getIconForThreatType(threat.type);
  const color = getThreatColor(threat.score);
  
  return (
    <div 
      className={`
        relative cursor-pointer transform transition-all duration-200 
        ${isSelected ? 'scale-125 z-10' : 'hover:scale-110'}
      `}
      onClick={onClick}
    >
      {/* Pin Shadow */}
      <div 
        className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-2 rounded-full opacity-30 blur-sm"
        style={{ backgroundColor: color }}
      />
      
      {/* Pin Body */}
      <div 
        className="w-8 h-8 rounded-full border-2 border-background shadow-lg flex items-center justify-center"
        style={{ backgroundColor: color }}
      >
        <Icon className="h-4 w-4 text-white" />
      </div>
      
      {/* Pulse Animation for High Severity */}
      {threat.score >= 8 && (
        <div 
          className="absolute inset-0 rounded-full animate-ping opacity-75"
          style={{ backgroundColor: color }}
        />
      )}
      
      {/* Score Badge */}
      <div className="absolute -top-2 -right-2 bg-background border border-border rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shadow-sm">
        {Math.round(threat.score)}
      </div>
    </div>
  );
};