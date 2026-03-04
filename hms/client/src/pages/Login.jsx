import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [step, setStep] = useState(1); // 1: Role Selection, 2: Credentials
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { 
      id: 'Admin', 
      title: 'Administrator', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>,
      desc: 'Institutional oversight & secure node maintenance',
      color: 'bg-black'
    },
    { 
      id: 'Doctor', 
      title: 'Physician Portal', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/><path d="M5 12h14"/></svg>,
      desc: 'Clinical synchronization & analytical records',
      color: 'bg-rose-600'
    },
    { 
      id: 'Patient', 
      title: 'Patient Portal', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
      desc: 'Personal health matrix & scheduling flux',
      color: 'bg-rose-700'
    },
    { 
      id: 'Staff', 
      title: 'Medical Staff', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M17 3.13a4 4 0 0 1 0 7.75"/></svg>,
      desc: 'Operational support & procurement logistics',
      color: 'bg-slate-900'
    }
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep(2);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const role = userInfo?.role;
      
      if (role === 'Doctor') {
        navigate('/doctor-dashboard');
      } else if (role === 'Lab' || role === 'Pathology') {
        navigate('/lab');
      } else if (role === 'Pharmacy') {
        navigate('/pharmacy');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Portal Access Refused:', err);
      setError(err.response?.data?.message || 'Authentication sequence failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-black transition-colors duration-500 relative overflow-hidden">
      {/* Rose-Noir Kinetic Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] dark:opacity-[0.07] pointer-events-none skew-y-12 bg-[radial-gradient(#e11d48_1px,transparent_1px)] [background-size:40px_40px]"></div>
        <div className="absolute -bottom-40 -right-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="text-center mb-16 md:mb-24 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="inline-flex items-center gap-4 mb-8">
             <div className="w-16 h-1 bg-rose-600 rounded-full"></div>
             <span className="text-[12px] font-black text-rose-600 uppercase tracking-[0.8em]">Elite Rebranding rollout</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-6 uppercase leading-none">
            RADHE <span className="text-rose-600">RADHE</span> <br /> 
            <span className="text-stroke text-transparent dark:text-white">HOSHPITAL</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.4em] opacity-60">GIDA, Gorakhpur • Institutional Access Gateway 1.0.4</p>
        </div>

        {step === 1 ? (
          <div className="animate-in fade-in zoom-in-95 duration-700">
            <h2 className="text-[11px] font-black text-center text-slate-400 dark:text-slate-500 mb-14 tracking-[0.6em] uppercase flex items-center justify-center gap-6">
              <span className="w-8 h-px bg-slate-200 dark:bg-rose-900/30"></span>
              Select Professional Node
              <span className="w-8 h-px bg-slate-200 dark:bg-rose-900/30"></span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleRoleSelect(role)}
                  className="glass p-10 rounded-[4rem] bg-white/70 dark:bg-slate-900/30 border-rose-200/20 dark:border-rose-800/10 shadow-4xl group hover:-translate-y-4 hover:bg-white dark:hover:bg-slate-900/60 transition-all duration-700 text-left flex flex-col h-full active:scale-95"
                >
                  <div className={`w-20 h-20 ${role.color} text-white rounded-[2.5rem] flex items-center justify-center mb-8 shadow-3xl shadow-rose-600/20 group-hover:scale-110 transition-all duration-500 border-b-4 border-white/10`}>
                    {role.icon}
                  </div>
                  <h3 className="text-3xl font-black text-slate-950 dark:text-white mb-4 tracking-tighter uppercase">{role.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-extrabold leading-relaxed mb-10 italic">"{role.desc}"</p>
                  <div className="mt-auto flex items-center gap-3 text-rose-600 font-black text-[10px] uppercase tracking-[0.4em] opacity-40 group-hover:opacity-100 transition-opacity">
                    Initialize
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-2 transition-transform"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-[500px] mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="glass p-12 rounded-[4.5rem] bg-white dark:bg-slate-900/50 border-rose-600/20 shadow-4xl relative overflow-hidden">
               <div className="absolute -top-24 -right-24 w-60 h-60 bg-rose-600/10 rounded-full blur-[100px]"></div>
              
              <button 
                onClick={() => setStep(1)}
                className="absolute top-10 left-10 w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-black/40 text-slate-400 hover:text-rose-600 transition-all border border-slate-200 dark:border-rose-900/30 z-20 group"
                title="Back to role selection"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform"><path d="m15 18-6-6 6-6"/></svg>
              </button>

              <div className="text-center mt-10 mb-14">
                <div className={`inline-flex p-6 ${selectedRole?.color} text-white rounded-[2rem] shadow-3xl mb-10 scale-125 border-b-4 border-white/20`}>
                  {selectedRole?.icon}
                </div>
                <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase mb-2 leading-none">{selectedRole?.title}</h2>
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] opacity-60">Synchronization Interface</p>
              </div>

              {error && (
                <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 p-6 rounded-3xl text-[10px] font-black mb-10 text-center animate-shake uppercase tracking-widest border-2">
                  PROTOCOL ERROR: {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Terminal Identity</label>
                  <input
                    type="email"
                    className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner"
                    placeholder="email@node.hospital"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Security Key</label>
                  <input
                    type="password"
                    className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-6 rounded-[2.5rem] text-white font-black tracking-[0.4em] text-xs uppercase transition-all hover:scale-[1.02] active:scale-[0.98] shadow-3xl disabled:opacity-70 ${selectedRole?.color} relative overflow-hidden group border-b-4 border-white/10`}
                >
                  <span className="relative z-10 flex items-center justify-center gap-4">
                    {loading ? (
                      <>
                        <div className="animate-spin h-5 w-5 border-4 border-white/30 border-t-white rounded-full"></div>
                        Syncing...
                      </>
                    ) : (
                      <>
                        Commit Link
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-700"></div>
                </button>
              </form>

              <div className="mt-14 text-center pt-10 border-t border-rose-900/10">
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                  Registry required?{' '}
                  <Link to="/signup" className="text-rose-600 hover:text-rose-500 hover:underline decoration-2 underline-offset-8 transition-colors ml-2">Initialize Node Access</Link>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
