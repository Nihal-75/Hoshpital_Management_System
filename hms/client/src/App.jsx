import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import React, { Suspense, lazy, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load components
const Login = lazy(() => import('./pages/Login'));
const PatientRegistration = lazy(() => import('./pages/PatientRegistration'));
const PatientList = lazy(() => import('./pages/PatientList'));
const PatientDetails = lazy(() => import('./pages/PatientDetails'));
const Appointments = lazy(() => import('./pages/Appointments'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const StaffManagement = lazy(() => import('./pages/StaffManagement'));
const ScheduleManager = lazy(() => import('./pages/ScheduleManager'));
const LabDashboard = lazy(() => import('./pages/LabDashboard'));
const PharmacyDashboard = lazy(() => import('./pages/PharmacyDashboard'));
const BillingDashboard = lazy(() => import('./pages/BillingDashboard'));
const Invoice = lazy(() => import('./pages/Invoice'));
const Reports = lazy(() => import('./pages/Reports'));
const Home = lazy(() => import('./pages/Home'));
const PathologyReport = lazy(() => import('./pages/PathologyReport'));
const Signup = lazy(() => import('./pages/Signup'));
const PatientProfile = lazy(() => import('./pages/PatientProfile'));

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  if (!user) return null;

  const navLinks = [
    { to: "/patients", label: "Registry", roles: ['Admin', 'Doctor', 'Staff'] },
    { to: "/appointments", label: "Schedule", roles: ['Admin', 'Doctor', 'Staff'] },
    { to: "/lab", label: "Pathology", roles: ['Admin', 'Doctor', 'Staff', 'Patient'] },
    { to: "/pharmacy", label: "Pharmacy", roles: ['Admin', 'Doctor', 'Staff', 'Patient'] },
    { to: "/billing", label: "Billing", roles: ['Admin', 'Staff'] },
    { to: "/reports", label: "Analytics", roles: ['Admin'] },
    { to: "/staff", label: "Staff", roles: ['Admin'] },
    { to: "/patient-profile", label: "Profile", roles: ['Patient'] },
  ];

  const filteredLinks = navLinks.filter(link => link.roles.includes(user.role));

  return (
    <nav className="glass sticky top-0 z-[100] px-6 md:px-12 py-6 flex justify-between items-center bg-white/80 dark:bg-black/80 border-b-2 border-slate-100 dark:border-rose-900/20 backdrop-blur-3xl animate-in fade-in slide-in-from-top-4 duration-1000">
      <div className="flex items-center gap-12">
        <Link to="/" className="text-3xl font-black text-rose-600 dark:text-rose-500 tracking-tighter hover:scale-105 transition-all duration-500 uppercase shrink-0 leading-none group">
          Radhe <span className="text-slate-950 dark:text-white group-hover:text-rose-600 transition-colors">Radhe</span>
          <div className="text-[8px] font-black tracking-[0.8em] opacity-40 mt-1 block">HOSHPITAL_FLUX</div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex gap-10 items-center border-l-2 border-slate-100 dark:border-rose-900/20 pl-10">
          {filteredLinks.map(link => (
            <Link 
              key={link.to} 
              to={link.to} 
              className="text-[10px] font-black text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-500 transition-all uppercase tracking-[0.3em] relative group py-2"
            >
              {link.label}
              <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-rose-600 transition-all group-hover:w-full"></div>
            </Link>
          ))}
        </div>
      </div>
      
      <div className="flex gap-6 items-center">
        <ThemeToggle />

        {/* User Profile & Logout */}
        <div className="flex items-center gap-5 px-5 py-2.5 bg-slate-50 dark:bg-black/60 rounded-3xl border-2 border-slate-100 dark:border-rose-900/20 shadow-2xl relative group overflow-hidden">
          <div className="absolute inset-0 bg-rose-600/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-10 h-10 bg-black dark:bg-rose-600 text-white rounded-2xl flex items-center justify-center font-black text-xs shadow-3xl shadow-rose-600/20 shrink-0 border border-white/10 group-hover:rotate-12 transition-all">
              {user.name?.[0] || 'U'}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-slate-950 dark:text-white text-[10px] font-black uppercase tracking-tight truncate max-w-[100px] leading-none mb-1">{user.name.split(' ')[0]}</span>
              <span className="text-[8px] font-black text-rose-600 uppercase tracking-widest opacity-60 leading-none">{user.role}</span>
            </div>
            <button 
              onClick={logout} 
              className="text-slate-400 hover:text-rose-600 text-[10px] font-black tracking-[0.4em] cursor-pointer ml-2 transition-all uppercase hidden sm:flex items-center gap-2 group/btn"
              title="Terminate Secure Session"
            >
              <div className="w-1 h-3 bg-rose-600 group-hover/btn:h-4 transition-all"></div>
              QUIT
            </button>
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden w-12 h-12 flex items-center justify-center text-slate-800 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-2xl transition-all border-2 border-slate-100 dark:border-rose-900/20 shadow-xl"
        >
          {isOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          )}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 top-[90px] bg-white/95 dark:bg-black/95 backdrop-blur-3xl z-[90] p-10 animate-in fade-in slide-in-from-top-8 duration-700 flex flex-col justify-between">
           <div className="flex flex-col gap-6">
              <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.8em] mb-4 opacity-40">Portal Navigation</div>
              {filteredLinks.map(link => (
                <Link 
                  key={link.to} 
                  to={link.to} 
                  onClick={() => setIsOpen(false)}
                  className="p-8 text-4xl font-black text-slate-950 dark:text-white hover:text-rose-600 dark:hover:text-rose-500 rounded-[2.5rem] transition-all uppercase tracking-tighter border-b-2 border-slate-100 dark:border-rose-900/10 flex items-center justify-between group"
                >
                  {link.label}
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </Link>
              ))}
           </div>
           <button 
              onClick={logout}
              className="p-10 text-xl font-black text-white bg-rose-600 rounded-[3rem] transition-all uppercase tracking-[0.5em] text-center shadow-4xl shadow-rose-600/30 border-b-8 border-rose-800 active:translate-y-2 active:border-b-0"
            >
              Terminate Session
            </button>
        </div>
      )}
    </nav>
  );
};


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <Router>
        <Navbar />
        <ErrorBoundary>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black font-black text-rose-600 uppercase tracking-[0.5em] text-[12px] animate-pulse">
               Synchronizing Neural Application Node...
            </div>
          }>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route element={<ProtectedRoute />}>
                {/* General/Dashboard Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/admin" element={<Navigate to="/" replace />} />
                <Route path="/doctor" element={<Navigate to="/doctor-dashboard" replace />} />
                <Route path="/patient" element={<Navigate to="/register-patient" replace />} />
                <Route path="/staff-home" element={<Navigate to="/" replace />} />

                {/* Patient Management */}
                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Staff']} />}>
                  <Route path="/patients" element={<PatientList />} />
                  <Route path="/register-patient" element={<PatientRegistration />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Staff', 'Patient']} />}>
                  <Route path="/patients/:id" element={<PatientDetails />} />
                </Route>

                {/* Clinical Workflow */}
                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Staff']} />}>
                  <Route path="/appointments" element={<Appointments />} />
                </Route>
                
                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Doctor']} />}>
                  <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
                  <Route path="/manage-schedule" element={<ScheduleManager />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Staff', 'Doctor', 'Patient']} />}>
                  <Route path="/lab" element={<LabDashboard />} />
                  <Route path="/pathology-report/:id" element={<PathologyReport />} />
                  <Route path="/pharmacy" element={<PharmacyDashboard />} />
                  <Route path="/patient-profile" element={<PatientProfile />} />
                </Route>

                {/* Administrative & Billing */}
                <Route element={<ProtectedRoute allowedRoles={['Admin', 'Staff']} />}>
                  <Route path="/billing" element={<BillingDashboard />} />
                  <Route path="/invoice/:id" element={<Invoice />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
                  <Route path="/staff" element={<StaffManagement />} />
                  <Route path="/reports" element={<Reports />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Router>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
