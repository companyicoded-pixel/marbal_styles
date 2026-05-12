import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../../firebase/config';
import { useAuth } from '../../../context/AuthContext';
import { MdHistory, MdReceipt, MdDownload } from 'react-icons/md';
import { generateInvoice } from '../../../services/reportService';

const sCls = s =>
  s==='approved' ? 'bg-emerald-100 text-emerald-700' :
  s==='pending'  ? 'bg-amber-100 text-amber-700' :
                   'bg-red-100 text-red-600';

export default function BillingHistory() {
  const { user } = useAuth();
  const [bills, setBills]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(query(collection(db,'bills'), where('sellerId','==',user.uid)), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setBills(data.sort((a,b) => (b.createdAt?.toDate?.()?.getTime()||0) - (a.createdAt?.toDate?.()?.getTime()||0)));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [user]);

  const revenue = bills.filter(b=>b.status==='approved').reduce((s,b)=>s+(b.totalAmount||0),0);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <MdHistory className="text-blue-600" /> Billing History
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">All your submitted bills</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label:'Total Bills',  value: bills.length,                                    cls:'text-blue-700' },
          { label:'Approved',     value: bills.filter(b=>b.status==='approved').length,   cls:'text-emerald-600' },
          { label:'Pending',      value: bills.filter(b=>b.status==='pending').length,    cls:'text-amber-600' },
          { label:'Revenue',      value:`₹${revenue.toLocaleString()}`,                   cls:'text-emerald-600' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
            <p className={`text-xl font-bold ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-left">
                  <tr>
                    {['Bill ID','Customer','Date','Amount','Payment','Status','Action'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bills.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-400">#{b.id.slice(0,10).toUpperCase()}</td>
                      <td className="px-4 py-3.5 font-bold text-slate-800">{b.customerName || 'Walk-in'}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {b.createdAt?.toDate ? new Intl.DateTimeFormat('en-IN').format(b.createdAt.toDate()) : '—'}
                      </td>
                      <td className="px-4 py-3.5 font-black text-blue-700">₹{b.totalAmount?.toLocaleString()}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{b.paymentMode || 'Cash'}</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${sCls(b.status)}`}>{b.status}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {b.status === 'approved' && (
                          <button onClick={() => generateInvoice(b)} className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all ml-auto active:scale-90">
                            <MdDownload className="text-lg" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="sm:hidden divide-y divide-slate-100">
              {bills.map(b => (
                <div key={b.id} className="p-4 active:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-[10px] font-black text-blue-700">
                        INV
                      </div>
                      <div>
                        <p className="font-black text-slate-800 text-sm">₹{b.totalAmount?.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">#{b.id.slice(0,10).toUpperCase()}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase tracking-tight ${sCls(b.status)}`}>{b.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-[11px] mb-3">
                    <div>
                      <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mb-0.5">Customer</p>
                      <p className="font-bold text-slate-700 truncate">{b.customerName || 'Walk-in'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mb-0.5">Date</p>
                      <p className="font-bold text-slate-700">{b.createdAt?.toDate ? new Intl.DateTimeFormat('en-IN').format(b.createdAt.toDate()) : '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                    <p className="text-[10px] font-bold text-slate-500">Paid via {b.paymentMode || 'Cash'}</p>
                    {b.status === 'approved' && (
                      <button onClick={() => generateInvoice(b)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-lg active:scale-95 transition-all">
                        <MdDownload className="text-base" /> INVOICE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!bills.length && (
              <div className="px-4 py-16 text-center">
                <MdReceipt className="text-4xl text-slate-200 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Billing Records</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
