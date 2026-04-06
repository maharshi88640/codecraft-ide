'use client'

import React, { useState, useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'
import { Play, File, Folder, Settings, Terminal, Plus, Crown } from 'lucide-react'
import { useUser, useClerk } from '@clerk/nextjs'
import Console from '@/components/Console'
import FileExplorer from '@/components/FileExplorer'
import AuthButton from '@/components/AuthButton'
import PremiumButton from '@/components/PremiumButton'

interface FileNode {
  name: string
  type: 'file' | 'folder'
  content?: string
  children?: FileNode[]
}

export default function IDE() {
  const { user, isSignedIn } = useUser()
  const [isPremium, setIsPremium] = useState(false)
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  
  // Check if user has premium (in real app, this would come from database/auth)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const premium = urlParams.get('premium') === 'activated'
    setIsPremium(premium)
  }, [])

  const [code, setCode] = useState(`// JavaScript Boilerplate
function main() {
    console.log("Hello, World!");
    
    // Your code here
    const message = "Welcome to Code IDE!";
    console.log(message);
}

// Run the main function
main();`)
  const [language, setLanguage] = useState('javascript')
  const [output, setOutput] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [isEditorReady, setIsEditorReady] = useState(false)
  const [showNewFileDialog, setShowNewFileDialog] = useState(false)
  const [newFileName, setNewFileName] = useState('')
  const [newFileLanguage, setNewFileLanguage] = useState('javascript')
  const [files, setFiles] = useState<FileNode[]>([
    {
      name: 'src',
      type: 'folder',
      children: [
        { 
          name: 'index.js', 
          type: 'file', 
          content: `// JavaScript Boilerplate
function main() {
    console.log("Hello, World!");
    
    // Your code here
    const message = "Welcome to Code IDE!";
    console.log(message);
}

// Run the main function
main();`
        },
        { 
          name: 'script.py', 
          type: 'file', 
          content: `# Python Boilerplate
def main():
    """Main function to demonstrate Python basics"""
    print("Hello, World!")
    
    # Your code here
    message = "Welcome to Code IDE!"
    print(message)
    
    # Example: List comprehension
    numbers = [1, 2, 3, 4, 5]
    squares = [x**2 for x in numbers]
    print(f"Squares: {squares}")

if __name__ == "__main__":
    main()`
        },
      ]
    },
    { name: 'README.md', type: 'file', content: '# Code IDE' }
  ])
  const [activeFile, setActiveFile] = useState('index.js')

  const getBoilerplate = (language: string): string => {
    const boilerplates: { [key: string]: string } = {
      javascript: `// JavaScript Boilerplate
function main() {
    console.log("Hello, World!");
    
    // Your code here
    const message = "Welcome to Code IDE!";
    console.log(message);
}

// Run the main function
main();`,
      
      python: `# Python Boilerplate
def main():
    """Main function to demonstrate Python basics"""
    print("Hello, World!")
    
    # Your code here
    message = "Welcome to Code IDE!"
    print(message)
    
    # Example: List comprehension
    numbers = [1, 2, 3, 4, 5]
    squares = [x**2 for x in numbers]
    print(f"Squares: {squares}")

if __name__ == "__main__":
    main()`,
      
      java: `// Java Boilerplate
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        
        // Your code here
        String message = "Welcome to Code IDE!";
        System.out.println(message);
        
        // Example: Simple loop
        for (int i = 1; i <= 5; i++) {
            System.out.println("Count: " + i);
        }
    }
}`,
      
      cpp: `// C++ Boilerplate
#include <iostream>
#include <vector>
#include <string>

int main() {
    std::cout << "Hello, World!" << std::endl;
    
    // Your code here
    std::string message = "Welcome to Code IDE!";
    std::cout << message << std::endl;
    
    // Example: Vector usage
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    for (int num : numbers) {
        std::cout << "Number: " << num << std::endl;
    }
    
    return 0;
}`,
      
      c: `// C Boilerplate
#include <stdio.h>
#include <stdlib.h>

int main() {
    printf("Hello, World!\\n");
    
    // Your code here
    char* message = "Welcome to Code IDE!";
    printf("%s\\n", message);
    
    // Example: Array usage
    int numbers[] = {1, 2, 3, 4, 5};
    int size = sizeof(numbers) / sizeof(numbers[0]);
    
    for (int i = 0; i < size; i++) {
        printf("Number: %d\\n", numbers[i]);
    }
    
    return 0;
}`,
      
      csharp: `// C# Boilerplate
using System;
using System.Collections.Generic;

class Program {
    static void Main(string[] args) {
        Console.WriteLine("Hello, World!");
        
        // Your code here
        string message = "Welcome to Code IDE!";
        Console.WriteLine(message);
        
        // Example: List usage
        List<int> numbers = new List<int> { 1, 2, 3, 4, 5 };
        foreach (int num in numbers) {
            Console.WriteLine($"Number: {num}");
        }
    }
}`,
      
      go: `// Go Boilerplate
package main

import (
    "fmt"
)

func main() {
    fmt.Println("Hello, World!")
    
    // Your code here
    message := "Welcome to Code IDE!"
    fmt.Println(message)
    
    // Example: Slice usage
    numbers := []int{1, 2, 3, 4, 5}
    for i, num := range numbers {
        fmt.Printf("Index %d: %d\\n", i, num)
    }
}`,
      
      rust: `// Rust Boilerplate
fn main() {
    println!("Hello, World!");
    
    // Your code here
    let message = "Welcome to Code IDE!";
    println!("{}", message);
    
    // Example: Vector usage
    let numbers = vec![1, 2, 3, 4, 5];
    for (index, number) in numbers.iter().enumerate() {
        println!("Index {}: {}", index, number);
    }
}`,
      
      php: `<?php
// PHP Boilerplate
<?php
function main() {
    echo "Hello, World!\\n";
    
    // Your code here
    $message = "Welcome to Code IDE!";
    echo $message . "\\n";
    
    // Example: Array usage
    $numbers = [1, 2, 3, 4, 5];
    foreach ($numbers as $index => $number) {
        echo "Index $index: $number\\n";
    }
}

// Run the main function
main();
?>`,
      
      ruby: `# Ruby Boilerplate
def main
    puts "Hello, World!"
    
    # Your code here
    message = "Welcome to Code IDE!"
    puts message
    
    # Example: Array usage
    numbers = [1, 2, 3, 4, 5]
    numbers.each_with_index do |number, index|
        puts "Index #{index}: #{number}"
    end
end

# Run the main method
main`,
      
      typescript: `// TypeScript Boilerplate
function main(): void {
    console.log("Hello, World!");
    
    // Your code here
    const message: string = "Welcome to Code IDE!";
    console.log(message);
    
    // Example: Array usage with types
    const numbers: number[] = [1, 2, 3, 4, 5];
    numbers.forEach((number: number, index: number) => {
        console.log(\`Index \${index}: \${number}\`);
    });
}

// Run the main function
main();`,
      
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code IDE - HTML</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 40px;
            background-color: #f5f5f5;
        }
        .container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Code IDE!</h1>
        <p>This is an HTML boilerplate template.</p>
        <button onclick="showMessage()">Click me!</button>
    </div>
    
    <script>
        function showMessage() {
            alert('Hello from Code IDE!');
        }
    </script>
</body>
</html>`,
      
      css: `/* CSS Boilerplate */
/* Reset and base styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: #333;
    background-color: #f4f4f4;
}

/* Container */
.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

/* Typography */
h1, h2, h3 {
    margin-bottom: 10px;
    color: #2c3e50;
}

p {
    margin-bottom: 15px;
}

/* Buttons */
.btn {
    display: inline-block;
    padding: 10px 20px;
    background-color: #3498db;
    color: white;
    text-decoration: none;
    border-radius: 5px;
    border: none;
    cursor: pointer;
}

.btn:hover {
    background-color: #2980b9;
}`,
      
      json: `{
  "name": "Code IDE Project",
  "version": "1.0.0",
  "description": "A sample JSON configuration",
  "author": "Code IDE User",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.0",
    "lodash": "^4.17.21"
  },
  "devDependencies": {
    "nodemon": "^2.0.20",
    "jest": "^29.0.0"
  },
  "keywords": ["ide", "code", "editor"],
  "license": "MIT"
}`,
      
      sql: `-- SQL Boilerplate
-- Create a sample database structure

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Posts table
CREATE TABLE posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert sample data
INSERT INTO users (username, email) VALUES 
('john_doe', 'john@example.com'),
('jane_smith', 'jane@example.com');

INSERT INTO posts (title, content, user_id) VALUES 
('First Post', 'This is my first post!', 1),
('Hello World', 'Welcome to my blog!', 2);

-- Sample queries
SELECT * FROM users;
SELECT u.username, p.title FROM users u JOIN posts p ON u.id = p.user_id;`,
      
      shell: `#!/bin/bash

# Shell Script Boilerplate
echo "Hello, World!"

# Your code here
message="Welcome to Code IDE!"
echo $message

# Example: Function definition
greet() {
    local name=$1
    echo "Hello, $name!"
}

# Example: Loop
echo "Counting from 1 to 5:"
for i in {1..5}; do
    echo "Count: $i"
done

# Example: Conditional
if [ -n "$message" ]; then
    echo "Message is not empty: $message"
else
    echo "Message is empty"
fi

# Call the function
greet "Code IDE User"`
    }
    
    return boilerplates[language] || '// Welcome to Code IDE\\n// Start coding in any language!\\n\\nconsole.log("Hello, World!");'
  }

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    setCode(getBoilerplate(newLanguage))
  }

  const handleEditorDidMount = () => {
    setIsEditorReady(true)
    console.log('Monaco Editor mounted successfully')
  }

  const createNewFile = () => {
    if (!newFileName.trim()) return
    
    const extension = getFileExtension(newFileLanguage)
    const fileName = newFileName.includes('.') ? newFileName : `${newFileName}.${extension}`
    const newFile: FileNode = {
      name: fileName,
      type: 'file',
      content: getBoilerplate(newFileLanguage)
    }
    
    const updatedFiles = [...files]
    const srcFolder = updatedFiles.find(f => f.name === 'src')
    if (srcFolder && srcFolder.children) {
      srcFolder.children.push(newFile)
    } else {
      updatedFiles.push(newFile)
    }
    
    setFiles(updatedFiles)
    setActiveFile(fileName)
    setCode(getBoilerplate(newFileLanguage))
    setLanguage(newFileLanguage)
    setShowNewFileDialog(false)
    setNewFileName('')
  }

  const getFileExtension = (language: string): string => {
    const extensions: { [key: string]: string } = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      csharp: 'cs',
      go: 'go',
      rust: 'rs',
      php: 'php',
      ruby: 'rb',
      html: 'html',
      css: 'css',
      json: 'json',
      sql: 'sql',
      shell: 'sh'
    }
    return extensions[language] || 'txt'
  }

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

  const handleFileSelect = (file: FileNode) => {
    if (file.type === 'file') {
      setActiveFile(file.name)
      if (file.content) {
        setCode(file.content)
      } else {
        // Load appropriate boilerplate based on file extension
        const detectedLanguage = detectLanguageFromExtension(file.name)
        setLanguage(detectedLanguage)
        setCode(getBoilerplate(detectedLanguage))
      }
    }
  }

  const detectLanguageFromExtension = (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase()
    
    const langMap: Record<string, string> = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'cs': 'csharp',
      'go': 'go',
      'rs': 'rust',
      'php': 'php',
      'rb': 'ruby',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'sql': 'sql',
      'sh': 'shell',
      'md': 'markdown'
    }
    return langMap[extension] ?? 'plaintext'
  }

  const handleFileDelete = (fileName: string) => {
    const updatedFiles = [...files]
    
    // Remove file from src folder if it exists there
    const srcFolder = updatedFiles.find(f => f.name === 'src')
    if (srcFolder && srcFolder.children) {
      srcFolder.children = srcFolder.children.filter(f => f.name !== fileName)
    }
    
    // Remove from root if it's there
    const rootIndex = updatedFiles.findIndex(f => f.name === fileName)
    if (rootIndex !== -1) {
      updatedFiles.splice(rootIndex, 1)
    }
    
    setFiles(updatedFiles)
    
    // If deleted file was active, clear editor
    if (activeFile === fileName) {
      setCode('')
      setActiveFile('')
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700 shadow-lg">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <File className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Code IDE</span>
          </div>
          <div className="flex items-center space-x-2 text-sm px-3 py-1 bg-gray-700 rounded-full">
            <span className="text-gray-400">File:</span>
            <span className="text-blue-400 font-medium">{activeFile}</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {isSignedIn && <AuthButton />}
          {!isPremium && (
            <PremiumButton 
              variant="header" 
              className="ml-4"
            />
          )}
          <button
            onClick={() => setShowNewFileDialog(true)}
            className="p-1 hover:bg-gray-600 rounded transition-colors"
            title="New File"
          >
            <Plus className="w-4 h-4 text-gray-300" />
          </button>
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 rounded-lg text-sm font-medium transition-all transform hover:scale-105 disabled:scale-100 shadow-lg"
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 bg-gradient-to-b from-gray-800 to-gray-900 border-r border-gray-700 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 bg-gray-750">
            <div className="flex items-center space-x-2">
              <Folder className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-semibold">Explorer</span>
            </div>
            <button
              onClick={() => setShowNewFileDialog(true)}
              className="p-1 hover:bg-gray-600 rounded transition-colors"
              title="New File"
            >
              <Plus className="w-4 h-4 text-gray-300" />
            </button>
          </div>
          <FileExplorer files={files} onFileSelect={handleFileSelect} onFileDelete={handleFileDelete} activeFile={activeFile} />
        </div>

        {/* Editor and Console */}
        <div className="flex-1 flex flex-col">
          {/* Editor */}
          <div className="flex-1 relative">
            {!isEditorReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                  <div className="text-gray-400 text-sm">Loading editor...</div>
                </div>
              </div>
            )}
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || '')}
              onMount={handleEditorDidMount}
              theme="vs-dark"
              loading={<div className="text-gray-400">Loading...</div>}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                renderLineHighlight: 'line',
                tabSize: 2,
                insertSpaces: true,
                hideCursorInOverviewRuler: true,
                overviewRulerBorder: false,
                folding: false,
                lineNumbers: 'on',
                renderWhitespace: 'none',
                glyphMargin: false,
                foldingHighlight: false,
                lineDecorationsWidth: 0,
                lineNumbersMinChars: 3,
              }}
            />
          </div>

          {/* Console */}
          <div className="h-72 bg-gradient-to-b from-gray-800 to-gray-900 border-t border-gray-700">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700 bg-gray-750">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold">Console</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-400">Ready</span>
              </div>
            </div>
            <Console output={output} />
          </div>
        </div>
      </div>

      {/* New File Dialog */}
      {showNewFileDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96 border border-gray-700">
            <h3 className="text-lg font-semibold mb-4 text-gray-100">Create New File</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">File Name</label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="Enter file name"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-gray-100 focus:outline-none focus:border-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      createNewFile()
                    }
                  }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Language</label>
                <select
                  value={newFileLanguage}
                  onChange={(e) => setNewFileLanguage(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-gray-100 focus:outline-none focus:border-blue-500"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                  <option value="c">C</option>
                  <option value="csharp">C#</option>
                  <option value="go">Go</option>
                  <option value="rust">Rust</option>
                  <option value="php">PHP</option>
                  <option value="ruby">Ruby</option>
                  <option value="html">HTML</option>
                  <option value="css">CSS</option>
                  <option value="json">JSON</option>
                  <option value="sql">SQL</option>
                  <option value="shell">Shell</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewFileDialog(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createNewFile}
                disabled={!newFileName.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-white transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Premium Features Modal */}
      {showPremiumModal && !isPremium && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-8 max-w-2xl border border-gray-700">
            <div className="text-center mb-6">
              <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Unlock Premium Features</h2>
              <p className="text-gray-300 mb-6">Get unlimited files, advanced themes, collaboration tools, and priority support.</p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3">Premium Features</h3>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span>Unlimited file projects</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span>Advanced themes & customization</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span>Real-time collaboration</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span>Priority support & early access</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span>Extended code execution limits</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3">Choose Your Plan</h3>
                <div className="space-y-3">
                  <PremiumButton variant="standalone" className="w-full mb-3">
                    Monthly - $9.99
                  </PremiumButton>
                  <PremiumButton variant="standalone" className="w-full mb-3">
                    Annual - $99.99 (Save 17%)
                  </PremiumButton>
                </div>
              </div>
            </div>
          </div>
      )}
    </div>
  )
}
