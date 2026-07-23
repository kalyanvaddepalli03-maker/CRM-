import React, { useState } from 'react';
import { Kanban, Plus, DollarSign, Calendar, User, Building2 } from 'lucide-react';
import { Deal } from '../../types';

interface DealsKanbanProps {
  deals: Deal[];
  onAddDeal: (deal: Deal) => void;
  currency: string;
}

export const DealsKanban: React.FC<DealsKanbanProps> = ({
  deals,
  onAddDeal,
  currency
}) => {
  const stages = ['Prospecting', 'Proposal Sent', 'Legal Verification', 'Term Sheet Signed', 'Closed Deal'];

  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);

  const formatVal = (val: number) => {
    const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
    if (currency === 'INR') {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
      if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
      return `₹${val.toLocaleString('en-IN')}`;
    }
    if (val >= 1000000) return `${symbol}${(val / 1000000).toFixed(2)}M`;
    return `${symbol}${val.toLocaleString()}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Deals Pipeline & Revenue Valuation</h1>
          <p className="text-xs text-slate-500">Pipeline Value: <span className="font-extrabold text-blue-700">{formatVal(totalValue)}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {stages.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage);
          const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);

          return (
            <div key={stage} className="bg-slate-100/80 p-3 rounded-2xl border border-slate-200 space-y-3 min-w-[240px]">
              <div className="flex justify-between items-center px-1">
                <span className="font-bold text-xs text-slate-800">{stage}</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-slate-700 text-[10px] font-bold border">
                  {stageDeals.length}
                </span>
              </div>

              <div className="text-[10px] text-slate-500 font-bold px-1">
                Total: {formatVal(stageTotal)}
              </div>

              <div className="space-y-3">
                {stageDeals.map(deal => (
                  <div key={deal.id} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-2 hover:border-blue-400 transition">
                    <h3 className="font-bold text-xs text-slate-900 leading-tight">{deal.title}</h3>
                    <p className="text-[11px] text-slate-500">{deal.clientName}</p>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-800 font-extrabold text-xs">
                      Value: {formatVal(deal.value)}
                    </div>
                    <div className="text-[10px] text-emerald-700 font-bold">
                      Est. Commission: {currency === 'INR' ? '₹' : '$'}{deal.commission.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
