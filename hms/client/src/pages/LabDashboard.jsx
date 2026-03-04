import { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import staffIcon from '../assets/roles/staff.png';

const LabDashboard = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [patients, setPatients] = useState([]);
  
  const [requestForm, setRequestForm] = useState({
    patient: '',
    testName: '',
    notes: ''
  });

  const [resultForm, setResultForm] = useState({
    results: ''
  });

  const [availableTests, setAvailableTests] = useState([]);
  const [showAdminTestsModal, setShowAdminTestsModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastOrderedRecord, setLastOrderedRecord] = useState(null);
  const [newTestForm, setNewTestForm] = useState({ name: '', price: '' });

  const fetchRecords = async () => {
    try {
      const { data } = await API.get('/lab');
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const { data } = await API.get('/patients');
      setPatients(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAvailableTests = async () => {
    try {
      const { data } = await API.get('/lab/tests');
      setAvailableTests(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecords();
    if (user.role === 'Doctor' || user.role === 'Admin') {
      fetchPatients();
      fetchAvailableTests();
    }
  }, []);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/lab', requestForm);
      const patient = patients.find(p => p._id === requestForm.patient);
      const test = availableTests.find(t => t.name === requestForm.testName);
      
      setLastOrderedRecord({
        ...data,
        patientName: patient?.name || 'Unknown Subject',
        price: test?.price || 0
      });
      
      setShowRequestModal(false);
      setShowReceiptModal(true);
      setRequestForm({ patient: '', testName: '', notes: '' });
      fetchRecords();
    } catch (err) {
      alert('Failed to request investigation node.');
    }
  };

  const handleAddTest = async (e) => {
    e.preventDefault();
    try {
      await API.post('/lab/tests', newTestForm);
      setNewTestForm({ name: '', price: '' });
      fetchAvailableTests();
    } catch (err) {
      alert('Failed to register investigative parameter.');
    }
  };

  const handleDeleteTest = async (id) => {
    if (window.confirm('Erase investigation parameter from registry?')) {
      try {
        await API.delete(`/lab/tests/${id}`);
        fetchAvailableTests();
      } catch (err) {
        alert('Action aborted by system.');
      }
    }
  };

  const handleDeleteRecord = async (id) => {
    if (window.confirm('CRITICAL: Permanently purge diagnostic record?')) {
      try {
        await API.delete(`/lab/${id}`);
        fetchRecords();
      } catch (err) {
        alert('Action aborted by security proxy.');
      }
    }
  };

  const handleResultSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/lab/${selectedRecord._id}`, resultForm);
      setShowResultModal(false);
      setResultForm({ results: '' });
      fetchRecords();
    } catch (err) {
      alert('Node synchronization failed.');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Diagnostic Registry...
    </div>
  );

  return (
    <div className="py-14 px-6 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-20">
        <header className="flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <div className="relative p-1 bg-black rounded-[3rem] border-2 border-white/10 overflow-hidden shadow-4xl group-hover:scale-105 transition-all duration-500">
               <img src={staffIcon} alt="Laboratory Authority" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[2.5rem] opacity-90" />
            </div>
          </div>
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Pathology Unit</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Diagnostic <span className="text-rose-600">Terminal</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] md:text-xs font-black tracking-[0.4em] uppercase opacity-60 flex items-center gap-4 justify-center md:justify-start">
               Neural Analysis • Protocol Level: {user.role} • Sync_ID: {user.name.split(' ')[0]}
            </p>
          </div>
        </header>

        <div className="flex flex-col sm:flex-row gap-6 w-full lg:w-auto relative z-20">
          {user.role === 'Admin' && (
            <button 
              onClick={() => setShowAdminTestsModal(true)} 
              className="flex-1 sm:flex-none px-8 py-6 glass rounded-[2.5rem] text-rose-600 dark:text-rose-500 font-black border-rose-600/20 hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-5 uppercase tracking-[0.3em] text-[10px] shadow-3xl active:scale-95 group"
            >
              <div className="w-10 h-10 rounded-full bg-rose-600/10 flex items-center justify-center text-rose-600 group-hover:bg-white/10 group-hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
              </div>
              NODE_CONFIG
            </button>
          )}
          {['Doctor', 'Admin'].includes(user.role) && (
            <button 
              onClick={() => setShowRequestModal(true)} 
              className="flex-1 sm:flex-none px-10 py-6 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] font-black transition-all shadow-4xl active:scale-[0.96] uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-5 border-b-6 border-rose-800"
            >
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </div>
              Initialize Investigation
            </button>
          )}
        </div>
      </div>

      {/* Test Catalog */}
      <div className="mb-20 relative z-10 w-full overflow-hidden">
        <div className="flex items-center gap-4 mb-10 px-2">
           <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Investigation Matrix</span>
           <div className="h-px flex-1 bg-gradient-to-r from-rose-600/30 to-transparent"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {availableTests.map(test => (
            <div key={test._id} className="glass p-8 rounded-[3rem] bg-white/60 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 hover:border-rose-600/40 transition-all group relative overflow-hidden shadow-2xl hover:-translate-y-2 duration-500">
               <div className="absolute top-0 right-0 p-6 text-[9px] font-black text-rose-600/40 uppercase tracking-widest">{test.tat || '120m'} TAT</div>
               <div className="relative z-10">
                  <div className="w-14 h-14 bg-rose-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-4xl shadow-rose-600/20 group-hover:scale-110 transition-transform duration-700 border-b-4 border-rose-800">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-1.9"/><path d="m3.1 9.6 2 2"/><path d="M5.6 5.6 8 8"/><path d="M7.3 18.2 19 6.5a4.7 4.7 0 1 1 6.7 6.7L14 24.9c-3.1 3.1-8.2 3.1-11.3 0a8 8 0 0 1 0-11.3z"/><path d="m8.3 15.2 3 3"/></svg>
                  </div>
                  <h3 className="text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tighter mb-4 leading-none">{test.name}</h3>
                  <div className="flex justify-between items-baseline pt-4 border-t border-rose-900/10">
                     <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Diagnostic Val</span>
                     <span className="text-2xl font-black text-rose-600 dark:text-rose-500 tracking-tighter tabular-nums">${test.price.toFixed(2)}</span>
                  </div>
               </div>
               <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-rose-600/5 rounded-full blur-3xl pointer-events-none group-hover:bg-rose-600/10 transition-colors"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Registry Section */}
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-10 px-2">
           <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Active Clinical Stream</span>
           <div className="h-px flex-1 bg-gradient-to-r from-rose-600/30 to-transparent"></div>
        </div>

        <div className="space-y-10">
          {records.length === 0 ? (
            <div className="glass p-32 rounded-[4rem] text-center border-2 border-dashed border-rose-900/20 bg-white/30 dark:bg-slate-950/20">
              <p className="text-slate-400 font-black uppercase tracking-[0.8em] text-xs opacity-40 italic mt-4">Registry Stream Null Sequence</p>
            </div>
          ) : (
            records.map(record => (
              <div key={record._id} className="glass p-10 md:p-12 rounded-[4rem] bg-white/70 dark:bg-slate-900/40 border-rose-200/20 dark:border-rose-900/10 hover:border-rose-600/30 transition-all group relative overflow-hidden shadow-4xl animate-in slide-in-from-bottom-8 duration-700">
                <div className={`absolute top-0 left-0 w-3 h-full transition-all duration-1000 ${record.status === 'Completed' ? 'bg-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.6)]' : 'bg-orange-500 animate-pulse'}`}></div>
                
                <div className="flex flex-col lg:flex-row justify-between lg:items-start gap-12">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-8 mb-10">
                      <h3 className="text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">{record.testName}</h3>
                      <span className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] border transition-all duration-700 ${
                        record.status === 'Completed' ? 'bg-rose-600 text-white border-rose-500 shadow-xl shadow-rose-600/20' : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20 animate-pulse'
                      }`}>
                        {record.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                      <div className="p-8 bg-black dark:bg-black/40 rounded-[2.5rem] border border-white/5 relative overflow-hidden group/meta">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/meta:opacity-20 transition-opacity">
                           <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        </div>
                        <label className="block text-[9px] font-black text-rose-500 uppercase tracking-[0.5em] mb-3">Clinical Subject</label>
                        <div className="text-white font-black uppercase tracking-tight text-3xl">{record.patient?.name}</div>
                        <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-2">{record.patient?._id?.slice(-8).toUpperCase()}</div>
                      </div>
                      <div className="p-8 bg-black dark:bg-black/40 rounded-[2.5rem] border border-white/5 relative overflow-hidden group/meta">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/meta:opacity-20 transition-opacity">
                           <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                        </div>
                        <label className="block text-[9px] font-black text-rose-500 uppercase tracking-[0.5em] mb-3">Authorized MD</label>
                        <div className="text-white font-black uppercase tracking-tight text-3xl">DR. {record.requestedBy?.name?.split(' ')[0]}</div>
                        <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-2">Neural Signature Affixed</div>
                      </div>
                    </div>

                    {record.status === 'Completed' && record.results && (
                      <div className="bg-slate-50 dark:bg-black/40 border border-rose-900/10 p-10 md:p-12 rounded-[3.5rem] relative overflow-hidden group/analysis">
                        <div className="absolute top-0 right-0 p-10 text-[11px] font-black text-rose-600/10 uppercase tracking-[1em] rotate-12 select-none group-hover/analysis:scale-125 transition-transform duration-1000">ANALYSIS</div>
                        <h4 className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] mb-6">Diagnostic Synthesis Output</h4>
                        <p className="text-slate-900 dark:text-slate-100 font-black text-2xl leading-relaxed italic pr-12 opacity-90 drop-shadow-sm tracking-tight capitalize">
                           "{record.results}"
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch lg:items-end gap-6 lg:min-w-[320px] pt-4">
                    <div className="text-left lg:text-right p-8 glass rounded-[2.5rem] border border-rose-900/10 flex-grow lg:w-full">
                      <div className="text-[10px] font-black text-rose-600 tracking-[0.4em] uppercase mb-3">ENTRY: {record._id.slice(-8).toUpperCase()}</div>
                      <div className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tighter tabular-nums">{new Date(record.createdAt).toLocaleDateString()}</div>
                      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2">TIMESTAMP: {new Date(record.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                    
                    {record.status === 'Completed' ? (
                      <button 
                        onClick={() => window.open(`/pathology-report/${record._id}`, '_blank')}
                        className="flex-1 lg:w-full py-6 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.5em] transition-all shadow-4xl active:scale-[0.95] flex items-center justify-center gap-4 border-b-6 border-rose-800"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Archive Report
                      </button>
                    ) : (['Staff', 'Admin'].includes(user.role)) && (
                      <button 
                        onClick={() => { setSelectedRecord(record); setShowResultModal(true); }}
                        className="flex-1 lg:w-full py-6 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.5em] transition-all shadow-4xl active:scale-[0.95] flex items-center justify-center gap-4 border-b-6 border-rose-800"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                        Resolve Sync
                      </button>
                    )}

                    {user.role === 'Admin' && (
                      <button 
                        onClick={() => handleDeleteRecord(record._id)}
                        className="py-4 text-rose-600 hover:bg-rose-600 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] transition-all border border-rose-600/20"
                      >
                        Permanente Purge
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Order Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-3xl flex justify-center items-center z-[500] p-6 animate-in fade-in duration-500">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 rounded-full blur-[140px]"></div>
          </div>
          <div className="glass p-14 rounded-[4.5rem] w-full max-w-2xl bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl animate-in zoom-in-95 duration-700">
            <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter mb-10 uppercase leading-none">Initialize <br /> <span className="text-rose-600">Clinical Investigation</span></h2>
            <form onSubmit={handleRequestSubmit} className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Subject Selection Node</label>
                <div className="relative">
                  <select 
                    className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer" 
                    value={requestForm.patient} 
                    onChange={(e) => setRequestForm({...requestForm, patient: e.target.value})} 
                    required
                  >
                    <option value="">Select Target Subject...</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name} • {p._id.slice(-6).toUpperCase()}</option>)}
                  </select>
                  <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Diagnostic Parameter Node</label>
                <div className="relative">
                  <select 
                    className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer" 
                    value={requestForm.testName} 
                    onChange={(e) => setRequestForm({...requestForm, testName: e.target.value})} 
                    required
                  >
                    <option value="">Select Investigation...</option>
                    {availableTests.map(t => <option key={t._id} value={t.name}>{t.name} • ${t.price}</option>)}
                  </select>
                  <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Clinical Objective Directives</label>
                <textarea className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black h-36 resize-none focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600" value={requestForm.notes} onChange={(e) => setRequestForm({...requestForm, notes: e.target.value})} placeholder="ENTRUST CLINICAL NOTES..."></textarea>
              </div>
              <div className="flex gap-6 pt-6">
                <button type="button" onClick={() => setShowRequestModal(false)} className="px-10 py-6 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-3xl font-black text-[11px] uppercase tracking-[0.5em] transition-all">Cancel</button>
                <button type="submit" className="flex-1 px-10 py-6 bg-black dark:bg-rose-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.5em] transition-all shadow-4xl shadow-rose-600/20 border-b-6 border-rose-800">Commit to Stream</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Manage Tests Modal */}
      {showAdminTestsModal && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-center z-[1000] p-6 animate-in fade-in duration-500">
          <div className="glass p-14 rounded-[4.5rem] w-full max-w-3xl bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl max-h-[90vh] overflow-y-auto custom-scrollbar animate-in zoom-in-95 duration-700">
            <div className="flex justify-between items-center mb-14">
               <div>
                  <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">Matrix <br /><span className="text-rose-600">Configurations</span></h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mt-3">Diagnostic Parametric Registry</p>
               </div>
               <button onClick={() => setShowAdminTestsModal(false)} className="w-16 h-16 flex items-center justify-center rounded-3xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-rose-600 transition-all text-4xl font-light">&times;</button>
            </div>
            
            <form onSubmit={handleAddTest} className="mb-16 p-12 bg-slate-50 dark:bg-black/60 rounded-[3.5rem] border-2 border-dashed border-rose-900/20">
              <h3 className="text-[11px] font-black text-rose-600 uppercase tracking-[0.6em] mb-10 text-center">Inject New Parameter</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Node Name</label>
                    <input type="text" className="w-full px-8 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-rose-900/40 rounded-3xl text-slate-950 dark:text-white font-black" value={newTestForm.name} onChange={(e) => setNewTestForm({...newTestForm, name: e.target.value})} required />
                </div>
                <div className="space-y-4">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Unit Valuation ($)</label>
                    <input type="number" className="w-full px-8 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-rose-900/40 rounded-3xl text-slate-950 dark:text-white font-black tabular-nums" value={newTestForm.price} onChange={(e) => setNewTestForm({...newTestForm, price: e.target.value})} required />
                </div>
                <button type="submit" className="md:col-span-2 py-6 bg-black dark:bg-rose-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.5em] shadow-4xl shadow-rose-600/20 border-b-6 border-rose-800">Sync New Node</button>
              </div>
            </form>

            <div className="space-y-6">
              <div className="flex items-center gap-4 mb-8">
                 <span className="text-[11px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.5em]">Active Registry Nodes</span>
                 <div className="h-px flex-1 bg-slate-100 dark:bg-rose-900/20"></div>
              </div>
              {availableTests.map(t => (
                <div key={t._id} className="flex justify-between items-center p-8 bg-slate-50 dark:bg-black/40 border border-rose-900/5 rounded-[2.5rem] group hover:border-rose-600/30 transition-all">
                  <div>
                    <div className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tight">{t.name}</div>
                    <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] mt-2 italic tabular-nums">$ {t.price.toFixed(2)} • {t.tat || '120m'} TAT</div>
                  </div>
                  <button onClick={() => handleDeleteTest(t._id)} className="w-12 h-12 flex items-center justify-center text-rose-400 hover:text-rose-600 hover:bg-rose-600/10 rounded-2xl transition-all text-2xl font-light">&times;</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Investigation Receipt Modal */}
      {showReceiptModal && lastOrderedRecord && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-start overflow-y-auto z-[3000] p-6 pt-24 animate-in fade-in duration-700">
          <div className="bg-white p-16 rounded-[4.5rem] w-full max-w-2xl shadow-4xl relative animate-in zoom-in-95 duration-1000 print:shadow-none print:rounded-none">
            <button onClick={() => setShowReceiptModal(false)} className="absolute top-12 right-12 w-16 h-16 flex items-center justify-center rounded-3xl bg-slate-50 text-slate-400 hover:text-rose-600 transition-all text-4xl font-light shadow-sm no-print">&times;</button>

            <div id="receipt-content">
                <div className="text-center mb-16 border-b-4 border-slate-950 pb-12">
                     <h1 className="text-4xl font-black tracking-tighter uppercase mb-2 leading-none">RADHE <span className="text-rose-600">RADHE</span></h1>
                    <div className="text-[11px] font-black uppercase tracking-[0.6em] text-slate-400 mb-8">DIAGNOSTIC_PATHOLOGY</div>
                    <div className="flex justify-center">
                       <span className="px-6 py-2 bg-slate-950 text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-full shadow-2xl">Analysis Period: 120 Minutes</span>
                    </div>
                </div>

                <div className="flex justify-between items-end mb-16 pb-10 border-b-2 border-dashed border-slate-200">
                    <div className="space-y-2">
                        <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em]">Investigation Key</div>
                        <div className="text-2xl font-black tracking-tighter tabular-nums uppercase">{lastOrderedRecord._id.slice(-10)}</div>
                    </div>
                    <div className="text-right space-y-2">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Target Subject Node</div>
                        <div className="text-2xl font-black uppercase tracking-tight">{lastOrderedRecord.patientName}</div>
                    </div>
                </div>

                <div className="space-y-10 mb-20">
                   <div className="flex justify-between items-center py-6 border-b-2 border-slate-100">
                      <span className="text-[12px] font-black text-slate-400 uppercase tracking-[0.5em]">Ordered Parameter</span>
                      <span className="text-2xl font-black uppercase text-slate-950 italic">{lastOrderedRecord.testName}</span>
                   </div>
                   <div className="flex justify-between items-center py-6 border-b-4 border-slate-950">
                      <span className="text-[12px] font-black text-rose-600 uppercase tracking-[0.5em]">Diagnostic Valuation</span>
                      <span className="text-5xl font-black tracking-tighter text-slate-950 tabular-nums drop-shadow-xl italic">${lastOrderedRecord.price?.toFixed(2)}</span>
                   </div>
                </div>

                <div className="p-10 bg-slate-50 rounded-[3rem] text-center mb-16 border-2 border-dashed border-slate-200">
                   <p className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-500 leading-relaxed max-w-sm mx-auto">
                     NOTICE: FULL ANALYSIS OUTPUT SYNCHRONIZATION ESTIMATED WITHIN 120 CLINICAL MINUTES.
                   </p>
                </div>

                <button onClick={() => window.print()} className="w-full py-8 bg-black text-white rounded-[3rem] font-black text-[13px] uppercase tracking-[0.5em] shadow-4xl hover:bg-rose-600 transition-all border-b-8 border-slate-800 no-print">Archive Receipt</button>
            </div>
          </div>
        </div>
      )}

      {/* Result Upload Modal */}
      {showResultModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-3xl flex justify-center items-center z-[500] p-6 animate-in fade-in duration-500">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 rounded-full blur-[140px]"></div>
          </div>
          <div className="glass p-14 rounded-[4.5rem] w-full max-w-2xl bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl animate-in zoom-in-95 duration-700">
            <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter mb-10 uppercase text-center leading-none">Resolve <br /><span className="text-rose-600">Investigation Alpha</span></h2>
            <form onSubmit={handleResultSubmit} className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Clinical Finding Matrix</label>
                <textarea className="w-full px-8 py-8 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-[3rem] text-slate-950 dark:text-white font-black h-56 resize-none focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 uppercase text-xl placeholder:opacity-20" value={resultForm.results} onChange={(e) => setResultForm({...resultForm, results: e.target.value})} required placeholder="INPUT ANALYTICAL DATA NODES..."></textarea>
              </div>
              <div className="flex gap-6 pt-6">
                <button type="button" onClick={() => setShowResultModal(false)} className="px-10 py-6 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-3xl font-black text-[11px] uppercase tracking-[0.5em] transition-all">Cancel</button>
                <button type="submit" className="flex-1 px-10 py-6 bg-black dark:bg-rose-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.5em] transition-all shadow-4xl shadow-rose-600/20 border-b-6 border-rose-800">Resolve Analytical Flux</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabDashboard;
