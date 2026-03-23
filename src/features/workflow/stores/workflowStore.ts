import { create } from 'zustand'
import { 
  WorkflowNode, 
  NodeStatus, 
  NodeExecutionLog 
} from '@/types'
import { 
  addEdge, 
  applyNodeChanges, 
  applyEdgeChanges,
  Connection,
  NodeChange,
  EdgeChange,
  Edge
} from 'reactflow'

interface WorkflowStore {
  nodes: WorkflowNode[]
  edges: Edge[]
  selectedNodeIds: string[]
  isRunning: boolean
  workflowId: string | null
  workflowName: string
  runHistory: RunHistoryItem[]
  
  setNodes: (nodes: WorkflowNode[]) => void
  setEdges: (edges: Edge[]) => void
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  addNode: (node: WorkflowNode) => void
  removeNode: (nodeId: string) => void
  updateNodeData: (nodeId: string, data: Partial<WorkflowNode['data']>) => void
  setSelectedNodes: (nodeIds: string[]) => void
  setIsRunning: (isRunning: boolean) => void
  setWorkflowId: (id: string | null) => void
  setWorkflowName: (name: string) => void
  updateNodeStatus: (nodeId: string, status: NodeStatus) => void
  setNodeResult: (nodeId: string, result: unknown, executionTime?: number) => void
  setNodeError: (nodeId: string, error: string) => void
  resetNodeStatuses: () => void
  clearWorkflow: () => void
  loadWorkflow: (nodes: WorkflowNode[], edges: Edge[], id?: string, name?: string) => void
  addRunToHistory: (run: RunHistoryItem) => void
}

export interface RunHistoryItem {
  id: string
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'
  scope: 'FULL' | 'SINGLE' | 'PARTIAL'
  duration?: number
  startedAt: Date
  completedAt?: Date
  nodeLogs: NodeExecutionLog[]
}

const initialNodes: WorkflowNode[] = []

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedNodeIds: [],
  isRunning: false,
  workflowId: null,
  workflowName: 'Untitled Workflow',
  runHistory: [],

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[],
    })
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    })
  },

  onConnect: (connection) => {
    set({
      edges: addEdge(
        {
          ...connection,
          animated: true,
          style: { stroke: '#3b82f6', strokeWidth: 2 },
        },
        get().edges
      ),
    })
  },

  addNode: (node) => {
    set({
      nodes: [...get().nodes, node],
    })
  },

  removeNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
    })
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
    })
  },

  setSelectedNodes: (nodeIds) => set({ selectedNodeIds: nodeIds }),

  setIsRunning: (isRunning) => set({ isRunning }),

  setWorkflowId: (id) => set({ workflowId: id }),

  setWorkflowName: (name) => set({ workflowName: name }),

  updateNodeStatus: (nodeId, status) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, status } }
          : node
      ),
    })
  },

  setNodeResult: (nodeId, result, executionTime) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { 
              ...node, 
              data: { 
                ...node.data, 
                result, 
                status: 'success' as NodeStatus,
                executionTime 
              } 
            }
          : node
      ),
    })
  },

  setNodeError: (nodeId, error) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { 
              ...node, 
              data: { 
                ...node.data, 
                error, 
                status: 'failed' as NodeStatus 
              } 
            }
          : node
      ),
    })
  },

  resetNodeStatuses: () => {
    set({
      nodes: get().nodes.map((node) => ({
        ...node,
        data: { ...node.data, status: 'idle' as NodeStatus, result: undefined, error: undefined },
      })),
    })
  },

  clearWorkflow: () => {
    set({
      nodes: [],
      edges: [],
      selectedNodeIds: [],
      workflowId: null,
      workflowName: 'Untitled Workflow',
    })
  },

  loadWorkflow: (nodes, edges, id, name) => {
    set({
      nodes,
      edges,
      workflowId: id ?? null,
      workflowName: name ?? 'Untitled Workflow',
    })
  },

  addRunToHistory: (run) => {
    set({
      runHistory: [run, ...get().runHistory].slice(0, 50),
    })
  },
}))
