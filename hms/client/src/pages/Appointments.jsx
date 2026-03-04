import { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import doctorIcon from '../assets/roles/doctor.png';
import patientIcon from '../assets/roles/patient.png';
import staffIcon from '../assets/roles/staff.png';

const roleIcons = {
  Admin: staffIcon,
  Doctor: doctorIcon,
  Staff: staffIcon,
  Patient: patientIcon
};

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  
  const [bookingForm, setBookingForm] = useState({
    patient: '',
    doctor: '',
    date: '',
    timeSlot: '',
    reason: ''
  });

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

  const fetchDataForBooking = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        API.get('/patients'),
        API.get('/appointments/doctors')
      ]);
      setPatients(patientsRes.data);
      setDoctors(doctorsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    if (user.role !== 'Doctor' && user.role !== 'Patient') fetchDataForBooking();
  }, []);

  const handleDocDateChange = async (e) => {
    const { name, value } = e.target;
    const update = { ...bookingForm, [name]: value };
    setBookingForm(update);
    
    if (update.doctor && update.date) {
      try {
        const { data } = await API.get('/appointments/check-availability', {
          params: { doctor: update.doctor, date: update.date }
        });
        setAvailableSlots(data);
      } catch (err) {
        setAvailableSlots([]);
      }
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/appointments', bookingForm);
      setShowBooking(false);
      setBookingForm({ patient: '', doctor: '', date: '', timeSlot: '', reason: '' });
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('CRITICAL: TERMINATE CLINICAL APPOINTMENT? SESSION REVOCATION IS FINAL.')) {
      try {
        await API.put(`/appointments/${id}/cancel`);
        fetchAppointments();
      } catch (err) {
        alert('Failed to cancel session');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('CRITICAL: SECURE SCHEDULE PURGE. PROCEED?')) return;
    try {
      await API.delete(`/appointments/${id}`);
      fetchAppointments();
    } catch (err) {
      alert('Internal authorization failure or network latency');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Scheduler Matrix...
    </div>
  );

  return (
    <div className="py-14 px-4 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/3 -left-20 w-[600px] h-[600px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-2/3 -right-20 w-[600px] h-[600px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-10">
        <header className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <img src={roleIcons[user.role]} alt="Scheduler Authority" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[3rem] border-2 border-white/10 relative z-10 shadow-4xl bg-black" />
          </div>
          <div className="text-center md:text-left">
            <div className="absolute -top-20 -left-20 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Clinical Operational Flux</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Clinical <span className="text-rose-600">Scheduler</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.4em] uppercase opacity-50 flex items-center justify-center md:justify-start gap-4 italic leading-relaxed">
               Sector: {user.role} Authority • Registry Link: ACTIVE • System Latency: NOMINAL
            </p>
          </div>
        </header>

        {user.role !== 'Doctor' && (
          <button 
            onClick={() => { setShowBooking(true); fetchDataForBooking(); }} 
            className="px-10 py-7 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3.5rem] font-black text-[12px] uppercase tracking-[0.5em] transition-all shadow-4xl active:scale-[0.98] flex items-center gap-6 group border-b-8 border-rose-800"
          >
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group-hover:rotate-90 transition-transform">
               <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            </div>
            Book Appointment
          </button>
        )}
      </div>

      {/* Scheduler Terminal */}
      <div className="glass-2 rounded-[4rem] overflow-hidden bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative z-10 mb-10 overflow-x-auto transition-all hover:border-rose-600/30">
        <table className="w-full text-left min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/20">
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Subject Identity Node</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Physician Auth Vector</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Temporal Calibration</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-center">Lifecycle State</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-right">Operations Terminal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-rose-900/10">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-10 py-56 text-center">
                  <div className="flex flex-col items-center gap-8">
                     <span className="text-8xl opacity-10 grayscale">📅</span>
                     <p className="italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Scheduler is void of active sessions.</p>
                  </div>
                </td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt._id} className="hover:bg-rose-600/[0.04] transition-all group">
                  <td className="px-12 py-10">
                    <div className="font-black text-slate-950 dark:text-white uppercase tracking-tighter text-2xl group-hover:translate-x-2 transition-transform duration-500">{appt.patient?.name}</div>
                    <div className="text-[10px] text-slate-400 dark:text-rose-500 font-black uppercase tracking-[0.5em] opacity-60 font-mono mt-1 italic">HEX ID: {appt.patient?._id?.slice(-8).toUpperCase()}</div>
                  </td>
                  <td className="px-12 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-rose-600/10 flex items-center justify-center text-[10px] font-black text-rose-600 border border-rose-500/20 uppercase shadow-lg">MD</div>
                      <span className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight text-lg">Dr. {appt.doctor?.name}</span>
                    </div>
                  </td>
                  <td className="px-12 py-10">
                    <div className="font-black text-slate-950 dark:text-white tracking-[0.2em] text-base tabular-nums mb-1 uppercase">{new Date(appt.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                    <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] px-4 py-2 bg-rose-500/10 rounded-xl border border-rose-500/20 inline-flex items-center gap-2 group-hover:scale-105 transition-transform">
                       <div className="w-1.5 h-1.5 rounded-full bg-rose-600"></div>
                       {appt.timeSlot}
                    </div>
                  </td>
                  <td className="px-12 py-10 text-center">
                    <span className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] border shadow-2xl transition-all duration-700 ${
                      appt.status === 'Scheduled' ? 'bg-rose-600 text-white border-rose-500 shadow-rose-600/30' : 
                      appt.status === 'Cancelled' ? 'bg-black text-slate-500 border-slate-800' : 
                      'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-rose-900/10'
                    }`}>
                      {appt.status === 'Scheduled' ? 'Auth_active' : appt.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-12 py-10 text-right">
                    <div className="flex gap-6 justify-end items-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                      {appt.status === 'Scheduled' && (
                        <button 
                          onClick={() => handleCancel(appt._id)} 
                          className="px-6 py-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-500 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-xl active:scale-95 border border-rose-100 dark:border-rose-900/30 font-black text-[10px] uppercase tracking-widest gap-2"
                          title="Revoke Session"
                        >
                          Revoke
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="scale-75"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                      )}
                      {user.role === 'Admin' && (
                        <button 
                          onClick={() => handleDelete(appt._id)} 
                          className="w-12 h-12 bg-black dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-xl active:scale-95 border border-white/5"
                          title="Purge Node"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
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

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-center z-[110] p-6 animate-in fade-in duration-500">
           <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
           </div>
           
           <div className="glass-2 p-14 rounded-[4.5rem] w-full max-w-xl relative overflow-hidden bg-white/80 dark:bg-slate-950/60 border-rose-500/20 shadow-4xl animate-in zoom-in-95 duration-500">
              <div className="flex justify-between items-center mb-14">
                <div>
                  <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase mb-2">New <span className="text-rose-600">Session</span></h2>
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] italic">Institutional Schedule Authorization</p>
                </div>
                <button 
                   onClick={() => setShowBooking(false)} 
                   className="w-16 h-16 flex items-center justify-center rounded-3xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-rose-600 transition-all text-4xl font-light border border-slate-200 dark:border-rose-900/30 hover:rotate-90 duration-500"
                >
                    &times;
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-10">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Target Subject Entity</label>
                  <div className="relative group">
                    <select 
                      className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer text-lg tracking-tight" 
                      value={bookingForm.patient} 
                      onChange={(e) => setBookingForm({...bookingForm, patient: e.target.value})} 
                      required
                    >
                      <option value="">Select Target Subject...</option>
                      {patients.map(p => <option key={p._id} value={p._id}>{p.name.toUpperCase()}</option>)}
                    </select>
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Physician Auth</label>
                    <div className="relative">
                      <select 
                        className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer text-base" 
                        name="doctor" 
                        value={bookingForm.doctor} 
                        onChange={handleDocDateChange} 
                        required
                      >
                        <option value="">Select MD...</option>
                        {doctors.map(d => <option key={d._id} value={d._id}>DR. {d.name.toUpperCase()}</option>)}
                      </select>
                      <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Temporal Date</label>
                    <input 
                      type="date" 
                      name="date" 
                      className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 text-lg tabular-nums" 
                      value={bookingForm.date} 
                      onChange={handleDocDateChange} 
                      required 
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Available Chrono Slots</label>
                  <div className="relative">
                    <select 
                      className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer disabled:opacity-40 text-lg tracking-widest" 
                      value={bookingForm.timeSlot} 
                      onChange={(e) => setBookingForm({...bookingForm, timeSlot: e.target.value})} 
                      required 
                      disabled={availableSlots.length === 0}
                    >
                      <option value="">{availableSlots.length ? 'Secure Time Slot...' : 'No Temporal Availability'}</option>
                      {availableSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Clinical Directive</label>
                  <input 
                    type="text" 
                    className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 text-lg tracking-tight placeholder:opacity-20 uppercase" 
                    value={bookingForm.reason} 
                    onChange={(e) => setBookingForm({...bookingForm, reason: e.target.value})} 
                    required 
                    placeholder="e.g. DIAGNOSTIC_FLUX_ANALYSIS" 
                  />
                </div>

                <button type="submit" className="w-full py-8 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3.5rem] font-black text-[14px] uppercase tracking-[0.7em] transition-all shadow-4xl shadow-rose-600/50 active:scale-[0.98] mt-8 border-b-8 border-rose-800">
                    Authorize Schedule
                </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
