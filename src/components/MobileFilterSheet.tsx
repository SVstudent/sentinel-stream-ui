import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FilterPanel, FilterState } from "./FilterPanel";

interface MobileFilterSheetProps {
  onFiltersChange: (filters: FilterState) => void;
}

export const MobileFilterSheet = ({ onFiltersChange }: MobileFilterSheetProps) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="fixed top-20 left-4 z-40 lg:hidden">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <SheetHeader className="p-6 pb-0">
          <SheetTitle>Filter Threats</SheetTitle>
          <SheetDescription>
            Customize what threats are displayed on the map and feed.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-auto">
          <FilterPanel 
            onFiltersChange={onFiltersChange}
            className="border-0 rounded-none h-auto"
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};