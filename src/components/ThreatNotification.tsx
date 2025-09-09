import { useState, useEffect } from 'react';
import { AlertTriangle, X, RefreshCw, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThreatEvent } from '@/data/mockThreats';
import { ThreatNotification } from '@/services/notificationService';

interface ThreatNotificationProps {
  notification: ThreatNotification | null;
  onDismiss: () => void;
  onRefresh: () => void;
}

export const ThreatNotificationComponent = ({ 
  notification, 
  onDismiss, 
  onRefresh 
}: ThreatNotificationProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [autoRefreshTimer, setAutoRefreshTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (notification) {
      setIsVisible(true);
      
      // Auto-refresh after 10 seconds if user doesn't dismiss
      const timer = setTimeout(() => {
        onRefresh();
        setIsVisible(false);
      }, 10000);
      
      setAutoRefreshTimer(timer);
    } else {
      setIsVisible(false);
      if (autoRefreshTimer) {
        clearTimeout(autoRefreshTimer);
        setAutoRefreshTimer(null);
      }
    }

    return () => {
      if (autoRefreshTimer) {
        clearTimeout(autoRefreshTimer);
      }
    };
  }, [notification, onRefresh]);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss();
    if (autoRefreshTimer) {
      clearTimeout(autoRefreshTimer);
      setAutoRefreshTimer(null);
    }
  };

  const handleRefresh = () => {
    onRefresh();
    setIsVisible(false);
    if (autoRefreshTimer) {
      clearTimeout(autoRefreshTimer);
      setAutoRefreshTimer(null);
    }
  };

  if (!notification || !isVisible) {
    return null;
  }

  const { threats, message } = notification;
  const highestThreat = threats.reduce((max, threat) => 
    threat.score > max.score ? threat : max, threats[0]
  );

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md w-full">
      <Alert className="border-destructive bg-destructive/10">
        <AlertTriangle className="h-4 w-4 text-destructive" />
        <AlertDescription className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-destructive">🚨 HIGH THREAT ALERT</span>
              <Badge variant="destructive" className="animate-pulse">
                {threats.length} Event{threats.length > 1 ? 's' : ''}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <p className="text-sm font-medium">{message}</p>
          
          {/* Show highest threat details */}
          <Card className="bg-background/50 border-destructive/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ 
                    backgroundColor: `hsl(${Math.max(0, 120 - (highestThreat.score * 12))}, 70%, 50%)` 
                  }}
                />
                Highest Threat Event
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm font-medium line-clamp-2 mb-2">
                {highestThreat.summary}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{highestThreat.location}</span>
                <div className="flex items-center gap-2">
                  <span>Score: {highestThreat.score}</span>
                  {highestThreat.url && (
                    <a 
                      href={highestThreat.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-destructive hover:text-destructive/80"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleRefresh}
              className="flex-1 bg-destructive hover:bg-destructive/90"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Now
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDismiss}
            >
              Dismiss
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Auto-refresh in 10 seconds...
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
};