'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { LogOut, User, Settings } from 'lucide-react'

export default function AuthButton() {
  const { user, isSignedIn } = useUser()
  const { signOut } = useClerk()

  if (!isSignedIn) {
    return null
  }

  return (
    <div className="flex items-center space-x-2 p-2 bg-gray-800 rounded-lg">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-medium text-gray-100">{user?.firstName || 'User'}</div>
          <div className="text-xs text-gray-400">{user?.emailAddresses?.[0] || 'user@example.com'}</div>
        </div>
      </div>
      <button
        onClick={() => signOut()}
        className="p-2 hover:bg-gray-700 rounded transition-colors"
        title="Sign out"
      >
        <LogOut className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  )
}
