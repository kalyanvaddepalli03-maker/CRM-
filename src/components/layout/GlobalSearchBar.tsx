import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  X, 
  Building2, 
  Users, 
  Flame, 
  ArrowRight, 
  MapPin, 
  Phone, 
  Mail, 
  Tag, 
  CornerDownLeft, 
  Sparkles,
  Command,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';
import { BaseProperty, Client, Lead } from '../../types';
import { INITIAL_PROPERTIES, INITIAL_CLIENTS, INITIAL_LEADS } from '../../data/mockData';

export type SearchCategory = 'all' | 'properties' | 'clients' | 'leads';

export interface GlobalSearchBarProps {
  properties?: BaseProperty[];
  clients?: Client[];
  leads?: Lead[];
  currency?: string;
  onSelectProperty?: (property: BaseProperty) => void;
  onNavigateToView?: (view: string) => void;
  className?: string;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  properties = INITIAL_PROPERTIES,
  clients = INITIAL_CLIENTS,
  leads = INITIAL_LEADS,
  currency = 'INR',
  onSelectProperty,
  onNavigateToView,
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Keyboard Shortcut: ⌘K or Ctrl+K or / to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is actively in another input/textarea
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === '/' && !isInput) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Perform multi-entity search
  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) {
      return {
        properties: properties.slice(0, 3),
        clients: clients.slice(0, 3),
        leads: leads.slice(0, 3),
        totalCount: properties.slice(0, 3).length + clients.slice(0, 3).length + leads.slice(0, 3).length,
        isInitial: true
      };
    }

    const matchedProperties = properties.filter(p => {
      const codeMatch = p.code?.toLowerCase().includes(q);
      const idMatch = p.id?.toLowerCase().includes(q);
      const titleMatch = p.title?.toLowerCase().includes(q);
      const typeMatch = p.type?.toLowerCase().includes(q);
      const cityMatch = p.city?.toLowerCase().includes(q);
      const addressMatch = p.address?.toLowerCase().includes(q);
      const devMatch = p.developer?.toLowerCase().includes(q);
      const ownerMatch = p.owner?.toLowerCase().includes(q);
      const landmarkMatch = p.landmark?.toLowerCase().includes(q);
      return codeMatch || idMatch || titleMatch || typeMatch || cityMatch || addressMatch || devMatch || ownerMatch || landmarkMatch;
    });

    const matchedClients = clients.filter(c => {
      const idMatch = c.id?.toLowerCase().includes(q);
      const nameMatch = c.name?.toLowerCase().includes(q);
      const companyMatch = c.company?.toLowerCase().includes(q);
      const emailMatch = c.email?.toLowerCase().includes(q);
      const phoneMatch = c.phone?.toLowerCase().includes(q);
      const cityMatch = c.city?.toLowerCase().includes(q);
      const typeMatch = c.type?.toLowerCase().includes(q);
      return idMatch || nameMatch || companyMatch || emailMatch || phoneMatch || cityMatch || typeMatch;
    });

    const matchedLeads = leads.filter(l => {
      const idMatch = l.id?.toLowerCase().includes(q);
      const nameMatch = l.clientName?.toLowerCase().includes(q);
      const companyMatch = l.company?.toLowerCase().includes(q);
      const emailMatch = l.email?.toLowerCase().includes(q);
      const phoneMatch = l.phone?.toLowerCase().includes(q);
      const locationMatch = l.preferredLocation?.toLowerCase().includes(q);
      const typeMatch = l.interestedType?.toLowerCase().includes(q);
      const agentMatch = l.assignedAgent?.toLowerCase().includes(q);
      return idMatch || nameMatch || companyMatch || emailMatch || phoneMatch || locationMatch || typeMatch || agentMatch;
    });

    return {
      properties: matchedProperties,
      clients: matchedClients,
      leads: matchedLeads,
      totalCount: matchedProperties.length + matchedClients.length + matchedLeads.length,
      isInitial: false
    };
  }, [query, properties, clients, leads]);

  // Flatten active items based on active category tab for keyboard navigation
  const activeItems = useMemo(() => {
    let items: Array<{ type: 'property' | 'client' | 'lead'; data: any }> = [];
    if (activeCategory === 'all' || activeCategory === 'properties') {
      items.push(...filteredResults.properties.map(p => ({ type: 'property' as const, data: p })));
    }
    if (activeCategory === 'all' || activeCategory === 'clients') {
      items.push(...filteredResults.clients.map(c => ({ type: 'client' as const, data: c })));
    }
    if (activeCategory === 'all' || activeCategory === 'leads') {
      items.push(...filteredResults.leads.map(l => ({ type: 'lead' as const, data: l })));
    }
    return items;
  }, [filteredResults, activeCategory]);

  // Format currency helper
  const formatAmount = (num?: number) => {
    if (!num) return '';
    if (currency === 'INR') {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
      return `₹${num.toLocaleString('en-IN')}`;
    }
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}k`;
    return `$${num.toLocaleString('en-US')}`;
  };

  // Keyboard navigation within the dropdown
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || activeItems.length === 0) {
      if (e.key === 'ArrowDown') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % activeItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + activeItems.length) % activeItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = activeItems[selectedIndex];
      if (current) {
        handleSelectItem(current.type, current.data);
      }
    }
  };

  const handleSelectItem = (type: 'property' | 'client' | 'lead', item: any) => {
    setIsOpen(false);
    if (type === 'property') {
      if (onSelectProperty) {
        onSelectProperty(item);
      }
      if (onNavigateToView) {
        onNavigateToView('properties');
      }
    } else if (type === 'client') {
      if (onNavigateToView) {
        onNavigateToView('clients');
      }
    } else if (type === 'lead') {
      if (onNavigateToView) {
        onNavigateToView('leads');
      }
    }
  };

  // Helper to highlight matching text
  const renderHighlighted = (text: string, highlight: string) => {
    if (!highlight.trim() || !text) return text;
    const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="bg-amber-100 text-amber-900 font-bold px-0.5 rounded">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search by ID (e.g. COMM-8012, cli-001, lead-101), name, city..."
          className="w-full bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-slate-200/80 focus:border-blue-500 rounded-xl py-2 pl-9 pr-20 text-xs sm:text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-slate-900 placeholder-slate-400 transition-all shadow-inner"
          id="global-erp-search"
          autoComplete="off"
        />

        {/* Search Icon */}
        <div className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none flex items-center justify-center">
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />
        </div>

        {/* Right Controls: Clear & Shortcut Badge */}
        <div className="absolute right-2.5 flex items-center gap-1.5 pointer-events-auto">
          {query ? (
            <button
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-md transition"
              aria-label="Clear search"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-200/70 border border-slate-300/50 text-[10px] font-bold text-slate-500 tracking-tight select-none">
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </div>
          )}
        </div>
      </div>

      {/* Global Search Results Dropdown Overlay */}
      {isOpen && (
        <div className="absolute left-0 right-0 sm:left-auto sm:right-auto sm:w-[580px] lg:w-[640px] mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          
          {/* Header & Filter Tabs */}
          <div className="p-3 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => { setActiveCategory('all'); setSelectedIndex(0); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeCategory === 'all' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
                id="search-tab-all"
              >
                <span>All Results</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeCategory === 'all' ? 'bg-blue-700/80 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {filteredResults.totalCount}
                </span>
              </button>

              <button
                onClick={() => { setActiveCategory('properties'); setSelectedIndex(0); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeCategory === 'properties' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
                id="search-tab-properties"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Properties</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeCategory === 'properties' ? 'bg-blue-700/80 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {filteredResults.properties.length}
                </span>
              </button>

              <button
                onClick={() => { setActiveCategory('clients'); setSelectedIndex(0); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeCategory === 'clients' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
                id="search-tab-clients"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Clients</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeCategory === 'clients' ? 'bg-blue-700/80 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {filteredResults.clients.length}
                </span>
              </button>

              <button
                onClick={() => { setActiveCategory('leads'); setSelectedIndex(0); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  activeCategory === 'leads' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
                id="search-tab-leads"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Leads</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeCategory === 'leads' ? 'bg-blue-700/80 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {filteredResults.leads.length}
                </span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400 font-medium">
              <span className="flex items-center gap-1"><kbd className="px-1 bg-white border border-slate-200 rounded font-mono text-[10px]">↑↓</kbd> Navigate</span>
              <span className="flex items-center gap-1"><kbd className="px-1 bg-white border border-slate-200 rounded font-mono text-[10px]">↵</kbd> Select</span>
              <span className="flex items-center gap-1"><kbd className="px-1 bg-white border border-slate-200 rounded font-mono text-[10px]">Esc</kbd> Close</span>
            </div>
          </div>

          {/* Results List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
            {filteredResults.totalCount === 0 ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Search className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1">
                  {query ? 'No matching records found' : 'Global ERP Search'}
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {query 
                    ? `No property, client, or lead matched "${query}".`
                    : 'Search across your property inventory, client accounts, and CRM leads by code, title, phone, or name.'}
                </p>
              </div>
            ) : (
              <>
                {/* Properties Section */}
                {(activeCategory === 'all' || activeCategory === 'properties') && filteredResults.properties.length > 0 && (
                  <div className="p-2">
                    <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                        <Building2 className="w-3.5 h-3.5" /> Properties ({filteredResults.properties.length})
                      </span>
                      {onNavigateToView && (
                        <button 
                          onClick={() => { setIsOpen(false); onNavigateToView('properties'); }}
                          className="text-[11px] text-blue-600 hover:text-blue-700 font-bold"
                        >
                          View Inventory →
                        </button>
                      )}
                    </div>

                    <div className="space-y-1 mt-1">
                      {filteredResults.properties.map((property) => {
                        const globalIdx = activeItems.findIndex(item => item.type === 'property' && item.data.id === property.id);
                        const isSelected = selectedIndex === globalIdx;

                        return (
                          <div
                            key={property.id}
                            onClick={() => handleSelectItem('property', property)}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={`group p-2.5 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-3 ${
                              isSelected ? 'bg-blue-50/90 border border-blue-200' : 'hover:bg-slate-50 border border-transparent'
                            }`}
                            id={`search-item-prop-${property.id}`}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {/* Property Thumbnail / Icon */}
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 border border-slate-300/60 flex-shrink-0 relative">
                                {property.images && property.images[0] ? (
                                  <img 
                                    src={property.images[0]} 
                                    alt={property.title} 
                                    className="w-full h-full object-cover" 
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                                    <Building2 className="w-5 h-5" />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                  <span className="px-1.5 py-0.5 rounded bg-blue-100/90 text-blue-800 font-mono text-[10px] font-bold border border-blue-200">
                                    {renderHighlighted(property.code || property.id, query)}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                    {property.type}
                                  </span>
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    property.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                                  }`}>
                                    {property.status}
                                  </span>
                                </div>

                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {renderHighlighted(property.title, query)}
                                </div>

                                <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5">
                                  <span className="flex items-center gap-1 truncate">
                                    <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                    {renderHighlighted(`${property.city || ''}${property.landmark ? ` • ${property.landmark}` : ''}`, query)}
                                  </span>
                                  {property.price && (
                                    <span className="font-bold text-slate-700 flex-shrink-0">
                                      {formatAmount(property.price)} {property.priceUnit ? `/${property.priceUnit}` : ''}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold opacity-0 group-hover:opacity-100 sm:opacity-100 hover:bg-blue-700 transition flex items-center gap-1 flex-shrink-0">
                              <span>Specs</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Clients Section */}
                {(activeCategory === 'all' || activeCategory === 'clients') && filteredResults.clients.length > 0 && (
                  <div className="p-2">
                    <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                        <Users className="w-3.5 h-3.5" /> Clients ({filteredResults.clients.length})
                      </span>
                      {onNavigateToView && (
                        <button 
                          onClick={() => { setIsOpen(false); onNavigateToView('clients'); }}
                          className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold"
                        >
                          View Directory →
                        </button>
                      )}
                    </div>

                    <div className="space-y-1 mt-1">
                      {filteredResults.clients.map((client) => {
                        const globalIdx = activeItems.findIndex(item => item.type === 'client' && item.data.id === client.id);
                        const isSelected = selectedIndex === globalIdx;

                        return (
                          <div
                            key={client.id}
                            onClick={() => handleSelectItem('client', client)}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={`group p-2.5 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-3 ${
                              isSelected ? 'bg-emerald-50/90 border border-emerald-200' : 'hover:bg-slate-50 border border-transparent'
                            }`}
                            id={`search-item-client-${client.id}`}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                {(client.name || 'C').trim().split(/\s+/).filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'C'}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold border border-emerald-200">
                                    {renderHighlighted(client.id, query)}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                    {client.type}
                                  </span>
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    client.status === 'VIP' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-600'
                                  }`}>
                                    {client.status}
                                  </span>
                                </div>

                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {renderHighlighted(client.name, query)}
                                  {client.company && (
                                    <span className="text-slate-500 font-normal ml-1">
                                      ({renderHighlighted(client.company, query)})
                                    </span>
                                  )}
                                </div>

                                <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5 flex-wrap">
                                  {client.city && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-slate-400" />
                                      {renderHighlighted(client.city, query)}
                                    </span>
                                  )}
                                  {client.phone && (
                                    <span className="flex items-center gap-1">
                                      <Phone className="w-3 h-3 text-slate-400" />
                                      {renderHighlighted(client.phone, query)}
                                    </span>
                                  )}
                                  {client.budgetMax > 0 && (
                                    <span className="font-bold text-emerald-700">
                                      Max {formatAmount(client.budgetMax)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold opacity-0 group-hover:opacity-100 sm:opacity-100 hover:bg-emerald-700 transition flex items-center gap-1 flex-shrink-0">
                              <span>Profile</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Leads Section */}
                {(activeCategory === 'all' || activeCategory === 'leads') && filteredResults.leads.length > 0 && (
                  <div className="p-2">
                    <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-amber-700 font-bold">
                        <Flame className="w-3.5 h-3.5 text-amber-600" /> CRM Leads ({filteredResults.leads.length})
                      </span>
                      {onNavigateToView && (
                        <button 
                          onClick={() => { setIsOpen(false); onNavigateToView('leads'); }}
                          className="text-[11px] text-amber-700 hover:text-amber-800 font-bold"
                        >
                          Open Pipeline →
                        </button>
                      )}
                    </div>

                    <div className="space-y-1 mt-1">
                      {filteredResults.leads.map((lead) => {
                        const globalIdx = activeItems.findIndex(item => item.type === 'lead' && item.data.id === lead.id);
                        const isSelected = selectedIndex === globalIdx;

                        return (
                          <div
                            key={lead.id}
                            onClick={() => handleSelectItem('lead', lead)}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={`group p-2.5 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-3 ${
                              isSelected ? 'bg-amber-50/90 border border-amber-200' : 'hover:bg-slate-50 border border-transparent'
                            }`}
                            id={`search-item-lead-${lead.id}`}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                <Flame className="w-5 h-5 text-amber-600" />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-bold border border-amber-200">
                                    {renderHighlighted(lead.id, query)}
                                  </span>
                                  {lead.interestedType && (
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                      {lead.interestedType}
                                    </span>
                                  )}
                                  {lead.stage && (
                                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-100">
                                      {lead.stage}
                                    </span>
                                  )}
                                </div>

                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {renderHighlighted(lead.clientName, query)}
                                  {lead.company && (
                                    <span className="text-slate-500 font-normal ml-1">
                                      • {renderHighlighted(lead.company, query)}
                                    </span>
                                  )}
                                </div>

                                <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5 flex-wrap">
                                  {lead.preferredLocation && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-slate-400" />
                                      {renderHighlighted(lead.preferredLocation, query)}
                                    </span>
                                  )}
                                  {lead.budget > 0 && (
                                    <span className="font-bold text-amber-800">
                                      Budget: {formatAmount(lead.budget)}
                                    </span>
                                  )}
                                  {lead.assignedAgent && (
                                    <span className="text-slate-400">
                                      Agent: {lead.assignedAgent}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button className="px-2 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold opacity-0 group-hover:opacity-100 sm:opacity-100 hover:bg-amber-700 transition flex items-center gap-1 flex-shrink-0">
                              <span>Lead</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Quick Suggestion Bar */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-400">Quick searches:</span>
              <button 
                onClick={() => setQuery('Commercial')}
                className="px-2 py-0.5 rounded bg-white hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-[11px] font-medium transition"
              >
                Commercial
              </button>
              <button 
                onClick={() => setQuery('Warehouse')}
                className="px-2 py-0.5 rounded bg-white hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-[11px] font-medium transition"
              >
                Warehouse
              </button>
              <button 
                onClick={() => setQuery('VIP')}
                className="px-2 py-0.5 rounded bg-white hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-[11px] font-medium transition"
              >
                VIP Clients
              </button>
            </div>

            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
              V ASSETRAA Enterprise ERP
            </span>
          </div>

        </div>
      )}
    </div>
  );
};
