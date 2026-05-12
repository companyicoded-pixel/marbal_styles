import React from 'react';
import { MdAttachMoney, MdDescription, MdShoppingCart, MdHourglassTop } from 'react-icons/md';

export default function SellerStatsCards({ stats, onScanClick }) {
  const cards = [
    { label:"Today's Sales", value:`₹${stats.todaysSales?.toLocaleString()||0}`, Icon:MdAttachMoney,  bg:'bg-blue-50',    icon:'text-blue-600',    dark:false },
    { label:"Today's Bills", value:stats.todaysBills??0,                          Icon:MdDescription,  bg:'bg-blue-600',   icon:'text-white',       dark:true  },
    { label:'Cart Items',    value:stats.cartItems??0,                             Icon:MdShoppingCart, bg:'bg-emerald-50', icon:'text-emerald-600', dark:false },
    { label:'Pending Bills', value:stats.pendingBills??0,                          Icon:MdHourglassTop, bg:'bg-amber-50',   icon:'text-amber-600',   dark:false },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c, i) => (
        <div 
          key={i} 
          onClick={c.label === 'Cart Items' ? onScanClick : undefined}
          className={`rounded-2xl border p-3 sm:p-4 transition-all hover:shadow-lg active:scale-95 cursor-pointer ${c.dark ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-200 shadow-sm'}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${c.dark ? 'bg-white/20 text-white' : c.bg + ' ' + c.icon}`}>
              <c.Icon className="text-base" />
            </div>
            <span className={`hidden sm:inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter ${c.dark ? 'bg-black/10 text-blue-200' : 'bg-slate-100 text-slate-400'}`}>
              Live
            </span>
          </div>
          <div className="min-w-0">
            <p className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 truncate ${c.dark ? 'text-blue-200' : 'text-slate-500'}`}>{c.label}</p>
            <p className={`text-lg sm:text-2xl font-black tracking-tight truncate ${c.dark ? 'text-white' : 'text-slate-800'}`}>{c.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
