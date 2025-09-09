import { useState } from "react";
import { format } from "date-fns";
import { Clock, MapPin, TrendingUp, ChevronUp, ChevronDown, ExternalLink, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThreatEvent, getThreatColor, getThreatSeverity } from "@/data/mockThreats";

interface EventFeedProps {
  threats: ThreatEvent[];
  onThreatSelect: (threat: ThreatEvent) => void;
  className?: string;
  hierarchyStats?: {
    totalThreats: number;
    highestScore: number;
    lowestScore: number;
    averageScore: number;
    highThreatCount: number;
  };
}

export const EventFeed = ({ threats, onThreatSelect, className, hierarchyStats }: EventFeedProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Sort threats by score (highest first), then by timestamp (newest first)
  const sortedThreats = [...threats].sort((a, b) => {
    // First sort by score (descending)
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    // Then by timestamp (newest first)
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Live Threat Feed
            <Badge variant="outline" className="ml-2">
              {threats.length} Active
            </Badge>
            {hierarchyStats && (
              <Badge variant="secondary" className="ml-1 text-xs">
                Avg: {hierarchyStats.averageScore.toFixed(1)}
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="lg:hidden"
          >
            {isCollapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {!isCollapsed && (
        <CardContent className="p-0">
          <ScrollArea className="h-80 lg:h-96">
            <div className="space-y-1 p-4">
              {sortedThreats.map((threat) => (
                <div
                  key={threat.id}
                  onClick={() => onThreatSelect(threat)}
                  className="p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div 
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: getThreatColor(threat.score) }}
                        />
                        <Badge variant="outline" className="text-xs">
                          {threat.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {getThreatSeverity(threat.score)}
                        </span>
                        {(threat as any).is_breaking && (
                          <Badge variant="destructive" className="text-xs animate-pulse">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Breaking
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm font-medium line-clamp-2 mb-2">
                        {threat.summary}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{threat.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{format(new Date(threat.timestamp), "HH:mm")}</span>
                        </div>
                        {(threat as any).source && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs bg-muted px-2 py-1 rounded">
                              {(threat as any).source}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <span 
                        className="text-sm font-bold"
                        style={{ color: getThreatColor(threat.score) }}
                      >
                        {threat.score}
                      </span>
                      {(threat as any).url && (
                        <a 
                          href={(threat as any).url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {threats.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No threats detected</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      )}
    </Card>
  );
};