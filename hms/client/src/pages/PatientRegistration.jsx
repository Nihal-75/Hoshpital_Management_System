import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const PatientRegistration = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    contact: '',
    address: '',
    bloodGroup: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await API.post('/patients', formData);
      navigate('/patients');
    } catch (err) {
      setError(err.response?.data?.message || 'Incomplete registration schema.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-20 px-4 md:px-10 flex justify-center bg-white dark:bg-black transition-colors duration-500 animate-in fade-in duration-1000 relative overflow-hidden scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-rose-500/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="glass-2 p-10 md:p-20 rounded-[5rem] w-full max-w-3xl bg-white/70 dark:bg-slate-950/50 border-rose-600/20 shadow-4xl animate-in zoom-in-95 duration-700 relative overflow-hidden transition-all hover:border-rose-600/30">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-[120px] -mr-32 -mt-32"></div>
        
        <div className="mb-20 relative">
          <div className="flex items-center gap-4 mb-8">
             <div className="w-16 h-1.5 bg-rose-600 rounded-full shadow-[0_0_15px_rgba(225,29,72,0.6)]"></div>
             <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] italic">Registry Inception Unit</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-6 uppercase leading-none">Subject <br /><span className="text-rose-600">Onboarding</span></h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg font-bold tracking-tight border-l-4 border-rose-600 pl-8 leading-relaxed italic">Entry protocol for institutional subject registry node integration.</p>
        </div>

        {error && (
          <div className="bg-rose-600 text-white p-8 rounded-3xl text-[11px] font-black mb-14 text-center uppercase tracking-[0.4em] shadow-4xl animate-in slide-in-from-top-6 border-b-8 border-rose-800">
             SCHEMA_ERROR_DETECTION: {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Identity Token (Name)</label>
              <input
                type="text"
                name="name"
                className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 placeholder:opacity-20 shadow-inner text-lg uppercase tracking-tight"
                placeholder="Subject Full Name"
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Temporal Age</label>
              <input
                type="number"
                name="age"
                className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 placeholder:opacity-20 shadow-inner text-xl tabular-nums"
                placeholder="24"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Bio-Protocol (Gender)</label>
              <div className="relative">
                <select 
                  name="gender" 
                  className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black appearance-none cursor-pointer focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 shadow-inner text-lg tracking-widest"
                  onChange={handleChange} 
                  required
                >
                  <option value="">Select Mode...</option>
                  <option value="Male">M_NODE</option>
                  <option value="Female">F_NODE</option>
                  <option value="Other">X_NODE</option>
                </select>
                <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Hematology Sync</label>
              <div className="relative">
                <select 
                  name="bloodGroup" 
                  className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black appearance-none cursor-pointer focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 shadow-inner text-lg tracking-widest"
                  onChange={handleChange}
                >
                  <option value="">Select Type...</option>
                  <option value="A+">A+ SECURE</option>
                  <option value="A-">A- SECURE</option>
                  <option value="B+">B+ SECURE</option>
                  <option value="B-">B- SECURE</option>
                  <option value="AB+">AB+ SECURE</option>
                  <option value="AB-">AB- SECURE</option>
                  <option value="O+">O+ SECURE</option>
                  <option value="O-">O- SECURE</option>
                </select>
                <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Communication Link Vector</label>
            <input
              type="text"
              name="contact"
              className="w-full px-8 py-6 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 placeholder:opacity-20 shadow-inner text-lg tracking-[0.2em] tabular-nums"
              placeholder="+91 Matrix ID"
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-3">Geospatial Coordinates</label>
            <textarea
              name="address"
              className="w-full px-8 py-8 bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-[3rem] text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 min-h-[180px] resize-none placeholder:opacity-20 leading-relaxed shadow-inner text-lg italic tracking-tight"
              placeholder="Habitation data ingestion..."
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <button 
            type="submit" 
            className="w-full py-10 px-10 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[4rem] font-black text-[14px] uppercase tracking-[0.6em] transition-all shadow-4xl shadow-rose-600/50 active:scale-[0.98] disabled:opacity-70 mt-4 flex items-center justify-center gap-8 group border-b-8 border-rose-800"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                Initializing Registry Node...
              </>
            ) : (
              <>
                Commit Registration
                <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center group-hover:rotate-90 transition-all duration-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PatientRegistration;
