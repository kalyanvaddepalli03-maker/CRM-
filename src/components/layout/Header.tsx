import React, { useState } from 'react';
import { 
  Search, 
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
  UserCheck
} from 'lucide-react';
import { UserRole, NotificationItem } from '../../types';

interface HeaderProps {
  currentRole?: UserRole;
  userRole?: string;
  userName?: string;
  setRole?: (role: UserRole) => void;
  setUserRole?: (role: any) => void;
  currency: string;
  setCurrency: (curr: any) => void;
  notifications?: NotificationItem[];
  onOpenQuickAction?: (action: 'add-property' | 'add-client' | 'add-proposal' | 'schedule-visit') => void;
  onOpenAddProperty?: () => void;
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
  onOpenQuickAction,
  onOpenAddProperty,
  onSearch,
  onToggleMobileSidebar,
  userEmail = 'kalyan@vassetra.com'
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeRole = (currentRole || userRole || 'Super Admin') as UserRole;
  const unreadCount = notifications ? notifications.filter(n => !n.read).length : 0;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (onSearch) onSearch(e.target.value);
  };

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
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 transition-all">
      {/* Search Input & Mobile Toggle */}
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition"
          aria-label="Toggle Navigation"
          id="mobile-nav-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-72 sm:w-96">
          <input 
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search properties, clients, deals..."
            className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-[#0F172A] placeholder-slate-400 transition"
            id="global-erp-search"
          />
          <div className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </div>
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
            <option value="USD">$ USD</option>
            <option value="INR">₹ INR</option>
            <option value="EUR">€ EUR</option>
            <option value="GBP">£ GBP</option>
            <option value="AED">AED</option>
          </select>
        </div>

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
                <span className="font-bold text-xs text-slate-800">Notifications</span>
                <span className="text-[10px] text-[#2563EB] font-semibold cursor-pointer">Clear</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
                {notifications.length > 0 ? notifications.map((item) => (
                  <div key={item.id} className="p-3 hover:bg-slate-50">
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.message}</p>
                  </div>
                )) : (
                  <>
                    <div className="p-3 hover:bg-slate-50">
                      <p className="font-semibold text-slate-800">New Site Visit Scheduled</p>
                      <p className="text-[11px] text-slate-500">Amazon Logistics • 2:00 PM</p>
                    </div>
                    <div className="p-3 hover:bg-slate-50">
                      <p className="font-semibold text-slate-800">Proposal Term Sheet Signed</p>
                      <p className="text-[11px] text-slate-500">Stripe Inc • Cyber Towers</p>
                    </div>
                  </>
                )}
              </div>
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
