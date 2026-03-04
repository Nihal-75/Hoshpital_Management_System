import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import staffIcon from '../assets/roles/staff.png';

const BillingDashboard = () => {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [patients, setPatients] = useState([]);
  
  const [billForm, setBillForm] = useState({
    patient: '',
    items: [{ description: '', amount: '' }],
    dueDate: '',
    paymentMethod: 'Cash'
  });

  const fetchBills = async () => {
    try {
      const { data } = await API.get('/billing');
      setBills(data);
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

  useEffect(() => {
    fetchBills();
    if (user.role === 'Admin' || user.role === 'Staff') fetchPatients();
  }, []);

  const handleAddItem = () => {
    setBillForm({ ...billForm, items: [...billForm.items, { description: '', amount: '' }] });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...billForm.items];
    newItems[index][field] = value;
    setBillForm({ ...billForm, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formattedItems = billForm.items.map(item => ({
        description: item.description,
        amount: parseFloat(item.amount)
      }));
      await API.post('/billing', { ...billForm, items: formattedItems });
      setShowCreateModal(false);
      setBillForm({ patient: '', items: [{ description: '', amount: '' }], dueDate: '', paymentMethod: 'Cash' });
      fetchBills();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await API.put(`/billing/${id}`, { status });
      fetchBills();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBill = async (id) => {
    if (!window.confirm('CRITICAL: SECURE REGISTRY PURGE. PROCEED?')) return;
    try {
      await API.delete(`/billing/${id}`);
      fetchBills();
    } catch (err) {
      alert('Unauthorized delete request or network latency');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Fiscal Registry...
    </div>
  );

  return (
    <div className="py-10 md:py-14 px-4 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 -right-20 w-[600px] h-[600px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute bottom-1/4 -left-20 w-[600px] h-[600px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Terminal Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-10">
        <header className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <img src={staffIcon} alt="Billing Authority" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[3rem] border-2 border-white/10 relative z-10 shadow-4xl bg-black" />
          </div>
          <div className="text-center md:text-left">
            <div className="absolute -top-16 -left-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Fiscal Operations Unit</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Revenue <span className="text-rose-600">Terminal</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.4em] uppercase opacity-50 flex items-center justify-center md:justify-start gap-4 italic">
               Institutional Revenue Stream • Transaction Auditing • Authority: {user.role}
            </p>
          </div>
        </header>

        {(user.role === 'Admin' || user.role === 'Staff') && (
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="px-10 py-7 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3rem] font-black transition-all shadow-4xl active:scale-[0.98] flex items-center gap-6 uppercase tracking-[0.5em] text-[12px] group border-b-8 border-rose-800"
          >
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group-hover:rotate-90 transition-transform">
               <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            Generate Fiscal Node
          </button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-20 relative z-10">
         <MetricBox title="Total Revenue Matrix" value={`$${bills.reduce((acc, curr) => acc + curr.totalAmount, 0).toLocaleString()}`} icon="💰" color="text-rose-600" trend="+14.2%" />
         <MetricBox title="Pending Fulfillment" value={bills.filter(b => b.status !== 'Paid').length} icon="⏳" color="text-slate-900 dark:text-white" trend="Nodes Active" />
         <MetricBox title="Audit Reliability" value="99.9%" icon="🔒" color="text-rose-600" trend="Tier Alpha" />
      </div>

      {/* Transactional Registry */}
      <div className="glass-2 rounded-[4rem] overflow-hidden bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative z-10 mb-10 overflow-x-auto transition-all hover:border-rose-600/30">
        <table className="w-full text-left min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/20">
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Transaction Pointer</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Subject Entity</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-center">Lifecycle Status</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-right">Amortized Yield</th>
              <th className="px-12 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.6em] text-right">Operations Terminal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-rose-900/10">
            {bills.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-10 py-56 text-center">
                  <div className="flex flex-col items-center gap-8">
                     <span className="text-8xl opacity-10 grayscale">📂</span>
                     <p className="italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Registry is currently void of financial objects.</p>
                  </div>
                </td>
              </tr>
            ) : (
              bills.map(bill => (
                <tr key={bill._id} className="hover:bg-rose-600/[0.04] transition-all group">
                  <td className="px-12 py-10">
                    <div className="text-sm font-black text-slate-950 dark:text-white tracking-[0.3em] mb-2 flex items-center gap-4">
                       <span className={`w-3 h-3 rounded-full ${bill.status === 'Paid' ? 'bg-rose-600 shadow-[0_0_15px_rgba(225,29,72,0.8)]' : 'bg-orange-500 animate-pulse'}`}></span>
                       REF-{bill._id.slice(-8).toUpperCase()}
                    </div>
                    <div className="text-[10px] font-black text-slate-400 dark:text-rose-500/60 uppercase tracking-[0.3em] tabular-nums font-mono italic">{new Date(bill.createdAt).toLocaleDateString()} • {new Date(bill.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: false})}</div>
                  </td>
                  <td className="px-12 py-10">
                    <div className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter group-hover:translate-x-2 transition-transform duration-500">{bill.patient?.name}</div>
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] opacity-60 tabular-nums italic mt-1">HEX ID: {bill.patient?._id?.slice(-6).toUpperCase()}</div>
                  </td>
                  <td className="px-12 py-10 text-center">
                    <span className={`inline-flex items-center gap-3 px-8 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] border transition-all duration-700 ${
                       bill.status === 'Paid' 
                       ? 'bg-rose-600 text-white border-rose-500 shadow-2xl shadow-rose-600/30' 
                       : 'bg-black text-orange-500 border-orange-500/30'
                     }`}>
                      {bill.status === 'Paid' ? 'SETTLED' : 'FLUX_PENDING'}
                    </span>
                  </td>
                  <td className="px-12 py-10 text-right">
                    <div className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter opacity-90 tabular-nums drop-shadow-sm">${bill.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                  </td>
                  <td className="px-12 py-10 text-right">
                    <div className="flex gap-8 justify-end items-center translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                      <Link to={`/invoice/${bill._id}`} className="flex items-center gap-4 text-rose-600 dark:text-rose-500 hover:text-white hover:bg-rose-600 px-6 py-3 rounded-2xl transition-all font-black text-[10px] uppercase tracking-[0.4em] group/link border border-rose-600/20">
                        Inspect
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover/link:translate-x-1 transition-transform"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                      </Link>
                      {(user.role === 'Admin' || user.role === 'Staff') && bill.status !== 'Paid' && (
                        <button 
                          onClick={() => handleStatusUpdate(bill._id, 'Paid')}
                          className="bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white px-10 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-4xl shadow-rose-600/30 active:scale-95 border-b-4 border-rose-800"
                        >
                           Commit Sync
                        </button>
                      )}
                      {user.role === 'Admin' && (
                        <button 
                          onClick={() => handleDeleteBill(bill._id)}
                          className="w-12 h-12 flex items-center justify-center text-slate-300 hover:bg-rose-600 hover:text-white rounded-2xl transition-all group/del border border-white/5"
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

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-center z-[110] p-4 md:p-10 animate-in fade-in duration-500">
           <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
           </div>
          
          <div className="glass-2 w-full max-w-2xl relative overflow-hidden bg-white/80 dark:bg-slate-950/60 border-rose-500/20 rounded-[4rem] shadow-4xl animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
            <div className="p-14 border-b border-rose-900/10 flex justify-between items-center bg-slate-50/50 dark:bg-black/40">
              <div>
                <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase mb-2">Fiscal <span className="text-rose-600">Sync</span></h2>
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] italic">Institutional Revenue Node Synthesis</p>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="w-16 h-16 flex items-center justify-center rounded-2.5rem bg-white dark:bg-slate-900 border border-slate-200 dark:border-rose-900/30 text-slate-400 hover:text-rose-600 transition-all text-4xl font-light hover:rotate-90 duration-500"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-14 space-y-12 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Target Subject Entity</label>
                <div className="relative group">
                  <select 
                    className="w-full px-8 py-6 bg-slate-100/50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 font-black appearance-none cursor-pointer text-lg tracking-tight" 
                    value={billForm.patient} 
                    onChange={(e) => setBillForm({...billForm, patient: e.target.value})} 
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
              
              <div className="space-y-6 bg-slate-100 dark:bg-black/40 p-12 rounded-[3.5rem] border border-rose-900/20 shadow-inner">
                <div className="flex justify-between items-center px-2 mb-6">
                  <label className="text-[11px] font-black text-rose-600 uppercase tracking-[0.5em] italic">Resource Consumption Mapping</label>
                </div>
                {billForm.items.map((item, index) => (
                  <div key={index} className="flex gap-6 items-center animate-in slide-in-from-left-6 duration-500" style={{ animationDelay: `${index * 150}ms` }}>
                    <div className="flex-1">
                      <input 
                        type="text" 
                        placeholder="Resource Descriptor" 
                        className="w-full px-8 py-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-rose-900/40 rounded-2xl text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 font-black text-base uppercase tracking-tight placeholder:opacity-30" 
                        value={item.description} 
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="w-48 relative">
                       <span className="absolute left-6 top-1/2 -translate-y-1/2 text-rose-600 font-black text-lg">$</span>
                        <input 
                          type="number" 
                          placeholder="0.00" 
                          className="w-full pl-12 pr-6 py-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-rose-900/40 rounded-2xl text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 font-black text-xl tabular-nums shadow-inner" 
                          value={item.amount} 
                          onChange={(e) => handleItemChange(index, 'amount', e.target.value)} 
                          required 
                        />
                    </div>
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={handleAddItem} 
                  className="w-full py-6 border-2 border-dashed border-rose-200 dark:border-rose-900/30 text-rose-600 dark:text-rose-500 rounded-2.5rem font-black text-[12px] uppercase tracking-[0.5em] hover:bg-white dark:hover:bg-slate-900 hover:border-rose-600 transition-all flex items-center justify-center gap-5 group mt-4"
                >
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center group-hover:scale-125 transition-transform shadow-lg">
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                  </div>
                  Inject Resource Node
                </button>
              </div>

              <div className="grid grid-cols-2 gap-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Temporal Maturity</label>
                  <input 
                    type="date" 
                    className="w-full px-8 py-6 bg-slate-100/50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 font-black text-lg" 
                    value={billForm.dueDate} 
                    onChange={(e) => setBillForm({...billForm, dueDate: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Fulfillment Protocol</label>
                  <div className="relative">
                    <select 
                      className="w-full px-8 py-6 bg-slate-100/50 dark:bg-black/60 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white transition-all focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 font-black appearance-none cursor-pointer text-lg tracking-tight" 
                      value={billForm.paymentMethod} 
                      onChange={(e) => setBillForm({...billForm, paymentMethod: e.target.value})}
                    >
                      <option value="Cash">Cash Liquidity</option>
                      <option value="Card">Digital Auth (Card)</option>
                      <option value="Insurance">Institutional Ins.</option>
                    </select>
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-9 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3.5rem] font-black text-[14px] uppercase tracking-[0.7em] transition-all shadow-4xl shadow-rose-600/50 active:scale-[0.98] mt-8 border-b-8 border-rose-800">
                 Commit to Registry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricBox = ({ title, value, icon, color, trend }) => (
  <div className="glass-2 p-12 rounded-[4.5rem] bg-white/70 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-800/10 shadow-4xl relative overflow-hidden group hover:-translate-y-5 transition-all duration-700 animate-in zoom-in-95 hover:border-rose-600/40">
    <div className="flex justify-between items-start mb-10">
       <div className="flex flex-col gap-2">
         <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em]">{title}</span>
         {trend && <span className="text-[10px] font-black text-rose-600 bg-rose-600/10 px-3 py-1 rounded-lg self-start tracking-widest uppercase">{trend}</span>}
       </div>
       <div className="w-16 h-16 rounded-3xl bg-rose-600/10 flex items-center justify-center text-4xl group-hover:scale-125 transition-transform duration-700 shadow-xl group-hover:bg-rose-600 group-hover:text-white">
          {icon}
       </div>
    </div>
    <div className={`text-6xl font-black ${color} tracking-tighter tabular-nums drop-shadow-2xl`}>{value}</div>
    <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-rose-600/5 rounded-full blur-[100px] group-hover:bg-rose-600/20 transition-all duration-1000 pointer-events-none"></div>
  </div>
);

export default BillingDashboard;
