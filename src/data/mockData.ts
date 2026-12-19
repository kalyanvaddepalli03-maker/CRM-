import { 
  BaseProperty, 
  Client, 
  Lead, 
  SiteVisit, 
  Deal, 
  Proposal, 
  DocumentItem, 
  ActivityItem, 
  ERPTask, 
  NotificationItem 
} from '../types';

// Helper for dynamic relative dates
const getRelativeDate = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_PROPERTIES: BaseProperty[] = [];
export const INITIAL_CLIENTS: Client[] = [];
export const INITIAL_LEADS: Lead[] = [];
export const INITIAL_SITE_VISITS: SiteVisit[] = [];
export const INITIAL_DEALS: Deal[] = [];
export const INITIAL_PROPOSALS: Proposal[] = [];
export const INITIAL_DOCUMENTS: DocumentItem[] = [];
export const INITIAL_TASKS: ERPTask[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const INITIAL_ACTIVITIES: ActivityItem[] = [];

// Graph Analytics Defaults
export const MONTHLY_REVENUE_DATA = [
  { month: 'Jan', revenue: 0, deals: 0, leases: 0 },
  { month: 'Feb', revenue: 0, deals: 0, leases: 0 },
  { month: 'Mar', revenue: 0, deals: 0, leases: 0 },
  { month: 'Apr', revenue: 0, deals: 0, leases: 0 },
  { month: 'May', revenue: 0, deals: 0, leases: 0 },
  { month: 'Jun', revenue: 0, deals: 0, leases: 0 },
  { month: 'Jul', revenue: 0, deals: 0, leases: 0 }
];

export const LEAD_FUNNEL_DATA = [
  { stage: 'Inbound Leads', count: 0, fill: '#2563EB' },
  { stage: 'Contacted', count: 0, fill: '#3B82F6' },
  { stage: 'Site Visited', count: 0, fill: '#60A5FA' },
  { stage: 'Negotiation', count: 0, fill: '#F59E0B' },
  { stage: 'Closed Won', count: 0, fill: '#16A34A' }
];

export const PROPERTY_DISTRIBUTION_DATA = [
  { name: 'Commercial', value: 0, color: '#0F172A' },
  { name: 'Warehouse', value: 0, color: '#2563EB' },
  { name: 'Retail', value: 0, color: '#F59E0B' },
  { name: 'Residential', value: 0, color: '#16A34A' },
  { name: 'Land', value: 0, color: '#DC2626' }
];
