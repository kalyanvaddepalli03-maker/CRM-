import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowRight,
  AlertCircle,
  FileSpreadsheet,
  Users,
  PieChart,
  Eye
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, signInAsGuestPreview, authError, setAuthError } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[650px] h-[650px] rounded-full bg-indigo-600/15 blur-[150px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none" />

      <div className="w-full max-w-5xl bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl shadow-black/80 backdrop-blur-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Brand Showcase Column */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/80 relative">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30 ring-1 ring-white/20">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                  V ASSETRAA
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 block">
                  Enterprise Realty ERP
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>Protected Enterprise Gateway</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                Unified Commercial &amp; Residential Real Estate ERP
              </h1>
              <p className="text-slate-400 text-sm leading-relaxed">
                Centralized property asset tracking, automated spreadsheet inventory parsing, CRM buyer pipelines, and executive valuation reports.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <FileSpreadsheet className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-200">Spreadsheet &amp; MagicBricks Import</div>
                  <div className="text-[11px] text-slate-400">Auto-routes inventory and inbound buyer leads</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <Users className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-200">CRM Leads &amp; Smart Matchmaker</div>
                  <div className="text-[11px] text-slate-400">Match active buyers with listed units instantly</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <PieChart className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-200">Executive Portfolios &amp; Analytics</div>
                  <div className="text-[11px] text-slate-400">Real-time yields, conversion funnels &amp; deal velocity</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 mt-6 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Enterprise Edition 2026</span>
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-400" /> TLS Protected
            </span>
          </div>
        </div>

        {/* Right Authentication Column */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-slate-900/60">
          <div className="max-w-md mx-auto w-full space-y-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Authorized Sign-In</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Sign in to your Workspace
              </h2>
              <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
                Sign in with your verified Google account to access V ASSETRAA Real Estate ERP.
              </p>
            </div>

            {authError && (
              <div className="p-4 rounded-xl bg-red-950/80 border border-red-800/60 text-red-200 text-xs flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">Sign-In Notice</div>
                  <div>{authError}</div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                id="google-signin-btn"
                className="w-full h-14 bg-white hover:bg-slate-100 text-slate-900 font-semibold rounded-2xl shadow-xl shadow-blue-900/20 hover:shadow-2xl hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-3.5 border border-slate-200 disabled:opacity-60 disabled:cursor-not-allowed group active:scale-[0.99] cursor-pointer"
              >
                {isSigningIn ? (
                  <div className="flex items-center gap-3 text-slate-700 text-sm font-medium">
                    <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Authenticating with Google...</span>
                  </div>
                ) : (
                  <>
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                    </svg>
                    <span className="text-slate-900 font-bold text-sm sm:text-base group-hover:text-blue-600 transition">
                      Continue with Google
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                  </>
                )}
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">Or</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={signInAsGuestPreview}
                id="guest-preview-btn"
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-white text-xs">Open Local Preview Workspace</div>
                    <div className="text-[10px] text-slate-400">Standard Executive view saved in this browser only</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition" />
              </button>
            </div>

            <div className="pt-2 text-center">
              <p className="text-[11px] text-slate-500 leading-normal">
                By signing in, you access V ASSETRAA Real Estate ERP under corporate governance policies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
