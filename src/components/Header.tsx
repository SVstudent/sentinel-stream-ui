import { Shield, Activity } from "lucide-react";

export const Header = () => {
  return (
    <header className="h-16 bg-background border-b border-border flex items-center px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Shield className="h-8 w-8 text-primary" />
          <Activity className="h-4 w-4 text-destructive absolute -top-1 -right-1 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">SentinelStream</h1>
          <p className="text-sm text-muted-foreground">AI-Powered Threat Intelligence</p>
        </div>
      </div>
      
      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-muted-foreground">Live Monitoring</span>
        </div>
      </div>
    </header>
  );
};