import { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import staffIcon from '../assets/roles/staff.png';

const PharmacyDashboard = () => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [cart, setCart] = useState([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [dispenseRecords, setDispenseRecords] = useState([]);
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' or 'records'
  const [medicineForm, setMedicineForm] = useState({ name: '', category: '', price: '', stockQuantity: '', minStockLevel: '', expiryDate: '', manufacturer: '' });
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([{ role: 'assistant', text: "Clinical Distribution Core Online. How can I assist with pharmaceutical metadata today?" }]);
  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState('');

  const fetchData = async () => {
    setError('');
    try {
      const [mRes, pRes] = await Promise.all([
        API.get('/pharmacy'),
        API.get('/patients')
      ]);
      setMedicines(mRes.data);
      setPatients(pRes.data);
    } catch (err) {
      console.error(err);
      setError('PROTOCOL FAILURE: Data synchronization interrupted.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDispensedRecords = async () => {
    if (user.role !== 'Admin') return;
    try {
      const { data } = await API.get('/pharmacy/dispense');
      setDispenseRecords(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    if (user.role === 'Admin') fetchDispensedRecords();
    const hasSeenDisclaimer = sessionStorage.getItem('pharmacy_disclaimer_seen');
    if (!hasSeenDisclaimer) {
      setShowDisclaimer(true);
    }
  }, []);

  const addToCart = (medicine) => {
    const existing = cart.find(item => item._id === medicine._id);
    if (existing) {
      if (existing.quantity >= medicine.stockQuantity) {
        alert('Insufficient stock available for addition.');
        return;
      }
      setCart(cart.map(item => 
        item._id === medicine._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...medicine, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const updateCartQuantity = (id, q) => {
    const medicine = medicines.find(m => m._id === id);
    if (!medicine) return;
    const quantity = Math.max(1, Math.min(q, medicine.stockQuantity));
    setCart(cart.map(item => 
      item._id === id ? { ...item, quantity } : item
    ));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (!selectedPatient) {
        alert('Please select a recipient node for supply fulfillment.');
        return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/pharmacy/dispense', {
        patientId: selectedPatient,
        items: cart.map(item => ({ medicineId: item._id, quantity: item.quantity }))
      });
      
      const patient = patients.find(p => p._id === selectedPatient);
      const transactionData = {
        id: data.record._id.toUpperCase().slice(-8),
        date: new Date(),
        patientName: selectedPatient === 'walk-in' ? 'Walk-in Customer' : (patient?.name || 'Unknown Patient'),
        items: [...cart],
        total: cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0)
      };
      
      setLastTransaction(transactionData);
      setCart([]);
      setSelectedPatient('');
      setShowReceipt(true);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Transaction aborted by system.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/pharmacy', medicineForm);
      setShowAddModal(false);
      setMedicineForm({ name: '', category: '', price: '', stockQuantity: '', minStockLevel: '', expiryDate: '', manufacturer: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Node initialization failed.');
    }
  };

  const getClinicalInfo = (query) => {
    const q = query.toLowerCase();
    const inStock = medicines.find(m => m.name.toLowerCase().includes(q));
    
    if (inStock) {
      return `Detailed clinical metadata for ${inStock.name}:\n• Category: ${inStock.category}\n• Stock: ${inStock.stockQuantity} units\n• Status: ${inStock.stockQuantity > (inStock.minStockLevel || 5) ? 'SECURE' : 'CRITICAL'}\n• Price: $${inStock.price.toFixed(2)}\n• Use-Case: Primarily utilized as an ${inStock.category.toLowerCase()}. Verify with institutional MD.`;
    }

    const knowledge = {
      'amoxicillin': 'Broad-spectrum penicillin antibiotic sequence. Effective for bacterial nodes. Dose: 500mg TID.',
      'paracetamol': 'Analgesic and antipyretic modulator. Max quota: 4g/period.',
      'insulin': 'Hormonal node for glycemic management. Storage requirement: 2-8°C.',
      'aspirin': 'Antiplatelet system. Applied for CV prophylaxis.',
    };

    const key = Object.keys(knowledge).find(k => q.includes(k));
    if (key) return knowledge[key];

    return "Insufficient data in local clinical registry. Consult verified medical protocols.";
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { role: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    setTimeout(() => {
      const response = getClinicalInfo(userMsg.text);
      setChatMessages(prev => [...prev, { role: 'assistant', text: response }]);
    }, 600);
  };

  if (loading && medicines.length === 0 && !error) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Supply Chain...
    </div>
  );

  return (
    <div className="py-14 px-6 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute -bottom-40 -right-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 mb-20 relative z-20">
        <header className="flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <div className="relative p-1 bg-black rounded-[3rem] border-2 border-white/10 overflow-hidden shadow-4xl group-hover:scale-105 transition-all duration-500">
               <img src={staffIcon} alt="Pharmacy Admin" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[2.5rem] opacity-90" />
            </div>
          </div>
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Distribution Node</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Distribution <span className="text-rose-600">Terminal</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] md:text-xs font-black tracking-[0.4em] uppercase opacity-60 flex items-center gap-4 justify-center md:justify-start">
               Secure Logistics • Protocol Level: {user.role} • Sync_ID: {user.name.split(' ')[0]}
            </p>
          </div>
        </header>

        <div className="flex flex-col sm:flex-row gap-6 w-full lg:w-auto relative z-20">
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="flex-1 sm:flex-none px-8 py-6 glass rounded-[2.5rem] text-rose-600 dark:text-rose-500 font-black border-rose-600/20 hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-5 uppercase tracking-[0.3em] text-[10px] shadow-3xl active:scale-95 group"
          >
            <div className="w-10 h-10 rounded-full bg-rose-600/10 flex items-center justify-center text-rose-600 group-hover:bg-white/10 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </div>
            AI_CORE
          </button>
          
          {['Staff', 'Admin'].includes(user.role) && (
            <button 
              onClick={() => setShowAddModal(true)} 
              className="flex-1 sm:flex-none px-10 py-6 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] font-black transition-all shadow-4xl active:scale-[0.96] uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-5 border-b-6 border-rose-800"
            >
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </div>
              Initialize Node
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 p-8 rounded-3xl text-xs font-black mb-12 text-center uppercase tracking-[0.5em] animate-shake relative z-20">
           {error}
        </div>
      )}

      {/* Tab Switcher */}
      {user.role === 'Admin' && (
        <div className="flex gap-4 mb-16 border-b-2 border-slate-100 dark:border-rose-900/20 pb-6 relative z-10 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`px-10 py-4 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] transition-all whitespace-nowrap ${activeTab === 'inventory' ? 'bg-black dark:bg-rose-600 text-white shadow-4xl' : 'text-slate-400 hover:text-rose-600'}`}
          >
            Live Inventory
          </button>
          <button 
            onClick={() => {
              setActiveTab('records');
              fetchDispensedRecords();
            }}
            className={`px-10 py-4 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] transition-all whitespace-nowrap ${activeTab === 'records' ? 'bg-black dark:bg-rose-600 text-white shadow-4xl' : 'text-slate-400 hover:text-rose-600'}`}
          >
            Fulfillment Ledger
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        {/* Inventory / Records Table */}
        <div className={['Staff', 'Admin'].includes(user.role) ? "lg:col-span-8" : "lg:col-span-12"}>
            {activeTab === 'inventory' ? (
              <div className="glass rounded-[4rem] overflow-hidden bg-white/60 dark:bg-slate-900/30 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                    <thead>
                    <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/10">
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em]">Inventory Node</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] text-center">Quota Status</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] text-right">Unit Val</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] text-right">Sync</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-900/10">
                    {medicines.length === 0 ? (
                        <tr><td colSpan="4" className="px-10 py-40 text-center italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Inventory Stream Null Sequence</td></tr>
                    ) : (
                        medicines.map(med => (
                            <tr key={med._id} className="hover:bg-rose-600/[0.03] transition-all duration-500 group">
                            <td className="px-10 py-10">
                                <div className="text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tighter mb-2 group-hover:translate-x-2 transition-transform">{med.name}</div>
                                <div className="flex gap-4 items-center">
                                    <span className="text-[10px] font-black text-rose-600 dark:text-rose-500 bg-rose-600/10 px-4 py-1.5 rounded-xl border border-rose-600/20 uppercase tracking-widest">{med.category}</span>
                                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest opacity-60">{med.manufacturer}</span>
                                </div>
                            </td>
                            <td className="px-10 py-10">
                                <div className="flex flex-col items-center">
                                    <div className={`text-4xl font-black tabular-nums tracking-tighter ${med.stockQuantity <= (med.minStockLevel || 10) ? 'text-rose-600 animate-pulse' : 'text-slate-950 dark:text-white'}`}>
                                    {med.stockQuantity}
                                    </div>
                                    <div className={`text-[8px] font-black uppercase tracking-[0.4em] mt-2 ${med.stockQuantity <= (med.minStockLevel || 10) ? 'text-rose-600' : 'text-slate-400'}`}>
                                        {med.stockQuantity <= (med.minStockLevel || 10) ? 'CRITICAL_QUOTA' : 'OPTIMAL_LEVEL'}
                                    </div>
                                </div>
                            </td>
                            <td className="px-10 py-10 text-right">
                                <div className="text-3xl font-black text-rose-600 dark:text-rose-500 tracking-tighter tabular-nums">${med.price.toFixed(2)}</div>
                            </td>
                            <td className="px-10 py-10 text-right">
                                <div className="flex gap-4 justify-end items-center opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                                  {['Staff', 'Admin'].includes(user.role) && (
                                    <button 
                                      onClick={() => addToCart(med)}
                                      className="w-14 h-14 bg-black dark:bg-rose-600 text-white rounded-2xl hover:scale-110 active:scale-90 transition-all shadow-4xl shadow-rose-600/20 flex items-center justify-center disabled:opacity-20"
                                      disabled={med.stockQuantity === 0}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                                    </button>
                                  )}
                                  {user.role === 'Admin' && (
                                    <button 
                                      onClick={async () => {
                                        if(window.confirm(`ERASE NODE: ${med.name} Permanente Purge?`)) {
                                          try {
                                            await API.delete(`/pharmacy/${med._id}`);
                                            fetchData();
                                          } catch (err) { alert('Delete Request Aborted'); }
                                        }
                                      }}
                                      className="w-14 h-14 bg-slate-100 dark:bg-white/5 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all shadow-xl flex items-center justify-center"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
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
            ) : (
              <div className="glass rounded-[4rem] overflow-hidden bg-white/60 dark:bg-slate-900/30 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative overflow-x-auto">
                <table className="w-full text-left min-w-[900px]">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/10">
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em]">TXN ID / SUBJECT</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em]">Valuation Vector</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em]">Temporal Matrix</th>
                        <th className="px-10 py-10 text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] text-right">Ops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-900/10">
                      {dispenseRecords.length === 0 ? (
                        <tr><td colSpan="4" className="px-10 py-40 text-center italic text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.8em] text-xs">Ledger Stream Null Sequence</td></tr>
                      ) : (
                        dispenseRecords.map(record => (
                          <tr key={record._id} className="hover:bg-rose-600/[0.03] transition-all duration-500 group">
                            <td className="px-10 py-10">
                              <div className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-tighter mb-2">TXN_{record._id.slice(-8).toUpperCase()}</div>
                              <div className="text-[10px] text-rose-600 font-black uppercase tracking-[0.3em]">{record.patient?.name || 'DELETED_SUBJECT'}</div>
                            </td>
                            <td className="px-10 py-10">
                              <div className="text-2xl font-black text-slate-950 dark:text-white tracking-tighter tabular-nums">$ {record.totalAmount?.toFixed(2)}</div>
                              <div className="text-[9px] text-slate-400 font-black uppercase tracking-[0.1em] mt-1">{record.items.length} Units Consumed</div>
                            </td>
                            <td className="px-10 py-10">
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mb-1 tabular-nums">{new Date(record.createdAt).toLocaleDateString()}</div>
                              <div className="text-[9px] text-rose-600/40 font-black uppercase tracking-tight">Auth: {record.dispensedBy?.name}</div>
                            </td>
                            <td className="px-10 py-10 text-right">
                                <button 
                                  onClick={async () => {
                                    if(window.confirm(`ERASE TXN_ID: ${record._id.slice(-8).toUpperCase()} Permanente Purge?`)) {
                                      try {
                                        await API.delete(`/pharmacy/dispense/${record._id}`);
                                        fetchDispensedRecords();
                                      } catch (err) { alert('Purge Protocol Failed'); }
                                    }
                                  }}
                                  className="w-14 h-14 bg-slate-50 dark:bg-white/5 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                </table>
              </div>
            )}
        </div>

        {/* Cart/Fulfillment Section */}
        {['Staff', 'Admin'].includes(user.role) && (
        <div className="lg:col-span-4">
            <div className="glass p-12 rounded-[4.5rem] bg-black border-rose-600/20 shadow-4xl sticky top-20 overflow-hidden group">
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-rose-600/10 rounded-full blur-[140px] pointer-events-none group-hover:bg-rose-600/20 transition-all duration-1000"></div>
                
                <header className="mb-12 relative z-10">
                   <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 leading-none flex items-center justify-between">
                       Fulfillment <br /> Node
                       <div className="h-14 w-14 rounded-3xl bg-rose-600 text-white flex items-center justify-center text-xl shadow-4xl shadow-rose-600/30">🛒</div>
                   </h2>
                   <div className="text-[10px] font-black text-rose-500 uppercase tracking-[0.6em] mt-4">{cart.length} SUPPLY UNITS SYNCED</div>
                </header>

                <div className="mb-12 relative z-10">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2">Recipient Subject Node</label>
                    <div className="relative">
                      <select 
                          value={selectedPatient}
                          onChange={(e) => setSelectedPatient(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-[2rem] py-6 px-8 text-white text-[12px] font-black uppercase outline-none focus:border-rose-600 focus:bg-white/10 transition-all appearance-none cursor-pointer shadow-inner"
                      >
                          <option value="" className="bg-black text-slate-600">UNSELECTED NODE</option>
                          <option value="walk-in" className="bg-black text-rose-500 font-black italic">⚡ RAPID DISPENSE (WALK-IN)</option>
                          {patients.map(p => (
                              <option key={p._id} value={p._id} className="bg-black text-white">{p.name} • {p._id.slice(-6).toUpperCase()}</option>
                          ))}
                      </select>
                      <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                </div>

                <div className="space-y-10 mb-14 max-h-[400px] overflow-y-auto custom-scrollbar pr-6 relative z-10">
                    {cart.length === 0 ? (
                        <div className="py-24 text-center opacity-20 border-2 border-dashed border-white/10 rounded-[3rem]">
                            <p className="text-white font-black uppercase tracking-[0.8em] text-[10px]">Supply Flux: Null</p>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item._id} className="flex justify-between items-center group animate-in slide-in-from-right-8 duration-500">
                                <div className="flex-1">
                                    <div className="text-[13px] font-black text-white uppercase tracking-wider mb-2 leading-none">{item.name}</div>
                                    <div className="text-[9px] text-slate-500 font-black uppercase tracking-[0.3em]">$ {item.price.toFixed(2)} / QTY</div>
                                </div>
                                <div className="flex items-center gap-5">
                                    <input 
                                        type="number" 
                                        className="w-16 bg-white/10 text-white text-xs font-black py-3 px-1 rounded-xl border border-white/20 text-center focus:border-rose-600 outline-none transition-all tabular-nums" 
                                        value={item.quantity}
                                        onChange={(e) => updateCartQuantity(item._id, parseInt(e.target.value))}
                                    />
                                    <button 
                                        onClick={() => removeFromCart(item._id)}
                                        className="text-rose-600 hover:text-white hover:bg-rose-600 w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xl font-light"
                                    >
                                        &times;
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="border-t border-rose-900/40 pt-12 space-y-10 relative z-10">
                    <div className="flex justify-between items-baseline">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em]">Consolidated Yield</span>
                        <span className="text-5xl font-black text-white tracking-tighter tabular-nums glow-rose italic">
                            $ {cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0).toFixed(2)}
                        </span>
                    </div>
                    <button 
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || loading}
                        className="w-full py-8 bg-black dark:bg-rose-600 hover:bg-rose-700 disabled:bg-slate-900 text-white rounded-[2.5rem] font-black text-[13px] uppercase tracking-[0.5em] transition-all shadow-4xl shadow-rose-600/30 active:scale-[0.98] border-b-8 border-rose-800"
                    >
                        {loading ? 'SYNCHRONIZING...' : 'COMMIT FULFILLMENT'}
                    </button>
                </div>
            </div>
        </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-3xl flex justify-center items-center z-[1000] p-6 animate-in fade-in duration-500">
           <div className="absolute inset-0 pointer-events-none overflow-hidden">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 rounded-full blur-[140px]"></div>
           </div>
          <div className="glass p-12 rounded-[4.5rem] w-full max-w-2xl relative overflow-hidden bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl animate-in zoom-in-95 duration-700">
            <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter mb-12 uppercase leading-none">Register <br /> <span className="text-rose-600">Distribution Node</span></h2>
            <form onSubmit={handleAddSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Nomenclature</label>
                    <input type="text" className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 uppercase tracking-tight" value={medicineForm.name} onChange={(e) => setMedicineForm({...medicineForm, name: e.target.value})} required placeholder="MED_IDENTITY..." />
                </div>
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Category Matrix</label>
                    <input type="text" className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 uppercase tracking-tight" value={medicineForm.category} onChange={(e) => setMedicineForm({...medicineForm, category: e.target.value})} required placeholder="E.G. ANTIBIOTIC..." />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-8">
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">MSRP ($)</label>
                    <input type="number" step="0.01" className="w-full px-6 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 tabular-nums" value={medicineForm.price} onChange={(e) => setMedicineForm({...medicineForm, price: e.target.value})} required />
                </div>
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Initial Quota</label>
                    <input type="number" className="w-full px-6 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 tabular-nums" value={medicineForm.stockQuantity} onChange={(e) => setMedicineForm({...medicineForm, stockQuantity: e.target.value})} required />
                </div>
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Temporal Exp</label>
                    <input type="date" className="w-full px-6 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 px-2" value={medicineForm.expiryDate} onChange={(e) => setMedicineForm({...medicineForm, expiryDate: e.target.value})} required />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2">Producer Identity</label>
                <input type="text" className="w-full px-8 py-5 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 uppercase tracking-tight" value={medicineForm.manufacturer} onChange={(e) => setMedicineForm({...medicineForm, manufacturer: e.target.value})} placeholder="MANUFACTURING_SOURCE..." />
              </div>
              <div className="flex gap-6 pt-10">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-10 py-5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-3xl font-black text-[11px] uppercase tracking-[0.4em] transition-all active:scale-95">Cancel</button>
                <button type="submit" className="flex-1 px-10 py-5 bg-black dark:bg-rose-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.4em] transition-all shadow-4xl shadow-rose-600/20 active:scale-95 border-b-6 border-rose-800">Commit Node</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pharmacy Receipt Modal */}
      {showReceipt && lastTransaction && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-start overflow-y-auto z-[3000] p-6 pt-24 animate-in fade-in duration-700 no-print-overlay">
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#e11d48_1px,transparent_1px)] [background-size:40px_40px]"></div>
          <div className="bg-white p-14 rounded-[4.5rem] w-full max-w-2xl shadow-4xl relative print:m-0 print:p-10 print:shadow-none print:rounded-none animate-in zoom-in-95 duration-1000">
            <button 
                onClick={() => setShowReceipt(false)} 
                className="absolute top-12 right-12 w-16 h-16 flex items-center justify-center rounded-3xl bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all text-4xl font-light print:hidden shadow-sm"
            >
                &times;
            </button>

            {/* Receipt Content */}
            <div id="receipt-content" className="relative">
                <div className="text-center mb-16 border-b-4 border-slate-950 pb-12">
                    <img src={staffIcon} alt="Logo" className="w-20 h-20 mx-auto mb-6 bg-black rounded-3xl p-1 grayscale print:grayscale-0" />
                    <h1 className="text-4xl font-black tracking-tighter uppercase mb-2 leading-none">RADHE <span className="text-rose-600">RADHE</span></h1>
                    <div className="text-[10px] font-black uppercase tracking-[0.8em] text-slate-400 mb-6">INSTITUTIONAL_PHARMACY</div>
                    <p className="text-[12px] font-bold uppercase tracking-wide text-slate-500">GIDA, Gorakhpur (273209), Uttar Pradesh</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">Matrix Access: +91 800-PHARMACY | Node: RRH_P_44</p>
                </div>

                <div className="flex justify-between items-end mb-16 pb-10 border-b-2 border-dashed border-slate-200">
                    <div className="space-y-2">
                        <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em]">Transaction Pointer</div>
                        <div className="text-2xl font-black tracking-tighter tabular-nums">{lastTransaction.id}</div>
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{new Date().toLocaleString()}</div>
                    </div>
                    <div className="text-right space-y-2">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Consuming Subject</div>
                        <div className="text-xl font-black uppercase tracking-tight">{lastTransaction.patientName}</div>
                        <div className="text-[9px] font-black text-rose-600 uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-lg">Validated Identity</div>
                    </div>
                </div>

                <table className="w-full mb-16">
                    <thead>
                        <tr className="border-b-4 border-slate-950">
                            <th className="py-6 text-left text-[11px] font-black uppercase tracking-[0.4em]">Distribution Object</th>
                            <th className="py-6 text-center text-[11px] font-black uppercase tracking-[0.4em]">Quota</th>
                            <th className="py-6 text-right text-[11px] font-black uppercase tracking-[0.4em]">Amortized</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-100">
                        {lastTransaction.items.map((item, idx) => (
                            <tr key={idx} className="group">
                                <td className="py-8">
                                    <div className="text-base font-black uppercase tracking-tight group-hover:translate-x-2 transition-transform">{item.name}</div>
                                    <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{item.category}</div>
                                </td>
                                <td className="py-8 text-center text-lg font-black tabular-nums">{item.quantity}</td>
                                <td className="py-8 text-right text-lg font-black tabular-nums font-mono">${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="border-t-4 border-slate-950">
                            <td colSpan="2" className="py-10 text-right text-[12px] font-black uppercase tracking-[0.5em] text-slate-500">Aggregate Yield</td>
                            <td className="py-10 text-right text-4xl font-black tracking-tighter tabular-nums drop-shadow-xl italic">${lastTransaction.total.toFixed(2)}</td>
                        </tr>
                    </tfoot>
                </table>

                <div className="grid grid-cols-2 gap-16 mt-24">
                    <div className="text-center pt-10 border-t-2 border-slate-200/50">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-12">Subject acknowledgement</div>
                        <div className="h-0.5 bg-slate-100 rounded"></div>
                    </div>
                    <div className="text-center pt-10 border-t-2 border-slate-200/50">
                        <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] mb-4">Authorized Dispenser</div>
                        <div className="text-lg font-serif italic text-rose-600 opacity-60 mb-3 select-none">Institutional Auth Digital</div>
                        <div className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-950 opacity-40 leading-none">{user.name}</div>
                    </div>
                </div>

                <div className="mt-20 text-center pb-10">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] leading-relaxed max-w-sm mx-auto">
                        Notice: Ledger records are final. Physical returns require medical clearance within 72 clinical hours.
                    </p>
                    <div className="mt-12 flex justify-center gap-6 no-print">
                        <button 
                            onClick={() => window.print()} 
                            className="px-12 py-5 bg-black text-white rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.5em] hover:bg-rose-600 transition-all flex items-center gap-4 shadow-4xl active:scale-95 border-b-6 border-slate-800"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                            Generate Archive
                        </button>
                    </div>
                </div>
            </div>
          </div>
          
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * { visibility: hidden; }
              #receipt-content, #receipt-content * { visibility: visible; }
              #receipt-content { position: absolute; left: 0; top: 0; width: 100%; border: none !important; }
              .no-print { display: none !important; }
              .bg-slate-50, .bg-slate-100 { background-color: transparent !important; }
            }
          `}} />
        </div>
      )}

      {/* Floating Clinical Assistant */}
      {isChatOpen && (
        <div className="fixed bottom-10 right-10 w-[min(calc(100%-4rem),480px)] glass bg-black/95 rounded-[4rem] shadow-4xl z-[1000] flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 duration-700 border-2 border-rose-600/20 backdrop-blur-3xl">
          <div className="bg-rose-600 p-10 flex justify-between items-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-[80px] -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-1000"></div>
            <div className="flex items-center gap-6 relative z-10">
              <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-rose-600 text-3xl shadow-4xl animate-bounce" style={{ animationDuration: '3s' }}>🤖</div>
              <div>
                <h3 className="text-white font-black text-xs uppercase tracking-[0.5em] leading-none mb-2">Clinical Assistant</h3>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                   <p className="text-rose-100 text-[10px] font-black uppercase tracking-[0.3em]">Neural Core Online</p>
                </div>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/10 text-white/40 hover:text-white hover:bg-white/20 transition-all text-4xl font-light leading-none relative z-10">&times;</button>
          </div>
          
          <div className="flex-1 p-10 overflow-y-auto max-h-[450px] space-y-8 custom-scrollbar bg-black">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                <div className={`max-w-[85%] px-8 py-5 rounded-[2.5rem] text-[13px] font-black leading-relaxed shadow-4xl ${
                  msg.role === 'user' 
                  ? 'bg-rose-600 text-white rounded-br-none' 
                  : 'bg-white/10 border-2 border-white/5 text-slate-200 rounded-bl-none italic'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="p-8 bg-black border-t-2 border-white/5">
            <div className="relative group">
              <input 
                type="text" 
                className="w-full pl-8 pr-20 py-6 bg-white/5 border-2 border-white/10 rounded-[2.5rem] outline-none focus:border-rose-600 transition-all font-black text-white placeholder:text-slate-600 text-sm tracking-tight uppercase"
                placeholder="QUERY METADATA..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="absolute right-3 top-3 bottom-3 w-14 bg-rose-600 text-white rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-4xl active:scale-90 overflow-hidden group/btn">
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover/btn:translate-y-0 transition-transform"></div>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="relative z-10"><path d="m12 19 7-7-7-7"/><path d="M19 12H5"/></svg>
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Disclaimer Modal */}
      {showDisclaimer && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-center z-[5000] p-6 animate-in fade-in duration-1000">
          <div className="glass p-16 rounded-[5rem] w-full max-w-2xl text-center bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl relative overflow-hidden group">
            <div className="absolute -top-40 -left-40 w-80 h-80 bg-rose-600/10 rounded-full blur-[140px] pointer-events-none group-hover:bg-rose-600/20 transition-all duration-1000"></div>
            <div className="w-28 h-28 bg-rose-600 rounded-[2.5rem] flex items-center justify-center text-6xl mx-auto mb-10 shadow-4xl shadow-rose-600/30 animate-pulse relative z-10">⚠️</div>
            <h2 className="text-5xl font-black text-slate-950 dark:text-white tracking-tighter mb-8 uppercase leading-tight relative z-10">Institutional <br /><span className="text-rose-600">Sync Protocol</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-black leading-relaxed mb-12 max-w-lg mx-auto uppercase tracking-[0.1em] opacity-80 relative z-10">
              This terminal is for authorized clinical distribution only. Every transaction is logged permanently in the institutional ledger. Dispense protocol is restricted to medical staff; only Administration can modify or purge registry nodes. Unauthorized access is a violation of secure protocols.
            </p>
            <button 
              onClick={() => {
                sessionStorage.setItem('pharmacy_disclaimer_seen', 'true');
                setShowDisclaimer(false);
              }}
              className="px-16 py-8 bg-black dark:bg-rose-600 text-white rounded-[3rem] font-black text-[11px] uppercase tracking-[0.6em] shadow-4xl hover:scale-105 active:scale-95 transition-all relative z-10 border-b-8 border-rose-800"
            >
              Acknowledge & Sync
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyDashboard;
