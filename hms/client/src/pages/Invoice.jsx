import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import logo from '../assets/logo.png';

const Invoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        const { data } = await API.get(`/billing/${id}`);
        setBill(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBill();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="flex flex-col items-center gap-8">
        <div className="relative w-24 h-24">
           <div className="absolute inset-0 border-4 border-rose-600/10 rounded-full"></div>
           <div className="absolute inset-0 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Processing Protocol</p>
      </div>
    </div>
  );

  if (!bill) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="text-center p-12 glass rounded-[3rem] border-rose-200/20">
        <div className="text-7xl mb-8 animate-bounce">⚠️</div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Null Record Exception</h2>
        <p className="text-slate-500 mt-4 font-bold">The requested transaction pointer does not exist in the registry.</p>
        <button onClick={() => navigate(-1)} className="mt-10 px-8 py-4 bg-black dark:bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-rose-900/20 transition-all hover:scale-105">Return to Terminal</button>
      </div>
    </div>
  );

  return (
    <div className="py-10 md:py-14 px-4 md:px-10 max-w-4xl mx-auto animate-in fade-in slide-in-from-top-4 duration-700 font-mono">
      {/* Action Bar (No Print) */}
      <div className="flex justify-between items-center mb-10 no-print px-4">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-3 text-slate-400 hover:text-rose-600 transition-all group font-black text-[10px] uppercase tracking-[0.4em]"
        >
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform"><path d="m15 18-6-6 6-6"/></svg>
          </div>
          Return to Terminal
        </button>
        <div className="flex gap-4">
          <button 
             onClick={() => window.print()} 
             className="px-8 py-4 bg-black dark:bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-rose-700 transition-all shadow-2xl shadow-rose-600/20 flex items-center gap-4 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
            Execute Print Command
          </button>
        </div>
      </div>

      <div id="printable-invoice" className="bg-white dark:bg-white text-black p-4 md:p-14 border-2 border-black shadow-3xl md:rounded-none mx-auto print:m-0 print:border-none print:shadow-none min-h-[11in] print:min-h-0 w-full relative overflow-hidden">
        {/* Aesthetic Thermal Printer Edge Section */}
        <div className="absolute top-0 left-0 w-full h-1 bg-black opacity-10"></div>
        
        <div className="flex flex-col items-center mb-10 space-y-2">
          <div className="flex items-center gap-6 mb-4">
            <img src={logo} alt="Hospital Logo" className="w-20 h-20 object-contain grayscale" />
            <div className="h-12 w-1 bg-black"></div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter leading-none text-black">HOSHPITAL GLOBAL</h1>
          </div>
          <p className="text-[11px] md:text-xs font-black text-black uppercase tracking-[0.2em]">Institutional Medical Division • GIDA, GORAKHPUR</p>
          <p className="text-[11px] md:text-xs font-bold text-black opacity-60">Ph. : +91 XXXXXXXXXX • Emergency: 108</p>
          <div className="mt-8 border-y-2 border-black py-2 w-full text-center">
            <h2 className="text-base font-black uppercase tracking-[0.5em] text-black">Official Registry Receipt</h2>
          </div>
        </div>

        {/* Info Grid */}
        <div className="text-[12px] md:text-sm border-b-2 border-black pb-8 mb-8">
           <div className="grid grid-cols-12 gap-y-4 gap-x-8">
              <div className="col-span-12 md:col-span-7 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">Subject</span>
                 <span className="flex-1 font-black text-black text-base">: {bill.patient?.name?.toUpperCase()}</span>
              </div>
              <div className="col-span-12 md:col-span-5 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">UHID Ref</span>
                 <span className="flex-1 font-black text-black">: {bill.patient?._id?.slice(-12).toUpperCase()}</span>
              </div>
              
              <div className="col-span-12 md:col-span-7 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">Invoice #</span>
                 <span className="flex-1 font-black text-black">: {bill._id?.toUpperCase()}</span>
              </div>
              <div className="col-span-12 md:col-span-5 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">Access Code</span>
                 <span className="flex-1 font-black text-black">: AUTH-{Math.floor(Math.random() * 9000 + 1000)}</span>
              </div>

              <div className="col-span-12 md:col-span-7 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">Timestamp</span>
                 <span className="flex-1 font-black text-black">: {new Date(bill.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} | {new Date(bill.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
              </div>
              <div className="col-span-12 md:col-span-5 flex items-baseline">
                 <span className="w-32 font-black text-black uppercase text-[10px] tracking-widest opacity-40">Profile Info</span>
                 <span className="flex-1 font-black text-black text-[11px]">: {bill.patient?.age || 'N/A'}Y / {bill.patient?.gender?.toUpperCase() || 'N/A'}</span>
              </div>
           </div>
        </div>

        {/* Main Table */}
        <div className="mb-10 min-h-[300px]">
          <table className="w-full border-collapse text-[12px] md:text-sm">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="py-4 text-left w-16 font-black text-black uppercase text-[10px] tracking-widest">ID</th>
                <th className="py-4 text-left font-black text-black uppercase text-[10px] tracking-widest">Description of Service</th>
                <th className="py-4 text-right w-32 font-black text-black uppercase text-[10px] tracking-widest">Amount (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {bill.items.map((item, index) => (
                <tr key={index} className="group">
                  <td className="py-5 text-left text-black font-bold opacity-40">{String(index + 1).padStart(2, '0')}</td>
                  <td className="py-5 text-left text-black font-black uppercase text-[13px] tracking-tight">{item.description}</td>
                  <td className="py-5 text-right text-black font-black text-base tabular-nums">{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex flex-col items-end pt-8 border-t-2 border-black space-y-3">
           <div className="flex justify-between w-64 items-center">
              <span className="font-black text-black uppercase text-[10px] tracking-widest opacity-40">Gross Liquidity</span>
              <span className="font-black text-black">${bill.totalAmount.toFixed(2)}</span>
           </div>
           <div className="flex justify-between w-64 items-center pt-4 border-t border-black/10">
              <span className="font-black text-black uppercase text-xs tracking-tighter">Settlement Total</span>
              <span className="font-black text-black text-3xl tracking-tighter">${bill.totalAmount.toFixed(2)}</span>
           </div>
        </div>

        {/* Signature Section */}
        <div className="flex justify-between items-end mt-24">
           <div className="space-y-1">
              <div className="w-48 border-b border-black mb-2 opacity-20"></div>
              <p className="font-black text-[10px] text-black uppercase tracking-widest">Prepared By: <span className="underline ml-1">{bill.createdBy?.name || 'SYSTEM'}</span></p>
           </div>
           <div className="text-right flex flex-col items-center">
              <div className="w-56 h-12 grayscale opacity-10 mb-2 select-none pointer-events-none">
                 {/* Signature placeholder or decorative element */}
                 <div className="w-full h-full border-b-2 border-black rotate-[-2deg]"></div>
              </div>
              <p className="font-black text-black uppercase tracking-[0.3em] text-[10px]">Authorized Repository Authority</p>
           </div>
        </div>

        {/* Footer Brand */}
        <div className="mt-16 pt-8 border-t border-black/10 flex justify-between items-center text-[8px] font-black uppercase tracking-[0.5em] opacity-30">
           <span>Radhe Radhe Hospital System</span>
           <span>Institutional Record # {bill._id?.slice(-8).toUpperCase()}</span>
        </div>

        {/* Physical Brand Watermark (No Print) */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none no-print">
           <span className="text-[20rem] font-black rotate-[25deg] tracking-tighter text-black">PAID</span>
        </div>
      </div>
      
      {/* Styles for print */}
      <style>{`
        @media print {
          body { 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #printable-invoice { 
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 5mm !important;
          }
           .no-print { display: none !important; }
        }
        @page {
          size: auto;
          margin: 0mm;
        }
      `}</style>
    </div>
  );
};

export default Invoice;
