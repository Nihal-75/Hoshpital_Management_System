import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import patientIcon from '../assets/roles/patient.png';

const PatientDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [labRecords, setLabRecords] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recordForm, setRecordForm] = useState({ diagnosis: '', treatment: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchPatient = async () => {
    try {
      const [patientRes, labRes, billRes] = await Promise.all([
        API.get(`/patients/${id}`),
        API.get(`/lab?patient=${id}`),
        API.get(`/billing?patient=${id}`)
      ]);
      setPatient(patientRes.data);
      setLabRecords(labRes.data);
      setBills(billRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post(`/patients/${id}/medical-history`, recordForm);
      setRecordForm({ diagnosis: '', treatment: '', notes: '' });
      fetchPatient();
    } catch (err) {
      alert('Failed to add medical record');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Bio-Metadata Matrix...
    </div>
  );
  if (!patient) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.8em] text-sm animate-pulse">
        404: SUBJECT NODE NOT FOUND
    </div>
  );

  return (
    <div className="py-14 px-4 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
        {/* Left Side: Patient Info & Actions */}
        <aside className="lg:col-span-4 space-y-12">
          <div className="glass-2 p-12 rounded-[4rem] bg-white/80 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 relative overflow-hidden shadow-4xl transition-all hover:border-rose-600/30 duration-700">
            <div className="absolute top-0 right-0 w-48 h-48 bg-rose-600/5 rounded-full blur-[80px]"></div>
            <div className="flex flex-col items-center mb-14">
                <div className="relative group mb-10">
                    <div className="absolute inset-0 bg-rose-600/30 rounded-[2.5rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
                    <img src={patientIcon} alt="Patient Identity" className="w-32 h-32 object-cover rounded-[2.5rem] border-2 border-white/10 relative z-10 shadow-3xl bg-black" />
                </div>
                <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">Bio-Metric <span className="text-rose-600 text-5xl">Node</span></h2>
                <div className="mt-4 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] opacity-60">Operational Subject Metadata</div>
            </div>
            <div className="space-y-10 text-left">
              <div>
                <label className="block text-[10px] text-rose-600 font-black uppercase tracking-[0.5em] mb-3 px-2">Subject Identity</label>
                <div className="text-3xl font-black text-slate-950 dark:text-white uppercase tracking-tighter leading-none px-2">{patient.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3 px-2">Temporal Age</label>
                  <div className="text-slate-800 dark:text-slate-200 font-black tracking-widest tabular-nums px-2 border-l-2 border-rose-600/20">{patient.age} Y/O</div>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3 px-2">Bio-Proto</label>
                  <div className="text-slate-800 dark:text-slate-200 font-black uppercase tracking-[0.4em] text-[11px] px-2 border-l-2 border-rose-600/20">{patient.gender.toUpperCase()}</div>
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3 px-2">Hematology Node</label>
                <span className="inline-block bg-black dark:bg-rose-600 text-white px-6 py-2.5 rounded-2xl text-[12px] font-black border border-rose-500/20 shadow-2xl shadow-rose-600/30 tracking-widest">
                  {patient.bloodGroup || 'UNK'} ADM
                </span>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3 px-2">Comms Matrix</label>
                <div className="text-slate-800 dark:text-slate-300 font-black text-base tracking-[0.2em] tabular-nums px-2">{patient.contact}</div>
              </div>
              <div>
                 <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3 px-2">Geospatial habitation</label>
                 <div className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-bold italic px-2 border-l-4 border-rose-600/10">"{patient.address}"</div>
               </div>
               <div className="pt-10 border-t border-rose-900/10 grid grid-cols-2 gap-8">
                 <div className="bg-slate-100 dark:bg-black/60 p-6 rounded-[2.5rem] border border-rose-900/20 hover:border-rose-600/40 transition-all shadow-inner group/node">
                   <label className="block text-[10px] text-rose-600 font-black uppercase tracking-[0.4em] mb-3">Facility ID</label>
                   <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums group-hover/node:scale-110 transition-transform">{patient.roomNumber || 'NULL'}</div>
                 </div>
                 <div className="bg-slate-100 dark:bg-black/60 p-6 rounded-[2.5rem] border border-rose-900/20 hover:border-rose-600/40 transition-all shadow-inner group/prov">
                   <label className="block text-[10px] text-rose-600 font-black uppercase tracking-[0.4em] mb-3">Provisioning</label>
                   <div className={`text-[11px] font-black tracking-widest uppercase mt-2 ${patient.foodService ? 'text-rose-600' : 'text-slate-400 opacity-40'}`}>{patient.foodService ? 'STATUS_ACTIVE' : 'STATUS_VOIID'}</div>
                 </div>
               </div>
             </div>
          </div>

          {/* Logistics Sync terminal */}
          {['Admin', 'Staff'].includes(user?.role) && (
            <div className="glass-2 p-12 rounded-[4rem] bg-black text-white border-rose-600/30 shadow-4xl relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-600 shadow-[0_0_15px_rgba(225,29,72,0.8)]"></div>
              <h3 className="text-2xl font-black text-white mb-10 uppercase tracking-tighter leading-none">Logistics <span className="text-rose-600">Terminal</span></h3>
              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-rose-500 uppercase tracking-[0.5em] ml-2">Override Facility Node</label>
                  <input 
                    type="text" 
                    placeholder="ENTER NODE ID..."
                    className="w-full px-8 py-5 bg-white/5 dark:bg-slate-900 rounded-3xl text-base font-black text-white border border-white/10 outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 transition-all uppercase tracking-[0.4em] placeholder:opacity-20"
                    value={patient.roomNumber}
                    onChange={async (e) => {
                      const val = e.target.value;
                      setPatient(prev => ({ ...prev, roomNumber: val }));
                      await API.put(`/patients/${id}`, { roomNumber: val });
                    }}
                  />
                </div>
                <button 
                  onClick={async () => {
                    const newState = !patient.foodService;
                    setPatient(prev => ({ ...prev, foodService: newState }));
                    await API.put(`/patients/${id}`, { foodService: newState });
                  }}
                  className={`w-full py-6 rounded-[2.5rem] text-[12px] font-black uppercase tracking-[0.6em] transition-all border-b-8 active:translate-y-1 active:border-b-0 ${patient.foodService ? 'bg-rose-600 text-white border-rose-800 shadow-4xl shadow-rose-600/30' : 'bg-slate-900 text-slate-500 border-slate-950 opacity-60'}`}
                >
                  Provisioning: {patient.foodService ? 'SYNCHRONIZED' : 'NULL_PROTOCOL'}
                </button>
              </div>
            </div>
          )}

          {/* Add Medical Record Form (Doctors Only) */}
          {user?.role === 'Doctor' && (
            <div className="glass-2 p-12 rounded-[4rem] bg-rose-600 text-white border-rose-500 shadow-4xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-white/20 transition-all duration-1000"></div>
              <h3 className="text-3xl font-black mb-12 tracking-tighter uppercase leading-none">Clinical <br /><span className="text-5xl">Directive</span></h3>
              <form onSubmit={handleRecordSubmit} className="space-y-10 relative z-10">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-rose-200 uppercase tracking-[0.6em] ml-3">Diagnosis Index</label>
                  <input
                    type="text"
                    className="w-full px-8 py-6 bg-white/10 border border-white/20 rounded-[2.5rem] text-white placeholder:text-rose-100/30 focus:outline-none focus:ring-4 focus:ring-white/10 transition-all font-black uppercase tracking-tight text-lg"
                    placeholder="DEFINE PATHOLOGY..."
                    value={recordForm.diagnosis}
                    onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-rose-200 uppercase tracking-[0.6em] ml-3">Treatment Schema</label>
                  <input
                    type="text"
                    className="w-full px-8 py-6 bg-white/10 border border-white/20 rounded-[2.5rem] text-white placeholder:text-rose-100/30 focus:outline-none focus:ring-4 focus:ring-white/10 transition-all font-black uppercase tracking-tight text-lg"
                    placeholder="DEFINE REMEDIATION..."
                    value={recordForm.treatment}
                    onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-rose-200 uppercase tracking-[0.6em] ml-3">Analytical Observations</label>
                  <textarea
                    className="w-full px-8 py-8 bg-white/10 border border-white/20 rounded-[3rem] text-white placeholder:text-rose-100/30 focus:outline-none focus:ring-4 focus:ring-white/10 transition-all font-black min-h-[220px] resize-none leading-relaxed text-sm uppercase tracking-tight"
                    placeholder="LOG SYSTEMIC FINDINGS..."
                    value={recordForm.notes}
                    onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                  />
                </div>
                <button type="submit" className="w-full py-9 bg-white text-rose-600 rounded-[3.5rem] font-black uppercase tracking-[0.6em] text-[14px] transition-all hover:bg-rose-50 active:scale-[0.98] disabled:opacity-70 mt-8 shadow-4xl border-b-8 border-rose-50" disabled={submitting}>
                  {submitting ? 'COMMITTING DATA...' : 'COMMIT DIRECTIVE'}
                </button>
              </form>
            </div>
          )}
        </aside>

        {/* Right Side: Medical History & Other Sections */}
        <main className="lg:col-span-8 space-y-20 text-left">
          <section>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12 mb-16 relative">
              <div className="flex items-center gap-8">
                 <div className="w-2 h-20 bg-rose-600 rounded-full shadow-[0_0_20px_rgba(225,29,72,0.6)]"></div>
                 <div>
                   <h2 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">Clinical <span className="text-rose-600">Flux</span></h2>
                   <p className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.7em] mt-5 italic">Consolidated Biological Registry Matrix</p>
                 </div>
              </div>
              {user?.role === 'Admin' && (
                <button 
                  onClick={async () => {
                    if (window.confirm('CRITICAL: SECURE REGISTRY PURGE. ALL CLINICAL METADATA WILL BE ELIMINATED. PROCEED?')) {
                      await API.delete(`/patients/${id}`);
                      window.location.href = '/patients';
                    }
                  }}
                  className="px-12 py-6 bg-black text-white rounded-[3rem] text-[12px] font-black uppercase tracking-[0.5em] hover:bg-rose-600 transition-all shadow-4xl shadow-rose-600/40 active:scale-95 border-b-8 border-slate-900"
                >
                  Terminate Node
                </button>
              )}
            </div>
            
            <div className="space-y-12">
              {patient.medicalHistory.length === 0 ? (
                <div className="glass-2 p-40 rounded-[6rem] bg-slate-50 dark:bg-slate-950/20 border-2 border-dashed border-rose-900/10 text-center flex flex-col items-center gap-10">
                   <div className="w-24 h-24 rounded-[2rem] bg-rose-600/5 flex items-center justify-center text-rose-600/20 text-5xl">FILE_EMPTY</div>
                   <p className="italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Registry is void of active diagnostic artifacts.</p>
                </div>
              ) : (
                patient.medicalHistory.map((record) => (
                  <div key={record._id} className="glass-2 p-14 rounded-[5rem] bg-white/80 dark:bg-slate-950/40 relative overflow-hidden group border-rose-200/20 dark:border-rose-900/10 hover:border-rose-600/40 hover:bg-white dark:hover:bg-slate-950 transition-all duration-1000 shadow-4xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/[0.04] rounded-full blur-[140px] group-hover:bg-rose-600/10 transition-all duration-1000"></div>
                    <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-14 border-b border-rose-900/10 pb-10">
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-rose-600 flex items-center justify-center text-white font-black text-2xl shadow-4xl shadow-rose-600/40 group-hover:rotate-12 transition-transform duration-700">PX</div>
                        <div>
                           <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] block mb-2 px-1">Primary Diagnosis</span>
                           <h3 className="text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">{record.diagnosis}</h3>
                        </div>
                      </div>
                      <span className="shrink-0 bg-slate-100 dark:bg-black px-8 py-3.5 rounded-2xl text-[12px] font-black text-slate-500 dark:text-rose-500 uppercase tracking-[0.4em] border border-rose-900/20 tabular-nums shadow-inner italic">
                         ID_SYNC: {new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-12">
                      <div className="space-y-6">
                        <label className="block text-[10px] text-rose-600 font-black uppercase tracking-[0.6em] px-2 italic">Applied Clinical Protocol</label>
                        <p className="text-slate-950 dark:text-slate-100 text-2xl font-black leading-tight tracking-tight uppercase px-2">{record.treatment}</p>
                      </div>
                      {record.notes && (
                      <div className="space-y-6">
                        <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.6em] px-2">Pathological Synthesis Note</label>
                        <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed italic font-bold border-l-4 border-rose-600/30 pl-8">"{record.notes}"</p>
                      </div>
                      )}
                    </div>
                    <div className="pt-12 border-t border-rose-900/10 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="relative group/auth">
                           <div className="absolute inset-0 bg-rose-600/20 rounded-2xl blur-xl group-hover/auth:bg-rose-600/40 transition-all duration-700"></div>
                           <div className="w-20 h-20 bg-black dark:bg-rose-600 text-white rounded-2.5rem flex items-center justify-center text-[13px] font-black tracking-widest relative z-10 border border-white/10 shadow-3xl">MD_NODE</div>
                        </div>
                        <div>
                          <span className="text-[10px] font-black text-slate-400 dark:text-rose-600/60 uppercase tracking-[0.5em]">Institutional Authority Auth</span>
                          <div className="text-slate-950 dark:text-white font-black uppercase tracking-widest text-xl mt-1">Dr. {record.doctor?.name}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )).reverse()
              )}
            </div>
          </section>

          {/* Clinical Notices Section */}
          <section className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <h2 className="text-5xl font-black text-slate-950 dark:text-white mb-14 tracking-tighter uppercase leading-none">Security <span className="text-rose-600 text-6xl">Directives</span></h2>
            <div className="glass-2 p-16 rounded-[5rem] bg-black text-white border-rose-600/20 shadow-4xl relative overflow-hidden group/notices">
              <div className="absolute -top-40 -left-40 w-96 h-96 bg-rose-600/10 rounded-full blur-[140px] pointer-events-none group-hover/notices:bg-rose-600/20 transition-all duration-1000"></div>
              {patient.notices?.length === 0 ? (
                <div className="text-center py-28 opacity-20 italic font-black uppercase tracking-[1em] text-[12px]">Directives Null Sequence detected.</div>
              ) : (
                <div className="space-y-16 relative z-10">
                   {patient.notices?.map((notice, idx) => (
                     <div key={idx} className="flex gap-12 items-start group/item border-b border-white/5 pb-16 last:border-0 last:pb-0 hover:bg-white/[0.03] transition-all p-8 rounded-[3rem]">
                        <div className="shrink-0 w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10 group-hover/item:bg-rose-600 group-hover/item:border-rose-600 transition-all duration-700 shadow-4xl">
                           <span className="text-white font-black text-2xl uppercase tracking-tighter">{notice.senderRole?.[0] || 'D'}</span>
                        </div>
                        <div className="flex-1 pt-3">
                           <div className="flex justify-between items-baseline mb-6">
                             <div className="flex items-center gap-4">
                               <span className="text-[13px] font-black text-rose-600 uppercase tracking-[0.4em]">{notice.senderRole || 'DOCTOR'} NODE</span>
                               <div className="w-2.5 h-2.5 rounded-full bg-rose-600 shadow-[0_0_12px_rgba(225,29,72,0.8)] animate-pulse"></div>
                             </div>
                             <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] tabular-nums italic">{new Date(notice.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }).toUpperCase()}</span>
                           </div>
                           <p className="text-slate-300 font-extrabold leading-relaxed text-2xl italic tracking-tight transition-colors drop-shadow-sm leading-snug">"{notice.text}"</p>
                        </div>
                     </div>
                   )).reverse()}
                </div>
              )}
            </div>
          </section>

          {/* Pathology Section */}
          <section>
            <h2 className="text-5xl font-black text-slate-950 dark:text-white mb-14 tracking-tighter uppercase leading-none">Diagnostic <span className="text-rose-600 text-6xl">Hub</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {labRecords.length === 0 ? (
                <div className="col-span-full glass-2 p-40 rounded-[6rem] bg-slate-50 dark:bg-slate-950/20 border-2 border-dashed border-rose-900/10 text-center italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-[11px] opacity-40">Null investigative artifacts detected.</div>
              ) : (
                labRecords.map(record => (
                  <div key={record._id} className="glass-2 p-14 rounded-[5rem] bg-white/80 dark:bg-slate-950/60 border-rose-200/20 dark:border-rose-900/10 flex flex-col h-full hover:-translate-y-4 transition-all duration-700 shadow-4xl group/lab-card">
                    <div className="flex justify-between items-center mb-14">
                      <div className="flex items-center gap-6">
                        <div className="w-2 h-12 bg-rose-600 rounded-full shadow-[0_0_15px_rgba(225,29,72,0.5)]"></div>
                        <h3 className="font-black text-slate-950 dark:text-white tracking-tighter uppercase text-2xl leading-none group-hover/lab-card:text-rose-600 transition-colors">{record.testName}</h3>
                      </div>
                      <span className={`px-6 py-3 rounded-2.5rem text-[11px] font-black uppercase tracking-[0.4em] shadow-4xl transition-all duration-700 ${
                        record.status === 'Completed' ? 'bg-rose-600 text-white shadow-rose-600/40 border border-rose-500' : 'bg-black text-white border border-slate-700 animate-pulse'
                      }`}>
                        {record.status === 'Completed' ? 'AUTH_SYNCED' : 'PROTOCOL_FLUX'}
                      </span>
                    </div>
                    {record.status === 'Completed' ? (
                      <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-100 dark:border-rose-900/30 p-12 rounded-[3.5rem] mb-14 flex-grow shadow-inner relative overflow-hidden group-hover/lab-card:bg-white dark:group-hover/lab-card:bg-black transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-600/5 rounded-full blur-[60px] pointer-events-none"></div>
                        <strong className="block text-[12px] font-black text-rose-600 uppercase tracking-[0.6em] mb-10 text-center px-2 opacity-60 italic">Analytical Result Schema</strong>
                        <p className="text-slate-950 dark:text-white font-black leading-snug tracking-tighter text-center italic text-2xl px-2">"{record.results}"</p>
                        <div className="mt-12 pt-10 border-t border-rose-900/10 flex justify-center">
                            <span className="text-[11px] font-black text-slate-400 dark:text-rose-500 uppercase tracking-[0.5em] tabular-nums italic">RELEASE_STAMP: {new Date(record.reportDate).toLocaleDateString().toUpperCase()}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-rose-900/20 border-dashed p-20 rounded-[3.5rem] text-center mb-14 flex-grow flex flex-col items-center justify-center gap-8 shadow-inner">
                        <div className="w-14 h-14 border-4 border-rose-600/20 border-t-rose-600 rounded-full animate-spin shadow-2xl"></div>
                        <p className="rose-600 font-black text-[12px] uppercase tracking-[0.8em] animate-pulse text-rose-600">INVESTIGATION_SYNC_PENDING</p>
                      </div>
                    )}
                    <div className="pt-10 border-t border-rose-900/10 flex flex-col gap-8">
                       <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.4em] px-2 italic">
                         <span className="text-slate-400">Authority MD:</span>
                         <span className="text-slate-950 dark:text-white">DR. {record.requestedBy?.name.toUpperCase()}</span>
                       </div>
                      {record.status === 'Completed' && (
                        <Link to={`/pathology-report/${record._id}`} target="_blank" className="bg-black dark:bg-rose-600 text-white py-7 rounded-[2.5rem] flex items-center justify-center gap-6 font-black text-sm uppercase tracking-[0.6em] hover:bg-rose-700 transition-all shadow-4xl shadow-rose-600/50 active:scale-[0.98] border-b-8 border-rose-800">
                           <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                           Fetch Secure Schema
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Fiscal Ledger Section */}
          <section>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12 mb-16 relative">
              <div className="flex items-center gap-8">
                <div className="w-2 h-20 bg-rose-600 rounded-full shadow-[0_0_20px_rgba(225,29,72,0.6)]"></div>
                <div>
                  <h2 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">Fiscal <span className="text-rose-600">Ledger</span></h2>
                  <p className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.7em] mt-5 italic">Institutional Amortization Node Connectivity</p>
                </div>
              </div>
              <Link to="/billing" className="px-12 py-6 bg-slate-100 dark:bg-slate-900 text-rose-600 dark:text-rose-500 font-black text-[12px] uppercase tracking-[0.5em] rounded-[2.5rem] hover:bg-rose-600 hover:text-white hover:translate-x-2 transition-all flex items-center gap-5 group border border-rose-900/20 shadow-xl">
                Revenue Terminal
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-2 transition-transform duration-500"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </Link>
            </div>
            <div className="glass-2 rounded-[5rem] overflow-hidden bg-white/80 dark:bg-slate-950/40 border-rose-600/20 shadow-4xl relative z-10 transition-all hover:border-rose-600/40 duration-700 overflow-x-auto">
              <table className="w-full text-left min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-black/80 border-b border-rose-900/20">
                    <th className="px-14 py-11 font-black text-rose-600 uppercase tracking-[0.7em] text-[11px] italic">Object Pointer</th>
                    <th className="px-14 py-11 font-black text-rose-600 uppercase tracking-[0.7em] text-[11px] italic">Temporal Lock</th>
                    <th className="px-14 py-11 font-black text-rose-600 uppercase tracking-[0.7em] text-[11px] italic text-center">Fulfillment Status</th>
                    <th className="px-14 py-11 font-black text-rose-600 uppercase tracking-[0.7em] text-[11px] italic text-right">Amortized Yield</th>
                    <th className="px-14 py-11 font-black text-rose-600 uppercase tracking-[0.7em] text-[11px] italic text-right">Action Gate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-900/10">
                  {bills.length === 0 ? (
                    <tr><td colSpan="5" className="px-14 py-44 text-center italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[1em] text-sm opacity-30">Void of active fiscal metadata artifacts.</td></tr>
                  ) : (
                    bills.map(bill => (
                      <tr key={bill._id} className="hover:bg-rose-600/[0.04] transition-all duration-700 group/bill-row">
                        <td className="px-14 py-12 font-black text-slate-950 dark:text-white uppercase tracking-tighter text-2xl group-hover/bill-row:translate-x-4 transition-transform duration-700 italic">#TR-{bill._id.slice(-6).toUpperCase()}</td>
                        <td className="px-14 py-12 text-slate-500 dark:text-slate-400 font-black tracking-[0.3em] tabular-nums uppercase text-[12px]">{new Date(bill.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</td>
                        <td className="px-14 py-12 text-center">
                          <span className={`px-10 py-3 rounded-2.5rem text-[11px] font-black tracking-[0.5em] uppercase transition-all duration-700 border shadow-2xl ${
                            bill.status === 'Paid' 
                            ? 'bg-rose-600 text-white shadow-rose-600/40 border-rose-500' 
                            : 'bg-black text-orange-500 border-orange-500/30'
                          }`}>
                            {bill.status === 'Paid' ? 'SETTLED' : 'FLUX_SYNC'}
                          </span>
                        </td>
                        <td className="px-14 py-12 text-right font-black text-rose-600 dark:text-rose-500 text-4xl tracking-tighter shadow-rose-600/10 drop-shadow-sm tabular-nums">${bill.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="px-14 py-12 text-right">
                          <Link to={`/invoice/${bill._id}`} className="w-16 h-16 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-rose-600 hover:text-white rounded-[1.5rem] inline-flex items-center justify-center transition-all shadow-4xl hover:scale-125 hover:rotate-6 active:scale-90 border border-rose-900/10 active:duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default PatientDetails;
