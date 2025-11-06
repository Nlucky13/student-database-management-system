import React, { useState } from "react";
import { signUp, signIn } from "../utils/api";
import { CheckCircle, AlertCircle } from "lucide-react";
import { SeedDataButton } from "./SeedDataButton";

interface AdminSetupProps {
  onComplete: () => void;
  onBack?: () => void;
}

export function AdminSetup({ onComplete, onBack }: AdminSetupProps): JSX.Element {
  const [step, setStep] = useState<'welcome' | 'create-admin' | 'success'>('welcome');
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.name || !formData.email || !formData.password) {
      setError("All fields are required");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      // Create admin account
      await signUp(formData.email, formData.password, 'admin', {
        name: formData.name,
        permissions: ['all']
      });

      // Automatically sign in the admin user so they can seed data
      await signIn(formData.email, formData.password);

      setStep('success');
    } catch (err: any) {
      console.error('Admin creation error:', err);
      setError(err.message || 'Failed to create admin account');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background dark flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {step === 'welcome' && (
          <div className="bg-card rounded-lg shadow-sm p-8 border border-border">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/10 rounded-full mb-4">
                <AlertCircle className="w-8 h-8 text-blue-400" />
              </div>
              <h1 className="text-3xl text-white mb-2">
                Welcome to Student Management System
              </h1>
              <p className="text-muted-foreground">
                Database Integration Setup
              </p>
            </div>

            <div className="space-y-4 mb-8 text-left">
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-white mb-2">🎓 What's Included:</h3>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Complete student records management</li>
                  <li>• Course and enrollment tracking</li>
                  <li>• Grade and assessment management</li>
                  <li>• Attendance monitoring system</li>
                  <li>• Fee and payment tracking</li>
                  <li>• Multi-role authentication (Admin, Teacher, Student, Parent)</li>
                </ul>
              </div>

              <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-4">
                <h3 className="text-blue-400 mb-2">🔐 First-Time Setup:</h3>
                <p className="text-sm text-muted-foreground">
                  To get started, you'll need to create an administrator account. 
                  This account will have full access to manage the system, create users, 
                  and configure university settings.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              {onBack && (
                <button
                  onClick={onBack}
                  className="flex-1 bg-gray-700 text-white rounded-md py-3 font-medium hover:bg-gray-600 transition-colors text-center"
                >
                  Back to Login
                </button>
              )}
              <button
                onClick={() => setStep('create-admin')}
                className="flex-1 bg-[rgba(0,144,255,1)] text-white rounded-md py-3 font-medium hover:bg-primary/90 transition-colors text-center"
              >
                Create Administrator Account
              </button>
            </div>
          </div>
        )}

        {step === 'create-admin' && (
          <div className="bg-card rounded-lg shadow-sm p-8 border border-border">
            <div className="text-center mb-6">
              <h2 className="text-2xl text-white mb-2">
                Create Administrator Account
              </h2>
              <p className="text-muted-foreground">
                This will be the primary admin account for your university
              </p>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-5">
              <div>
                <label className="block text-sm text-[rgba(255,255,255,1)] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  className="w-full bg-input-background border border-border rounded px-3 py-2 text-sm text-[rgba(161,161,161,1)] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  placeholder="Enter administrator name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm text-[rgba(255,255,255,1)] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  className="w-full bg-input-background border border-border rounded px-3 py-2 text-sm text-[rgba(161,161,161,1)] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  placeholder="admin@university.edu"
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
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, password: e.target.value }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm text-[rgba(255,255,255,1)] mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="w-full bg-input-background border border-border rounded px-3 py-2 text-sm text-[rgba(161,161,161,1)] focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  disabled={isLoading}
                />
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                  <p className="text-sm text-destructive-foreground">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  disabled={isLoading}
                  className="flex-1 bg-gray-700 text-white rounded-md py-2.5 font-medium hover:bg-gray-600 transition-colors disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-[rgba(0,144,255,1)] text-white rounded-md py-2.5 font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Creating Account..." : "Create Admin Account"}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'success' && (
          <div className="bg-card rounded-lg shadow-sm p-8 border border-border">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600/10 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl text-white mb-2">
                Setup Complete!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your administrator account has been created successfully.
              </p>

              <div className="bg-gray-800 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-white mb-3">Next Steps:</h3>
                <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                  <li>Sign in with your new administrator credentials</li>
                  <li>Create additional user accounts (teachers, students, parents)</li>
                  <li>Set up courses and academic programs</li>
                  <li>Configure system settings and preferences</li>
                </ol>
              </div>

              <div className="mb-6">
                <SeedDataButton />
              </div>

              <button
                onClick={onComplete}
                className="w-full bg-[rgba(0,144,255,1)] text-white rounded-md py-3 font-medium hover:bg-primary/90 transition-colors"
              >
                Continue to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
