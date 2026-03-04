import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import logo from '../assets/logo.png';

const PathologyReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const { data } = await API.get(`/lab/${id}`);
        setRecord(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecord();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="flex flex-col items-center gap-8">
        <div className="relative w-24 h-24">
           <div className="absolute inset-0 border-4 border-rose-600/10 rounded-full"></div>
           <div className="absolute inset-0 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-slate-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Synthesizing Diagnostic Data</p>
      </div>
    </div>
  );

  if (!record) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="text-center p-12 glass rounded-[3rem] border-rose-200/20">
        <div className="text-7xl mb-8 animate-bounce text-rose-600">❌</div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Investigation Not Found</h2>
        <button onClick={() => navigate(-1)} className="mt-10 px-8 py-4 bg-black dark:bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl transition-all hover:scale-105">Return to Lab Terminal</button>
      </div>
    </div>
  );

  const THEME_COLOR = '#e11d48'; // rose-600

  return (
    <div className="py-10 md:py-14 px-4 md:px-10 max-w-5xl mx-auto animate-in fade-in slide-in-from-top-4 duration-700">
      {/* Action Bar */}
      <div className="flex justify-between items-center mb-10 no-print px-4">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-3 text-slate-400 hover:text-rose-600 transition-all group font-black text-[10px] uppercase tracking-[0.4em]"
        >
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform"><path d="m15 18-6-6 6-6"/></svg>
          </div>
          Lab Terminal
        </button>
        <button 
           onClick={() => window.print()} 
           className="px-8 py-4 bg-black dark:bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-rose-700 transition-all shadow-2xl shadow-rose-600/20 flex items-center gap-4 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
          Print Validated Report
        </button>
      </div>

      <div id="printable-report" className="bg-white text-slate-900 shadow-3xl overflow-hidden print:shadow-none print:m-0 min-h-[11.7in] flex flex-col font-sans border-t-[10px] border-rose-600 relative">
        {/* Lab Branding Header */}
        <div className="px-12 pt-12 pb-8 flex justify-between items-start border-b-2 border-slate-900">
           <div className="flex items-center gap-8">
              <div className="relative">
                <div className="absolute inset-0 bg-rose-600/10 rounded-full blur-xl"></div>
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center p-2 shadow-2xl border border-slate-100 relative z-10">
                  <img src={logo} alt="Hoshpital Logo" className="w-full h-full object-contain grayscale" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase leading-none">RADHE RADHE <span className="text-rose-600">PATHOLOGY</span></h1>
                <p className="text-[11px] font-black text-slate-400 tracking-[0.4em] uppercase mt-3">Diagnostic Excellence Node • GIDA, Gorakhpur</p>
                <div className="flex items-center gap-4 mt-4">
                   <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 uppercase">ISO 9001:2015 AUTH</span>
                   <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 uppercase">NABL ACCREDITED</span>
                </div>
              </div>
           </div>
           <div className="text-right space-y-2">
              <div className="text-slate-900 font-black text-sm uppercase tracking-tighter">Support Terminal</div>
              <div className="text-slate-500 font-bold text-[11px] tabular-nums tracking-widest">+91 9123456789 | 9123456789</div>
              <div className="text-rose-600 font-black text-[11px] pt-1 uppercase tracking-widest border-t border-slate-100 inline-block">www.radheradhelab.com</div>
           </div>
        </div>

        {/* Header Action Row */}
        <div className="bg-slate-900 text-white px-12 py-3 flex justify-between items-center text-[10px] font-black tracking-[0.5em] uppercase">
           <span>Institutional Bio-Data Artifact</span>
           <span className="text-rose-500 opacity-80">Ref Node: {record._id.slice(-12).toUpperCase()}</span>
        </div>

        {/* Patient Info Block */}
        <div className="px-12 py-10 grid grid-cols-3 gap-12 border-b-2 border-slate-900 relative bg-slate-50/50">
           <div className="col-span-1 space-y-4 border-r border-slate-200 pr-12">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 opacity-60">Subject Identification</span>
                <p className="text-2xl font-black text-slate-950 uppercase tracking-tighter leading-none">{record.patient?.name}</p>
              </div>
              <div className="flex gap-10 pt-2">
                 <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Age Index</span>
                    <p className="text-sm font-black text-slate-900 tabular-nums">{record.patient?.age} Yrs</p>
                 </div>
                 <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Gender Node</span>
                    <p className="text-sm font-black text-slate-900 uppercase">{record.patient?.gender}</p>
                 </div>
                 <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Registry ID</span>
                    <p className="text-sm font-black text-rose-600">#{record.patient?._id.slice(-6).toUpperCase()}</p>
                 </div>
              </div>
           </div>

           <div className="col-span-1 space-y-4 border-r border-slate-200 pr-12">
              <div className="bg-white p-4 rounded-2xl border-2 border-black flex flex-col items-center justify-center">
                <div className="w-full h-10 bg-[repeating-linear-gradient(90deg,black,black_3px,transparent_3px,transparent_6px)] mb-2"></div>
                <p className="text-[10px] font-black text-center tracking-[0.3em] uppercase text-black">REG-{record._id.slice(-8).toUpperCase()}</p>
              </div>
              <div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 opacity-60">Authorized Physician</span>
                 <p className="text-base font-black text-slate-950 uppercase italic leading-none border-l-3 border-rose-600 pl-4">Dr. {record.requestedBy?.name || 'In-House Authority'}</p>
              </div>
           </div>

           <div className="col-span-1 space-y-3 pl-4">
              <div className="space-y-2 pt-1">
                 <div className="flex justify-between items-center px-4 py-2 border border-slate-200 rounded-xl bg-white shadow-sm">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registered</span>
                    <span className="text-[11px] font-black text-slate-900 tabular-nums">{new Date(record.createdAt).toLocaleDateString('en-GB')}</span>
                 </div>
                 <div className="flex justify-between items-center px-4 py-2 border border-slate-200 rounded-xl bg-white shadow-sm">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Collected</span>
                    <span className="text-[11px] font-black text-slate-900 tabular-nums">{new Date(record.updatedAt).toLocaleDateString('en-GB')}</span>
                 </div>
                 <div className="flex justify-between items-center px-4 py-3 bg-black text-white rounded-xl shadow-xl">
                    <span className="text-[10px] font-black uppercase tracking-widest">Synchronized</span>
                    <span className="text-[11px] font-black text-rose-500 tabular-nums">{new Date().toLocaleDateString('en-GB')}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Report Content Section */}
        <div className="px-12 py-12 flex-grow relative overflow-hidden">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none select-none">
              <span className="text-[40rem] font-black text-black">LAB</span>
           </div>

           <div className="text-center mb-16 relative z-10">
              <div className="inline-block relative">
                 <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-2">{record.testName}</h2>
                 <div className="h-1 w-full bg-rose-600 rounded-full"></div>
                 <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.5em] mt-3">Comprehensive Investigative Terminal</p>
              </div>
           </div>

           <div className="relative z-10">
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="border-b-4 border-slate-900">
                       <th className="py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest w-[45%]">Biological Investigative Parameter</th>
                       <th className="py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Observed Result</th>
                       <th className="py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Reference Datum</th>
                       <th className="py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Metric Unit</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y-2 divide-slate-100">
                    <tr className="group">
                       <td className="py-10">
                          <p className="font-black text-slate-950 uppercase text-lg tracking-tighter leading-none mb-2">{record.testName}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Primary Specimen Payload</p>
                       </td>
                       <td className="py-10 text-center">
                          <span className="text-4xl font-black text-slate-950 tabular-nums px-8 py-4 bg-slate-50 border-2 border-black rounded-[2rem] shadow-xl inline-block relative">
                             {record.results}
                             <div className="absolute -top-3 -right-3 w-8 h-8 bg-rose-600 rounded-full flex items-center justify-center text-white text-[12px] shadow-lg">✓</div>
                          </span>
                       </td>
                       <td className="py-10 text-center text-slate-500 font-bold text-sm tracking-tight">
                          Normal Boundary:<br/>
                          <span className="text-slate-900 font-black tabular-nums">13.0 - 17.5</span>
                       </td>
                       <td className="py-10 text-right font-black text-slate-950 text-base uppercase tracking-widest opacity-60">
                          g/dL
                       </td>
                    </tr>
                    
                    <tr className="border-t-4 border-slate-900">
                       <td colSpan="4" className="py-12">
                          <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-200 relative overflow-hidden group">
                             <div className="absolute left-0 top-0 w-3 h-full bg-rose-600"></div>
                             <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] mb-6">Expert Pathology Synthesis</h4>
                             <p className="text-lg font-black text-slate-800 leading-relaxed italic tracking-tight underline decoration-rose-600/20 underline-offset-8">
                                "Investigation protocols indicate levels calibrated within institutional clinical boundaries for the bio-metric group. Analytical synchronization recommended for subsequent trend mapping."
                             </p>
                          </div>
                       </td>
                    </tr>
                 </tbody>
              </table>

              <div className="mt-16 py-6 border-y-2 border-dashed border-slate-300 text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.8em] italic">*** End of Institutional Diagnostic Artifact ***</p>
              </div>
           </div>
        </div>

        {/* Footer Authority Section */}
        <div className="px-12 pb-16 pt-8 grid grid-cols-3 gap-16 relative z-10 bg-slate-50/30">
           <div className="flex flex-col items-center">
              <div className="w-24 h-12 mb-4 border-b-2 border-slate-200 text-slate-200 pointer-events-none select-none italic text-[10px] flex items-end justify-center tracking-widest opacity-30">SECURE SEAL</div>
              <p className="text-[12px] font-black text-slate-950 uppercase tracking-tighter">Medical Technologist</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">Bio-Analysis Unit</p>
           </div>
           
           <div className="flex flex-col items-center">
              <div className="w-24 h-12 mb-4 border-b-2 border-slate-200 text-slate-200 pointer-events-none select-none italic text-[10px] flex items-end justify-center tracking-widest opacity-30">SECURE SEAL</div>
              <p className="text-[12px] font-black text-slate-950 uppercase tracking-tighter">Dr. Payal Pandey</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">MD, PATHOLOGY</p>
           </div>

           <div className="flex flex-col items-center">
              <div className="w-24 h-12 mb-4 border-b-2 border-slate-900 border-dotted flex items-end justify-center overflow-hidden">
                  <span className="text-2xl font-black text-rose-600 opacity-20 -rotate-6 scale-150">PANDEY</span>
              </div>
              <p className="text-[12px] font-black text-rose-600 uppercase tracking-tighter">Dr. Nihal Pandey</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">CHIEF PATHOLOGIST</p>
           </div>
        </div>

        {/* Bottom Contact Banner */}
        <div className="bg-black px-12 py-8 flex justify-between items-center text-white mt-auto">
           <div className="flex items-center gap-16">
              <div className="flex items-center gap-4">
                 <div className="bg-rose-600 p-3 rounded-2xl shadow-xl shadow-rose-600/20">
                    <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.74.45 3.37 1.25 4.8L2 22l5.4-1.25C8.63 21.55 10.26 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm.01 16c-1.63 0-3.14-.4-4.47-1.1l-.32-.19-3.32.77.79-3.23-.2-.33C3.76 13.01 3.35 11.53 3.35 10c0-4.77 3.88-8.65 8.65-8.65 4.77 0 8.65 3.88 8.65 8.65 0 4.77-3.88 8.66-8.64 8.66z"/></svg>
                 </div>
                 <div className="text-left font-mono">
                    <span className="text-[9px] font-black uppercase opacity-40 tracking-[0.4em] block mb-1">Emergency Synchronization</span>
                    <span className="text-lg font-black tracking-widest text-rose-500">+91 0123456789</span>
                 </div>
              </div>
           </div>
           
           <div className="flex items-center gap-3 opacity-30">
              <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></div>
              <span className="text-[9px] font-black uppercase tracking-[0.6em]">GRID_AUTH_SECURE // V4.2</span>
           </div>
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
          #printable-report { 
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            border-top: none !important;
          }
           .no-print { display: none !important; }
        }
        @page {
          size: A4;
          margin: 0mm;
        }
      `}</style>
    </div>
  );
};

export default PathologyReport;
