'use client'

import React, { useState } from 'react'
import { File, Folder, ChevronRight, ChevronDown, Trash2 } from 'lucide-react'

interface FileNode {
  name: string
  type: 'file' | 'folder'
  content?: string
  children?: FileNode[]
}

interface FileExplorerProps {
  files: FileNode[]
  onFileSelect: (file: FileNode) => void
  onFileDelete: (fileName: string) => void
  activeFile: string
}

export default function FileExplorer({ files, onFileSelect, onFileDelete, activeFile }: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName)
    } else {
      newExpanded.add(folderName)
    }
    setExpandedFolders(newExpanded)
  }

  const renderFileNode = (node: FileNode, depth: number = 0): React.ReactElement => {
    const isExpanded = expandedFolders.has(node.name)
    const isActive = node.name === activeFile

    return (
      <div key={node.name}>
        <div
          className={`flex items-center justify-between px-3 py-2 hover:bg-gray-700 cursor-pointer transition-colors ${isActive ? 'bg-gray-700 border-l-2 border-blue-500' : ''}`}
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
          onClick={() => {
            if (node.type === 'folder') {
              toggleFolder(node.name)
            } else {
              onFileSelect(node)
            }
          }}
        >
          <div className="flex items-center space-x-2">
            {node.type === 'folder' ? (
              <>
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                ) : (
                  <ChevronRight className="w-3 h-3 text-gray-400" />
                )}
                <Folder className="w-4 h-4 text-yellow-500" />
              </>
            ) : (
              <>
                <div className="w-3 h-3" />
                <File className="w-4 h-4 text-blue-400" />
              </>
            )}
            <span className="text-sm">{node.name}</span>
          </div>
          {node.type === 'file' && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onFileDelete(node.name)
              }}
              className="p-1 hover:bg-red-600 rounded transition-colors text-red-400 hover:text-red-300"
              title="Delete file"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
        {node.type === 'folder' && isExpanded && node.children && (
          <div>
            {node.children.map((child) => renderFileNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {files.map((file) => renderFileNode(file))}
    </div>
  )
}
