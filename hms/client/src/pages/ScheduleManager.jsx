import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import { useNavigate } from 'react-router-dom';

const ScheduleManager = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    specialization: user.specialization || '',
    department: user.department || '',
    availability: user.availability || []
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const handleDayToggle = (day) => {
    const updated = formData.availability.includes(day)
      ? formData.availability.filter(d => d !== day)
      : [...formData.availability, day];
    setFormData({ ...formData, availability: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.put(`/staff/${user._id}`, formData);
      alert('Professional profile synchronized successfully.');
      navigate('/doctor-dashboard');
    } catch (err) {
      alert('Failed to synchronize professional node.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center py-20 px-6 relative animate-in fade-in duration-1000 scanline overflow-hidden">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
      </div>

      <div className="glass-2 p-14 md:p-16 rounded-[4.5rem] w-full max-w-2xl bg-white/80 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl animate-in zoom-in-95 duration-700 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-3 bg-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.4)]"></div>
        
        <div className="mb-14 relative">
          <div className="absolute -top-14 -right-14 w-40 h-40 bg-rose-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="inline-flex items-center gap-4 mb-4">
             <div className="w-10 h-1 bg-rose-600 rounded-full"></div>
             <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em]">Clinical Credentialing</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
            Professional <span className="text-rose-600 text-6xl">Profile</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.3em] uppercase opacity-60">Calibrate Specialization Matrix & Availability Streams</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-12 relative">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] ml-2">Clinical Specialization Node</label>
            <input 
              type="text" 
              className="w-full px-8 py-6 border border-slate-200 dark:border-rose-900/30 rounded-3xl bg-white/50 dark:bg-black/40 text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 dark:focus:border-rose-500 font-black placeholder:opacity-30 uppercase tracking-tight text-lg" 
              value={formData.specialization} 
              onChange={(e) => setFormData({...formData, specialization: e.target.value})}
              placeholder="e.g. CRITICAL_CARE_CARDIOLOGY"
              required 
            />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] ml-2">Institutional Sector Assignment</label>
            <input 
              type="text" 
              className="w-full px-8 py-6 border border-slate-200 dark:border-rose-900/30 rounded-3xl bg-white/50 dark:bg-black/40 text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 dark:focus:border-rose-500 font-black placeholder:opacity-30 uppercase tracking-tight text-lg" 
              value={formData.department} 
              onChange={(e) => setFormData({...formData, department: e.target.value})}
              placeholder="e.g. EMERGENCY_OPERATIONS"
              required 
            />
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-4 mb-2">
               <label className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em] ml-2">Availability Stream Registry</label>
               <div className="h-px flex-1 bg-rose-600/10"></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {days.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayToggle(day)}
                  className={`px-4 py-5 rounded-2xl border font-black text-[9px] uppercase tracking-[0.3em] transition-all duration-500 ${
                    formData.availability.includes(day) 
                    ? 'bg-rose-600 border-rose-500 text-white shadow-4xl shadow-rose-600/30 scale-105 glow-rose z-10' 
                    : 'bg-white/50 dark:bg-black/20 border-slate-200 dark:border-rose-900/10 text-slate-400 dark:text-rose-900 hover:border-rose-600/40 hover:text-rose-600'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full py-8 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3rem] font-black text-[12px] uppercase tracking-[0.5em] transition-all shadow-4xl active:scale-[0.98] disabled:opacity-50 mt-10 flex items-center justify-center gap-6 border-b-8 border-rose-800"
          >
            {loading ? (
              <>
                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                SYNCHRONIZING...
              </>
            ) : (
              <>
                Confirm Node Changes
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ScheduleManager;
