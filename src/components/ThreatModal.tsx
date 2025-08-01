import { format } from "date-fns";
import { X, MapPin, Clock, AlertTriangle, Eye } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThreatEvent, getThreatColor, getThreatSeverity } from "@/data/mockThreats";

interface ThreatModalProps {
  threat: ThreatEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ThreatModal = ({ threat, isOpen, onClose }: ThreatModalProps) => {
  if (!threat) return null;

  const severityColor = getThreatColor(threat.score);
  const severity = getThreatSeverity(threat.score);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <SheetTitle className="text-lg font-semibold">
                {threat.type} Event
              </SheetTitle>
              <SheetDescription>
                Event ID: {threat.id}
              </SheetDescription>
            </div>
            <Badge 
              variant="outline" 
              className="text-sm"
              style={{ borderColor: severityColor, color: severityColor }}
            >
              {severity} Risk
            </Badge>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Event Image */}
          <div className="aspect-video rounded-lg overflow-hidden bg-muted">
            <img
              src={threat.image_url}
              alt={`${threat.type} event`}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = "/placeholder.svg";
              }}
            />
          </div>

          {/* Threat Score */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Threat Score</span>
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: severityColor }}
                />
                <span className="text-lg font-bold" style={{ color: severityColor }}>
                  {threat.score}/10
                </span>
              </div>
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Location</p>
                <p className="text-sm text-muted-foreground">{threat.location}</p>
                <p className="text-xs text-muted-foreground">
                  {threat.latitude.toFixed(4)}, {threat.longitude.toFixed(4)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Timestamp</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(threat.timestamp), "PPP 'at' p")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Event Type</p>
                <Badge variant="secondary">{threat.type}</Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* AI Summary */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Eye className="h-4 w-4" />
              AI Analysis
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {threat.summary}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" size="sm" className="flex-1">
              Share Alert
            </Button>
            <Button variant="outline" size="sm" className="flex-1">
              Export Data
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};