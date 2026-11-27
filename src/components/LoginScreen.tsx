import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  Building,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Shield,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TapButton } from './ui';
import type { Role } from '../types';

export function LoginScreen() {
  const { login, signup, loginAsDemo } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Sign in state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign up state
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpRole, setSignUpRole] = useState<Role>('student');
  const [signUpDepartment, setSignUpDepartment] = useState('');

  // Status & loading
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!signInEmail.trim()) {
      setErrorMessage('Please enter your registered campus email address.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = login(signInEmail, signInPassword);
      setLoading(false);
      if (!res.ok) {
        setErrorMessage(res.error || 'Login failed. Please check credentials.');
      }
    }, 350);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!signUpName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!signUpEmail.trim()) {
      setErrorMessage('Please enter your campus email address.');
      return;
    }
    if (signUpPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = signup({
        name: signUpName,
        email: signUpEmail,
        password: signUpPassword,
        role: signUpRole,
        department: signUpDepartment,
      });
      setLoading(false);
      if (!res.ok) {
        setErrorMessage(res.error || 'Registration failed.');
      }
    }, 400);
  };

  const handleDemoClick = (role: Role) => {
    setErrorMessage(null);
    setLoading(true);
    setTimeout(() => {
      loginAsDemo(role);
      setLoading(false);
    }, 300);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Decorative ambient blooms & light gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-12 right-12 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Glass Authentication Card */}
      <div className="relative z-10 w-full max-w-lg glass-deep border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 shadow-inner mb-3">
            <img
              src="/vanguard-logo.svg"
              alt="Vanguard"
              className="w-12 h-12 object-contain drop-shadow-lg"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-1.5">
            Van<span className="italic text-emerald-400">guard</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            Campus Protection, AI Incident Triage &amp; Resolution
          </p>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="flex p-1 rounded-2xl bg-slate-800/80 border border-slate-700/60 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
              mode === 'signin'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
              mode === 'signup'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert Pill */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs flex items-center gap-2 animate-shake">
            <AlertCircle size={15} className="shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 1-Click Instant Demo Logins (Super convenient for testing & presentations) */}
        <div className="mb-6 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/25">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center justify-between mb-2.5">
            <span className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-lime-300" /> 1-Click Instant Demo Access
            </span>
            <span className="text-[10px] text-slate-400 lowercase font-normal">no password needed</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoClick('student')}
              className="p-2.5 rounded-xl bg-slate-900/70 hover:bg-emerald-900/40 border border-slate-700/80 hover:border-emerald-400/50 text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white group-hover:text-emerald-300 flex items-center gap-1">
                  <GraduationCap size={13} className="text-amber-400" /> Student
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">Demo</span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium mt-1 truncate">Priya Sharma</div>
              <div className="text-[10px] text-slate-500 truncate">student@vanguard.edu</div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoClick('dispatcher')}
              className="p-2.5 rounded-xl bg-slate-900/70 hover:bg-emerald-900/40 border border-slate-700/80 hover:border-emerald-400/50 text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white group-hover:text-emerald-300 flex items-center gap-1">
                  <Shield size={13} className="text-emerald-400" /> Dispatcher
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">Staff</span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium mt-1 truncate">Officer Vikram Rao</div>
              <div className="text-[10px] text-slate-500 truncate">dispatcher@vanguard.edu</div>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-slate-700/60 w-full" />
          <span className="bg-slate-900 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
            Or {mode === 'signin' ? 'Sign in with credentials' : 'Register new member'}
          </span>
          <div className="border-t border-slate-700/60 w-full" />
        </div>

        {/* Form: Sign In */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Campus Email / Username</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="e.g. student@vanguard.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-300">Password</label>
                <span className="text-[10px] text-slate-400">demo: password123</span>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showSignInPassword ? 'text' : 'password'}
                  required
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowSignInPassword(!showSignInPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showSignInPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 text-emerald-600 focus:ring-emerald-500 bg-slate-900"
                />
                <span>Remember this browser</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setSignInEmail('student@vanguard.edu');
                  setSignInPassword('password123');
                }}
                className="text-emerald-400 hover:text-emerald-300 hover:underline"
              >
                Autofill demo
              </button>
            </div>

            <TapButton
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 btn-glow transition-all"
            >
              {loading ? (
                <span>Authenticating &amp; Opening Vanguard...</span>
              ) : (
                <>
                  <span>Enter Vanguard Portal</span>
                  <ArrowRight size={16} />
                </>
              )}
            </TapButton>
          </form>
        )}

        {/* Form: Sign Up */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  placeholder="e.g. Aryan Verma"
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Campus Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  placeholder="e.g. aryan@vanguard.edu"
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Role Radio Selectors */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Select Your Campus Role</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSignUpRole('student')}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    signUpRole === 'student'
                      ? 'bg-emerald-900/40 border-emerald-400 text-white'
                      : 'bg-slate-900/60 border-slate-700/80 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <GraduationCap size={16} className={signUpRole === 'student' ? 'text-amber-400' : 'text-slate-500'} />
                  <div>
                    <div className="font-extrabold text-xs text-white">Student / Resident</div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-0.5">Report, vouch &amp; earn points</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSignUpRole('dispatcher')}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    signUpRole === 'dispatcher'
                      ? 'bg-emerald-900/40 border-emerald-400 text-white'
                      : 'bg-slate-900/60 border-slate-700/80 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <Shield size={16} className={signUpRole === 'dispatcher' ? 'text-emerald-400' : 'text-slate-500'} />
                  <div>
                    <div className="font-extrabold text-xs text-white">Campus Dispatcher</div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-0.5">Staff &amp; security responders</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {signUpRole === 'student' ? 'Major / Department & Hostel' : 'Department / Response Team'}
              </label>
              <div className="relative">
                <Building size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={signUpDepartment}
                  onChange={(e) => setSignUpDepartment(e.target.value)}
                  placeholder={signUpRole === 'student' ? 'e.g. B.Tech Mechanical • Hostel C' : 'e.g. Campus Safety Unit 2'}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showSignUpPassword ? 'text' : 'password'}
                  required
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showSignUpPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <TapButton
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 btn-glow transition-all"
            >
              {loading ? (
                <span>Registering &amp; Opening Vanguard...</span>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Create Account &amp; Enter Portal</span>
                </>
              )}
            </TapButton>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-6 text-center text-[11px] text-slate-500">
          Encrypted Session • Vanguard Campus Security System • Google Gemini 2.5 AI Powered
        </div>
      </div>
    </div>
  );
}
