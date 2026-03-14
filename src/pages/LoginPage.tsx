import { useState, type FormEvent } from 'react';
import { Shield } from 'lucide-react';
import useAuth from '@/hooks/useAuth';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
    } catch (err: unknown) {
      // Try to extract `detail` from the error response body
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Invalid credentials. Please try again.';
      setError(message);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-background"
    >
      {/* Card */}
      <div
        className="w-full max-w-[400px] rounded-xl p-8 flex flex-col gap-6 bg-white border border-border shadow-xl"
      >
        {/* Header */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center bg-primary/10"
          >
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-foreground">
              AttackSimulator
            </h1>
            <p className="text-sm mt-0.5 text-muted-foreground">
              Security Operations Platform
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-sm font-medium text-foreground"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@company.com"
              disabled={isLoading}
              className="w-full px-3 py-2.5 rounded-md text-sm outline-none transition-all disabled:opacity-50 bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-foreground"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className="w-full px-3 py-2.5 rounded-md text-sm outline-none transition-all disabled:opacity-50 bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-center text-destructive">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-all mt-1 bg-primary text-white hover:bg-primary-light disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
