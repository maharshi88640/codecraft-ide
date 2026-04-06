import { ClerkProvider } from '@clerk/nextjs'

interface ClerkAuthProviderProps {
  children: React.ReactNode
}

export function ClerkAuthProvider({ children }: ClerkAuthProviderProps) {
  return (
    <ClerkProvider>
      {children}
    </ClerkProvider>
  )
}
