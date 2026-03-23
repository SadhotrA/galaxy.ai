import { Node, Edge } from 'reactflow'

export type NodeType = 
  | 'text'
  | 'uploadImage'
  | 'uploadVideo'
  | 'llm'
  | 'cropImage'
  | 'extractFrame'

export type HandleType = 'source' | 'target'

export interface WorkflowNode extends Node {
  type: NodeType
  data: NodeData
}

export interface NodeData {
  label: string
  inputs: Record<string, InputConfig>
  outputs: Record<string, OutputConfig>
  config: Record<string, unknown>
  status?: NodeStatus
  result?: unknown
  error?: string
  executionTime?: number
}

export interface InputConfig {
  label: string
  type: 'text' | 'number' | 'image' | 'video' | 'file'
  required?: boolean
  defaultValue?: unknown
  placeholder?: string
}

export interface OutputConfig {
  label: string
  type: 'text' | 'image' | 'video' | 'file'
}

export type NodeStatus = 'idle' | 'running' | 'success' | 'failed'

export type WorkflowEdge = Edge & {
  sourceNode?: WorkflowNode
  targetNode?: WorkflowNode
}

export interface WorkflowState {
  nodes: WorkflowNode[]
  edges: Edge[]
  selectedNodes: string[]
  isRunning: boolean
  workflowId?: string
  workflowName: string
}

export interface ExecutionContext {
  nodeId: string
  nodeType: NodeType
  inputs: Record<string, unknown>
  config: Record<string, unknown>
}

export interface ExecutionResult {
  nodeId: string
  status: 'success' | 'failed'
  outputs?: Record<string, unknown>
  error?: string
  executionTime?: number
}

export interface NodeExecutionLog {
  nodeId: string
  nodeType: string
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'
  inputs: Record<string, unknown>
  outputs?: Record<string, unknown>
  error?: string
  executionTime?: number
}

export interface WorkflowRunRecord {
  id: string
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'
  scope: 'FULL' | 'SINGLE' | 'PARTIAL'
  duration?: number
  startedAt: Date
  completedAt?: Date
  nodeLogs: NodeExecutionLog[]
}
