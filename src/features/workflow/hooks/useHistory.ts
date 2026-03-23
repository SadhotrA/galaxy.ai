import { create } from 'zustand'
import { WorkflowNode, WorkflowEdge, NodeType } from '@/types'

interface UndoState {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

interface UndoableHistoryStore {
  past: UndoState[]
  future: UndoState[]
  canUndo: boolean
  canRedo: boolean
  
  pushState: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void
  undo: () => { nodes: WorkflowNode[]; edges: WorkflowEdge[] } | null
  redo: () => { nodes: WorkflowNode[]; edges: WorkflowEdge[] } | null
  clear: () => void
}

export const useHistoryStore = create<UndoableHistoryStore>((set, get) => ({
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,

  pushState: (nodes, edges) => {
    const { past } = get()
    const newPast = [...past, { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }]
    
    if (newPast.length > 50) {
      newPast.shift()
    }

    set({
      past: newPast,
      future: [],
      canUndo: newPast.length > 0,
      canRedo: false,
    })
  },

  undo: () => {
    const { past, future, canUndo } = get()
    if (!canUndo || past.length === 0) return null

    const newPast = [...past]
    const previousState = newPast.pop()!

    const currentState = past.length > 0 ? past[past.length - 1] : null
    
    set({
      past: newPast,
      future: currentState ? [currentState, ...future] : future,
      canUndo: newPast.length > 0,
      canRedo: true,
    })

    return previousState
  },

  redo: () => {
    const { past, future, canRedo } = get()
    if (!canRedo || future.length === 0) return null

    const newFuture = [...future]
    const nextState = newFuture.shift()!

    set({
      past: [...past, nextState],
      future: newFuture,
      canUndo: true,
      canRedo: newFuture.length > 0,
    })

    return nextState
  },

  clear: () => {
    set({
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,
    })
  },
}))
