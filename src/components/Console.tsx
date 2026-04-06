'use client'

import React from 'react'

interface ConsoleProps {
  output: string[]
}

export default function Console({ output }: ConsoleProps) {
  return (
    <div className="h-full overflow-y-auto p-4 font-mono text-sm bg-gray-900">
      {output.length === 0 ? (
        <div className="text-gray-500 flex items-center">
          <span className="text-green-400 mr-2">$</span>
          <span>Ready to run code...</span>
        </div>
      ) : (
        output.map((line, index) => (
          <div key={index} className="mb-1 flex items-start">
            <span className="text-green-400 mr-2 flex-shrink-0">$</span>
            <span className="text-gray-100 break-all">{line}</span>
          </div>
        ))
      )}
    </div>
  )
}
