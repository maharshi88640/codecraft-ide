'use client'

import { useEffect, useState } from 'react'
import { Check, Crown } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function SuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isVerifying, setIsVerifying] = useState(true)

  useEffect(() => {
    const sessionId = searchParams.get('session_id')
    
    if (sessionId) {
      // Verify payment with Lemon Squeezy
      const verifyPayment = async () => {
        try {
          const response = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ session_id: sessionId }),
          })
          
          const result = await response.json()
          
          if (result.success) {
            setIsVerifying(false)
            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
              router.push('/?premium=activated')
            }, 2000)
          } else {
            setIsVerifying(false)
            router.push('/?payment=failed')
          }
        } catch (error) {
          console.error('Verification error:', error)
          setIsVerifying(false)
          router.push('/?payment=error')
        }
      }

      verifyPayment()
    } else {
      setIsVerifying(false)
      router.push('/?payment=no-session')
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
      <div className="text-center">
        {isVerifying ? (
          <div className="space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
            <h2 className="text-xl font-semibold mb-2">Verifying your payment...</h2>
            <p className="text-gray-400">Please wait while we confirm your premium subscription.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-lg text-gray-300 mb-4">Welcome to Code IDE Premium!</p>
            <div className="flex items-center space-x-2 bg-gray-800 px-4 py-2 rounded-lg">
              <Crown className="w-5 h-5 text-yellow-400" />
              <span className="font-medium">All premium features are now unlocked</span>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
            >
              Go to IDE
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
