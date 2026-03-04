import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../api';

// Role Assets
import doctorIcon from '../assets/roles/doctor.png';
import patientIcon from '../assets/roles/patient.png';
import staffIcon from '../assets/roles/staff.png';

const DashboardCard = ({ title, description, link, btnText, icon }) => (
  <div className="glass p-12 rounded-[3.5rem] flex flex-col h-full bg-white/70 dark:bg-slate-900/40 relative overflow-hidden group border-2 border-slate-100 dark:border-rose-900/10 transition-all hover:scale-[1.02] hover:bg-white dark:hover:bg-slate-900/60 duration-700 shadow-4xl active:scale-[0.98]">
    <div className="absolute top-0 right-0 p-12 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-150 group-hover:rotate-12 transition-all duration-1000 text-rose-600 dark:text-rose-500 pointer-events-none">
      {icon}
    </div>
    <div className="mb-10 p-6 bg-rose-600 dark:bg-rose-600 text-white rounded-3xl w-fit shadow-3xl shadow-rose-600/20 group-hover:scale-110 transition-all duration-700 border-b-4 border-white/20">
      {React.cloneElement(icon, { size: 32 })}
    </div>
    <h3 className="text-3xl font-black text-slate-950 dark:text-white mb-4 tracking-tighter uppercase leading-none">{title}</h3>
    <p className="text-slate-500 dark:text-slate-400 mb-12 flex-grow text-xs font-black leading-relaxed italic opacity-80 uppercase tracking-tight">"{description}"</p>
    <Link to={link} className="w-full py-6 px-10 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] text-center transition-all shadow-4xl active:scale-[0.98] flex items-center justify-center gap-4 group relative overflow-hidden border-b-6 border-rose-800">
      <span className="relative z-10 flex items-center gap-4">
        {btnText}
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-2 transition-transform"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </span>
      <div className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-700"></div>
    </Link>
  </div>
);

const Home = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user.role === 'Admin' || user.role === 'Staff') {
      const fetchStats = async () => {
        try {
          const { data } = await API.get('/reports/stats');
          setStats(data);
        } catch (err) {
          console.error('Pulse sync failed:', err);
        }
      };
      fetchStats();
    }
  }, [user.role]);
  
  const cards = [
    {
      title: "Registry Node",
      description: "Comprehensive bio-metrics, clinical history tracking, and patient synchronization portal.",
      link: "/patients",
      btnText: "Open Registry",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
      roles: ['Admin', 'Doctor', 'Staff']
    },
    {
      title: "Clinical Queue",
      description: "Institutional appointment booking engine with real-time physician availability tracking.",
      link: "/appointments",
      btnText: "Link Schedule",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
      roles: ['Admin', 'Doctor', 'Staff']
    },
    {
      title: "Pathology Unit",
      description: "Diagnostic investigation management, digital results generation, and findings repository.",
      link: "/lab",
      btnText: "Diagnostic Hub",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v8"/><path d="M14 2v8"/><path d="M8 10h8"/><path d="M5.5 10c0-1.4 1.1-2.5 2.5-2.5h9c1.4 0 2.5 1.1 2.5 2.5v1.5a5.5 5.5 0 0 1-11 0V10Z"/><path d="M15 15.5a2.5 2.5 0 0 1-5 0"/><path d="M12 2v2"/></svg>,
      roles: ['Admin', 'Doctor', 'Staff', 'Patient']
    },
    {
      title: "Procurement",
      description: "Pharmaceutical inventory oversight, prescription fulfillment, and logistics monitoring.",
      link: "/pharmacy",
      btnText: "Open Distribution",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 12.5-5 5"/><path d="M20 10c0-4.4-3.6-8-8-8S4 5.6 4 10c0 1.6.5 3.1 1.3 4.3L12 22l6.7-7.7c.8-1.2 1.3-2.7 1.3-4.3Z"/><circle cx="12" cy="10" r="3"/></svg>,
      roles: ['Admin', 'Doctor', 'Staff', 'Patient']
    },
    {
      title: "Fiscal Ledger",
      description: "Automated invoice generation, payment tracking, and amortization management system.",
      link: "/billing",
      btnText: "Revenue Center",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
      roles: ['Admin', 'Staff']
    },
    {
      title: "Analytics Hub",
      description: "Real-time metrics on hoshpital performance, patient statistics, and operational yields.",
      link: "/reports",
      btnText: "View Intelligence",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>,
      roles: ['Admin']
    },
    {
      title: "Personnel Unit",
      description: "Hierarchical command, role assignments, and department personnel infrastructure.",
      link: "/staff",
      btnText: "Manage Nodes",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h10"/><path d="M7 12h10"/><path d="M7 17h10"/></svg>,
      roles: ['Admin']
    },
    {
      title: "Personal Node",
      description: "Access your clinical history, analytical reports, and prescribed medicine records.",
      link: "/patient-profile",
      btnText: "Sync Profile",
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
      roles: ['Patient']
    }
  ];

  const filteredCards = cards.filter(card => card.roles.includes(user.role));

  const roleIcons = {
    'Admin': staffIcon,
    'Staff': staffIcon,
    'Doctor': doctorIcon,
    'Patient': patientIcon
  };

  return (
    <div className="py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto relative min-h-screen">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-rose-600/5 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-rose-500/5 rounded-full blur-[140px]"></div>
      </div>

      <div className="mb-20 flex flex-col lg:flex-row justify-between lg:items-end gap-12 animate-in fade-in slide-in-from-top-8 duration-1000">
        <div className="flex items-center gap-10">
          <div className="relative group">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <div className="relative p-1 bg-black rounded-[3rem] shadow-4xl group-hover:scale-105 transition-all duration-700 border-2 border-white/10 overflow-hidden">
               <img src={roleIcons[user.role]} alt={user.role} className="w-24 h-24 md:w-36 md:h-36 object-cover rounded-[2.5rem] opacity-90 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-3 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">System Authority</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Command <span className="text-rose-600">Center</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] md:text-xs font-black tracking-[0.4em] uppercase opacity-60 flex items-center gap-4">
               Institutional Node_2026 • Access Level: {user.role} • Sync_ID: {user.name.split(' ')[0]}
            </p>
          </div>
        </div>
        
        {(user.role === 'Admin' || user.role === 'Staff') && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 animate-in fade-in slide-in-from-right-8 duration-1000">
            {[
              { label: 'Subjects', value: stats.totalPatients, color: 'text-rose-600' },
              { label: 'Schedule', value: stats.totalAppointments, color: 'text-rose-600' },
              { label: 'Nodes', value: stats.totalDoctors, color: 'text-rose-600' },
              { label: 'Personnel', value: stats.totalStaff, color: 'text-white' },
              { label: 'Ledger', value: stats.totalBills, color: 'text-white' },
              { label: 'Yield', value: `$${(stats.totalRevenue || 0).toLocaleString()}`, color: 'text-rose-500' }
            ].map((stat, i) => (
              <div key={i} className={`p-6 glass rounded-[2.5rem] flex flex-col items-center justify-center border-2 border-slate-100 dark:border-rose-900/10 shadow-2xl relative overflow-hidden group hover:border-rose-600/30 transition-all ${i >= 3 ? 'bg-black dark:bg-black/80' : 'bg-white/40 dark:bg-slate-900/40'}`}>
                <div className="absolute inset-0 bg-rose-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] text-center mb-2 relative z-10">{stat.label}</span>
                <span className={`text-2xl font-black ${stat.color} tracking-tighter relative z-10 tabular-nums`}>{stat.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 relative z-10">
        {filteredCards.map((card, idx) => (
          <DashboardCard key={idx} {...card} />
        ))}
      </div>
    </div>
  );
};

export default Home;
