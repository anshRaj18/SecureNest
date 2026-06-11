import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { NavbarGenerate } from './NavbarGenerate';

const initialForm = {
  name: '',
  email: '',
  password: '',
};

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register } = useAuth();

  const handleChange = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === 'register') {
        await register(form);
        toast.success('Account created successfully');
      } else {
        await login({ email: form.email, password: form.password });
        toast.success('Signed in successfully');
      }
    } catch (error) {
      toast.error(error.message || 'Unable to continue');
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setForm(initialForm);
  };

  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,#d8f7da_0%,#f8fafc_45%,#e2e8f0_100%)]" />
      <NavbarGenerate />
      <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-5xl flex-col justify-center gap-10 px-4 py-10 lg:flex-row lg:items-center">
        <section className="max-w-xl text-slate-900">
          <p className="mb-3 inline-block rounded-full border border-green-300 bg-white/70 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-green-800">
            Private Password Vault
          </p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Keep your passwords close without fighting your login flow.
          </h1>
          <p className="mt-4 text-lg text-slate-700">
            SecureNest now signs you in directly with the app backend. Create an account, save passwords, and manage everything from one smooth flow.
          </p>
        </section>

        <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur">
          <div className="mb-6 flex rounded-full bg-slate-100 p-1">
            <button
              className={`w-1/2 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
              onClick={() => setMode('login')}
              type="button"
            >
              Sign In
            </button>
            <button
              className={`w-1/2 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === 'register' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
              onClick={() => setMode('register')}
              type="button"
            >
              Create Account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Name</label>
                <input
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900"
                  name="name"
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  type="text"
                  value={form.name}
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
              <input
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900"
                name="email"
                onChange={handleChange}
                placeholder="you@example.com"
                required
                type="email"
                value={form.email}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
              <input
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900"
                minLength={6}
                name="password"
                onChange={handleChange}
                placeholder="At least 6 characters"
                required
                type="password"
                value={form.password}
              />
            </div>

            <button
              className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Please wait...' : mode === 'register' ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {mode === 'register' ? 'Already have an account?' : 'Need an account?'}{' '}
            <button className="font-semibold text-slate-900 underline" onClick={switchMode} type="button">
              {mode === 'register' ? 'Sign in instead' : 'Create one now'}
            </button>
          </p>
        </section>
      </div>
    </>
  );
}
