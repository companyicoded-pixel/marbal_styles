import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../services/authService';
import toast from 'react-hot-toast';
import { MdEmail, MdLock, MdLogin, MdStorefront, MdVisibility, MdVisibilityOff, MdInventory, MdReceipt, MdAssessment, MdPeople } from 'react-icons/md';

const FEATURES = [
  { icon: MdInventory,  text: 'Real-time inventory tracking' },
  { icon: MdReceipt,    text: 'Instant billing & invoicing' },
  { icon: MdAssessment, text: 'Detailed reports & analytics' },
  { icon: MdPeople,     text: 'Multi-user role management' },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative bg-slate-100 overflow-hidden">
      {/* ── Left Branding Panel ── */}
      <div className="hidden lg:flex w-5/12 xl:w-1/2 flex-col justify-between p-12 relative overflow-hidden flex-shrink-0 text-white">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img src="/Storebglogin.jpg" alt="Store Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-blue-900/80 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900 via-transparent to-transparent opacity-60" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
              <MdStorefront className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">Marble Pro</h1>
              <p className="text-blue-200 text-[10px] uppercase font-bold tracking-widest">Inventory Management</p>
            </div>
          </div>

          <h2 className="text-4xl xl:text-5xl font-black leading-tight mb-4">
            Manage your store<br />smarter & faster
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed max-w-sm opacity-90 font-medium">
            The complete billing and inventory solution for your marble & stone business.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          {FEATURES.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <Icon className="text-white text-base" />
              </div>
              <span className="text-sm font-bold text-blue-50">{text}</span>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-white/40 text-xs font-bold uppercase tracking-widest">© 2026 Marble Pro Systems</p>
      </div>

      {/* ── Right Login Panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative">
        {/* Mobile Background Image (Only visible on mobile) */}
        <div className="absolute inset-0 lg:hidden -z-10">
          <img src="/Storebglogin.jpg" alt="Mobile Background" className="w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-slate-100/80" />
        </div>

        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg bg-blue-600">
              <MdStorefront className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Marble Pro</h1>
              <p className="text-slate-500 text-xs font-bold uppercase">Inventory System</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-8 sm:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Welcome back</h2>
                <p className="text-slate-500 text-sm mt-1 font-medium">Log in to manage your billing software.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Email Address</label>
                  <div className="relative group">
                    <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-blue-600 transition-colors" />
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@marblepro.com"
                      className="w-full pl-12 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all font-medium" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Password</label>
                  <div className="relative group">
                    <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-blue-600 transition-colors" />
                    <input type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                      className="w-full pl-12 pr-12 py-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all font-medium" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors p-1">
                      {showPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:opacity-50">
                  {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <MdLogin className="text-lg" />}
                  {loading ? 'Signing in…' : 'SIGN IN'}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  New to Marble Pro?{' '}
                  <Link to="/register" className="text-blue-600 hover:text-blue-800 transition-colors">
                    Create Account
                  </Link>
                </p>
                <div className="mt-4 text-slate-300">
                  System Online · v2.1.0
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
