import React, { useState } from "react";
import { signIn } from "../utils/api";

interface LoginProps {
  onLogin: (user: any) => void;
  onShowSetup?: () => void;
  error?: string;
}

export function Login({ onLogin, onShowSetup, error: propError }: LoginProps): JSX.Element {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(propError || null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await signIn(formData.email, formData.password);
      onLogin(data.user);
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background dark flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-white mb-2">
            Student Management System
          </h1>
          <p className="text-muted-foreground">
            Sign in to access the dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-card rounded-lg shadow-sm p-6 border border-border">
          <form onSubmit={handleSubmit} className="space-y-6">


            <div>
              <label className="block text-sm text-[rgba(255,255,255,1)] mb-2">
                Email
              </label>
              <input
                type="email"
                className="w-full bg-input-background border border-border rounded px-3 py-2 text-sm text-[rgba(161,161,161,1)] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm text-[rgba(255,255,255,1)] mb-2">
                Password
              </label>
              <input
                type="password"
                className="w-full bg-input-background border border-border rounded px-3 py-2 text-sm text-[rgba(161,161,161,1)] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, password: e.target.value }))
                }
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                <p className="text-sm text-destructive-foreground">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !formData.email || !formData.password}
              className="w-full bg-[rgba(0,144,255,1)] text-[rgba(255,255,255,1)] rounded-md py-2.5 font-medium hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[16px] text-center"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Setup Link */}
          <div className="mt-6 pt-6 border-t border-border">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">First Time Setup?</p>
              {onShowSetup && (
                <button
                  type="button"
                  onClick={onShowSetup}
                  className="text-blue-400 hover:text-blue-300 text-sm underline transition-colors"
                >
                  Create Administrator Account
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-xs text-muted-foreground">
            © 2024 Student Management System. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
