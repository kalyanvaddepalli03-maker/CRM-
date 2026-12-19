import React, { useState, useCallback, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { PropertyInventory } from './components/properties/PropertyInventory';
import { PropertyDetailModal } from './components/properties/PropertyDetailModal';
import { PropertyWizardModal } from './components/properties/PropertyWizardModal';
import { ClientsList } from './components/clients/ClientsList';
import { LeadsPipeline } from './components/leads/LeadsPipeline';
import { SiteVisitsManager } from './components/site-visits/SiteVisitsManager';
import { DealsKanban } from './components/deals/DealsKanban';
import { ProposalGenerator } from './components/proposals/ProposalGenerator';
import { DocumentVault } from './components/documents/DocumentVault';
import { ReportsAnalytics } from './components/reports/ReportsAnalytics';
import { TasksManager } from './components/tasks/TasksManager';
import { ERPCalendar } from './components/calendar/ERPCalendar';
import { ERPSettings } from './components/settings/ERPSettings';
import { EmailNotificationCenterModal } from './components/notifications/EmailNotificationCenterModal';
import { ToastNotificationContainer } from './components/notifications/ToastNotificationContainer';
import { useUpcomingDeadlineNotifier } from './hooks/useUpcomingDeadlineNotifier';
import { AuthProvider, useAuth, UserProfile } from './context/AuthContext';
import { LoginPage } from './components/auth/LoginPage';

import {
  INITIAL_PROPERTIES,
  INITIAL_CLIENTS,
  INITIAL_LEADS,
  INITIAL_SITE_VISITS,
  INITIAL_DEALS,
  INITIAL_PROPOSALS,
  INITIAL_DOCUMENTS,
  INITIAL_ACTIVITIES,
  INITIAL_NOTIFICATIONS
} from './data/mockData';
import {
  BaseProperty,
  PropertyType,
  PropertyStatus,
  Client,
  Lead,
  SiteVisit,
  Deal,
  Proposal,
  DocumentItem,
  ActivityItem,
  NotificationItem
} from './types';

const STORAGE_KEYS = {
  properties: 'vassetraa_erp_properties_v1',
  clients: 'vassetraa_erp_clients_v1',
  leads: 'vassetraa_erp_leads_v1',
  siteVisits: 'vassetraa_erp_site_visits_v1',
  deals: 'vassetraa_erp_deals_v1',
  proposals: 'vassetraa_erp_proposals_v1',
  documents: 'vassetraa_erp_documents_v1',
  activities: 'vassetraa_erp_activities_v1',
  notifications: 'vassetraa_erp_notifications_v1',
  currency: 'vassetraa_erp_currency_v1',
  tasksCount: 'vassetraa_erp_tasks_count_v1'
};

function loadStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveStoredValue(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function ERPWorkspace({ userProfile, onLogout }: { userProfile: UserProfile; onLogout: () => void }) {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<PropertyType | 'All'>('All');
  const [userRole, setUserRole] = useState<string>(userProfile.role || 'Executive');
  const [userName, setUserName] = useState<string>(userProfile.displayName || 'Workspace User');
  const [currency, setCurrency] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.currency);
      return saved ? JSON.parse(saved) : 'INR';
    } catch {
      return 'INR';
    }
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (userProfile.displayName) setUserName(userProfile.displayName);
    if (userProfile.role) setUserRole(userProfile.role);
  }, [userProfile]);

  // Persistent ERP Data Stores
  const [properties, setProperties] = useState<BaseProperty[]>(() => loadStoredArray(STORAGE_KEYS.properties, INITIAL_PROPERTIES));
  const [clients, setClients] = useState<Client[]>(() => loadStoredArray(STORAGE_KEYS.clients, INITIAL_CLIENTS));
  const [leads, setLeads] = useState<Lead[]>(() => loadStoredArray(STORAGE_KEYS.leads, INITIAL_LEADS));
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>(() => loadStoredArray(STORAGE_KEYS.siteVisits, INITIAL_SITE_VISITS));
  const [deals, setDeals] = useState<Deal[]>(() => loadStoredArray(STORAGE_KEYS.deals, INITIAL_DEALS));
  const [proposals, setProposals] = useState<Proposal[]>(() => loadStoredArray(STORAGE_KEYS.proposals, INITIAL_PROPOSALS));
  const [documents, setDocuments] = useState<DocumentItem[]>(() => loadStoredArray(STORAGE_KEYS.documents, INITIAL_DOCUMENTS));
  const [activities, setActivities] = useState<ActivityItem[]>(() => loadStoredArray(STORAGE_KEYS.activities, INITIAL_ACTIVITIES));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => loadStoredArray(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));
  const [tasksCount, setTasksCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.tasksCount);
      const parsed = raw ? Number(JSON.parse(raw)) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => { saveStoredValue(STORAGE_KEYS.properties, properties); }, [properties]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.clients, clients); }, [clients]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.leads, leads); }, [leads]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.siteVisits, siteVisits); }, [siteVisits]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.deals, deals); }, [deals]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.proposals, proposals); }, [proposals]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.documents, documents); }, [documents]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.activities, activities); }, [activities]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.notifications, notifications); }, [notifications]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.currency, currency); }, [currency]);
  useEffect(() => { saveStoredValue(STORAGE_KEYS.tasksCount, tasksCount); }, [tasksCount]);

  // Modals & cross-view preselection
  const [selectedPropertyForDetail, setSelectedPropertyForDetail] = useState<BaseProperty | null>(null);
  const [preselectedPropertyForProposal, setPreselectedPropertyForProposal] = useState<BaseProperty | null>(null);
  const [preselectedPropertyForVisit, setPreselectedPropertyForVisit] = useState<BaseProperty | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<BaseProperty | null>(null);
  const [showEmailCenterModal, setShowEmailCenterModal] = useState(false);

  const handleAddDeadlineNotification = useCallback((newNotif: NotificationItem) => {
    setNotifications(prev => {
      if (prev.some(n => n.id === newNotif.id || (n.title === newNotif.title && n.message === newNotif.message))) {
        return prev;
      }
      return [newNotif, ...prev];
    });
  }, []);

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const handleClearNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const {
    toasts,
    dismissToast,
    dismissAllToasts
  } = useUpcomingDeadlineNotifier({
    siteVisits,
    deals,
    onAddNotification: handleAddDeadlineNotification,
    checkIntervalMs: 30000,
    enabled: false
  });

  const handleSelectProperty = (property: BaseProperty) => {
    setSelectedPropertyForDetail(property);
  };

  const handleOpenAddModal = () => {
    setEditingProperty(null);
    setIsWizardOpen(true);
  };

  const handleEditProperty = (property: BaseProperty) => {
    setEditingProperty(property);
    setIsWizardOpen(true);
  };

  const handleScheduleVisit = (property: BaseProperty) => {
    setSelectedPropertyForDetail(null);
    setPreselectedPropertyForVisit(property);
    setCurrentView('site-visits');
  };

  const handleGenerateProposal = (property: BaseProperty) => {
    setSelectedPropertyForDetail(null);
    setPreselectedPropertyForProposal(property);
    setCurrentView('proposals');
  };

  const handleSaveProperty = (savedProp: BaseProperty) => {
    const isEdit = properties.some(p => p.id === savedProp.id);
    setProperties(prev => {
      const exists = prev.some(p => p.id === savedProp.id);
      if (exists) {
        return prev.map(p => p.id === savedProp.id ? savedProp : p);
      }
      return [savedProp, ...prev];
    });
    if (selectedPropertyForDetail && selectedPropertyForDetail.id === savedProp.id) {
      setSelectedPropertyForDetail(savedProp);
    }

    const newAct: ActivityItem = {
      id: `act-${Date.now()}`,
      user: userName,
      action: isEdit ? 'Updated Property Listing' : 'Published New Property',
      target: `${savedProp.title || savedProp.code} (${savedProp.type}) in ${savedProp.city}`,
      time: 'Just now',
      type: 'property'
    };
    setActivities(prev => [newAct, ...prev]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: isEdit ? 'Property Updated' : 'New Property Published',
      message: `${savedProp.title || savedProp.code} (${savedProp.type}) is now live in ERP inventory.`,
      time: 'Just now',
      read: false,
      type: 'deal'
    };
    setNotifications(prev => [newNotif, ...prev]);

    setEditingProperty(null);
    setIsWizardOpen(false);
  };

  const handleBulkImportProperties = (importedProperties: BaseProperty[]) => {
    setProperties(prev => [...importedProperties, ...prev]);

    const newAct: ActivityItem = {
      id: `act-${Date.now()}`,
      user: userName,
      action: `Bulk Imported ${importedProperties.length} Properties`,
      target: `Spreadsheet Batch Import (${importedProperties.length} listings)`,
      time: 'Just now',
      type: 'property'
    };
    setActivities(prev => [newAct, ...prev]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Bulk Properties Added to Inventory',
      message: `Successfully imported and activated ${importedProperties.length} properties via bulk spreadsheet automation.`,
      time: 'Just now',
      read: false,
      type: 'deal'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleBulkImportClients = (importedClients: Client[], importedLeads?: Lead[]) => {
    setClients(prev => [...importedClients, ...prev]);
    if (importedLeads && importedLeads.length > 0) {
      setLeads(prev => [...importedLeads, ...prev]);
    }

    const newAct: ActivityItem = {
      id: `act-${Date.now()}`,
      user: userName,
      action: `Imported Directory (${importedClients.length} Contacts)`,
      target: '16-Field Unified CRM Intake & Inventory Matching',
      time: 'Just now',
      type: 'client' as any
    };
    setActivities(prev => [newAct, ...prev]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Directory Import Completed',
      message: `Successfully imported and normalized ${importedClients.length} client & lead profiles with 16-field CRM attributes.`,
      time: 'Just now',
      read: false,
      type: 'deal'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleUpdatePropertyStatus = (propertyId: string, status: PropertyStatus) => {
    setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status } : p));
    if (selectedPropertyForDetail && selectedPropertyForDetail.id === propertyId) {
      setSelectedPropertyForDetail(prev => prev ? { ...prev, status } : null);
    }
  };

  const handleDeleteProperty = (propertyId: string) => {
    setProperties(prev => prev.filter(p => p.id !== propertyId));
    if (selectedPropertyForDetail && selectedPropertyForDetail.id === propertyId) {
      setSelectedPropertyForDetail(null);
    }
  };

  const handleAddClient = useCallback((newClient: Client) => {
    setClients(prev => [newClient, ...prev]);
  }, []);

  const handleAddLead = useCallback((newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
  }, []);

  const handleUpdateLead = useCallback((updatedLead: Lead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
  }, []);

  const handleAddSiteVisit = useCallback((visit: SiteVisit) => {
    setSiteVisits(prev => [visit, ...prev]);
  }, []);

  const handleAddProposal = useCallback((prop: Proposal) => {
    setProposals(prev => [prop, ...prev]);
  }, []);

  const handleUploadDoc = useCallback((docItem: DocumentItem) => {
    setDocuments(prev => [docItem, ...prev]);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased flex flex-col selection:bg-blue-600 selection:text-white">
      <Header
        userName={userName}
        userEmail={userProfile.email}
        userPhotoUrl={userProfile.photoURL}
        isAdmin={userProfile.isAdmin}
        isSuperAdmin={userProfile.isSuperAdmin}
        emailVerified={userProfile.emailVerified}
        isLocalPreview={userProfile.isLocalPreview}
        onLogout={onLogout}
        userRole={userRole}
        setUserRole={setUserRole}
        currency={currency}
        setCurrency={setCurrency}
        notifications={notifications}
        onClearNotifications={handleClearNotifications}
        onClearNotification={handleClearNotification}
        properties={properties}
        clients={clients}
        leads={leads}
        onSelectProperty={handleSelectProperty}
        onNavigateToView={(view) => setCurrentView(view)}
        onOpenAddProperty={handleOpenAddModal}
        onOpenEmailCenter={() => setShowEmailCenterModal(true)}
        onOpenQuickAction={(action) => {
          if (action === 'add-property') handleOpenAddModal();
          else if (action === 'add-client') setCurrentView('clients');
          else if (action === 'add-proposal') setCurrentView('proposals');
          else if (action === 'schedule-visit') setCurrentView('site-visits');
        }}
        onToggleMobileSidebar={() => setIsSidebarOpen(prev => !prev)}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          selectedTypeFilter={selectedTypeFilter}
          setSelectedTypeFilter={setSelectedTypeFilter}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          onLogout={onLogout}
          counts={{
            properties: properties.length,
            leads: leads.length,
            visits: siteVisits.length,
            deals: deals.length,
            tasks: tasksCount
          }}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          {currentView === 'dashboard' && (
            <ExecutiveDashboard
              properties={properties}
              leads={leads}
              clients={clients}
              deals={deals}
              siteVisits={siteVisits}
              activities={activities}
              notifications={notifications}
              currency={currency}
              onOpenQuickAction={(action) => {
                if (action === 'add-property') handleOpenAddModal();
                else if (action === 'add-client') setCurrentView('clients');
                else if (action === 'add-proposal') setCurrentView('proposals');
                else if (action === 'schedule-visit') setCurrentView('site-visits');
              }}
              onNavigateTab={(view) => setCurrentView(view)}
              onSelectProperty={handleSelectProperty}
            />
          )}

          {currentView === 'properties' && (
            <PropertyInventory
              properties={properties}
              selectedTypeFilter={selectedTypeFilter}
              setSelectedTypeFilter={setSelectedTypeFilter}
              onSelectProperty={handleSelectProperty}
              onOpenAddModal={handleOpenAddModal}
              onEditProperty={handleEditProperty}
              onDeleteProperty={handleDeleteProperty}
              onBulkImportProperties={handleBulkImportProperties}
              currency={currency}
            />
          )}

          {currentView === 'clients' && (
            <ClientsList
              clients={clients}
              onAddClient={handleAddClient}
              onBulkImportClients={handleBulkImportClients}
              inventory={properties}
              currency={currency}
            />
          )}

          {currentView === 'leads' && (
            <LeadsPipeline
              leads={leads}
              properties={properties}
              clients={clients}
              userEmail={userProfile.email}
              onAddLead={handleAddLead}
              onBulkImportLeads={(newLeads, newClients) => {
                setLeads(prev => [...newLeads, ...prev]);
                if (newClients && newClients.length > 0) {
                  setClients(prev => [...newClients, ...prev]);
                }
                const newAct: ActivityItem = {
                  id: `act-${Date.now()}`,
                  user: userName,
                  action: `Imported ${newLeads.length} Leads`,
                  target: '16-Field Unified CRM Intake',
                  time: 'Just now',
                  type: 'deal'
                };
                setActivities(prev => [newAct, ...prev]);

                const newNotif: NotificationItem = {
                  id: `notif-${Date.now()}`,
                  title: 'Leads Directory Import Completed',
                  message: `Successfully imported and normalized ${newLeads.length} leads with strict 16-field CRM attributes.`,
                  time: 'Just now',
                  read: false,
                  type: 'deal'
                };
                setNotifications(prev => [newNotif, ...prev]);
              }}
              onUpdateLead={handleUpdateLead}
              currency={currency}
              onOpenEmailCenter={() => setShowEmailCenterModal(true)}
            />
          )}

          {currentView === 'site-visits' && (
            <SiteVisitsManager
              siteVisits={siteVisits}
              properties={properties}
              preselectedProperty={preselectedPropertyForVisit}
              onAddVisit={handleAddSiteVisit}
              onUpdateVisit={(updated) => setSiteVisits(prev => prev.map(v => v.id === updated.id ? updated : v))}
              onOpenEmailCenter={() => setShowEmailCenterModal(true)}
            />
          )}

          {currentView === 'deals' && (
            <DealsKanban
              deals={deals}
              onAddDeal={(deal) => setDeals(prev => [deal, ...prev])}
              currency={currency}
            />
          )}

          {currentView === 'proposals' && (
            <ProposalGenerator
              proposals={proposals}
              properties={properties}
              clients={clients}
              onAddProposal={handleAddProposal}
              preselectedProperty={preselectedPropertyForProposal}
            />
          )}

          {currentView === 'documents' && (
            <DocumentVault
              documents={documents}
              onUploadDoc={handleUploadDoc}
            />
          )}

          {currentView === 'reports' && (
            <ReportsAnalytics
              currency={currency}
              properties={properties}
              deals={deals}
              leads={leads}
              clients={clients}
              siteVisits={siteVisits}
            />
          )}

          {currentView === 'tasks' && (
            <TasksManager onTasksCountChange={setTasksCount} />
          )}

          {currentView === 'calendar' && (
            <ERPCalendar />
          )}

          {currentView === 'settings' && (
            <ERPSettings
              currency={currency}
              setCurrency={setCurrency}
              userRole={userRole}
              currentUserEmail={userProfile.email}
            />
          )}
        </main>
      </div>

      <PropertyDetailModal
        property={selectedPropertyForDetail}
        onClose={() => setSelectedPropertyForDetail(null)}
        onScheduleVisit={handleScheduleVisit}
        onGenerateProposal={handleGenerateProposal}
        currency={currency}
        onUpdateStatus={handleUpdatePropertyStatus}
        onEditProperty={handleEditProperty}
        onDeleteProperty={handleDeleteProperty}
      />

      <PropertyWizardModal
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingProperty(null);
        }}
        onSaveProperty={handleSaveProperty}
        currency={currency}
        propertyToEdit={editingProperty}
        onViewSpecsSheet={(prop) => setSelectedPropertyForDetail(prop)}
      />

      <EmailNotificationCenterModal
        isOpen={showEmailCenterModal}
        onClose={() => setShowEmailCenterModal(false)}
      />

      <ToastNotificationContainer
        toasts={toasts}
        onDismiss={dismissToast}
        onDismissAll={dismissAllToasts}
        onNavigate={(view) => setCurrentView(view)}
      />
    </div>
  );
}

function AuthenticatedERPApp() {
  const { userProfile, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-2xl shadow-blue-500/40 ring-1 ring-white/20 animate-pulse">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">V ASSETRAA ERP</h2>
            <p className="text-xs text-slate-400 mt-1">Verifying workspace session...</p>
          </div>
          <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
            <div className="w-full h-full bg-blue-500 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <LoginPage />;
  }

  return <ERPWorkspace userProfile={userProfile} onLogout={logout} />;
}

export function App() {
  return (
    <AuthProvider>
      <AuthenticatedERPApp />
    </AuthProvider>
  );
}

export default App;
