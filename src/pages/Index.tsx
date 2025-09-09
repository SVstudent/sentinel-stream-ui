import { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/Header";
import { ThreatMap } from "@/components/ThreatMap";
import { FilterPanel, FilterState } from "@/components/FilterPanel";
import { MobileFilterSheet } from "@/components/MobileFilterSheet";
import { EventFeed } from "@/components/EventFeed";
import { ThreatModal } from "@/components/ThreatModal";
import { ThreatEvent } from "@/data/mockThreats";
import { useThreats, useThreatStats, useHealthStatus } from "@/hooks/useThreats";
import { useThreatNotifications } from "@/hooks/useThreatNotifications";
import { useThreatHierarchy } from "@/hooks/useThreatHierarchy";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ThreatNotificationComponent } from "@/components/ThreatNotification";

const Index = () => {
  const [selectedThreat, setSelectedThreat] = useState<ThreatEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    threatTypes: [],
    severityRange: [0, 10],
    regions: []
  });

  // Fetch real threat data
  const { threats: allThreats, isLoading: threatsLoading, error: threatsError, refreshThreats } = useThreats({ limit: 50 });
  const { stats } = useThreatStats();
  const { health } = useHealthStatus();
  
  // Threat notifications
  const { 
    currentNotification, 
    monitoringStatus, 
    isConnected, 
    dismissNotification, 
    refreshPage 
  } = useThreatNotifications();

  // Threat hierarchy management
  const {
    threats: hierarchyThreats,
    handleHighThreatNotification,
    updateThreats,
    getHierarchyStats
  } = useThreatHierarchy(allThreats, 10);

  // Handle high-threat notifications
  useEffect(() => {
    if (currentNotification) {
      handleHighThreatNotification(currentNotification);
    }
  }, [currentNotification, handleHighThreatNotification]);

  // Update hierarchy when new threats arrive
  useEffect(() => {
    if (allThreats && allThreats.length > 0) {
      updateThreats(allThreats);
    }
  }, [allThreats, updateThreats]);

  // Filter threats based on current filters (use hierarchy threats)
  const filteredThreats = useMemo(() => {
    if (!hierarchyThreats) return [];
    
    return hierarchyThreats.filter(threat => {
      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesSearch = 
          threat.location.toLowerCase().includes(query) ||
          threat.summary.toLowerCase().includes(query) ||
          threat.type.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Threat type filter
      if (filters.threatTypes.length > 0) {
        if (!filters.threatTypes.includes(threat.type)) return false;
      }

      // Severity range filter
      if (threat.score < filters.severityRange[0] || threat.score > filters.severityRange[1]) {
        return false;
      }

      return true;
    });
  }, [hierarchyThreats, filters]);

  const handleThreatSelect = (threat: ThreatEvent) => {
    setSelectedThreat(threat);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedThreat(null), 300);
  };

  // Show loading state
  if (threatsLoading && !allThreats) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Loading threat data...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (threatsError) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">Failed to load threat data</h2>
          <p className="text-muted-foreground mb-4">
            Unable to connect to the threat monitoring service.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Threat Notification */}
      <ThreatNotificationComponent
        notification={currentNotification}
        onDismiss={dismissNotification}
        onRefresh={refreshPage}
      />
      
      <Header 
        stats={stats}
        health={health}
        onRefresh={refreshThreats}
        isLoading={threatsLoading}
        monitoringStatus={monitoringStatus}
        isConnected={isConnected}
      />
      
      {/* Desktop Layout */}
      <div className="hidden lg:flex h-[calc(100vh-4rem)]">
        {/* Left Sidebar - Filters */}
        <div className="w-80 border-r border-border bg-background overflow-hidden">
          <FilterPanel 
            onFiltersChange={setFilters}
            className="h-full border-0 rounded-none"
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Map Area */}
          <div className="flex-1 relative">
            <ThreatMap
              threats={filteredThreats}
              onThreatSelect={handleThreatSelect}
              selectedThreat={selectedThreat}
              className="absolute inset-0"
            />
          </div>

          {/* Bottom Feed */}
          <div className="h-80 border-t border-border bg-background">
            <EventFeed
              threats={filteredThreats}
              onThreatSelect={handleThreatSelect}
              className="h-full border-0 rounded-none"
              hierarchyStats={getHierarchyStats()}
            />
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden flex flex-col h-[calc(100vh-4rem)] relative">
        <MobileFilterSheet onFiltersChange={setFilters} />
        
        <div className="flex-1">
          <ThreatMap
            threats={filteredThreats}
            onThreatSelect={handleThreatSelect}
            selectedThreat={selectedThreat}
            className="h-full"
          />
        </div>
        <div className="h-64 border-t border-border">
          <EventFeed
            threats={filteredThreats}
            onThreatSelect={handleThreatSelect}
            className="h-full border-0 rounded-none"
            hierarchyStats={getHierarchyStats()}
          />
        </div>
      </div>

      {/* Threat Detail Modal */}
      <ThreatModal
        threat={selectedThreat}
        isOpen={isModalOpen}
        onClose={handleModalClose}
      />
    </div>
  );
};

export default Index;
