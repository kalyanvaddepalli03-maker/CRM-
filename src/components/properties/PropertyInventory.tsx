import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  Grid, 
  List as ListIcon, 
  Plus, 
  MapPin, 
  Download, 
  CheckCircle2, 
  Warehouse, 
  Store, 
  Home, 
  LandPlot, 
  Factory, 
  Hotel, 
  ChevronRight,
  ExternalLink,
  Layers,
  FileSpreadsheet,
  CheckSquare,
  Square,
  SlidersHorizontal
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { PropertyComparisonModal } from './PropertyComparisonModal';

interface PropertyInventoryProps {
  properties: BaseProperty[];
  selectedTypeFilter: PropertyType | 'All';
  setSelectedTypeFilter: (type: PropertyType | 'All') => void;
  onSelectProperty: (property: BaseProperty) => void;
  onOpenAddModal: () => void;
  currency: string;
}

export const PropertyInventory: React.FC<PropertyInventoryProps> = ({
  properties,
  selectedTypeFilter,
  setSelectedTypeFilter,
  onSelectProperty,
  onOpenAddModal,
  currency
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState<PropertyPurpose | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | 'All'>('All');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [developerFilter, setDeveloperFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');

  // Selected Properties for Comparison Matrix
  const [selectedPropIdsForCompare, setSelectedPropIdsForCompare] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const propertyTypesList: (PropertyType | 'All')[] = [
    'All',
    'Commercial',
    'Warehouse',
    'Retail',
    'Residential',
    'Land',
    'Industrial',
    'Hospitality',
    'Healthcare',
    'Educational',
    'Mixed-use'
  ];

  const developersList = Array.from(new Set(properties.map(p => p.developer))).filter(Boolean);
  const citiesList = Array.from(new Set(properties.map(p => p.city))).filter(Boolean);

  // Filtering Logic
  const filteredProperties = properties.filter((p) => {
    if (selectedTypeFilter !== 'All' && p.type !== selectedTypeFilter) return false;
    if (purposeFilter !== 'All' && p.purpose !== purposeFilter) return false;
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    if (developerFilter !== 'All' && p.developer !== developerFilter) return false;
    if (cityFilter !== 'All' && p.city !== cityFilter) return false;

    if (minPrice !== '' && p.price < Number(minPrice)) return false;
    if (maxPrice !== '' && p.price > Number(maxPrice)) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchCode = p.code.toLowerCase().includes(q);
      const matchCity = p.city.toLowerCase().includes(q);
      const matchDev = p.developer.toLowerCase().includes(q);
      if (!matchTitle && !matchCode && !matchCity && !matchDev) return false;
    }

    return true;
  });

  const toggleSelectForCompare = (e: React.MouseEvent, propId: string) => {
    e.stopPropagation();
    if (selectedPropIdsForCompare.includes(propId)) {
      setSelectedPropIdsForCompare(selectedPropIdsForCompare.filter(id => id !== propId));
    } else {
      if (selectedPropIdsForCompare.length >= 5) {
        alert('You can select a maximum of 5 properties for comparison.');
        return;
      }
      setSelectedPropIdsForCompare([...selectedPropIdsForCompare, propId]);
    }
  };

  const selectedPropertiesForCompare = properties.filter(p => selectedPropIdsForCompare.includes(p.id));

  const exportToCSV = () => {
    const headers = ['Property Code', 'Title', 'Type', 'Purpose', 'Status', 'Price', 'City', 'Carpet Area (sqft)', 'Developer'];
    const rows = filteredProperties.map(p => [
      p.code,
      `"${p.title.replace(/"/g, '""')}"`,
      p.type,
      p.purpose,
      p.status,
      p.price,
      p.city,
      p.carpetAreaSqFt,
      `"${p.developer.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ERP_Property_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatPrice = (val: number, unit: string) => {
    const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
    if (unit === 'sqft') {
      return `${symbol}${val}/sqft`;
    }
    if (val >= 1000000) {
      return `${symbol}${(val / 1000000).toFixed(2)}M`;
    }
    return `${symbol}${val.toLocaleString()}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP Master Inventory
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredProperties.length} of {properties.length} Assets
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Property Management & Spec Sheets</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedPropIdsForCompare.length > 0 && (
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition animate-pulse"
              id="open-comparison-btn"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Compare Matrix ({selectedPropIdsForCompare.length}/5)
            </button>
          )}

          <button
            onClick={exportToCSV}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 transition"
            id="export-csv-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export CSV
          </button>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 transition active:scale-95"
            id="inventory-add-property-btn"
          >
            <Plus className="w-4 h-4" />
            Add New Property
          </button>
        </div>
      </div>

      {/* Filter Bar & Category Chips */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        
        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 custom-scrollbar">
          {propertyTypesList.map((type) => {
            const isActive = selectedTypeFilter === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedTypeFilter(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  isActive 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {/* Inputs & Dropdowns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Title, Property ID, Developer, City..."
              className="w-full bg-slate-50 text-slate-800 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              id="property-search-input"
            />
          </div>

          {/* Purpose Filter */}
          <div>
            <select
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value as any)}
              className="w-full bg-slate-50 text-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              id="property-purpose-filter"
            >
              <option value="All">Purpose: All</option>
              <option value="Sale">Sale</option>
              <option value="Lease">Lease</option>
              <option value="Rent">Rent</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full bg-slate-50 text-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              id="property-status-filter"
            >
              <option value="All">Status: All</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Sold">Sold</option>
              <option value="Leased">Leased</option>
            </select>
          </div>

          {/* Grid / Table Toggle */}
          <div className="flex items-center justify-end gap-1">
            <span className="text-xs text-slate-500 font-medium mr-2">View:</span>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              aria-label="Grid view"
              id="view-grid-btn"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              aria-label="Table view"
              id="view-table-btn"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Grid Mode */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProperties.map((prop) => (
            <div
              key={prop.id}
              onClick={() => onSelectProperty(prop)}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-300 transition duration-300 cursor-pointer overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-900">
                  <img 
                    src={prop.images[0]} 
                    alt={prop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  
                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 backdrop-blur-md text-white text-[11px] font-bold shadow-md">
                      {prop.type}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold shadow-md">
                      {prop.purpose}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-md ${
                      prop.status === 'Available' ? 'bg-emerald-500 text-white' :
                      prop.status === 'Negotiation' ? 'bg-amber-500 text-white' : 'bg-slate-700 text-white'
                    }`}>
                      {prop.status}
                    </span>
                  </div>

                  {/* Code & Price Banner */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-black/60 text-slate-200 text-[10px] font-mono">
                      {prop.code}
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-slate-900/95 text-amber-400 font-extrabold text-sm shadow-lg">
                      {formatPrice(prop.price, prop.priceUnit)}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-blue-600 transition">
                    {prop.title}
                  </h3>

                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {prop.address}, {prop.city}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600 mt-2">
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">Carpet Area</span>
                      <span className="font-bold text-slate-800">{prop.carpetAreaSqFt.toLocaleString()} sqft</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">Developer</span>
                      <span className="font-bold text-slate-800 truncate block">{prop.developer}</span>
                    </div>
                  </div>

                  {/* Grade / Spec Pill */}
                  {prop.commercialDetails && (
                    <div className="text-[10px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>{prop.commercialDetails.officeGrade}</span>
                      <span>Floor {prop.commercialDetails.floor} of {prop.commercialDetails.totalFloors}</span>
                    </div>
                  )}
                  {prop.warehouseDetails && (
                    <div className="text-[10px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>Height: {prop.warehouseDetails.clearHeightFt} ft</span>
                      <span>FM2 Flooring: {prop.warehouseDetails.fm2Flooring ? 'Yes' : 'No'}</span>
                    </div>
                  )}
                  {prop.retailDetails && (
                    <div className="text-[10px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>Mall: {prop.retailDetails.mallOrComplexName}</span>
                      <span>Frontage: {prop.retailDetails.frontageFt} ft</span>
                    </div>
                  )}
                  {prop.landDetails && (
                    <div className="text-[10px] text-green-800 bg-green-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>Survey: {prop.landDetails.surveyNumber}</span>
                      <span>FSI: {prop.landDetails.fsiRatio}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between text-xs text-blue-600 font-semibold group-hover:underline">
                <span>View Full Spec Sheet</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table Mode */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-5">Property Code & Title</th>
                  <th className="p-3.5">Type & Purpose</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Carpet Area</th>
                  <th className="p-3.5">Rate / Price</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right pr-5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredProperties.map((prop) => (
                  <tr 
                    key={prop.id}
                    onClick={() => onSelectProperty(prop)}
                    className="hover:bg-blue-50/50 transition cursor-pointer"
                  >
                    <td className="p-3.5 pl-5">
                      <div className="font-mono text-[10px] text-slate-400 font-bold">{prop.code}</div>
                      <div className="font-bold text-slate-900 line-clamp-1">{prop.title}</div>
                      <div className="text-[10px] text-slate-500">By {prop.developer}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{prop.type}</div>
                      <div className="text-[10px] text-blue-600 font-bold">{prop.purpose}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-800 font-medium">{prop.city}</div>
                      <div className="text-[10px] text-slate-400">{prop.state}</div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      {prop.carpetAreaSqFt.toLocaleString()} sqft
                    </td>
                    <td className="p-3.5 font-extrabold text-blue-700">
                      {formatPrice(prop.price, prop.priceUnit)}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        prop.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                        prop.status === 'Negotiation' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {prop.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-5">
                      <button className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 font-bold text-xs transition">
                        View Specs
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredProperties.length === 0 && (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No properties found matching filter</h3>
          <p className="text-xs text-slate-500 mt-1">Try resetting search query or selecting 'All' inventory type.</p>
        </div>
      )}

      {/* Comparison Modal Component */}
      <PropertyComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        selectedProperties={selectedPropertiesForCompare}
        currency={currency}
      />

    </div>
  );
};
