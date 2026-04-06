import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'

const execAsync = promisify(exec)

const languageConfigs = {
  javascript: {
    extension: 'js',
    command: 'node',
    timeout: 5000
  },
  python: {
    extension: 'py',
    command: 'python3',
    timeout: 5000
  },
  java: {
    extension: 'java',
    command: 'java',
    compileCommand: 'javac',
    timeout: 10000
  },
  cpp: {
    extension: 'cpp',
    command: './program',
    compileCommand: 'g++ -o program',
    timeout: 10000
  },
  c: {
    extension: 'c',
    command: './program',
    compileCommand: 'gcc -o program',
    timeout: 10000
  },
  csharp: {
    extension: 'cs',
    command: 'dotnet run',
    timeout: 10000
  },
  go: {
    extension: 'go',
    command: 'go run',
    timeout: 10000
  },
  rust: {
    extension: 'rs',
    command: 'cargo run',
    timeout: 15000
  },
  php: {
    extension: 'php',
    command: 'php',
    timeout: 5000
  },
  ruby: {
    extension: 'rb',
    command: 'ruby',
    timeout: 5000
  },
  typescript: {
    extension: 'ts',
    command: 'npx ts-node',
    timeout: 5000
  }
}

export async function POST(request: NextRequest) {
  try {
    const { code, language } = await request.json()

    if (!code || !language) {
      return NextResponse.json(
        { success: false, error: 'Code and language are required' },
        { status: 400 }
      )
    }

    const config = languageConfigs[language as keyof typeof languageConfigs]
    
    if (!config) {
      return NextResponse.json(
        { success: false, error: `Unsupported language: ${language}` },
        { status: 400 }
      )
    }

    const tempDir = '/tmp/code-ide'
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    const fileName = `temp.${config.extension}`
    const filePath = path.join(tempDir, fileName)
    
    fs.writeFileSync(filePath, code)

    let output = ''
    let error = ''

    try {
      if ('compileCommand' in config && config.compileCommand) {
        const compileCommand = `${config.compileCommand} ${filePath}`
        const { stderr: compileError } = await execAsync(compileCommand, {
          cwd: tempDir,
          timeout: config.timeout
        })
        
        if (compileError) {
          throw new Error(`Compilation error: ${compileError}`)
        }
      }

      let runCommand = ''
      if (language === 'java') {
        const className = extractClassName(code)
        runCommand = `java ${className}`
      } else if (language === 'cpp' || language === 'c') {
        runCommand = config.command
      } else if (language === 'csharp') {
        runCommand = config.command
      } else if (language === 'rust') {
        runCommand = config.command
      } else {
        runCommand = `${config.command} ${filePath}`
      }

      const { stdout, stderr } = await execAsync(runCommand, {
        cwd: tempDir,
        timeout: config.timeout
      })

      output = stdout
      error = stderr

    } catch (execError: any) {
      error = execError.message || execError.stderr || 'Execution failed'
    }

    // Cleanup
    try {
      fs.unlinkSync(filePath)
      if ('compileCommand' in config && config.compileCommand && (language === 'cpp' || language === 'c')) {
        const programPath = path.join(tempDir, 'program')
        if (fs.existsSync(programPath)) {
          fs.unlinkSync(programPath)
        }
      }
    } catch (cleanupError) {
      // Ignore cleanup errors
    }

    if (error && !output) {
      return NextResponse.json({
        success: false,
        error: error.trim()
      })
    }

    return NextResponse.json({
      success: true,
      output: (output + error).trim()
    })

  } catch (error) {
    console.error('Execution error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function extractClassName(javaCode: string): string {
  const match = javaCode.match(/public\s+class\s+(\w+)/)
  return match ? match[1] : 'Main'
}
