import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import patientIcon from '../assets/roles/patient.png';

const PatientList = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    try {
      const { data } = await API.get('/patients');
      setPatients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('CRITICAL: PURGE SUBJECT NODE? ALL CLINICAL TRACES WILL BE PERMANENTLY DELETED.')) {
      try {
        await API.delete(`/patients/${id}`);
        fetchPatients();
      } catch (err) {
        alert(err.response?.data?.message || 'Purge protocol failure');
      }
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Subject Registry...
    </div>
  );

  return (
    <div className="py-14 px-4 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 -right-20 w-[600px] h-[600px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute bottom-1/4 -left-20 w-[600px] h-[600px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-10">
        <header className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <img src={patientIcon} alt="Subject Control" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[3rem] border-2 border-white/10 relative z-10 shadow-4xl bg-black" />
          </div>
          <div className="text-center md:text-left">
            <div className="absolute -top-16 -left-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Institutional Subject Records</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Subject <span className="text-rose-600">Registry</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.4em] uppercase opacity-50 flex items-center justify-center md:justify-start gap-4 italic">
               Access Authorization: {user.role} • Registry Health: UNIFIED • Archive Lock: SECURE
            </p>
          </div>
        </header>

        <Link to="/register-patient" className="px-10 py-7 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3rem] font-black text-[12px] uppercase tracking-[0.5em] transition-all shadow-4xl active:scale-[0.98] flex items-center gap-6 group border-b-8 border-rose-800">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group-hover:rotate-90 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          </div>
          Register Subject
        </Link>
      </div>

      <div className="glass-2 rounded-[4rem] overflow-hidden bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative z-10 mb-10 overflow-x-auto transition-all hover:border-rose-600/30">
        <table className="w-full text-left min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/20">
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Identity Token</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Bio-Analysis</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Communication Link</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Hematology Node</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-right">Operations Terminal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-rose-900/10">
            {patients.length === 0 ? (
               <tr>
               <td colSpan="5" className="px-10 py-56 text-center">
                 <div className="flex flex-col items-center gap-8">
                    <span className="text-8xl opacity-10 grayscale text-rose-600">👥</span>
                    <p className="italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Registry is void of active subject nodes.</p>
                 </div>
               </td>
             </tr>
            ) : (
              patients.map((patient) => (
                <tr key={patient._id} className="hover:bg-rose-600/[0.04] transition-all group">
                  <td className="px-12 py-10">
                    <div className="text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tighter group-hover:translate-x-2 transition-transform duration-500">{patient.name}</div>
                    <div className="text-[10px] text-slate-400 dark:text-rose-500 font-black uppercase tracking-[0.5em] opacity-60 font-mono mt-1 italic">HEX ID: {patient._id.slice(-8).toUpperCase()}</div>
                  </td>
                  <td className="px-12 py-10">
                    <div className="flex gap-4">
                      <span className="bg-slate-100 dark:bg-black/60 text-slate-500 dark:text-rose-500 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] border border-slate-200 dark:border-rose-900/40 shadow-sm">{patient.age} Y/O</span>
                      <span className="bg-slate-100 dark:bg-black/60 text-slate-500 dark:text-rose-500 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] border border-slate-200 dark:border-rose-900/40 shadow-sm">{patient.gender.toUpperCase()}</span>
                    </div>
                  </td>
                  <td className="px-12 py-10">
                    <div className="text-base font-black text-slate-800 dark:text-slate-200 uppercase tracking-[0.2em] tabular-nums">{patient.contact}</div>
                  </td>
                  <td className="px-12 py-10">
                    <span className="inline-block bg-rose-600 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-2xl shadow-rose-600/30 border border-rose-500">
                      {patient.bloodGroup || 'UNK'} ADM
                    </span>
                  </td>
                  <td className="px-12 py-10 text-right">
                    <div className="flex gap-6 justify-end items-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                      <Link 
                        to={`/patients/${patient._id}`} 
                        className="px-8 py-3.5 bg-white dark:bg-rose-600 text-rose-600 dark:text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.4em] hover:bg-rose-700 transition-all shadow-4xl active:scale-95 border border-slate-200 dark:border-rose-900/30"
                      >
                        Inspect Node
                      </Link>
                      {user.role === 'Admin' && (
                          <button 
                              onClick={() => handleDelete(patient._id)}
                              className="w-12 h-12 bg-black dark:bg-slate-900 text-slate-300 hover:bg-rose-600 hover:text-white rounded-2xl flex items-center justify-center transition-all group/del border border-white/5 shadow-2xl"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover/del:scale-110 transition-transform"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientList;
