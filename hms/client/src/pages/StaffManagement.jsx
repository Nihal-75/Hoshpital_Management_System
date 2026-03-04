import { useEffect, useState } from 'react';
import API from '../api';
import staffIcon from '../assets/roles/staff.png';

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Doctor',
    department: '',
    specialization: ''
  });

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/staff');
      setStaff(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/staff', formData);
      setShowAddModal(false);
      setFormData({ name: '', email: '', password: '', role: 'Doctor', department: '', specialization: '' });
      fetchStaff();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register personnel');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/staff/${selectedPersonnel._id}`, formData);
      setShowEditModal(false);
      fetchStaff();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update personnel');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('CRITICAL: TERMINATE PERSONNEL NODE? ACCESS REVOCATION IS IMMEDIATE.')) {
      try {
        await API.delete(`/staff/${id}`);
        fetchStaff();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete personnel');
      }
    }
  };

  const openEditModal = (person) => {
    setSelectedPersonnel(person);
    setFormData({
      name: person.name,
      email: person.email,
      role: person.role,
      department: person.department || '',
      specialization: person.specialization || ''
    });
    setShowEditModal(true);
  };

  if (loading && staff.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[10px] animate-pulse">
        Synchronizing Personnel Registry...
    </div>
  );

  return (
    <div className="py-14 px-6 md:px-10 max-w-7xl mx-auto relative min-h-screen animate-in fade-in duration-1000 scanline">
      {/* Rose-Noir Kinetic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[800px] h-[800px] bg-rose-600/5 dark:bg-rose-600/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-[800px] h-[800px] bg-rose-500/5 dark:bg-rose-400/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-20 relative z-20">
        <header className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-rose-600/30 rounded-[3rem] blur-3xl group-hover:bg-rose-600/50 transition-all duration-700"></div>
            <div className="relative p-1 bg-black rounded-[3rem] border-2 border-white/10 overflow-hidden shadow-4xl group-hover:scale-105 transition-all duration-500">
               <img src={staffIcon} alt="Staff Control" className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-[2.5rem] opacity-90 shadow-3xl bg-black" />
            </div>
          </div>
          <div className="text-center md:text-left">
            <div className="absolute -top-16 -left-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-400/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="inline-flex items-center gap-4 mb-4">
               <div className="w-12 h-1 bg-rose-600 rounded-full"></div>
               <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.6em]">Institutional Authority</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-black text-slate-950 dark:text-white tracking-tighter mb-4 uppercase leading-none">
              Staff <span className="text-rose-600">Registry</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-black tracking-[0.4em] uppercase opacity-60 flex items-center gap-4 justify-center md:justify-start">
               Personnel Management • Security Audit • Credential Control
            </p>
          </div>
        </header>

        <button 
          onClick={() => { setShowAddModal(true); setError(''); }}
          className="w-full md:w-auto px-10 py-7 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.4em] transition-all shadow-4xl active:scale-[0.96] flex items-center justify-center gap-6 border-b-6 border-rose-800"
        >
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          </div>
          Register Personnel
        </button>
      </div>

      {/* Personnel Grid/Table */}
      <div className="glass-2 rounded-[4rem] overflow-hidden bg-white/60 dark:bg-slate-950/40 border-rose-200/20 dark:border-rose-900/10 shadow-4xl relative z-10 mb-20 overflow-x-auto custom-scrollbar">
        <table className="w-full text-left min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-black/60 border-b border-rose-900/10">
              <th className="px-12 py-12 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em]">Personnel Node</th>
              <th className="px-12 py-12 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em]">Protocol Role</th>
              <th className="px-12 py-12 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em]">Clinical Sector</th>
              <th className="px-12 py-12 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] text-right">Operations Terminal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rose-900/5">
            {staff.map(member => (
              <tr key={member._id} className="hover:bg-rose-600/[0.04] transition-all group duration-300">
                <td className="px-12 py-10 transition-all">
                  <div className="flex items-center gap-8">
                    <div className="w-16 h-16 rounded-[2rem] bg-rose-600 text-white flex items-center justify-center text-3xl font-black shadow-4xl shadow-rose-600/20 group-hover:scale-110 transition-transform duration-700 border-b-4 border-rose-800">
                      {member.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tighter mb-1 drop-shadow-sm">{member.name}</div>
                      <div className="text-[10px] text-rose-600 font-black uppercase tracking-[0.4em] opacity-60 font-mono italic">{member.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-12 py-10">
                  <span className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] border shadow-xl transition-all duration-700 ${
                    member.role === 'Doctor' ? 'bg-rose-600 text-white border-rose-500 shadow-rose-600/20' : 
                    member.role === 'Admin' ? 'bg-black text-white border-slate-700 shadow-slate-950/40' :
                    'bg-slate-100 dark:bg-rose-950/20 text-slate-500 dark:text-rose-400 border-rose-900/10'
                  }`}>
                    {member.role === 'Doctor' ? 'Physician Node' : member.role === 'Admin' ? 'System Authority' : 'Clinical Support'}
                  </span>
                </td>
                <td className="px-12 py-10">
                  <div className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-1">{member.department || 'GENERAL OPERATIONS'}</div>
                  <div className="text-[10px] text-rose-600/60 font-black uppercase tracking-[0.5em] italic">{member.specialization || 'SECURE ACCESS'}</div>
                </td>
                <td className="px-12 py-10 text-right">
                  <div className="flex gap-4 justify-end items-center opacity-0 group-hover:opacity-100 transition-all duration-700 translate-x-8 group-hover:translate-x-0">
                    <button 
                      onClick={() => openEditModal(member)}
                      className="w-14 h-14 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-4xl active:scale-90 border border-slate-200 dark:border-rose-900/20"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button 
                      onClick={() => handleDelete(member._id)}
                      className="w-14 h-14 glass text-rose-600 dark:text-rose-500 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-4xl active:scale-90 border border-rose-600/20"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal Overflow Component */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl flex justify-center items-center z-[500] p-6 animate-in fade-in duration-500">
           <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 rounded-full blur-[140px]"></div>
           </div>
           
           <div className="glass p-14 rounded-[4.5rem] w-full max-w-2xl relative overflow-hidden bg-white dark:bg-slate-950 border-rose-600/20 shadow-4xl animate-in zoom-in-95 duration-700">
              <div className="flex justify-between items-center mb-12">
                <div>
                  <h2 className="text-4xl font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">{showAddModal ? 'Register' : 'Update'} <br /><span className="text-rose-600">Personnel Node</span></h2>
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.5em] mt-3">Institutional Registry Authentication</p>
                </div>
                <button onClick={() => {setShowAddModal(false); setShowEditModal(false);}} className="w-16 h-16 flex items-center justify-center rounded-3xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-rose-600 transition-all text-4xl font-light border border-slate-200 dark:border-rose-900/30">&times;</button>
              </div>

              {error && (
                <div className="bg-rose-600 text-white p-6 rounded-3xl text-[11px] font-black uppercase tracking-[0.3em] mb-12 text-center shadow-4xl shadow-rose-600/20 border-b-6 border-rose-800">{error}</div>
              )}

              <form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Metadata Name</label>
                    <input type="text" className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none placeholder:opacity-20 translate-z-0" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="Full Name..." />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">System Protocol Role</label>
                    <div className="relative">
                      <select className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none cursor-pointer" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} disabled={showEditModal}>
                        <option value="Doctor">Physician Node</option>
                        <option value="Staff">Clinical Support</option>
                        <option value="Admin">System Authority</option>
                      </select>
                      <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Network Identity Alias (Email)</label>
                  <input type="email" className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none placeholder:opacity-20" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required disabled={showEditModal} placeholder="protocol@institute.org" />
                </div>

                {showAddModal && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Security Access Key (Password)</label>
                    <input type="password" placeholder="Protocol sequence 6+ units" className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none placeholder:opacity-20" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Clinical Sector Domain</label>
                    <input type="text" className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none placeholder:opacity-20" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} placeholder="e.g. NEURO_OPS" />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] ml-2">Specialization Metric</label>
                    <input type="text" className="w-full px-8 py-6 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-rose-900/30 rounded-3xl text-slate-950 dark:text-white font-black transition-all focus:ring-4 focus:ring-rose-500/10 focus:border-rose-600 appearance-none placeholder:opacity-20" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} placeholder="e.g. SYSTEMS_SURGEON" />
                  </div>
                </div>

                <button type="submit" className="w-full py-8 bg-black dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white rounded-[3rem] font-black text-[13px] uppercase tracking-[0.5em] transition-all shadow-4xl shadow-rose-600/20 active:scale-[0.98] border-b-8 border-rose-800 mt-8">
                  {showAddModal ? 'Commit Personnel Node' : 'Resolve Node Synchronization'}
                </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagement;
