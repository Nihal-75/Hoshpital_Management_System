import { useEffect, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';
import API from '../api';
import doctorIcon from '../assets/roles/doctor.png';
import patientIcon from '../assets/roles/patient.png';
import staffIcon from '../assets/roles/staff.png';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [revenueTrends, setRevenueTrends] = useState([]);
  const [appointmentSummary, setAppointmentSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('Quarterly');

  const fetchData = async () => {
    try {
      const [statsRes, revenueRes, apptRes] = await Promise.all([
        API.get('/reports/stats'),
        API.get('/reports/revenue-trends'),
        API.get('/reports/appointments-summary')
      ]);
      setStats(statsRes.data);
      setRevenueTrends(revenueRes.data);
      setAppointmentSummary(apptRes.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Command Metrics...
    </div>
  );

  const COLORS = ['#e11d48', '#000000', '#4c1d95', '#10b981'];

  return (
    <div className="py-14 px-6 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-10">
        <header className="relative">
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="inline-flex items-center gap-4 mb-4">
             <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
             <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Live Intelligence Stream</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
            Command <span className="text-rose-600">Terminal</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.4em] uppercase opacity-50 flex items-center gap-4">
             Institutional Matrix • Real-Time Synchronization • Authority Level: ADMIN
          </p>
        </header>

        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-2 rounded-[2rem] border border-slate-200/50 dark:border-rose-900/20 backdrop-blur-xl shrink-0 h-fit">
          {['24H', '7D', '30D', '90D', 'MAX'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t === '90D' ? 'Quarterly' : t)}
              className={`px-6 md:px-8 py-3 rounded-[1.5rem] text-[9px] font-black uppercase tracking-widest transition-all ${
                (timeframe === 'Quarterly' && t === '90D') || timeframe === t
                ? 'bg-black dark:bg-rose-600 text-white shadow-2xl shadow-rose-500/20'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20 relative z-10">
        <MetricCard title="Clinical Subjects" value={stats?.totalPatients} icon={patientIcon} color="from-rose-600 to-rose-950" sub="Registry Nodes" />
        <MetricCard title="Active Physicians" value={stats?.totalDoctors} icon={doctorIcon} color="from-slate-900 to-black" sub="Medical Authority" />
        <MetricCard title="Clinical Staff" value={stats?.totalStaff} icon={staffIcon} color="from-rose-500 to-rose-800" sub="Support Nodes" />
        <MetricCard title="Fiscal Audit" value={stats?.totalBills} label="RECORDS" color="from-slate-800 to-slate-950" sub="Validated Logs" trend="+12%" />
        <MetricCard title="Clinical Events" value={stats?.totalAppointments} label="SESSIONS" color="from-rose-700 to-rose-900" sub="Encounter Stream" trend="+8%" />
        <MetricCard title="Realized Revenue" value={`$${(stats?.totalRevenue || 0).toLocaleString()}`} label="LIQUIDITY" color="from-black to-rose-950" sub="Fiscal Output" trend="+14.2%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        <div className="lg:col-span-2 glass-2 rounded-[4rem] bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl overflow-hidden relative group p-12 md:p-14 transition-all hover:border-rose-600/30">
          <div className="flex justify-between items-start mb-14">
            <div>
              <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] mb-4">Institutional Fiscal Trajectory</div>
              <h2 className="text-4xl font-black text-slate-950 dark:text-white uppercase tracking-tighter leading-none">Revenue <br /><span className="text-rose-600">Momentum</span></h2>
            </div>
            <div className="text-right">
              <span className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter tabular-nums block drop-shadow-sm">+$12.4K</span>
              <span className="text-[9px] font-black text-rose-500 uppercase tracking-[0.3em] bg-rose-600/10 px-4 py-2 rounded-full border border-rose-600/20">Alpha Growth</span>
            </div>
          </div>
          <div className="h-[430px] w-full mt-10">
            <ResponsiveContainer>
              <AreaChart data={revenueTrends}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(225, 29, 72, 0.05)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} dy={20} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} dx={-15} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.9)', backdropFilter: 'blur(32px)', borderRadius: '32px', border: '1px solid rgba(225, 29, 72, 0.2)', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#e11d48', fontWeight: 900, textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.1em' }}
                  labelStyle={{ color: '#fff', fontSize: '14px', fontStyle: 'italic', fontWeight: 900, marginBottom: '12px', textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#e11d48" strokeWidth={6} fillOpacity={1} fill="url(#colorRev)" animationDuration={3000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-2 p-14 rounded-[4rem] bg-black text-white shadow-4xl shadow-rose-900/10 border-rose-900/30 relative overflow-hidden flex flex-col group/pie">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-rose-600/10 rounded-full blur-[140px] pointer-events-none group-hover/pie:bg-rose-600/20 transition-all duration-1000"></div>
          <header className="mb-14 relative z-10">
            <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] mb-4">Status Categorization Node</div>
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">Clinical <br /><span className="text-rose-600">Sync status</span></h2>
          </header>
          
          <div className="h-[320px] w-full relative z-10 flex-grow mb-10">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={appointmentSummary}
                  innerRadius={100}
                  outerRadius={135}
                  paddingAngle={8}
                  dataKey="count"
                  nameKey="status"
                  stroke="none"
                >
                  {appointmentSummary.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity duration-500 outline-none cursor-pointer" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #e11d48', borderRadius: '24px', color: '#fff', textTransform: 'uppercase', fontSize: '10px', fontWeight: 900, padding: '16px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-6xl font-black text-white tracking-tighter drop-shadow-2xl">
                  {appointmentSummary.reduce((acc, curr) => acc + curr.count, 0)}
                </span>
                <span className="text-[9px] font-black text-rose-500 uppercase tracking-[0.5em] mt-2">Encounters</span>
            </div>
          </div>

          <div className="space-y-5 relative z-10 mb-14">
             {appointmentSummary.map((item, idx) => (
               <div key={idx} className="flex justify-between items-center group/item p-4 rounded-2xl hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-5">
                    <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_15px_currentColor]" style={{ color: COLORS[idx % COLORS.length], backgroundColor: 'currentColor' }}></div>
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] group-hover/item:text-white transition-colors">{item.status}</span>
                  </div>
                  <span className="text-lg font-black text-white tabular-nums drop-shadow-sm">{item.count}</span>
               </div>
             ))}
          </div>

          <div className="relative z-10 mt-auto pt-10 border-t border-rose-900/40">
             <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.6em] mb-5">
                <span className="text-slate-500">Node Optimization</span>
                <span className="text-rose-600">87.4% Efficiency</span>
             </div>
             <div className="w-full bg-slate-900 h-4 rounded-full overflow-hidden p-1 border border-white/5 shadow-inner">
                <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-rose-400 h-full w-[87%] rounded-full shadow-[0_0_30px_rgba(225,29,72,0.6)] animate-pulse"></div>
             </div>
          </div>
        </div>
      </div>

      {/* Predicted Neural Synthesis */}
      <div className="relative z-10 mt-28 mb-14">
        <div className="absolute inset-0 bg-gradient-to-r from-rose-600/20 via-black/10 to-rose-700/20 blur-[120px] rounded-[6rem] pointer-events-none"></div>
        <div className="relative glass p-2 rounded-[6rem] bg-gradient-to-r from-rose-600 via-black to-rose-700 shadow-4xl">
           <div className="bg-white dark:bg-black p-14 md:p-20 rounded-[5.8rem] flex flex-col lg:flex-row items-center gap-20 border border-rose-500/10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent opacity-40"></div>
              <div className="w-40 h-40 bg-rose-950/20 rounded-[4rem] flex items-center justify-center text-8xl shadow-4xl relative z-10 shrink-0 border-2 border-rose-900/30 animate-pulse">
                <div className="absolute inset-0 bg-rose-600/10 blur-[40px] rounded-full"></div>
                🔮
              </div>
              <div className="relative z-10 text-center lg:text-left">
                <div className="flex flex-col lg:flex-row items-center gap-6 mb-8">
                   <h2 className="text-5xl font-black text-slate-950 dark:text-white tracking-[0.2em] uppercase leading-none">Neural <br /><span className="text-rose-600">Synthesis Predictor</span></h2>
                   <div className="px-6 py-2.5 bg-rose-600/10 text-rose-600 text-[11px] font-black rounded-2xl uppercase tracking-[0.4em] border border-rose-600/20 animate-pulse">Core Pulse: Optimal</div>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-3xl font-black leading-tight tracking-tight max-w-4xl italic opacity-90">
                  "Institutional latency is <span className="text-rose-600 underline underline-offset-[12px] decoration-rose-600/40">Optimized</span>. Synchronization metrics indicate a <span className="font-mono text-white px-5 py-2 bg-rose-600 rounded-3xl mx-3 shadow-4xl shadow-rose-600/30">14.2%</span> efficiency surge. 
                  Neural projection anticipates a <span className="text-slate-950 dark:text-white underline decoration-white/20">22% throughput increase</span> by institutional EOM."
                </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon, color, sub, label, trend }) => (
  <div className="glass-2 p-10 rounded-[4rem] bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative overflow-hidden group hover:-translate-y-4 transition-all duration-700 animate-in zoom-in-95 hover:border-rose-600/40">
    <div className={`absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-br ${color} opacity-[0.03] group-hover:opacity-20 transition-opacity rounded-full blur-[60px] pointer-events-none`}></div>
    
    <div className="flex justify-between items-start mb-12">
      <div>
        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.5em] mb-3">{title}</div>
        <div className="text-[10px] font-black text-rose-600/60 uppercase tracking-[0.4em] leading-none italic">{sub}</div>
      </div>
      <div className="relative">
         <div className="absolute inset-0 bg-rose-600/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
         <img src={icon} alt={title} className="w-16 h-16 object-cover rounded-3xl relative z-10 shadow-2xl group-hover:scale-110 transition-transform duration-700" />
      </div>
    </div>

    <div className="flex items-end gap-3 mb-10 overflow-hidden">
      <div className="text-5xl font-black text-slate-950 dark:text-white tracking-tighter tabular-nums leading-none">{value}</div>
      {label && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</span>}
      {trend && <span className="text-[11px] font-extrabold text-rose-600 ml-auto bg-rose-600/10 px-3 py-1 rounded-lg border border-rose-600/10">{trend}</span>}
    </div>

    <div className="w-full bg-slate-100 dark:bg-rose-950/30 h-3 rounded-full overflow-hidden p-0.5 border border-white/5 shadow-inner">
      <div className={`h-full bg-gradient-to-r ${color} rounded-full w-[70%] shadow-[0_0_20px_rgba(225,29,72,0.4)] group-hover:w-[85%] transition-all duration-1000 ease-out`}></div>
    </div>
  </div>
);

export default Reports;
