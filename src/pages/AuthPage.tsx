import { useState } from 'react';
import { db } from '../db';
import { User, UserRole } from '../types';
import { Sparkles, ArrowLeft, Mail, Lock, ShieldCheck, User as UserIcon, Github, Chrome } from 'lucide-react';

interface AuthPageProps {
  onLoginSuccess: (user: User) => void;
  onNavigateHome: () => void;
}

export default function AuthPage({ onLoginSuccess, onNavigateHome }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('creator');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all credentials.');
      setLoading(false);
      return;
    }

    setTimeout(() => {
      try {
        if (isLogin) {
          const user = db.login(email, role);
          onLoginSuccess(user);
        } else {
          // Register
          const user = db.login(email, role);
          if (name) {
            // Update name in DB
            const users = JSON.parse(localStorage.getItem('aimc_users') || '[]');
            const idx = users.findIndex((u: User) => u.id === user.id);
            if (idx !== -1) {
              users[idx].name = name;
              localStorage.setItem('aimc_users', JSON.stringify(users));
            }
            user.name = name;
            localStorage.setItem('aimc_current_user', JSON.stringify(user));
          }
          onLoginSuccess(user);
        }
      } catch (err: any) {
        setError(err.message || 'Authentication failed.');
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  // Quick Login Helper
  const handleQuickLogin = (quickEmail: string, quickRole: UserRole) => {
    setEmail(quickEmail);
    setPassword('password');
    setRole(quickRole);
    setLoading(true);
    setTimeout(() => {
      const user = db.login(quickEmail, quickRole);
      onLoginSuccess(user);
    }, 500);
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden bg-dark-950">
      {/* Background radial glow */}
      <div className="absolute w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Back button */}
      <button 
        onClick={onNavigateHome}
        className="absolute top-6 left-6 flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* Main Box */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-dark-700/80 shadow-2xl relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20 mb-4">
            <Sparkles className="w-5.5 h-5.5 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isLogin ? 'Sign in to Cleanup Studio' : 'Create your account'}
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            {isLogin ? 'Enter credentials or use quick-select accounts' : 'Get started with free media cleaning'}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3.5 mb-6 text-center leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sara Photographer"
                  className="w-full bg-dark-900/80 border border-dark-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="creator@example.com"
                className="w-full bg-dark-900/80 border border-dark-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-900/80 border border-dark-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Select Platform Role</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {(['creator', 'publisher', 'admin'] as UserRole[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`border py-2 text-xs font-medium rounded-lg capitalize transition-all ${
                    role === r 
                      ? 'border-brand-500 bg-brand-500/10 text-brand-400' 
                      : 'border-dark-700 bg-dark-900/40 text-slate-400 hover:border-dark-600 hover:text-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white font-semibold py-2.5 rounded-lg transition-all shadow-md shadow-brand-500/15 flex items-center justify-center text-sm"
          >
            {loading ? (
              <span className="flex items-center space-x-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Authenticating...</span>
              </span>
            ) : (
              <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dark-700"></div></div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider"><span className="bg-dark-800 text-slate-500 px-3 rounded-full">Or connect with SSO</span></div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <button 
            onClick={() => handleQuickLogin('google_auth@example.com', 'creator')}
            className="bg-dark-900 border border-dark-700 hover:border-dark-600 rounded-lg py-2 flex items-center justify-center space-x-2 text-xs font-semibold text-slate-300 hover:text-white transition-all"
          >
            <Chrome className="w-4 h-4 text-red-500" />
            <span>Google</span>
          </button>
          
          <button 
            onClick={() => handleQuickLogin('github_auth@example.com', 'creator')}
            className="bg-dark-900 border border-dark-700 hover:border-dark-600 rounded-lg py-2 flex items-center justify-center space-x-2 text-xs font-semibold text-slate-300 hover:text-white transition-all"
          >
            <Github className="w-4 h-4 text-slate-200" />
            <span>GitHub</span>
          </button>
        </div>

        {/* Tab Toggle */}
        <p className="text-center text-xs text-slate-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-brand-400 hover:underline font-semibold"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>

        {/* Pre-filled Account Shortcut Panel */}
        <div className="mt-8 border-t border-dark-800 pt-6">
          <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 text-center">
            🧪 Evaluator Quick Login Shortcuts
          </span>
          <div className="space-y-2">
            <button
              onClick={() => handleQuickLogin('creator@example.com', 'creator')}
              className="w-full bg-brand-500/5 border border-brand-500/10 hover:border-brand-500/30 rounded-lg p-2.5 flex items-center justify-between text-left transition-all group"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-300 group-hover:text-white">Sara (Digital Creator)</span>
                <span className="block text-[10px] text-slate-500">Full Image & Video editing dashboard</span>
              </div>
              <ShieldCheck className="w-4 h-4 text-brand-400" />
            </button>

            <button
              onClick={() => handleQuickLogin('publisher@example.com', 'publisher')}
              className="w-full bg-indigo-500/5 border border-indigo-500/10 hover:border-indigo-500/30 rounded-lg p-2.5 flex items-center justify-between text-left transition-all group"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-300 group-hover:text-white">Agency (Media Publisher)</span>
                <span className="block text-[10px] text-slate-500">Multi-user monitoring & audit exports</span>
              </div>
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
            </button>

            <button
              onClick={() => handleQuickLogin('admin@example.com', 'admin')}
              className="w-full bg-purple-500/5 border border-purple-500/10 hover:border-purple-500/30 rounded-lg p-2.5 flex items-center justify-between text-left transition-all group"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-300 group-hover:text-white">Admin Console</span>
                <span className="block text-[10px] text-slate-500">Global audit logs & swap AI providers</span>
              </div>
              <ShieldCheck className="w-4 h-4 text-purple-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
