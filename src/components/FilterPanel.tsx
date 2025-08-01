import { useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ThreatEvent } from "@/data/mockThreats";

interface FilterPanelProps {
  onFiltersChange: (filters: FilterState) => void;
  className?: string;
}

export interface FilterState {
  searchQuery: string;
  threatTypes: string[];
  severityRange: [number, number];
  regions: string[];
}

const threatTypes = ['Protest', 'Fire', 'Accident', 'Natural Disaster', 'Security Alert', 'Cyber Attack'];
const regions = ['North America', 'Europe', 'Asia', 'Australia', 'South America', 'Africa'];

export const FilterPanel = ({ onFiltersChange, className }: FilterPanelProps) => {
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    threatTypes: [],
    severityRange: [0, 10],
    regions: []
  });

  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFiltersChange(updated);
  };

  const clearFilters = () => {
    const cleared = {
      searchQuery: '',
      threatTypes: [],
      severityRange: [0, 10] as [number, number],
      regions: []
    };
    setFilters(cleared);
    onFiltersChange(cleared);
  };

  const hasActiveFilters = filters.searchQuery || 
    filters.threatTypes.length > 0 || 
    filters.severityRange[0] > 0 || 
    filters.severityRange[1] < 10 ||
    filters.regions.length > 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search locations, events..."
              value={filters.searchQuery}
              onChange={(e) => updateFilters({ searchQuery: e.target.value })}
              className="pl-9"
            />
          </div>
        </div>

        <Separator />

        {/* Threat Types */}
        <div className="space-y-3">
          <Label>Threat Types</Label>
          <div className="space-y-2">
            {threatTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={type}
                  checked={filters.threatTypes.includes(type)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      updateFilters({ threatTypes: [...filters.threatTypes, type] });
                    } else {
                      updateFilters({ 
                        threatTypes: filters.threatTypes.filter(t => t !== type) 
                      });
                    }
                  }}
                />
                <Label htmlFor={type} className="text-sm font-normal">
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Severity Range */}
        <div className="space-y-3">
          <Label>Severity Score: {filters.severityRange[0]} - {filters.severityRange[1]}</Label>
          <Slider
            value={filters.severityRange}
            onValueChange={(value) => updateFilters({ severityRange: value as [number, number] })}
            max={10}
            min={0}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Low</span>
            <span>Medium</span>
            <span>High</span>
          </div>
        </div>

        <Separator />

        {/* Regions */}
        <div className="space-y-3">
          <Label>Regions</Label>
          <div className="space-y-2">
            {regions.map((region) => (
              <div key={region} className="flex items-center space-x-2">
                <Checkbox
                  id={region}
                  checked={filters.regions.includes(region)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      updateFilters({ regions: [...filters.regions, region] });
                    } else {
                      updateFilters({ 
                        regions: filters.regions.filter(r => r !== region) 
                      });
                    }
                  }}
                />
                <Label htmlFor={region} className="text-sm font-normal">
                  {region}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};