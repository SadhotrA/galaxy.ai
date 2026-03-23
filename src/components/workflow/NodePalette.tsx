'use client'

import React, { useCallback, useRef } from 'react'
import { useReactFlow } from 'reactflow'
import { nodeConfigs, createNode } from '@/lib/nodeConfigs'
import { NodeType } from '@/types'
import { Type, Image as ImageIcon, Video, Brain, Crop, Film, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

const iconMap: Record<string, React.ElementType> = {
  Type,
  Image: ImageIcon,
  Video,
  Brain,
  Crop,
  Film,
}

interface NodePaletteProps {
  onDragStart?: (event: React.DragEvent, nodeType: NodeType) => void
}

export const NodePalette: React.FC<NodePaletteProps> = ({ onDragStart }) => {
  const { screenToFlowPosition } = useReactFlow()

  const handleDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    if (onDragStart) {
      onDragStart(event, nodeType)
      return
    }
    const transferData = JSON.stringify({ nodeType, isDragging: true })
    event.dataTransfer.setData('application/reactflow', transferData)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleClick = (nodeType: NodeType) => {
    const position = screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    })
    const newNode = createNode(nodeType, position)
    
    const event = new CustomEvent('addNode', { detail: newNode })
    window.dispatchEvent(event)
  }

  const nodeTypes = Object.entries(nodeConfigs)

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2">
        Quick Access
      </h3>
      <div className="space-y-1">
        {nodeTypes.map(([key, config]) => {
          const Icon = iconMap[config.icon] || Type
          return (
            <button
              key={key}
              draggable
              onDragStart={(e) => handleDragStart(e, key as NodeType)}
              onClick={() => handleClick(key as NodeType)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-gray-100 transition-colors group"
            >
              <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                <Icon className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-800">{config.label}</p>
                <p className="text-xs text-gray-500 truncate">{config.description}</p>
              </div>
              <Plus className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
