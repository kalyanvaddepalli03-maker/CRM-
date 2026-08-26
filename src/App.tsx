import React, { useState } from 'react';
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
import { BaseProperty, PropertyType, PropertyStatus, Client, Lead, SiteVisit, Deal, Proposal, DocumentItem, ActivityItem, NotificationItem } from './types';

export function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<PropertyType | 'All'>('All');
  const [userRole, setUserRole] = useState<string>('Super Admin');
  const [userName, setUserName] = useState<string>('Kalyan');
  const [currency, setCurrency] = useState<string>('INR');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data Stores
  const [properties, setProperties] = useState<BaseProperty[]>(INITIAL_PROPERTIES);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>(INITIAL_SITE_VISITS);
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [proposals, setProposals] = useState<Proposal[]>(INITIAL_PROPOSALS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Modals
  const [selectedPropertyForDetail, setSelectedPropertyForDetail] = useState<BaseProperty | null>(null);
  const [preselectedPropertyForProposal, setPreselectedPropertyForProposal] = useState<BaseProperty | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<BaseProperty | null>(null);
  const [showEmailCenterModal, setShowEmailCenterModal] = useState(false);

  // Handlers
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

  const handleAddClient = (newClient: Client) => {
    setClients([newClient, ...clients]);
  };

  const handleAddLead = (newLead: Lead) => {
    setLeads([newLead, ...leads]);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleAddSiteVisit = (visit: SiteVisit) => {
    setSiteVisits([visit, ...siteVisits]);
  };

  const handleAddProposal = (prop: Proposal) => {
    setProposals([prop, ...proposals]);
  };

  const handleUploadDoc = (doc: DocumentItem) => {
    setDocuments([doc, ...documents]);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased flex flex-col selection:bg-blue-600 selection:text-white">
      
      {/* Header Bar */}
      <Header 
        userName={userName}
        userRole={userRole}
        setUserRole={setUserRole}
        currency={currency}
        setCurrency={setCurrency}
        notifications={notifications}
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
        onToggleMobileSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Navigation */}
        <Sidebar 
          currentView={currentView}
          setCurrentView={setCurrentView}
          selectedTypeFilter={selectedTypeFilter}
          setSelectedTypeFilter={setSelectedTypeFilter}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          counts={{
            properties: properties.length,
            leads: leads.length,
            visits: siteVisits.length,
            deals: deals.length,
            tasks: 3
          }}
        />

        {/* Main Workspace Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          
          {/* Executive Dashboard View */}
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

          {/* Properties Inventory View */}
          {currentView === 'properties' && (
            <PropertyInventory 
              properties={properties}
              selectedTypeFilter={selectedTypeFilter}
              setSelectedTypeFilter={setSelectedTypeFilter}
              onSelectProperty={handleSelectProperty}
              onOpenAddModal={handleOpenAddModal}
              onEditProperty={handleEditProperty}
              onDeleteProperty={handleDeleteProperty}
              currency={currency}
            />
          )}

          {/* Stakeholders & Clients Directory */}
          {currentView === 'clients' && (
            <ClientsList 
              clients={clients}
              onAddClient={handleAddClient}
              currency={currency}
            />
          )}

          {/* CRM Leads & AI Buyer Matchmaker */}
          {currentView === 'leads' && (
            <LeadsPipeline 
              leads={leads}
              properties={properties}
              onAddLead={handleAddLead}
              onUpdateLead={handleUpdateLead}
              currency={currency}
              onOpenEmailCenter={() => setShowEmailCenterModal(true)}
            />
          )}

          {/* Site Visits Calendar & Tours */}
          {currentView === 'site-visits' && (
            <SiteVisitsManager 
              siteVisits={siteVisits}
              properties={properties}
              onAddVisit={handleAddSiteVisit}
              onUpdateVisit={(updated) => setSiteVisits(prev => prev.map(v => v.id === updated.id ? updated : v))}
              onOpenEmailCenter={() => setShowEmailCenterModal(true)}
            />
          )}

          {/* Deals Kanban & Valuation */}
          {currentView === 'deals' && (
            <DealsKanban 
              deals={deals}
              onAddDeal={(deal) => setDeals([deal, ...deals])}
              currency={currency}
            />
          )}

          {/* Commercial Lease Proposal Generator */}
          {currentView === 'proposals' && (
            <ProposalGenerator 
              proposals={proposals}
              properties={properties}
              clients={clients}
              onAddProposal={handleAddProposal}
              preselectedProperty={preselectedPropertyForProposal}
            />
          )}

          {/* Document Vault */}
          {currentView === 'documents' && (
            <DocumentVault 
              documents={documents}
              onUploadDoc={handleUploadDoc}
            />
          )}

          {/* Analytics & Reports */}
          {currentView === 'reports' && (
            <ReportsAnalytics currency={currency} />
          )}

          {/* Tasks Manager */}
          {currentView === 'tasks' && (
            <TasksManager />
          )}

          {/* Calendar */}
          {currentView === 'calendar' && (
            <ERPCalendar />
          )}

          {/* System Settings */}
          {currentView === 'settings' && (
            <ERPSettings 
              currency={currency}
              setCurrency={setCurrency}
              userRole={userRole}
            />
          )}

        </main>

      </div>

      {/* Property Detail Drawer / Spec Sheet Modal */}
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

      {/* 9-Step Property Form Wizard Modal */}
      <PropertyWizardModal 
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingProperty(null);
        }}
        onSaveProperty={handleSaveProperty}
        currency={currency}
        propertyToEdit={editingProperty}
      />

      {/* Automated Email Notification Center & Audit Modal */}
      <EmailNotificationCenterModal 
        isOpen={showEmailCenterModal}
        onClose={() => setShowEmailCenterModal(false)}
      />

    </div>
  );
}

export default App;
