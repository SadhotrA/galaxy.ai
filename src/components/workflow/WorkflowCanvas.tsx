'use client'

import React, { useCallback, useRef, useEffect, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Connection,
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
  NodeTypes,
  useReactFlow,
  BackgroundVariant,
  Panel,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useWorkflowStore, RunHistoryItem } from '@/features/workflow/stores/workflowStore'
import { createNode, nodeConfigs } from '@/lib/nodeConfigs'
import { NodeType, WorkflowNode, WorkflowEdge, ExecutionResult } from '@/types'
import { WorkflowNodeComponent } from '@/components/workflow/nodes/WorkflowNode'
import { Button } from '@/components/ui/button'
import { Play, Square, Save, Download, Upload, Loader2 } from 'lucide-react'
import { detectCycle, topologicalSort } from '@/lib/utils'

const nodeTypes: NodeTypes = {
  text: WorkflowNodeComponent,
  uploadImage: WorkflowNodeComponent,
  uploadVideo: WorkflowNodeComponent,
  llm: WorkflowNodeComponent,
  cropImage: WorkflowNodeComponent,
  extractFrame: WorkflowNodeComponent,
}

interface WorkflowCanvasProps {
  onExecute?: () => Promise<void>
}

const WorkflowCanvasInner: React.FC<WorkflowCanvasProps> = ({ onExecute }) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const { project, fitView, zoomIn, zoomOut } = useReactFlow()
  
  const [showHelp, setShowHelp] = useState(false)
  
  const {
    nodes,
    edges,
    isRunning,
    workflowName,
    setNodes,
    setEdges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    removeNode,
    setIsRunning,
    updateNodeStatus,
    setNodeResult,
    setNodeError,
    resetNodeStatuses,
    loadWorkflow,
    addRunToHistory,
  } = useWorkflowStore()

  const [localNodes, setLocalNodes, onLocalNodesChange] = useNodesState(nodes)
  const [localEdges, setLocalEdges, onLocalEdgesChange] = useEdgesState(edges)

  useEffect(() => {
    setLocalNodes(nodes)
  }, [nodes, setLocalNodes])

  useEffect(() => {
    setLocalEdges(edges)
  }, [edges, setLocalEdges])

  useEffect(() => {
    const handleAddNode = (event: CustomEvent) => {
      const newNode = event.detail
      addNode(newNode)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const selectedNodes = localNodes.filter(n => n.selected)
        selectedNodes.forEach(n => removeNode(n.id))
      }
      if (event.key === '?' || (event.shiftKey && event.key === '/')) {
        event.preventDefault()
        setShowHelp(prev => !prev)
      }
      if (event.key === 'Escape') {
        setShowHelp(false)
      }
      if (event.key === 'Escape') {
        setShowHelp(false)
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault()
        handleExport()
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'o') {
        event.preventDefault()
        handleImport()
      }
      if (event.key === '+' || event.key === '=') {
        zoomIn()
      }
      if (event.key === '-') {
        zoomOut()
      }
      if (event.key === '0') {
        fitView()
      }
    }

    window.addEventListener('addNode', handleAddNode as EventListener)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('addNode', handleAddNode as EventListener)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [localNodes, addNode, removeNode, zoomIn, zoomOut, fitView])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const data = event.dataTransfer.getData('application/reactflow')
      if (!data) return

      try {
        const { nodeType } = JSON.parse(data)
        const position = project({ x: event.clientX, y: event.clientY })
        const newNode = createNode(nodeType as NodeType, position)
        addNode(newNode)
      } catch (error) {
        console.error('Failed to parse drag data:', error)
      }
    },
    [project, addNode]
  )

  const handleExecute = async () => {
    if (isRunning) return
    
    if (detectCycle(localNodes, localEdges)) {
      alert('Cannot execute workflow: cyclic dependency detected')
      return
    }

    setIsRunning(true)
    resetNodeStatuses()

    const runId = `run-${Date.now()}`
    const startTime = Date.now()
    const nodeLogs: RunHistoryItem['nodeLogs'] = []

    try {
      const levels = topologicalSort(localNodes, localEdges)
      
      for (const level of levels) {
        const executionPromises = level.map(async (nodeId) => {
          const node = localNodes.find(n => n.id === nodeId)
          if (!node) return

          updateNodeStatus(nodeId, 'running')

          const nodeStartTime = Date.now()

          try {
            const inputs = await gatherNodeInputs(node, localNodes, localEdges)
            
            const response = await fetch('/api/execute', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                nodeId: node.id,
                nodeType: node.type,
                inputs,
                config: node.data.config,
              }),
            })

            const result = await response.json()
            const executionTime = Date.now() - nodeStartTime

            if (result.success) {
              setNodeResult(nodeId, result.output, executionTime)
              updateNodeStatus(nodeId, 'success')
              nodeLogs.push({
                nodeId,
                nodeType: node.type || 'unknown',
                status: 'SUCCESS',
                inputs,
                outputs: result.output,
                executionTime,
              })
            } else {
              throw new Error(result.error || 'Execution failed')
            }
          } catch (error) {
            const executionTime = Date.now() - nodeStartTime
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            setNodeError(nodeId, errorMessage)
            updateNodeStatus(nodeId, 'failed')
            nodeLogs.push({
              nodeId,
              nodeType: node.type || 'unknown',
              status: 'FAILED',
              inputs: {},
              error: errorMessage,
              executionTime,
            })
          }
        })

        await Promise.all(executionPromises)
      }

      const duration = Date.now() - startTime
      const allSuccess = nodeLogs.every(log => log.status === 'SUCCESS')
      
      addRunToHistory({
        id: runId,
        status: allSuccess ? 'SUCCESS' : 'FAILED',
        scope: 'FULL',
        duration,
        startedAt: new Date(startTime),
        completedAt: new Date(),
        nodeLogs,
      })

    } catch (error) {
      console.error('Workflow execution failed:', error)
    } finally {
      setIsRunning(false)
    }
  }

  const handleExport = () => {
    const workflowData = {
      name: workflowName,
      nodes: localNodes,
      edges: localEdges,
      exportedAt: new Date().toISOString(),
    }
    
    const blob = new Blob([JSON.stringify(workflowData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workflowName.replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        const data = JSON.parse(text)
        
        if (data.nodes && data.edges) {
          loadWorkflow(data.nodes, data.edges, data.id, data.name)
          setLocalNodes(data.nodes)
          setLocalEdges(data.edges)
        }
      } catch (error) {
        console.error('Failed to import workflow:', error)
        alert('Failed to import workflow. Please check the file format.')
      }
    }
    input.click()
  }

  return (
    <div ref={reactFlowWrapper} className="w-full h-full">
      <ReactFlow
        nodes={localNodes}
        edges={localEdges}
        onNodesChange={(changes) => {
          onLocalNodesChange(changes)
          onNodesChange(changes)
        }}
        onEdgesChange={(changes) => {
          onLocalEdgesChange(changes)
          onEdgesChange(changes)
        }}
        onConnect={(connection) => {
          const newEdges = addEdge(
            {
              ...connection,
              animated: true,
              style: { stroke: '#3b82f6', strokeWidth: 2 },
            },
            localEdges
          )
          setLocalEdges(newEdges)
          onConnect(connection)
        }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        deleteKeyCode={['Delete', 'Backspace']}
        className="bg-gray-50"
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={18} 
          size={1}
          color="#9ca3af" 
        />
        <Controls className="bg-white border border-gray-200 rounded-lg shadow-lg" />
        <MiniMap
          className="bg-white border border-gray-200 rounded-lg shadow-lg"
          nodeColor={(node) => {
            const status = (node.data as { status?: string })?.status
            switch (status) {
              case 'running': return '#3b82f6'
              case 'success': return '#22c55e'
              case 'failed': return '#ef4444'
              default: return '#6b7280'
            }
          }}
        />
        
        <Panel position="top-right" className="flex items-center gap-2 bg-white p-2 rounded-lg border border-gray-200 shadow-lg">
          <Button
            variant={isRunning ? 'destructive' : 'default'}
            size="sm"
            onClick={handleExecute}
            disabled={isRunning || localNodes.length === 0}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleImport}>
            <Upload className="w-4 h-4" />
          </Button>
        </Panel>

        <Panel position="top-left" className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-lg">
          <h1 className="font-semibold text-gray-800">{workflowName}</h1>
          <p className="text-xs text-gray-500">{localNodes.length} nodes • {localEdges.length} connections</p>
        </Panel>

        {showHelp && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowHelp(false)}>
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md" onClick={e => e.stopPropagation()}>
              <h2 className="text-lg font-semibold mb-4">Keyboard Shortcuts</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Delete selected</span><kbd className="px-2 py-1 bg-gray-100 rounded">Del</kbd></div>
                <div className="flex justify-between"><span>Show help</span><kbd className="px-2 py-1 bg-gray-100 rounded">?</kbd></div>
                <div className="flex justify-between"><span>Close help</span><kbd className="px-2 py-1 bg-gray-100 rounded">Esc</kbd></div>
                <div className="flex justify-between"><span>Save workflow</span><kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+S</kbd></div>
                <div className="flex justify-between"><span>Open workflow</span><kbd className="px-2 py-1 bg-gray-100 rounded">Ctrl+O</kbd></div>
                <div className="flex justify-between"><span>Zoom in</span><kbd className="px-2 py-1 bg-gray-100 rounded">+</kbd></div>
                <div className="flex justify-between"><span>Zoom out</span><kbd className="px-2 py-1 bg-gray-100 rounded">-</kbd></div>
                <div className="flex justify-between"><span>Fit view</span><kbd className="px-2 py-1 bg-gray-100 rounded">0</kbd></div>
              </div>
            </div>
          </div>
        )}
      </ReactFlow>
    </div>
  )
}

async function gatherNodeInputs(
  node: Node,
  allNodes: Node[],
  allEdges: Edge[]
): Promise<Record<string, unknown>> {
  const inputs: Record<string, unknown> = {}

  const incomingEdges = allEdges.filter(e => e.target === node.id)
  
  for (const edge of incomingEdges) {
    const sourceNode = allNodes.find(n => n.id === edge.source)
    if (!sourceNode) continue

    if (edge.sourceHandle) {
      inputs[edge.targetHandle || edge.sourceHandle] = sourceNode.data?.result || sourceNode.data?.config?.fileUrl
    }
  }

  if (node.data?.config) {
    for (const [key, value] of Object.entries(node.data.config)) {
      if (inputs[key] === undefined) {
        inputs[key] = value
      }
    }
  }

  return inputs
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = (props) => {
  return <WorkflowCanvasInner {...props} />
}
