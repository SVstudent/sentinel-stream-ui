import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { ThreatMap } from "@/components/ThreatMap";
import { FilterPanel, FilterState } from "@/components/FilterPanel";
import { MobileFilterSheet } from "@/components/MobileFilterSheet";
import { EventFeed } from "@/components/EventFeed";
import { ThreatModal } from "@/components/ThreatModal";
import { mockThreats, ThreatEvent } from "@/data/mockThreats";

const Index = () => {
  const [selectedThreat, setSelectedThreat] = useState<ThreatEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    threatTypes: [],
    severityRange: [0, 10],
    regions: []
  });

  // Filter threats based on current filters
  const filteredThreats = useMemo(() => {
    return mockThreats.filter(threat => {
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
  }, [filters]);

  const handleThreatSelect = (threat: ThreatEvent) => {
    setSelectedThreat(threat);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedThreat(null), 300);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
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
