'use client'

import React, { useState } from 'react'
import Editor from '@monaco-editor/react'
import { Play, Terminal } from 'lucide-react'

export default function SimpleIDE() {
  const [code, setCode] = useState('console.log("Hello, World!");')
  const [language, setLanguage] = useState('javascript')
  const [output, setOutput] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const runCode = async () => {
    setIsRunning(true)
    setOutput([])
    
    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language
        }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        setOutput(result.output.split('\n'))
      } else {
        setOutput([`Error: ${result.error}`])
      }
    } catch (error) {
      setOutput([`Error: Failed to execute code`])
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <span className="font-semibold">Code IDE</span>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="c">C</option>
          </select>
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center space-x-2 px-4 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded text-sm font-medium transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Editor */}
        <div className="flex-1">
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={(value) => setCode(value || '')}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: 'on',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              renderLineHighlight: 'line',
              tabSize: 2,
              insertSpaces: true,
            }}
          />
        </div>

        {/* Console */}
        <div className="h-64 bg-gray-800 border-t border-gray-700">
          <div className="flex items-center space-x-2 px-4 py-2 border-b border-gray-700">
            <Terminal className="w-4 h-4" />
            <span className="text-sm font-medium">Console</span>
          </div>
          <div className="h-full overflow-y-auto p-4 font-mono text-sm">
            {output.length === 0 ? (
              <div className="text-gray-500">
                <span className="text-green-400">$</span> Ready to run code...
              </div>
            ) : (
              output.map((line, index) => (
                <div key={index} className="mb-1">
                  <span className="text-green-400">$</span> {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
