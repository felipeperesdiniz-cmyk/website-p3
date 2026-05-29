import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import type { UserRole } from '../types';

const DEMO_ROLES: { role: UserRole; label: string; color: string; desc: string }[] = [
  { role: 'coach', label: 'Coach / Admin', color: '#7B5CFA', desc: 'Team overview, calendar, lineups' },
  { role: 'strength_coach', label: 'S&C Coach', color: '#FF8C42', desc: 'Programs, lifts, load management' },
  { role: 'physio', label: 'Physiotherapist', color: '#4DA6FF', desc: 'Injuries, rehab, RTP tracker' },
  { role: 'athlete', label: 'Athlete', color: '#00E5A0', desc: 'Today\'s workout, check-in, progress' },
];

export default function SignIn() {
  const navigate = useNavigate();
  const { signIn, setDemoRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'demo'>('login');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signIn(email, password);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      navigate('/app');
    }
  };

  const handleDemo = (role: UserRole) => {
    setDemoRole(role);
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Back to landing */}
        <Link to="/" className="flex items-center gap-1.5 text-content-muted hover:text-content-primary text-sm mb-6 group transition-colors">
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to home
        </Link>

        {/* Card */}
        <div className="bg-bg-card border border-border rounded-2xl p-8 shadow-2xl animate-fade-in">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap size={20} className="text-bg" />
            </div>
            <div>
              <h1 className="font-bold text-content-primary text-lg leading-tight">P3rformX</h1>
              <p className="text-content-muted text-xs">Athlete Performance OS</p>
            </div>
          </div>

          {/* Tab switcher */}
          <div className="flex border border-border rounded-lg p-1 mb-6 bg-bg-elevated">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'login' ? 'bg-bg-card text-content-primary shadow-sm' : 'text-content-muted hover:text-content-secondary'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('demo')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'demo' ? 'bg-bg-card text-content-primary shadow-sm' : 'text-content-muted hover:text-content-secondary'}`}
            >
              Try Demo
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <h2 className="text-xl font-bold text-content-primary mb-1">Welcome back</h2>
              <p className="text-content-muted text-sm mb-6">
                {isSupabaseConfigured ? 'Sign in to your P3rformX account' : 'Supabase not configured — use Demo mode to explore'}
              </p>

              {!isSupabaseConfigured && (
                <div className="bg-status-yellow/10 border border-status-yellow/30 rounded-xl p-3 mb-4 text-xs text-status-yellow">
                  <strong>Dev mode:</strong> Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to <code className="font-mono">web/.env</code> to enable real auth.
                  Switch to "Try Demo" to explore without credentials.
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs text-content-muted block mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input"
                    placeholder="you@team.com"
                    autoComplete="email"
                    required
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-content-muted">Password</label>
                    <button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="input pr-10"
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary"
                    >
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-status-red/10 border border-status-red/30 rounded-lg p-3 text-xs text-status-red">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !isSupabaseConfigured}
                  className="btn-primary w-full justify-center py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                      Signing in…
                    </span>
                  ) : 'Sign In'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-content-primary mb-1">Explore P3rformX</h2>
              <p className="text-content-muted text-sm mb-5">Choose a role to try the full platform — no account needed</p>
              <div className="space-y-3">
                {DEMO_ROLES.map(d => (
                  <button
                    key={d.role}
                    onClick={() => handleDemo(d.role)}
                    className="w-full flex items-center gap-3 p-4 rounded-xl border border-border hover:border-opacity-60 bg-bg-elevated hover:bg-bg-card transition-all group text-left"
                    style={{ '--hover-border': d.color } as React.CSSProperties}
                  >
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: d.color + '20', border: `1px solid ${d.color}40` }}>
                      <Zap size={16} style={{ color: d.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-content-primary">{d.label}</p>
                      <p className="text-xs text-content-muted">{d.desc}</p>
                    </div>
                    <span className="text-content-muted group-hover:text-content-primary transition-colors text-lg">→</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-content-muted mt-4">
          Don't have an account?{' '}
          <a href="mailto:hello@p3rformx.com" className="text-primary hover:underline">Contact us</a>
          {' '}to get started.
        </p>
      </div>
    </div>
  );
}
