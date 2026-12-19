import { useState, useEffect, useRef, useCallback } from 'react';
import { SiteVisit, Deal, NotificationItem } from '../types';

export interface ToastNotification {
  id: string;
  type: 'visit' | 'deal';
  title: string;
  message: string;
  subtext?: string;
  badge: string;
  badgeType: 'urgent' | 'warning' | 'info' | 'success';
  timestamp: string;
  targetView: 'site-visits' | 'deals';
  targetId?: string;
  dueDate?: string;
  autoDismissMs?: number;
}

interface UseUpcomingDeadlineNotifierOptions {
  siteVisits: SiteVisit[];
  deals: Deal[];
  onAddNotification?: (notification: NotificationItem) => void;
  checkIntervalMs?: number; // default: 30 seconds
  enabled?: boolean;
}

export function useUpcomingDeadlineNotifier({
  siteVisits,
  deals,
  onAddNotification,
  checkIntervalMs = 30000,
  enabled = true
}: UseUpcomingDeadlineNotifierOptions) {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  
  // Track IDs of visits/deals and when they were last alerted to prevent repeat spamming
  // Key: `visit-${id}-${status}` or `deal-${id}-${stage}` -> timestamp in ms
  const alertedHistoryRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const dismissAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Helper to parse date string YYYY-MM-DD
  const parseDaysDifference = (dateStr: string): number => {
    if (!dateStr) return 999;
    const target = new Date(dateStr);
    if (isNaN(target.getTime())) return 999;
    
    // Normalize target & now to midnight for accurate whole-day difference
    const now = new Date();
    const targetMidnight = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
    const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    const diffMs = targetMidnight - nowMidnight;
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  };

  const checkDeadlinesAndVisits = useCallback(() => {
    if (!enabled) return;

    const now = Date.now();
    const newToasts: ToastNotification[] = [];
    const newNotificationsToEmit: NotificationItem[] = [];

    // 1. Check Site Visits
    siteVisits.forEach((visit) => {
      // Only alert on scheduled or follow-up needed visits
      if (visit.status !== 'Scheduled' && visit.status !== 'Follow-up Needed') {
        return;
      }

      const diffDays = parseDaysDifference(visit.date);
      let alertCategory = '';
      let badge = '';
      let badgeType: 'urgent' | 'warning' | 'info' | 'success' = 'info';
      let title = '';
      let message = '';
      let subtext = '';

      if (diffDays === 0) {
        // Today
        alertCategory = 'today';
        badge = 'Today';
        badgeType = 'urgent';
        title = '⚡ Site Visit Scheduled Today';
        message = `Tour with ${visit.clientName || 'Client'} at ${visit.time || '11:00 AM'}`;
        subtext = `Property: ${visit.propertyTitle || 'Listing'} (${visit.agentName ? `Agent: ${visit.agentName}` : 'Assigned Agent'})`;
      } else if (diffDays === 1) {
        // Tomorrow
        alertCategory = 'tomorrow';
        badge = 'Tomorrow';
        badgeType = 'warning';
        title = '📅 Upcoming Site Visit Tomorrow';
        message = `Tour for "${visit.propertyTitle || 'Property'}" with ${visit.clientName || 'Client'}`;
        subtext = `Scheduled for ${visit.date} at ${visit.time || '11:00 AM'}`;
      } else if (diffDays > 1 && diffDays <= 3) {
        // In 2-3 days
        alertCategory = 'soon';
        badge = `In ${diffDays} Days`;
        badgeType = 'info';
        title = '🗓️ Scheduled Property Inspection';
        message = `Site visit coming up for "${visit.propertyTitle || 'Property'}"`;
        subtext = `Date: ${visit.date} (${visit.clientName || 'Client'})`;
      } else if (diffDays < 0 && diffDays >= -3 && visit.status === 'Scheduled') {
        // Overdue past date visit still marked scheduled
        alertCategory = 'overdue';
        badge = 'Overdue Visit';
        badgeType = 'urgent';
        title = '⚠️ Site Visit Status Update Needed';
        message = `Tour with ${visit.clientName} was due on ${visit.date}`;
        subtext = `Please update the tour outcome or record client feedback.`;
      }

      if (alertCategory) {
        const dedupeKey = `visit-${visit.id}-${alertCategory}`;
        const lastAlerted = alertedHistoryRef.current.get(dedupeKey) || 0;
        const cooldownMs = 1000 * 60 * 20; // 20 minutes cooldown per visit alert

        if (now - lastAlerted > cooldownMs) {
          alertedHistoryRef.current.set(dedupeKey, now);

          const toastId = `toast-visit-${visit.id}-${Date.now()}`;
          newToasts.push({
            id: toastId,
            type: 'visit',
            title,
            message,
            subtext,
            badge,
            badgeType,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            targetView: 'site-visits',
            targetId: visit.id,
            dueDate: visit.date,
            autoDismissMs: 8000
          });

          newNotificationsToEmit.push({
            id: `notif-visit-${visit.id}-${Date.now()}`,
            title,
            message: `${message}. ${subtext}`,
            time: 'Just now',
            read: false,
            type: 'visit'
          });
        }
      }
    });

    // 2. Check Deal Deadlines
    deals.forEach((deal) => {
      // Exclude already completed/closed deals
      if (deal.stage === 'Closed Deal') {
        return;
      }

      const diffDays = parseDaysDifference(deal.expectedCloseDate);
      let alertCategory = '';
      let badge = '';
      let badgeType: 'urgent' | 'warning' | 'info' | 'success' = 'info';
      let title = '';
      let message = '';
      let subtext = '';

      if (diffDays === 0) {
        // Closing Today
        alertCategory = 'close-today';
        badge = 'Closing Today';
        badgeType = 'urgent';
        title = '🎯 Deal Target Close Date is TODAY';
        message = `"${deal.title}" expected closing deadline reached`;
        subtext = `Stage: ${deal.stage} • Target Value: ₹${deal.value?.toLocaleString('en-IN') || deal.value}`;
      } else if (diffDays > 0 && diffDays <= 5) {
        // Closing within 5 days
        alertCategory = 'closing-soon';
        badge = `${diffDays}d Left`;
        badgeType = diffDays <= 2 ? 'urgent' : 'warning';
        title = '⏳ Deal Deadline Approaching';
        message = `"${deal.title}" closing targeted in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
        subtext = `Expected Date: ${deal.expectedCloseDate} • Stage: ${deal.stage}`;
      } else if (diffDays < 0 && diffDays >= -7) {
        // Overdue deal expected close date
        alertCategory = 'overdue-deadline';
        badge = 'Overdue Deal';
        badgeType = 'urgent';
        title = '🚨 Deal Expected Close Date Passed';
        message = `"${deal.title}" exceeded targeted deadline (${deal.expectedCloseDate})`;
        subtext = `Current Stage: ${deal.stage}. Review terms or adjust close timeline.`;
      }

      if (alertCategory) {
        const dedupeKey = `deal-${deal.id}-${alertCategory}`;
        const lastAlerted = alertedHistoryRef.current.get(dedupeKey) || 0;
        const cooldownMs = 1000 * 60 * 20; // 20 minutes cooldown per deal alert

        if (now - lastAlerted > cooldownMs) {
          alertedHistoryRef.current.set(dedupeKey, now);

          const toastId = `toast-deal-${deal.id}-${Date.now()}`;
          newToasts.push({
            id: toastId,
            type: 'deal',
            title,
            message,
            subtext,
            badge,
            badgeType,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            targetView: 'deals',
            targetId: deal.id,
            dueDate: deal.expectedCloseDate,
            autoDismissMs: 8500
          });

          newNotificationsToEmit.push({
            id: `notif-deal-${deal.id}-${Date.now()}`,
            title,
            message: `${message}. ${subtext}`,
            time: 'Just now',
            read: false,
            type: 'deal'
          });
        }
      }
    });

    // If new toasts were created, append them (limiting max active stack to 4)
    if (newToasts.length > 0) {
      setToasts(prev => [...prev, ...newToasts].slice(-4));
    }

    // Sync to Header notification dropdown
    if (onAddNotification && newNotificationsToEmit.length > 0) {
      newNotificationsToEmit.forEach(notif => {
        onAddNotification(notif);
      });
    }
  }, [siteVisits, deals, enabled, onAddNotification]);

  // Run periodic check
  useEffect(() => {
    if (!enabled) return;

    // Run initial check after a tiny delay so the UI settles
    const initialTimer = setTimeout(() => {
      checkDeadlinesAndVisits();
    }, 1200);

    // Set periodic interval
    const interval = setInterval(() => {
      checkDeadlinesAndVisits();
    }, checkIntervalMs);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [checkDeadlinesAndVisits, checkIntervalMs, enabled]);

  // Compute total upcoming counts for quick stats
  const upcomingVisitsCount = siteVisits.filter(v => {
    if (v.status !== 'Scheduled') return false;
    const diff = parseDaysDifference(v.date);
    return diff >= 0 && diff <= 3;
  }).length;

  const upcomingDealsCount = deals.filter(d => {
    if (d.stage === 'Closed Deal') return false;
    const diff = parseDaysDifference(d.expectedCloseDate);
    return diff >= 0 && diff <= 7;
  }).length;

  return {
    toasts,
    dismissToast,
    dismissAllToasts,
    triggerManualCheck: checkDeadlinesAndVisits,
    upcomingVisitsCount,
    upcomingDealsCount
  };
}
