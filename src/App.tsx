import React, { useState, useEffect } from "react";
import { Login } from "./components/Login";
import { StudentPortal } from "./components/StudentPortal";
import { ParentPortal } from "./components/ParentPortal";
import { TeacherPortal } from "./components/TeacherPortal";
import { AdminPortal } from "./components/AdminPortal";
import { AdminSetup } from "./components/AdminSetup";
import { signOut, getCurrentUser, getAccessToken } from "./utils/api";

/**
 * Student Management System - University Database Integration
 *
 * Powered by Supabase backend with real authentication and data storage.
 */



/* ----------------------- App ----------------------- */
export default function App(): JSX.Element {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<"admin" | "student" | "parent" | "teacher" | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showSetup, setShowSetup] = useState<boolean>(false);

  // Check for existing session on mount
  useEffect(() => {
    async function checkSession() {
      const token = getAccessToken();
      if (token) {
        try {
          const data = await getCurrentUser();
          if (data.user) {
            setCurrentUser(data.user);
            setUserRole(data.user.role);
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error('Session check failed:', error);
          // Clear invalid token
          localStorage.removeItem('accessToken');
        }
      }
      setIsLoading(false);
    }

    checkSession();
  }, []);

  /* ---------- authentication ---------- */
  function handleLogin(user: any) {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setUserRole(user.role);
  }

  async function handleLogout() {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
    setUserRole(null);
  }

  // Show loading state while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show setup wizard for first-time users
  if (showSetup) {
    return <AdminSetup onComplete={() => setShowSetup(false)} onBack={() => setShowSetup(false)} />;
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} onShowSetup={() => setShowSetup(true)} />;
  }

  // Show student portal for student users
  if (userRole === "student") {
    return <StudentPortal onLogout={handleLogout} />;
  }

  // Show parent portal for parent users
  if (userRole === "parent") {
    return <ParentPortal onLogout={handleLogout} />;
  }

  // Show teacher portal for teacher users
  if (userRole === "teacher") {
    return <TeacherPortal onLogout={handleLogout} />;
  }

  // Show admin/faculty portal for admin users
  return <AdminPortal onLogout={handleLogout} />;
}
