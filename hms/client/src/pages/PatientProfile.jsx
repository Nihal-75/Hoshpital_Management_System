import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const PatientProfile = () => {
    const { user } = useAuth();
    const [patientData, setPatientData] = useState(null);
    const [bills, setBills] = useState([]);
    const [labs, setLabs] = useState([]);
    const [meds, setMeds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeepMetrics = async () => {
            const patientId = user.patientId || user._id;
            try {
                const [pRes, bRes, lRes, mRes] = await Promise.all([
                    API.get(`/patients/${patientId}`),
                    API.get(`/billing/patient/${patientId}`),
                    API.get(`/lab/patient/${patientId}`),
                    API.get(`/pharmacy/patient/${patientId}`)
                ]);
                setPatientData(pRes.data);
                setBills(bRes.data);
                setLabs(lRes.data);
                setMeds(mRes.data);
            } catch (err) {
                console.error('Failed to sync patient metadata:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDeepMetrics();
    }, [user]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
            Syncing Health Matrix...
        </div>
    );

    return (
        <div className="py-14 px-6 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in slide-in-from-top-4 duration-700">
            <header className="mb-20 relative px-2">
                <div className="absolute -top-16 -left-16 w-60 h-60 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-16 h-1 bg-rose-600 rounded-full"></div>
                   <span className="text-[11px] font-black text-rose-600 uppercase tracking-[0.6em]">Premium Wellness Node</span>
                </div>
                <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-6 uppercase flex flex-col md:flex-row md:items-center gap-4 md:gap-8 leading-none">
                  <span className="px-6 py-2 bg-black dark:bg-rose-600 text-white rounded-[2rem] shadow-3xl text-4xl md:text-5xl border-b-8 border-rose-800 inline-block w-fit">PX</span>
                  Health <span className="text-rose-600">Profile</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-lg font-bold tracking-tight max-w-3xl border-l-4 border-rose-600 pl-8">Subject ID: {user._id.slice(-8).toUpperCase()} • Clinical Synchronization Status: Verified • Archive Lock: Active</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
                {/* Left Column: Core Identity & Fiscal */}
                <div className="lg:col-span-7 space-y-12">
                    <div className="glass p-12 rounded-[4rem] bg-white/70 dark:bg-slate-900/50 border-rose-200/20 dark:border-rose-800/10 shadow-4xl relative overflow-hidden">
                        <div className="absolute -top-24 -left-24 w-80 h-80 bg-rose-500/5 rounded-full blur-[100px]"></div>
                        <h3 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] mb-12 border-b border-rose-900/10 pb-6">Credential Metadata</h3>
                        <div className="space-y-12">
                            <div className="group transition-all">
                                <label className="block text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] mb-4">Subject Identity</label>
                                <div className="text-4xl md:text-5xl font-black text-slate-950 dark:text-white uppercase tracking-tighter group-hover:translate-x-2 transition-transform duration-500">{user.name}</div>
                            </div>
                            <div className="group transition-all">
                                <label className="block text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] mb-4">Network Fingerprint</label>
                                <div className="text-2xl font-black text-slate-500 dark:text-slate-400 group-hover:translate-x-2 transition-transform duration-500 tabular-nums opacity-80">{user.email}</div>
                            </div>
                            <div className="group transition-all">
                                <label className="block text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] mb-4">Security Level</label>
                                <div className="inline-block bg-black dark:bg-rose-600 text-white px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-rose-600/30 group-hover:scale-105 transition-transform">ROLE_AUTH: {user.role}</div>
                            </div>
                        </div>
                    </div>

                    {/* Fiscal Ledger */}
                    <div className="glass p-12 rounded-[4rem] bg-white/70 dark:bg-slate-900/50 border-rose-200/20 dark:border-rose-800/10 shadow-4xl overflow-hidden">
                        <h3 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] mb-12 border-b border-rose-900/10 pb-6">Fiscal Operational Ledger</h3>
                        <div className="space-y-6">
                            {bills.length === 0 ? (
                                <div className="text-center py-20 opacity-20 italic font-black uppercase tracking-[0.6em]">Registry void of fiscal objects</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] border-b border-rose-900/10">
                                                <th className="pb-6">Date Node</th>
                                                <th className="pb-6">Amortized Total</th>
                                                <th className="pb-6 text-right">Fulfillment</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-rose-900/10">
                                            {bills.map(bill => (
                                                <tr key={bill._id} className="group hover:bg-rose-600/[0.03] transition-colors">
                                                    <td className="py-6 text-sm font-black text-slate-600 dark:text-slate-400 uppercase tabular-nums">
                                                        {new Date(bill.createdAt).toLocaleDateString('en-GB')}
                                                    </td>
                                                    <td className="py-6 text-2xl font-black text-slate-950 dark:text-white tabular-nums tracking-tighter">
                                                        ${bill.totalAmount.toLocaleString()}
                                                    </td>
                                                    <td className="py-6 text-right">
                                                        <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg ${
                                                            bill.status === 'Paid' 
                                                            ? 'bg-rose-600 text-white shadow-rose-600/20 border border-rose-500' 
                                                            : 'bg-black text-white border border-slate-700 animate-pulse'
                                                        }`}>
                                                            {bill.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Logistics, Timeline & Clinical */}
                <div className="lg:col-span-5 space-y-8">
                  {/* Institutional Logistics */}
                  <div className="glass p-10 rounded-[3.5rem] bg-black dark:bg-slate-900/90 border-rose-600/30 shadow-4xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-60 h-60 bg-rose-600/10 rounded-full blur-[100px] group-hover:bg-rose-600/20 transition-colors"></div>
                      <h3 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.6em] mb-10 pb-6 border-b border-white/10">Institutional Logistics</h3>
                      <div className="grid grid-cols-2 gap-8">
                        <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 text-center transition-all hover:border-rose-600/40">
                           <label className="block text-[10px] font-black text-rose-400 uppercase tracking-[0.4em] mb-3">Room Sync</label>
                           <div className="text-4xl font-black text-white tracking-tighter tabular-nums drop-shadow-xl">{patientData?.roomNumber || 'PENDING'}</div>
                        </div>
                        <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 text-center transition-all hover:border-rose-600/40">
                           <label className="block text-[10px] font-black text-rose-400 uppercase tracking-[0.4em] mb-3">Provisioning</label>
                           <div className={`text-sm font-black tracking-[0.3em] ${patientData?.foodService ? 'text-rose-500' : 'text-slate-600 opacity-40'}`}>
                             {patientData?.foodService ? 'ACTIVE_FEED' : 'NULL_VOID'}
                           </div>
                        </div>
                      </div>
                  </div>

                  {/* Clinical Directives */}
                  <div className="glass p-10 rounded-[3.5rem] bg-white/60 dark:bg-slate-900/50 border-rose-200/20 dark:border-rose-800/10 shadow-4xl relative overflow-hidden">
                      <h3 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] mb-10 pb-6 border-b border-rose-900/10">Clinical Feed Directives</h3>
                      <div className="space-y-6 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                        {patientData?.notices?.length === 0 ? (
                          <div className="text-center py-16 opacity-20 italic font-black uppercase text-[10px] tracking-widest leading-relaxed px-6">
                            Feed is synchronized and clinical directives are nullified for the current session.
                          </div>
                        ) : (
                          patientData?.notices?.map((notice, idx) => (
                             <div key={idx} className="p-6 bg-slate-50 dark:bg-black/40 rounded-3xl border border-rose-900/5 group hover:bg-rose-600/5 transition-all animate-in slide-in-from-right-4 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                                <div className="flex justify-between items-center mb-4">
                                   <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-lg">{notice.senderRole} SOURCE</span>
                                   <span className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tabular-nums">{new Date(notice.date).toLocaleDateString()}</span>
                                </div>
                                <p className="text-slate-800 dark:text-slate-200 font-extrabold text-sm leading-relaxed italic border-l-3 border-rose-600 pl-4">"{notice.text}"</p>
                             </div>
                          )).reverse()
                        )}
                      </div>
                  </div>

                  {/* Diagnostic Terminal */}
                  <div className="glass p-10 rounded-[3.5rem] bg-white/60 dark:bg-slate-900/50 border-rose-200/20 dark:border-rose-800/10 shadow-4xl">
                      <h3 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] mb-10 pb-6 border-b border-rose-900/10">Diagnostic Investigate Node</h3>
                      <div className="space-y-4">
                        {labs.length === 0 ? (
                           <div className="text-center py-10 opacity-20 italic font-black uppercase text-[9px] tracking-widest">Null diagnostic history</div>
                        ) : (
                          labs.map(lab => (
                            <div key={lab._id} className="p-6 bg-slate-50 dark:bg-black/40 rounded-[2rem] border border-rose-900/5 hover:border-rose-600/20 transition-all group">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-rose-600 transition-colors">{lab.testName}</span>
                                    <span className="text-[9px] font-black text-slate-400 uppercase tabular-nums">{new Date(lab.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className={`text-[10px] font-black uppercase tracking-[0.3em] ${lab.status === 'Completed' ? 'text-rose-600' : 'text-orange-500 animate-pulse'}`}>
                                  {lab.status === 'Completed' ? 'ANALYSIS_FINALIZED' : 'PROCESSING_FLUX'}
                                </div>
                            </div>
                          ))
                        )}
                      </div>
                  </div>
                </div>
            </div>

            <div className="mt-16 glass p-12 rounded-[4rem] text-center border-dashed border-2 border-rose-200/20 dark:border-rose-900/10 opacity-60 hover:opacity-100 transition-all">
                <p className="text-slate-400 dark:text-slate-600 text-[11px] font-black uppercase tracking-[0.6em] max-w-4xl mx-auto leading-relaxed italic">
                  Institutional Medical Records synchronized with Central Bio-Archive. Access Level 4 required for metadata export. All clinical modifications are logged and audited by the Hoshpital Administration.
                </p>
            </div>
        </div>
    );
};

export default PatientProfile;
