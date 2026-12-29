import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Compass } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="theme-teal flex min-h-screen flex-col items-center justify-center bg-theme-background p-4">
        <div className="mb-4 flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-theme-teal text-theme-text shadow-lg shadow-theme-teal/30">
          <Compass className="w-7 h-7 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-theme-text">Verifying session...</p>
        <p className="mt-1 text-xs text-stone-500">Checking secure authentication state</p>
      </div>
    )
  }

  if (!user) {
    // Redirect to login preserving the attempted destination
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
