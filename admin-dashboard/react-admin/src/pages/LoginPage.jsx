/**
 * Login Page — Light SaaS split-screen design
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success('Welcome back!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[540px] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700" />
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute top-1/3 right-1/4 w-32 h-32 rounded-full bg-white/5" />
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-lg font-bold text-white">Aaravix</span>
          </div>

          <div>
            <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">Admin<br />Dashboard</h1>
            <p className="text-base text-white/60 max-w-[300px] leading-relaxed">
              Manage your applications, contacts, and analytics — all in one place.
            </p>
            <div className="flex flex-wrap gap-2 mt-8">
              {['Secure Auth', 'Real-time Data', 'Analytics'].map(tag => (
                <span key={tag} className="px-3 py-1.5 rounded-full text-[11px] font-medium text-white/80 bg-white/10 border border-white/10">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-white/30">© 2026 Aaravix Solutions</p>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-surface-50">
        <div className="w-full max-w-[400px] animate-fade-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-sm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-base font-bold text-surface-900">Aaravix Admin</span>
          </div>

          <h2 className="text-2xl font-bold text-surface-900 mb-1.5">Welcome back</h2>
          <p className="text-sm text-surface-500 mb-8">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-surface-700 mb-2">Username</label>
              <input id="login-username" type="text" value={username}
                onChange={e => setUsername(e.target.value)}
                onFocus={() => setFocused('u')} onBlur={() => setFocused(null)}
                placeholder="Enter your username" autoComplete="username" autoFocus
                className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-surface-900 placeholder-surface-400 transition-all duration-200 focus:outline-none ${
                  focused === 'u' ? 'border-primary-500 ring-[3px] ring-primary-500/10 shadow-sm' : 'border-surface-300 hover:border-surface-400'
                }`} />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-surface-700 mb-2">Password</label>
              <div className="relative">
                <input id="login-password" type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused('p')} onBlur={() => setFocused(null)}
                  placeholder="Enter your password" autoComplete="current-password"
                  className={`w-full px-4 py-3 pr-12 rounded-xl bg-white border text-sm text-surface-900 placeholder-surface-400 transition-all duration-200 focus:outline-none ${
                    focused === 'p' ? 'border-primary-500 ring-[3px] ring-primary-500/10 shadow-sm' : 'border-surface-300 hover:border-surface-400'
                  }`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-surface-400 hover:text-surface-600 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="group w-full py-3.5 rounded-xl text-sm font-semibold text-white gradient-primary shadow-lg shadow-primary-500/20 hover:shadow-xl hover:shadow-primary-500/30 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></>
              )}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-surface-200">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-surface-700">Secure Connection</p>
                <p className="text-[10px] text-surface-400">Protected with HTTP-only cookies</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
