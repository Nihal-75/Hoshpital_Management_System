import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Patient'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(formData);
            navigate('/');
        } catch (err) {
            console.error('Registration Error:', err);
            const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Incomplete registration schema.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-black transition-colors duration-500 relative overflow-hidden">
            {/* Rose-Noir Kinetic Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-40 -left-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] dark:opacity-[0.07] pointer-events-none skew-y-12 bg-[radial-gradient(#e11d48_1px,transparent_1px)] [background-size:60px_60px]"></div>
                <div className="absolute -bottom-40 -right-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px]"></div>
            </div>

            <div className="w-full max-w-[600px] relative z-10 animate-in fade-in zoom-in-95 duration-1000">
                <div className="text-center mb-16">
                    <div className="inline-flex p-6 bg-rose-600 rounded-[2.5rem] shadow-4xl shadow-rose-600/30 mb-10 transform -rotate-3 hover:rotate-0 transition-all duration-700 cursor-default border-b-8 border-rose-800 scale-110">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/></svg>
                    </div>
                    <h1 className="text-5xl font-black text-slate-950 dark:text-white mb-4 tracking-tighter uppercase leading-none">RADHE <span className="text-rose-600">RADHE</span> HOSHPITAL</h1>
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] opacity-80">Institutional Node Initialization</p>
                </div>

                <div className="glass p-12 rounded-[4.5rem] bg-white dark:bg-slate-900/50 border-rose-600/20 shadow-4xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-32 h-1 bg-rose-600 rounded-full"></div>
                    
                    {error && (
                        <div className="bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 p-6 rounded-3xl text-[10px] font-black mb-12 text-center animate-shake uppercase tracking-widest">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label htmlFor="name" className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Legal Identity Token</label>
                            <input
                                type="text"
                                id="name"
                                className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner"
                                placeholder="Full name for record registry"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <label htmlFor="email" className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Network Node ID (Email)</label>
                            <input
                                type="email"
                                id="email"
                                className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner"
                                placeholder="name@institutional.access"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label htmlFor="password" className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Access Key</label>
                                <input
                                    type="password"
                                    id="password"
                                    className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label htmlFor="role" className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Interface Role</label>
                                <div className="relative">
                                    <select
                                        id="role"
                                        className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 outline-none transition-all font-black appearance-none cursor-pointer shadow-inner"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="Patient">Patient</option>
                                        <option value="Doctor">Physician</option>
                                        <option value="Staff">Medical Staff</option>
                                        <option value="Admin">Administrator</option>
                                    </select>
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-6 mt-6 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] font-black tracking-[0.5em] text-[11px] uppercase transition-all hover:scale-[1.02] active:scale-[0.98] shadow-4xl shadow-rose-600/30 flex items-center justify-center gap-4 group relative overflow-hidden border-b-6 border-rose-800"
                        >
                            <span className="relative z-10 flex items-center gap-4">
                                {loading ? (
                                   <div className="animate-spin h-5 w-5 border-4 border-white/30 border-t-white rounded-full"></div>
                                ) : 'Forge Account'}
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-2 transition-transform"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </span>
                            <div className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-700"></div>
                        </button>
                    </form>

                    <div className="mt-14 text-center border-t border-rose-900/10 pt-10">
                        <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                            Session exists?{' '}
                            <Link to="/login" className="text-rose-600 hover:rose-500 hover:underline decoration-2 underline-offset-8 transition-colors ml-3">Authorize Sign In</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
