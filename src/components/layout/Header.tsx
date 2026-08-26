import React, { useState } from 'react';
import { 
  Bell, 
  Plus, 
  Building2, 
  UserPlus, 
  FileText, 
  Calendar, 
  ChevronDown, 
  ShieldCheck, 
  Globe, 
  Menu, 
  X,
  Sparkles,
  LogOut,
  UserCheck,
  Mail
} from 'lucide-react';
import { UserRole, NotificationItem, BaseProperty, Client, Lead } from '../../types';
import { GlobalSearchBar } from './GlobalSearchBar';

interface HeaderProps {
  currentRole?: UserRole;
  userRole?: string;
  userName?: string;
  setRole?: (role: UserRole) => void;
  setUserRole?: (role: any) => void;
  currency: string;
  setCurrency: (curr: any) => void;
  notifications?: NotificationItem[];
  properties?: BaseProperty[];
  clients?: Client[];
  leads?: Lead[];
  onSelectProperty?: (property: BaseProperty) => void;
  onNavigateToView?: (view: string) => void;
  onOpenQuickAction?: (action: 'add-property' | 'add-client' | 'add-proposal' | 'schedule-visit') => void;
  onOpenAddProperty?: () => void;
  onOpenEmailCenter?: () => void;
  onSearch?: (query: string) => void;
  onToggleMobileSidebar?: () => void;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  userRole,
  userName = 'Kalyan',
  setRole,
  setUserRole,
  currency,
  setCurrency,
  notifications = [],
  properties,
  clients,
  leads,
  onSelectProperty,
  onNavigateToView,
  onOpenQuickAction,
  onOpenAddProperty,
  onOpenEmailCenter,
  onSearch,
  onToggleMobileSidebar,
  userEmail = 'kalyan@vassetraa.com'
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const activeRole = (currentRole || userRole || 'Super Admin') as UserRole;
  const unreadCount = notifications ? notifications.filter(n => !n.read).length : 0;

  const handleQuickAction = (action: 'add-property' | 'add-client' | 'add-proposal' | 'schedule-visit') => {
    setShowQuickMenu(false);
    if (action === 'add-property' && onOpenAddProperty) {
      onOpenAddProperty();
    }
    if (onOpenQuickAction) {
      onOpenQuickAction(action);
    }
  };

  const handleRoleSelect = (r: UserRole) => {
    setShowRoleMenu(false);
    if (setRole) setRole(r);
    if (setUserRole) setUserRole(r);
  };

  const roles: UserRole[] = ['Super Admin', 'Senior Agent', 'Asset Manager', 'Developer', 'Client View'];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-all">
      {/* Search Input & Mobile Toggle */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
        <button 
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition flex-shrink-0"
          aria-label="Toggle Navigation"
          id="mobile-nav-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Universal Global Search Bar */}
        <div className="flex-1 w-full max-w-lg">
          <GlobalSearchBar 
            properties={properties}
            clients={clients}
            leads={leads}
            currency={currency}
            onSelectProperty={onSelectProperty}
            onNavigateToView={onNavigateToView}
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4 sm:gap-6">
        
        {/* Currency Selector */}
        <div className="relative hidden md:block">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-2 rounded-lg font-semibold border-none cursor-pointer focus:ring-2 focus:ring-blue-500 transition"
            id="currency-selector"
          >
            <option value="INR">₹ INR (Rupees)</option>
            <option value="USD">$ USD</option>
            <option value="EUR">€ EUR</option>
            <option value="GBP">£ GBP</option>
            <option value="AED">AED</option>
          </select>
        </div>

        {/* Automated Email Service Hub Button */}
        {onOpenEmailCenter && (
          <button
            onClick={onOpenEmailCenter}
            className="w-9 h-9 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center relative transition border border-amber-200"
            aria-label="Automated Email Alert Hub"
            title="Automated Sales Email Notification Hub"
            id="header-email-hub-btn"
          >
            <Mail className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full animate-pulse border border-white" />
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center relative transition"
            aria-label="Notifications"
            id="notifications-btn"
          >
            <Bell className="w-4 h-4" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-800">Notifications & Alerts</span>
                {onOpenEmailCenter && (
                  <span 
                    onClick={() => { setShowNotifications(false); onOpenEmailCenter(); }} 
                    className="text-[10px] text-amber-700 font-bold cursor-pointer hover:underline flex items-center gap-1"
                  >
                    <Mail className="w-2.5 h-2.5" /> Email Hub
                  </span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
                {notifications.length > 0 ? notifications.map((item) => (
                  <div key={item.id} className="p-3 hover:bg-slate-50">
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.message}</p>
                  </div>
                )) : (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    <Bell className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">No new notifications</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Automated lead and tour alerts will appear here</p>
                  </div>
                )}
              </div>
              {onOpenEmailCenter && (
                <div className="p-2 bg-slate-50 border-t border-slate-200 text-center">
                  <button
                    onClick={() => { setShowNotifications(false); onOpenEmailCenter(); }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    Open Sales Email Alerts Center →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Role Selector */}
        <div className="relative hidden lg:block">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
            id="role-switcher-btn"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>{activeRole}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase">Perspective</div>
              {roles.map(r => (
                <button
                  key={r}
                  onClick={() => handleRoleSelect(r)}
                  className={`w-full px-3 py-1.5 text-left text-xs ${activeRole === r ? 'bg-blue-50 text-[#2563EB] font-bold' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Primary Action Button */}
        <button
          onClick={() => handleQuickAction('add-property')}
          className="bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition active:scale-95"
          id="add-property-btn"
        >
          + Add Property
        </button>

        {/* User Profile Avatar */}
        <div className="relative">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center cursor-pointer"
            id="user-avatar-btn"
          >
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" 
              alt={userName}
              className="w-full h-full object-cover"
            />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 text-xs">
              <div className="px-4 py-2 border-b border-slate-100 font-medium">
                <p className="font-bold text-slate-900">{userName}</p>
                <p className="text-[11px] text-slate-500">{userEmail}</p>
              </div>
              <button className="w-full text-left px-4 py-1.5 text-slate-700 hover:bg-slate-50">Profile Settings</button>
              <button className="w-full text-left px-4 py-1.5 text-red-600 hover:bg-red-50 font-medium">Log Out</button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
