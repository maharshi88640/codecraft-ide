'use client'

import { useState } from 'react'
import { Crown, CreditCard, Check } from 'lucide-react'
import { createCheckout } from '@/lib/lemonsqueezy'

interface PremiumButtonProps {
  variant?: 'header' | 'standalone'
  className?: string
}

export default function PremiumButton({ variant = 'standalone', className = '' }: PremiumButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handlePremiumPurchase = async () => {
    setIsLoading(true)
    try {
      const checkout = await createCheckout({
        variant: 'one-time',
        amount: 999, // $9.99 for premium
        name: 'Code IDE Premium',
        description: 'Unlock all premium features',
        successUrl: `${window.location.origin}/success`,
        cancelUrl: `${window.location.origin}/cancel`,
      })

      window.open(checkout.url, '_blank')
    } catch (error) {
      console.error('Payment error:', error)
      setIsLoading(false)
    }
  }

  if (variant === 'header') {
    return (
      <button
        onClick={handlePremiumPurchase}
        disabled={isLoading}
        className={`flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 rounded-lg text-sm font-medium transition-all transform hover:scale-105 disabled:scale-100 ${className}`}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-300"></div>
        ) : isSuccess ? (
          <>
            <Check className="w-4 h-4 text-green-400" />
            <span className="text-green-400">Premium Active!</span>
          </>
        ) : (
          <>
            <Crown className="w-4 h-4 text-yellow-400" />
            <span>Upgrade to Premium</span>
          </>
        )}
      </button>
    )
  }

  return (
    <div className="relative group">
      <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="font-semibold">PRO</span>
      </div>
      <button
        onClick={handlePremiumPurchase}
        disabled={isLoading || isSuccess}
        className={`flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-800 disabled:from-gray-600 disabled:to-gray-700 rounded-lg text-sm font-medium transition-all transform hover:scale-105 disabled:scale-100 ${className}`}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-300"></div>
        ) : (
          <>
            <CreditCard className="w-4 h-4" />
            <span>Unlock Premium Features</span>
          </>
        )}
      </button>
    </div>
  )
}
