import { Shield, Activity, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  stats?: {
    total_events: number;
    breaking_news: number;
    avg_score: number;
    last_update: string | null;
  } | null;
  health?: {
    status: string;
    events_count: number;
    last_update: string | null;
  } | null;
  monitoringStatus?: {
    monitoring: boolean;
    clients_connected: number;
    last_check: string;
    threat_threshold: number;
  } | null;
  isConnected?: boolean;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const Header = ({ stats, health, monitoringStatus, isConnected, onRefresh, isLoading }: HeaderProps) => {
  const isHealthy = health?.status === 'healthy';
  const lastUpdate = stats?.last_update || health?.last_update;
  const isMonitoring = monitoringStatus?.monitoring || false;
  
  return (
    <header className="h-16 bg-background border-b border-border flex items-center px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Shield className="h-8 w-8 text-primary" />
          <Activity className="h-4 w-4 text-destructive absolute -top-1 -right-1 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">SentinelStream</h1>
          <p className="text-sm text-muted-foreground">Real-Time Threat Intelligence</p>
        </div>
      </div>
      
      <div className="ml-auto flex items-center gap-4">
        {/* Stats Display */}
        {stats && (
          <div className="hidden md:flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {stats.total_events} Events
              </Badge>
              {stats.breaking_news > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {stats.breaking_news} Breaking
                </Badge>
              )}
            </div>
            <div className="text-muted-foreground">
              Avg Score: {stats.avg_score.toFixed(1)}
            </div>
          </div>
        )}
        
        {/* Status Indicator */}
        <div className="flex items-center gap-2 text-sm">
          <div className={`w-2 h-2 rounded-full ${
            isHealthy ? 'bg-green-500 animate-pulse' : 'bg-red-500'
          }`}></div>
          <span className="text-muted-foreground">
            {isHealthy ? 'Live Monitoring' : 'Connection Error'}
          </span>
          {isMonitoring && (
            <Badge variant="outline" className="text-xs">
              Real-time
            </Badge>
          )}
          {isConnected === false && (
            <Badge variant="outline" className="text-xs">WS disconnected</Badge>
          )}
        </div>
        
        {/* Refresh Button */}
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        )}
      </div>
    </header>
  );
};