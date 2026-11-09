import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

/* ─── Stub pages ─────────────────────────────────────────────────────────── */
const Home = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
    {/* Logo / wordmark */}
    <div className="text-center">
      <h1 className="text-6xl font-bold tracking-tighter text-[var(--color-text)]">
        Whip<span className="text-[var(--color-accent)]">lash</span>
      </h1>
      <p className="mt-3 text-[var(--color-text-muted)] text-lg">
        Rate and review your favourite songs &amp; albums.
      </p>
    </div>

    {/* Palette preview — remove once real UI is built */}
    <section className="card w-full max-w-sm p-5 space-y-3">
      <p className="text-xs uppercase tracking-widest text-[var(--color-text-faint)] mb-1">
        Colour palette preview
      </p>
      {[
        ['bg-[#1a0a1e]', 'Dark Plum 900 — background'],
        ['bg-[#2d1136]', 'Dark Plum 800 — card surface'],
        ['bg-[#5a2470]', 'Dark Plum 600 — border'],
        ['bg-[#f5edd8]', 'Warm Sand 100 — body text'],
        ['bg-[#c8f535]', 'Acid Lime 400 — accent'],
      ].map(([cls, label]) => (
        <div key={label} className="flex items-center gap-3">
          <span className={`h-6 w-6 rounded-full border border-[var(--color-border)] ${cls}`} />
          <span className="text-sm text-[var(--color-text-muted)]">{label}</span>
        </div>
      ))}
    </section>

    {/* CTA buttons */}
    <div className="flex gap-3">
      <Link to="/register" className="btn-primary">Get Started</Link>
      <Link to="/login"    className="btn-ghost">Sign In</Link>
    </div>
  </main>
);

const Login = () => (
  <main className="flex min-h-screen items-center justify-center px-4">
    <div className="card w-full max-w-sm p-8 space-y-5">
      <h2 className="text-2xl font-bold">Sign In</h2>
      <input className="input" type="email"    placeholder="Email or username" />
      <input className="input" type="password" placeholder="Password" />
      <button className="btn-primary w-full justify-center">Sign In</button>
      <p className="text-sm text-center text-[var(--color-text-muted)]">
        No account?{' '}
        <Link to="/register" className="text-[var(--color-accent)] hover:underline">
          Register
        </Link>
      </p>
    </div>
  </main>
);

const Register = () => (
  <main className="flex min-h-screen items-center justify-center px-4">
    <div className="card w-full max-w-sm p-8 space-y-5">
      <h2 className="text-2xl font-bold">Create Account</h2>
      <input className="input" type="text"     placeholder="Username" />
      <input className="input" type="email"    placeholder="Email" />
      <input className="input" type="password" placeholder="Password" />
      <button className="btn-primary w-full justify-center">Register</button>
      <p className="text-sm text-center text-[var(--color-text-muted)]">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--color-accent)] hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  </main>
);

/* ─── Root app ───────────────────────────────────────────────────────────── */
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"         element={<Home />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;
