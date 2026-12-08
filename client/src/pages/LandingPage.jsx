import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  CalendarClock,
  ReceiptText,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Unlock,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { healthAPI } from '../services/api';

const FEATURES = [
  {
    icon: CalendarClock,
    title: 'Immutable Unlock Dates',
    description:
      'Once you lock a goal target date, the backend rejects any attempt to move it earlier — keeping your commitment intact.',
  },
  {
    icon: Lock,
    title: 'Server-Enforced Withdrawal Locks',
    description:
      'Simulated withdrawals are blocked at the API layer until the unlock timestamp arrives, preventing premature dips.',
  },
  {
    icon: ReceiptText,
    title: 'Transparent Audit Ledger',
    description:
      'Every deposit and withdrawal logs an immutable snapshot with running balance and optional notes for full accountability.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Financial Risk',
    description:
      'Track personal or friend-group savings milestones cleanly without linking bank accounts or handling real custody.',
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [apiStatus, setApiStatus] = useState(null);

  useEffect(() => {
    healthAPI
      .check()
      .then((data) => setApiStatus(data?.database?.status || 'connected'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14),transparent_60%)]" />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Private savings-goal tracking with zero financial risk
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
                Lock your goals.{' '}
                <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                  Hit every milestone.
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
                Vultix helps you and your circle set clear savings targets, log deposits, and
                enforce discipline with immutable unlock dates — all without connecting a bank.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
                  >
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
                    >
                      Start Your Vault
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-6 py-3 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Visual Vault Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Vault Preview
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                    <Lock className="h-3 w-3" />
                    Locked · 42 days left
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">Summer Group Retreat</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Unlock date: Jul 15, 2027 (Immutable)
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono text-white">$1,850.00</span>
                    <span className="text-xs font-mono text-slate-400">of $2,500.00</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>74% funded</span>
                    <span>$650.00 remaining</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Last deposit: +$250.00</span>
                  </div>
                  <span className="text-slate-500">Ledger verified</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Built for commitment and clarity
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-400">
              Every rule is enforced server-side so your savings targets stay honest from day one.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 hover:border-slate-700 transition"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                <Unlock className="h-3.5 w-3.5" />
                Ready in seconds
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Set your first savings goal today
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Create an account, choose your currency, and lock in your target date.
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Vultix — Private Savings-Goal Tracker</span>
          <span className="inline-flex items-center gap-2 font-mono">
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus === 'connected'
                  ? 'bg-emerald-400'
                  : apiStatus === 'offline'
                  ? 'bg-amber-400'
                  : 'bg-slate-600'
              }`}
            />
            API DB: {apiStatus || 'checking...'}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
