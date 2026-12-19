import React, { useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  X, 
  ArrowRight, 
  BellRing,
  Building2,
  CheckCheck
} from 'lucide-react';
import { ToastNotification } from '../../hooks/useUpcomingDeadlineNotifier';

interface ToastNotificationContainerProps {
  toasts: ToastNotification[];
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
  onNavigate: (view: string) => void;
}

export const ToastNotificationContainer: React.FC<ToastNotificationContainerProps> = ({
  toasts,
  onDismiss,
  onDismissAll,
  onNavigate
}) => {
  if (toasts.length === 0) return null;

  return (
    <aside 
      aria-label="Upcoming Deadlines and Site Visits Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-full px-4 sm:px-0 pointer-events-none"
    >
      {/* Top Header if multiple toasts */}
      {toasts.length > 1 && (
        <div className="flex items-center justify-between bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg border border-slate-700 pointer-events-auto transition animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2">
            <BellRing className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            <span>{toasts.length} Active System Alerts</span>
          </div>
          <button
            onClick={onDismissAll}
            className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 hover:underline cursor-pointer"
            id="dismiss-all-toasts-btn"
          >
            <CheckCheck className="w-3 h-3" /> Dismiss All
          </button>
        </div>
      )}

      {/* List of active toasts */}
      {toasts.map((toast) => (
        <ToastCard 
          key={toast.id}
          toast={toast}
          onDismiss={onDismiss}
          onNavigate={onNavigate}
        />
      ))}
    </aside>
  );
};

interface ToastCardProps {
  toast: ToastNotification;
  onDismiss: (id: string) => void;
  onNavigate: (view: string) => void;
}

const ToastCard: React.FC<ToastCardProps> = ({ toast, onDismiss, onNavigate }) => {
  useEffect(() => {
    if (!toast.autoDismissMs) return;
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.autoDismissMs);

    return () => clearTimeout(timer);
  }, [toast.id, toast.autoDismissMs, onDismiss]);

  const isVisit = toast.type === 'visit';

  const getBadgeStyle = () => {
    switch (toast.badgeType) {
      case 'urgent':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'warning':
        return 'bg-amber-500/10 text-amber-800 border-amber-200';
      case 'success':
        return 'bg-emerald-500/10 text-emerald-800 border-emerald-200';
      case 'info':
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  const getIconContainerStyle = () => {
    if (isVisit) {
      return toast.badgeType === 'urgent'
        ? 'bg-amber-50 text-amber-600 border-amber-200'
        : 'bg-blue-50 text-blue-600 border-blue-200';
    }
    return toast.badgeType === 'urgent'
      ? 'bg-rose-50 text-rose-600 border-rose-200'
      : 'bg-emerald-50 text-emerald-600 border-emerald-200';
  };

  const handleAction = () => {
    onNavigate(toast.targetView);
    onDismiss(toast.id);
  };

  return (
    <div 
      className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/80 p-4 transition-all duration-300 hover:shadow-2xl hover:border-slate-300 relative overflow-hidden animate-in slide-in-from-right-5 fade-in group"
      role="alert"
    >
      {/* Top Accent Line */}
      <div 
        className={`absolute top-0 left-0 right-0 h-1 ${
          isVisit ? 'bg-gradient-to-r from-amber-500 to-blue-600' : 'bg-gradient-to-r from-emerald-500 to-indigo-600'
        }`} 
      />

      <div className="flex items-start gap-3">
        {/* Leading Icon */}
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 mt-0.5 ${getIconContainerStyle()}`}>
          {isVisit ? (
            <Calendar className="w-5 h-5" />
          ) : (
            <TrendingUp className="w-5 h-5" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pr-6">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getBadgeStyle()}`}>
              {toast.badge}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              {toast.timestamp}
            </span>
          </div>

          <h4 className="text-sm font-bold text-slate-900 leading-snug">
            {toast.title}
          </h4>

          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
            {toast.message}
          </p>

          {toast.subtext && (
            <p className="text-[11px] text-slate-500 font-medium mt-1 bg-slate-50 rounded-md px-2 py-1 border border-slate-100 line-clamp-1">
              {toast.subtext}
            </p>
          )}

          {/* Action Row */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
            <button
              onClick={handleAction}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition group-hover:translate-x-0.5 duration-150 cursor-pointer"
              id={`toast-action-${toast.id}`}
            >
              <span>{isVisit ? 'View Site Visits Manager' : 'View Deals Pipeline'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onDismiss(toast.id)}
              className="text-[11px] text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={() => onDismiss(toast.id)}
          className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          aria-label="Close Notification"
          id={`toast-close-${toast.id}`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Subtle Auto-dismiss progress animation */}
      {toast.autoDismissMs && (
        <div 
          className="absolute bottom-0 left-0 h-0.5 bg-slate-300/60 transition-all"
          style={{
            animation: `shrinkWidth ${toast.autoDismissMs}ms linear forwards`
          }}
        />
      )}
    </div>
  );
};
