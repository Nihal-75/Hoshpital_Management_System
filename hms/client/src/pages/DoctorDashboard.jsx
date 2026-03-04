import { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import doctorIcon from '../assets/roles/doctor.png';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noticeModal, setNoticeModal] = useState({ show: false, patientId: '', text: '' });

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await API.get('/appointments');
        setAppointments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const handleAttend = async (id) => {
    try {
      await API.put(`/appointments/${id}/attend`);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, attended: true, status: 'Completed' } : a));
    } catch (err) {
      alert('Error finalizing encounter session');
    }
  };

  const handleSendNotice = async () => {
    if (!noticeModal.text) return;
    try {
      await API.post(`/patients/${noticeModal.patientId}/notices`, { text: noticeModal.text });
      setNoticeModal({ show: false, patientId: '', text: '' });
      alert('Clinical notice neutralized to patient feed');
    } catch (err) {
      alert('Network error during notice transmission');
    }
  };

  if (loading) return <div style={{ padding: '2.5rem' }}>Loading schedule...</div>;

  return (
    <div className="py-10 md:py-14 px-4 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in slide-in-from-top-4 duration-700 scanline">
      <header className="mb-14 md:mb-20 relative flex flex-col md:flex-row items-center gap-10">
        <div className="relative group shrink-0">
          <div className="absolute inset-0 bg-rose-600/20 rounded-full blur-2xl group-hover:bg-rose-600/40 transition-all duration-700"></div>
          <img src={doctorIcon} alt="Doctor" className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-3xl border-2 border-white/10 relative z-10 shadow-2xl" />
        </div>
        <div>
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px]"></div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase flex items-center gap-4">
            <span className="p-3 bg-black dark:bg-rose-600 text-white rounded-3xl shadow-2xl skew-x-[-12deg]">DX</span>
            Physician <span className="text-rose-600 dark:text-rose-500">Terminal</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg font-bold tracking-[0.3em] uppercase opacity-70 border-l-4 border-rose-600 pl-4">Digital Diagnostic Console • Dr. {user.name} Authority • Session Active</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 items-start">
        {/* Appointments List */}
        <section className="lg:col-span-12 xl:col-span-8 space-y-8 md:space-y-10 order-2 xl:order-1">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Clinical Schedule</h2>
            <span className="hidden sm:inline-block bg-rose-500/10 text-rose-600 dark:text-rose-400 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] border border-rose-500/20 shadow-lg glow-rose">Live Queue Sync</span>
          </div>
          <div className="space-y-5 md:space-y-6">
            {appointments.length === 0 ? (
              <div className="glass-2 p-16 md:p-24 rounded-[3.5rem] md:rounded-[4.5rem] text-center bg-white/40 dark:bg-white/5 border-slate-200/30 dark:border-white/5 shadow-inner">
                <p className="text-slate-400 dark:text-slate-600 font-extrabold text-sm md:text-xl uppercase tracking-[0.4em] opacity-40 italic">Registry Queue: Empty</p>
              </div>
            ) : (
              appointments.map(appt => (
                <div key={appt._id} className="glass-2 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/60 dark:bg-white/5 border-slate-200/30 dark:border-white/5 hover:shadow-2xl hover:shadow-rose-500/10 transition-all flex flex-col md:flex-row justify-between items-center group relative overflow-hidden animate-in fade-in slide-in-from-left-4 duration-500">
                  <div className="absolute top-0 left-0 w-2.5 h-full bg-slate-200 dark:bg-white/10 group-hover:bg-rose-600 dark:group-hover:bg-rose-500 transition-all duration-500"></div>
                  <div className="mb-8 md:mb-0 relative z-10 w-full md:w-auto text-center md:text-left">
                    <div className="text-2xl md:text-3xl font-black text-slate-950 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-500 transition-colors mb-3 uppercase tracking-tighter tabular-nums">{appt.patient?.name}</div>
                    <div className="text-slate-500 dark:text-slate-400 text-[10px] font-black tracking-widest flex flex-wrap justify-center md:justify-start items-center gap-4 uppercase">
                      <span className="bg-black dark:bg-rose-950/30 text-white dark:text-rose-200 px-3 py-1 rounded-lg text-[9px] border border-white/10">Protocol</span>
                      {appt.reason}
                    </div>
                  </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6 relative z-10 w-full md:w-auto">
                     {!appt.attended && (
                       <button 
                         onClick={() => handleAttend(appt._id)}
                         className="w-full sm:w-auto px-6 py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all shadow-lg glow-rose"
                       >
                         Fulfill Encounter
                       </button>
                     )}
                     <button 
                       onClick={() => setNoticeModal({ show: true, patientId: appt.patient?._id, text: '' })}
                       className="w-full sm:w-auto px-6 py-4 bg-slate-800 hover:bg-black text-white rounded-2xl text-[9px] font-black uppercase tracking-widest border border-white/10"
                     >
                       Post Notice
                     </button>
                     <Link 
                       to={`/patients/${appt.patient?._id}`} 
                       className="w-full sm:w-auto px-10 py-5 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-[0_20px_40px_-5px_rgba(225,29,72,0.3)] active:scale-[0.98] group-hover:translate-x-2 flex justify-center"
                     >
                       Diagnose Profile
                     </Link>
                   </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Professional Profile Summary */}
        <aside className="lg:col-span-12 xl:col-span-4 space-y-10 md:space-y-12 order-1 xl:order-2 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="glass-2 bg-black dark:bg-white/5 p-10 md:p-12 rounded-[3.5rem] md:rounded-[4.5rem] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.5)] relative overflow-hidden border border-white/5">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-rose-600/10 dark:bg-rose-500/10 rounded-full blur-3xl"></div>
            <h3 className="text-white text-xl md:text-2xl font-black mb-10 md:mb-12 relative z-10 border-b border-white/10 pb-6 md:pb-8 uppercase tracking-[0.3em] opacity-80">Telemetry Node</h3>
            <div className="space-y-8 md:space-y-10 relative z-10">
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
                <label className="block text-[10px] text-rose-200 dark:text-rose-400 font-black uppercase tracking-[0.4em] mb-3">Focus Objective</label>
                <div className="text-white font-black text-2xl md:text-3xl tracking-tighter">{user.specialization || 'Clinical Generalist'}</div>
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
                <label className="block text-[10px] text-rose-200 dark:text-rose-400 font-black uppercase tracking-[0.4em] mb-3">Registry Division</label>
                <div className="text-white font-black text-2xl md:text-3xl tracking-tighter">{user.department || 'Clinical Operations'}</div>
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
                <label className="block text-[10px] text-rose-200 dark:text-rose-400 font-black uppercase tracking-[0.4em] mb-4">Availability Matrix</label>
                <div className="flex flex-wrap gap-3">
                  {(user.availability || []).length > 0 ? (
                    (user.availability || []).map(day => (
                      <span key={day} className="bg-white/10 dark:bg-rose-500/20 text-white px-4 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest border border-white/10 dark:border-rose-500/30 backdrop-blur-xl">
                        {day}
                      </span>
                    ))
                  ) : (
                    <span className="text-rose-100/40 text-[10px] italic font-bold uppercase tracking-widest">Registry queue unavailable</span>
                  )}
                </div>
              </div>
              <Link 
                to="/manage-schedule" 
                className="block w-full text-center py-5 bg-rose-600 hover:bg-rose-500 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.4em] transition-all shadow-2xl active:scale-[0.98] mt-10 border border-transparent dark:border-white/10"
              >
                Modify Schedule Lattice
              </Link>
            </div>
          </div>
          
          <div className="glass-2 p-10 md:p-12 rounded-[3.5rem] md:rounded-[4.5rem] bg-white/40 dark:bg-white/5 border-slate-200/30 dark:border-white/5 shadow-2xl">
             <h4 className="text-slate-950 dark:text-white font-black text-[11px] uppercase tracking-[0.4em] mb-10 opacity-60">System Throughput</h4>
             <div className="grid grid-cols-2 gap-6 md:gap-8">
                <div className="bg-slate-50 dark:bg-black p-6 md:p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-inner group transition-all hover:bg-rose-500/5">
                   <div className="text-rose-600 dark:text-rose-500 font-black text-4xl md:text-5xl tracking-tighter group-hover:scale-110 transition-transform origin-left tabular-nums glow-rose">{appointments.length}</div>
                   <div className="text-[9px] md:text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-2">Daily Load</div>
                </div>
                <div className="bg-slate-50 dark:bg-black p-6 md:p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-inner group transition-all hover:bg-rose-500/5">
                   <div className="text-rose-700 dark:text-rose-400 font-black text-4xl md:text-5xl tracking-tighter group-hover:scale-110 transition-transform origin-left tabular-nums">4.9</div>
                   <div className="text-[9px] md:text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-2">Subject Rating</div>
                </div>
             </div>
          </div>
        </aside>
      </div>

      {/* Clinical Notice Modal */}
      {noticeModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/40 animate-in fade-in duration-300">
          <div className="glass-2 bg-white dark:bg-black/90 w-full max-w-lg p-10 rounded-[3.5rem] border border-white/5 shadow-3xl transform animate-in zoom-in-95 duration-300">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-8">Neutralize <span className="text-rose-600">Notice</span></h2>
            <textarea 
              className="w-full h-40 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 text-slate-900 dark:text-white font-bold outline-none focus:ring-4 focus:ring-rose-500/10 transition-all placeholder:text-slate-400"
              placeholder="Enter clinical directive or institutional update..."
              value={noticeModal.text}
              onChange={(e) => setNoticeModal(prev => ({ ...prev, text: e.target.value }))}
            ></textarea>
            <div className="flex gap-4 mt-8">
              <button 
                onClick={() => setNoticeModal({ show: false, patientId: '', text: '' })}
                className="flex-1 py-5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-3xl text-[10px] font-black uppercase tracking-widest"
              >
                Abort
              </button>
              <button 
                onClick={handleSendNotice}
                className="flex-1 py-5 bg-rose-600 hover:bg-rose-500 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rose-500/20"
              >
                Broadcast
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
