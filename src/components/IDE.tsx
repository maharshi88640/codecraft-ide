'use client'

import React, { useState, useRef } from 'react'
import Editor from '@monaco-editor/react'
import { Play, File, Folder, Settings, Terminal } from 'lucide-react'
import Console from '@/components/Console'
import FileExplorer from '@/components/FileExplorer'

interface FileNode {
  name: string
  type: 'file' | 'folder'
  content?: string
  children?: FileNode[]
}

export default function IDE() {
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
  const [files, setFiles] = useState<FileNode[]>([
    {
      name: 'src',
      type: 'folder',
      children: [
        { name: 'index.js', type: 'file', content: 'console.log("Hello, World!");' },
        { name: 'app.py', type: 'file', content: 'print("Hello, Python!")' },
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

  const detectLanguage = (filename: string, code: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase()
    
    if (extension) {
      const langMap: { [key: string]: string } = {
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
        'swift': 'swift',
        'kt': 'kotlin',
        'scala': 'scala',
        'html': 'html',
        'css': 'css',
        'json': 'json',
        'xml': 'xml',
        'sql': 'sql',
        'sh': 'shell',
        'md': 'markdown'
      }
      return langMap[extension] || 'plaintext'
    }
    
    if (code.includes('print(') || code.includes('def ')) return 'python'
    if (code.includes('public class') || code.includes('import java.')) return 'java'
    if (code.includes('#include') || code.includes('int main()')) return 'cpp'
    if (code.includes('using System') || code.includes('namespace ')) return 'csharp'
    if (code.includes('package main') || code.includes('func main()')) return 'go'
    if (code.includes('fn main()') || code.includes('use std::')) return 'rust'
    
    return 'plaintext'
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
        setLanguage(detectLanguage(file.name, file.content))
      }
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
          <div className="flex items-center space-x-2 px-4 py-3 border-b border-gray-700 bg-gray-750">
            <Folder className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-semibold">Explorer</span>
          </div>
          <FileExplorer files={files} onFileSelect={handleFileSelect} activeFile={activeFile} />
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
    </div>
  )
}
