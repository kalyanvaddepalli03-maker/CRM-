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
  Mail,
  Trash2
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
  onClearNotifications?: () => void;
  onClearNotification?: (id: string) => void;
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
  userPhotoUrl?: string;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  emailVerified?: boolean;
  isLocalPreview?: boolean;
  onLogout?: () => void;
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
  onClearNotifications,
  onClearNotification,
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
  userEmail = '',
  userPhotoUrl,
  isAdmin = false,
  isSuperAdmin = false,
  emailVerified = false,
  isLocalPreview = false,
  onLogout
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const activeRole = (currentRole || userRole || 'Executive') as UserRole;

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
            {notifications.length > 0 && (
              <span 
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-[10px] font-bold text-white rounded-full border-2 border-white flex items-center justify-center shadow-xs"
                id="notifications-badge"
              >
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-800">Notifications & Alerts</span>
                  {notifications.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                      {notifications.length}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  {notifications.length > 0 && onClearNotifications && (
                    <button 
                      type="button"
                      onClick={() => onClearNotifications()} 
                      className="text-[11px] font-semibold text-slate-500 hover:text-red-600 transition flex items-center gap-1 cursor-pointer bg-white px-2 py-0.5 rounded-md border border-slate-200 hover:border-red-200 shadow-2xs"
                      id="clear-all-notifications-btn"
                      title="Clear all notifications"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                      <span>Clear all</span>
                    </button>
                  )}
                  {onOpenEmailCenter && (
                    <button
                      type="button"
                      onClick={() => { setShowNotifications(false); onOpenEmailCenter(); }}
                      className="text-[10px] text-amber-700 font-bold cursor-pointer hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-2.5 h-2.5" /> Email Hub
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div 
                      key={item.id} 
                      className="p-3 hover:bg-slate-50/80 flex items-start justify-between gap-2.5 group transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {!item.read && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                          )}
                          <p className="font-semibold text-slate-800 truncate">{item.title}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{item.message}</p>
                        {item.time && (
                          <p className="text-[10px] text-slate-400 mt-1 font-medium">{item.time}</p>
                        )}
                      </div>
                      {onClearNotification && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClearNotification(item.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-slate-100 transition cursor-pointer flex-shrink-0"
                          title="Dismiss notification"
                          aria-label="Dismiss notification"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    <Bell className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">No notifications</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Automated lead and tour alerts will appear here</p>
                  </div>
                )}
              </div>

              {/* Bottom Actions Bar */}
              <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                {notifications.length > 0 && onClearNotifications ? (
                  <button
                    type="button"
                    onClick={() => onClearNotifications()}
                    className="text-xs font-semibold text-slate-600 hover:text-red-600 flex items-center gap-1.5 transition cursor-pointer"
                    id="clear-all-notifications-bottom-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-600" />
                    <span>Clear all notifications</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">All caught up</span>
                )}
                
                {onOpenEmailCenter && (
                  <button
                    type="button"
                    onClick={() => { setShowNotifications(false); onOpenEmailCenter(); }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 ml-auto"
                  >
                    Open Email Alerts Hub →
                  </button>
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
            className="w-9 h-9 rounded-full bg-slate-200 border-2 border-blue-500/40 overflow-hidden flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-blue-500/30 transition shadow-sm"
            id="user-avatar-btn"
            title={`${userName} (${userEmail})`}
          >
            <img 
              src={userPhotoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2563eb&color=fff`} 
              alt={userName}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to avatar generator if image fails
                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2563eb&color=fff`;
              }}
            />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-3 border-b border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-900 truncate">{userName}</span>
                  {(isSuperAdmin || isAdmin) && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      {isSuperAdmin ? 'Super Admin' : 'Admin'}
                    </span>
                  )}
                </div>
                {userEmail && (
                  <p className="text-[11px] text-slate-500 truncate font-mono">{userEmail}</p>
                )}
                <div className={`mt-2 flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-lg border ${
                  emailVerified && !isLocalPreview
                    ? 'text-emerald-600 bg-emerald-50 border-emerald-100'
                    : 'text-slate-600 bg-slate-50 border-slate-200'
                }`}>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{isLocalPreview ? 'Local Preview Mode' : emailVerified ? 'Google Verified' : 'Standard Session'}</span>
                </div>
              </div>

              <div className="py-1">
                <button 
                  onClick={() => {
                    setShowUserMenu(false);
                    if (onNavigateToView) onNavigateToView('settings');
                  }}
                  className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span>Account & System Settings</span>
                </button>
              </div>

              <div className="pt-1 border-t border-slate-100">
                <button 
                  onClick={() => {
                    setShowUserMenu(false);
                    if (onLogout) onLogout();
                  }}
                  id="header-logout-btn"
                  className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 font-bold flex items-center gap-2 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Sign Out of ERP</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
