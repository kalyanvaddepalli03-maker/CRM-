import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  UserCheck, 
  Briefcase, 
  Target, 
  CalendarCheck, 
  Kanban, 
  FileText, 
  BarChart3, 
  FolderGit2, 
  CheckSquare, 
  Calendar as CalendarIcon, 
  PieChart, 
  Settings, 
  LogOut, 
  ChevronDown, 
  ChevronRight, 
  Store, 
  Warehouse, 
  Home, 
  LandPlot, 
  Factory, 
  Hotel, 
  Stethoscope, 
  GraduationCap, 
  Layers,
  Sparkles,
  X
} from 'lucide-react';
import { PropertyType } from '../../types';

export type NavTab = 
  | 'dashboard'
  | 'properties'
  | 'clients'
  | 'owners'
  | 'developers'
  | 'leads'
  | 'site-visits'
  | 'deals'
  | 'proposals'
  | 'reports'
  | 'documents'
  | 'tasks'
  | 'calendar'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  currentView?: string;
  setCurrentView?: (v: any) => void;
  activeTab?: NavTab;
  setActiveTab?: (tab: NavTab) => void;
  selectedTypeFilter?: PropertyType | 'All';
  setSelectedTypeFilter?: (type: PropertyType | 'All') => void;
  selectedPropertyTypeFilter?: PropertyType | 'All';
  setSelectedPropertyTypeFilter?: (type: PropertyType | 'All') => void;
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (b: boolean) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onLogout?: () => void;
  counts?: {
    properties?: number;
    leads?: number;
    visits?: number;
    deals?: number;
    tasks?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const activeTab = props.activeTab || (props.currentView as NavTab) || 'dashboard';
  const setActiveTab = (tab: NavTab) => {
    if (props.setActiveTab) props.setActiveTab(tab);
    if (props.setCurrentView) props.setCurrentView(tab);
  };

  const selectedPropertyTypeFilter = props.selectedPropertyTypeFilter || props.selectedTypeFilter || 'All';
  const setSelectedPropertyTypeFilter = (type: PropertyType | 'All') => {
    if (props.setSelectedPropertyTypeFilter) props.setSelectedPropertyTypeFilter(type);
    if (props.setSelectedTypeFilter) props.setSelectedTypeFilter(type);
  };

  const isOpenMobile = props.isOpenMobile ?? props.isSidebarOpen ?? false;
  const onCloseMobile = () => {
    if (props.onCloseMobile) props.onCloseMobile();
    if (props.setIsSidebarOpen) props.setIsSidebarOpen(false);
  };

  const counts = props.counts || {
    properties: 0,
    leads: 0,
    visits: 0,
    deals: 0,
    tasks: 0
  };

  const [propertiesExpanded, setPropertiesExpanded] = useState(true);

  const propertyTypesList: { label: string; type: PropertyType | 'All'; icon: React.ReactNode }[] = [
    { label: 'All Inventory', type: 'All', icon: <Building2 className="w-3.5 h-3.5 text-blue-400" /> },
    { label: 'Commercial', type: 'Commercial', icon: <Building2 className="w-3.5 h-3.5 text-sky-400" /> },
    { label: 'Warehouse', type: 'Warehouse', icon: <Warehouse className="w-3.5 h-3.5 text-amber-400" /> },
    { label: 'Retail', type: 'Retail', icon: <Store className="w-3.5 h-3.5 text-emerald-400" /> },
    { label: 'Residential', type: 'Residential', icon: <Home className="w-3.5 h-3.5 text-indigo-400" /> },
    { label: 'Land', type: 'Land', icon: <LandPlot className="w-3.5 h-3.5 text-green-400" /> },
    { label: 'Industrial', type: 'Industrial', icon: <Factory className="w-3.5 h-3.5 text-orange-400" /> },
    { label: 'Hospitality', type: 'Hospitality', icon: <Hotel className="w-3.5 h-3.5 text-purple-400" /> },
    { label: 'Healthcare', type: 'Healthcare', icon: <Stethoscope className="w-3.5 h-3.5 text-rose-400" /> },
    { label: 'Educational', type: 'Educational', icon: <GraduationCap className="w-3.5 h-3.5 text-cyan-400" /> },
    { label: 'Mixed-use', type: 'Mixed-use', icon: <Layers className="w-3.5 h-3.5 text-fuchsia-400" /> }
  ];

  const mainNavItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'properties' as NavTab, label: 'Properties', icon: <Building2 className="w-4 h-4" />, badge: counts.properties, isGroup: true },
    { id: 'clients' as NavTab, label: 'Clients', icon: <Users className="w-4 h-4" /> },
    { id: 'owners' as NavTab, label: 'Owners', icon: <UserCheck className="w-4 h-4 text-emerald-400" /> },
    { id: 'developers' as NavTab, label: 'Developers', icon: <Briefcase className="w-4 h-4 text-blue-400" /> },
    { id: 'leads' as NavTab, label: 'Leads', icon: <Target className="w-4 h-4 text-amber-400" />, badge: counts.leads },
    { id: 'site-visits' as NavTab, label: 'Site Visits', icon: <CalendarCheck className="w-4 h-4 text-indigo-400" />, badge: counts.visits },
    { id: 'deals' as NavTab, label: 'Deals', icon: <Kanban className="w-4 h-4 text-emerald-400" />, badge: counts.deals },
    { id: 'proposals' as NavTab, label: 'Proposals', icon: <FileText className="w-4 h-4 text-rose-400" /> },
    { id: 'reports' as NavTab, label: 'Reports', icon: <BarChart3 className="w-4 h-4 text-cyan-400" /> },
    { id: 'documents' as NavTab, label: 'Documents', icon: <FolderGit2 className="w-4 h-4 text-sky-400" /> },
    { id: 'tasks' as NavTab, label: 'Tasks', icon: <CheckSquare className="w-4 h-4 text-purple-400" />, badge: counts.tasks },
    { id: 'calendar' as NavTab, label: 'Calendar', icon: <CalendarIcon className="w-4 h-4 text-yellow-400" /> },
    { id: 'analytics' as NavTab, label: 'Analytics', icon: <PieChart className="w-4 h-4 text-indigo-400" /> },
    { id: 'settings' as NavTab, label: 'Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Left Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0F172A] border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Top Header / Branding */}
        <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
              V
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-tight uppercase">V ASSETRAA</h1>
              <span className="text-[10px] text-amber-400 font-semibold tracking-tight block">Property. Intelligence. Growth.</span>
            </div>
          </div>
          <button 
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 custom-scrollbar">
          
          <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Menu
          </div>

          {mainNavItems.map((item) => {
            const isActive = activeTab === item.id;

            if (item.id === 'properties') {
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        setActiveTab('properties');
                        setPropertiesExpanded(!propertiesExpanded);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition group ${
                        isActive 
                          ? 'bg-[#2563EB] text-white shadow-sm' 
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                      id="nav-properties"
                    >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge !== undefined && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-blue-400'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                        {propertiesExpanded ? (
                          <ChevronDown className="w-4 h-4 opacity-70" />
                        ) : (
                          <ChevronRight className="w-4 h-4 opacity-70" />
                        )}
                      </div>
                    </button>
                  </div>

                  {/* Sub Category Accordion */}
                  {propertiesExpanded && (
                    <div className="pl-4 pr-1 py-1 space-y-0.5 border-l border-slate-800 ml-4 my-1">
                      {propertyTypesList.map((pt) => {
                        const isSubActive = activeTab === 'properties' && selectedPropertyTypeFilter === pt.type;
                        return (
                          <button
                            key={pt.label}
                            onClick={() => {
                              setActiveTab('properties');
                              setSelectedPropertyTypeFilter(pt.type);
                              onCloseMobile();
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs transition ${
                              isSubActive 
                                ? 'bg-blue-600/30 text-blue-400 font-bold' 
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                            }`}
                            id={`nav-property-sub-${pt.type.toLowerCase()}`}
                          >
                            {pt.icon}
                            <span>{pt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition group ${
                  isActive 
                    ? 'bg-[#2563EB] text-white shadow-sm' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                id={`nav-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-blue-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80">
          <button 
            onClick={() => {
              onCloseMobile();
              if (props.onLogout) props.onLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
            id="sidebar-logout-btn"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>
    </>
  );
};
