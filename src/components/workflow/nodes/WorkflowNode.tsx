'use client'

import React, { useCallback } from 'react'
import {
  Handle,
  Position,
  NodeProps,
} from 'reactflow'
import { cn } from '@/lib/utils'
import { WorkflowNode } from '@/types'
import { useWorkflowStore } from '@/features/workflow/stores/workflowStore'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Upload, Image as ImageIcon, Video, Brain, Crop, Film, Type, Trash2 } from 'lucide-react'
import { nodeConfigs } from '@/lib/nodeConfigs'

const iconMap: Record<string, React.ElementType> = {
  Type,
  Image: ImageIcon,
  Video,
  Brain,
  Crop,
  Film,
}

const statusColors: Record<string, string> = {
  idle: 'border-gray-200 bg-white',
  running: 'border-blue-500 bg-blue-50',
  success: 'border-green-500 bg-green-50',
  failed: 'border-red-500 bg-red-50',
}

export const WorkflowNodeComponent: React.FC<NodeProps> = ({ id, data, selected }) => {
  const nodeData = data as unknown as WorkflowNode['data']
  const { updateNodeData, removeNode, isRunning } = useWorkflowStore()

  const handleConfigChange = useCallback(
    (key: string, value: unknown) => {
      updateNodeData(id, {
        config: { ...nodeData.config, [key]: value },
      })
    },
    [id, nodeData.config, updateNodeData]
  )

  const IconComponent = iconMap[nodeConfigs[nodeData.label as keyof typeof nodeConfigs]?.icon] || Type

  const getInputValue = (key: string): string | number => {
    return (nodeData.config[key] as string | number) ?? ''
  }

  return (
    <div
      className={cn(
        'min-w-[300px] max-w-[400px] rounded-lg border-2 transition-all duration-200 shadow-lg',
        statusColors[nodeData.status || 'idle'],
        selected && 'ring-2 ring-blue-500 ring-offset-2',
        nodeData.status === 'running' && 'animate-pulse-glow'
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50/80 rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 rounded">
            <IconComponent className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-semibold text-sm text-gray-800">{nodeData.label}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 hover:bg-red-100 hover:text-red-600"
          onClick={() => removeNode(id)}
          disabled={isRunning}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        {nodeData.inputs && Object.entries(nodeData.inputs).length > 0 && (
          <div className="space-y-3">
            {Object.entries(nodeData.inputs).map(([key, input]) => (
              <div key={key} className="relative">
                <Handle
                  type="target"
                  position={Position.Left}
                  id={key}
                  className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white !-left-1.5"
                />
                <label className="text-xs font-medium text-gray-500 mb-1.5 block pl-2">
                  {input.label}
                  {input.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                {input.type === 'text' ? (
                  <Textarea
                    placeholder={input.placeholder || `Enter ${input.label.toLowerCase()}...`}
                    value={getInputValue(key) as string}
                    onChange={(e) => handleConfigChange(key, e.target.value)}
                    className="min-h-[80px] text-sm resize-none"
                    disabled={isRunning}
                  />
                ) : input.type === 'number' ? (
                  <Input
                    type="number"
                    placeholder={input.placeholder}
                    value={getInputValue(key) as number}
                    onChange={(e) => handleConfigChange(key, parseFloat(e.target.value) || 0)}
                    disabled={isRunning}
                  />
                ) : (
                  <Input
                    type="text"
                    placeholder={input.placeholder}
                    value={getInputValue(key) as string}
                    onChange={(e) => handleConfigChange(key, e.target.value)}
                    disabled={isRunning}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {nodeData.status === 'running' && (
          <div className="flex items-center justify-center gap-2 py-3 text-blue-600">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Processing...</span>
          </div>
        )}

        {nodeData.result !== undefined && nodeData.result !== null && (
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <label className="text-xs font-semibold text-green-700 mb-2 block">Output</label>
            <div className="text-sm text-green-800 whitespace-pre-wrap max-h-48 overflow-y-auto font-mono bg-green-100/50 p-2 rounded">
              {typeof nodeData.result === 'string' 
                ? nodeData.result 
                : JSON.stringify(nodeData.result, null, 2)}
            </div>
          </div>
        )}

        {nodeData.error && (
          <div className="p-3 bg-red-50 rounded-lg border border-red-200">
            <label className="text-xs font-semibold text-red-700 mb-1 block">Error</label>
            <div className="text-sm text-red-800">{nodeData.error}</div>
          </div>
        )}

        {nodeData.executionTime !== undefined && (
          <div className="text-xs text-gray-400 text-right">
            Executed in {nodeData.executionTime}ms
          </div>
        )}
      </div>

      {nodeData.outputs && Object.keys(nodeData.outputs).length > 0 && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2">
          {Object.keys(nodeData.outputs).map((key) => (
            <Handle
              key={key}
              type="source"
              position={Position.Right}
              id={key}
              className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white !-right-1.5"
            />
          ))}
        </div>
      )}
    </div>
  )
}

export const TextNode: React.FC<NodeProps> = (props) => {
  const data = props.data as unknown as WorkflowNode['data']
  return <WorkflowNodeComponent {...props} data={{ ...data, label: 'Text' } as unknown as NodeProps['data']} />
}

export const UploadImageNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const nodeData = data as unknown as WorkflowNode['data']
  const { updateNodeData, isRunning } = useWorkflowStore()
  const [uploading, setUploading] = React.useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const { url } = await response.json()
        updateNodeData(id, {
          config: { ...nodeData.config, fileUrl: url, fileName: file.name },
        })
      }
    } catch (error) {
      console.error('Upload failed:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className={cn(
        'min-w-[300px] max-w-[400px] rounded-lg border-2 transition-all duration-200 shadow-lg bg-white',
        selected && 'ring-2 ring-blue-500 ring-offset-2'
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50/80 rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 rounded">
            <ImageIcon className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-semibold text-sm text-gray-800">Upload Image</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 hover:bg-red-100 hover:text-red-600"
          onClick={() => useWorkflowStore.getState().removeNode(id)}
          disabled={isRunning}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-4">
        <label className="cursor-pointer block">
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" disabled={isRunning} />
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all">
            {uploading ? (
              <div className="flex flex-col items-center gap-2 text-blue-500">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Uploading...</span>
              </div>
            ) : nodeData.config?.fileUrl ? (
              <div>
                <img src={nodeData.config.fileUrl as string} alt="Preview" className="max-h-40 mx-auto rounded-lg shadow" />
                <p className="text-xs text-gray-500 mt-3 truncate max-w-full">{nodeData.config?.fileName as string}</p>
              </div>
            ) : (
              <div className="text-gray-500">
                <Upload className="w-10 h-10 mx-auto mb-3" />
                <p className="text-sm font-medium">Click to upload image</p>
                <p className="text-xs text-gray-400 mt-1">jpg, png, webp, gif</p>
              </div>
            )}
          </div>
        </label>
      </div>

      <Handle type="source" position={Position.Right} id="image" className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white !-right-1.5" />
    </div>
  )
}

export const UploadVideoNode: React.FC<NodeProps> = ({ id, data, selected }) => {
  const nodeData = data as unknown as WorkflowNode['data']
  const { updateNodeData, isRunning } = useWorkflowStore()
  const [uploading, setUploading] = React.useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const { url } = await response.json()
        updateNodeData(id, {
          config: { ...nodeData.config, fileUrl: url, fileName: file.name },
        })
      }
    } catch (error) {
      console.error('Upload failed:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className={cn(
        'min-w-[300px] max-w-[400px] rounded-lg border-2 transition-all duration-200 shadow-lg bg-white',
        selected && 'ring-2 ring-blue-500 ring-offset-2'
      )}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50/80 rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 rounded">
            <Video className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-semibold text-sm text-gray-800">Upload Video</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 hover:bg-red-100 hover:text-red-600"
          onClick={() => useWorkflowStore.getState().removeNode(id)}
          disabled={isRunning}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-4">
        <label className="cursor-pointer block">
          <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" disabled={isRunning} />
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all">
            {uploading ? (
              <div className="flex flex-col items-center gap-2 text-blue-500">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Uploading...</span>
              </div>
            ) : nodeData.config?.fileUrl ? (
              <div>
                <video src={nodeData.config.fileUrl as string} className="max-h-32 mx-auto rounded-lg shadow" controls />
                <p className="text-xs text-gray-500 mt-3 truncate max-w-full">{nodeData.config?.fileName as string}</p>
              </div>
            ) : (
              <div className="text-gray-500">
                <Video className="w-10 h-10 mx-auto mb-3" />
                <p className="text-sm font-medium">Click to upload video</p>
                <p className="text-xs text-gray-400 mt-1">mp4, mov, webm, m4v</p>
              </div>
            )}
          </div>
        </label>
      </div>

      <Handle type="source" position={Position.Right} id="video" className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white !-right-1.5" />
    </div>
  )
}

export const LLMNode: React.FC<NodeProps> = (props) => {
  const data = props.data as unknown as WorkflowNode['data']
  return <WorkflowNodeComponent {...props} data={{ 
    ...data, 
    label: 'LLM',
    inputs: {
      system_prompt: { label: 'System Prompt', type: 'text', required: false, placeholder: 'Optional instructions...' },
      user_message: { label: 'User Message', type: 'text', required: true, placeholder: 'Enter your message...' },
      images: { label: 'Images', type: 'image', required: false },
    },
    outputs: { output: { label: 'Response', type: 'text' } },
  } as unknown as NodeProps['data']} />
}

export const CropImageNode: React.FC<NodeProps> = (props) => {
  const data = props.data as unknown as WorkflowNode['data']
  return <WorkflowNodeComponent {...props} data={{ ...data, label: 'Crop Image' } as unknown as NodeProps['data']} />
}

export const ExtractFrameNode: React.FC<NodeProps> = (props) => {
  const data = props.data as unknown as WorkflowNode['data']
  return <WorkflowNodeComponent {...props} data={{ ...data, label: 'Extract Frame' } as unknown as NodeProps['data']} />
}
