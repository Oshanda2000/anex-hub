import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Search } from 'lucide-react';

interface FilterBarProps {
  onFilterChange: (filters: { location: string; minPrice: number; maxPrice: number }) => void;
}

export function FilterBar({ onFilterChange }: FilterBarProps) {
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSearch = () => {
    onFilterChange({
      location,
      minPrice: minPrice ? Number(minPrice) : 0,
      maxPrice: maxPrice ? Number(maxPrice) : Infinity,
    });
  };

  const handleReset = () => {
    setLocation('');
    setMinPrice('');
    setMaxPrice('');
    onFilterChange({
      location: '',
      minPrice: 0,
      maxPrice: Infinity,
    });
  };

  return (
    <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 p-4 sticky top-[60px] z-10">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#38BDF8]" />
            <Input
              type="text"
              placeholder="Search by location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10 bg-slate-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 focus:border-[#2DD4BF] focus:ring-[#2DD4BF]"
            />
          </div>
          {/* Search Button - Mint */}
          <Button
            onClick={handleSearch}
            className="bg-[#2DD4BF] hover:bg-[#25b3a0] text-[#0B1C2D] font-semibold px-6"
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <Label htmlFor="minPrice" className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Min Price
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#38BDF8] text-sm font-medium">Rs</span>
              <Input
                id="minPrice"
                type="number"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 bg-slate-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 focus:border-[#2DD4BF] focus:ring-[#2DD4BF]"
              />
            </div>
          </div>
          <div className="flex-1">
            <Label htmlFor="maxPrice" className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Max Price
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#38BDF8] text-sm font-medium">Rs</span>
              <Input
                id="maxPrice"
                type="number"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 bg-slate-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 focus:border-[#2DD4BF] focus:ring-[#2DD4BF]"
              />
            </div>
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleReset}
              variant="outline"
              className="border-[#0B1C2D] dark:border-gray-400 text-[#0B1C2D] dark:text-gray-300 hover:bg-[#0B1C2D]/5 dark:hover:bg-slate-700 h-10"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
