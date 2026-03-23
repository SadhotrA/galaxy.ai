import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function detectCycle(
  nodes: { id: string }[],
  edges: { source: string; target: string }[]
): boolean {
  const graph = new Map<string, string[]>()
  
  nodes.forEach((node) => {
    graph.set(node.id, [])
  })
  
  edges.forEach((edge) => {
    if (graph.has(edge.source)) {
      graph.get(edge.source)!.push(edge.target)
    }
  })
  
  const visited = new Set<string>()
  const recursionStack = new Set<string>()
  
  function hasCycle(nodeId: string): boolean {
    visited.add(nodeId)
    recursionStack.add(nodeId)
    
    const neighbors = graph.get(nodeId) || []
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (hasCycle(neighbor)) return true
      } else if (recursionStack.has(neighbor)) {
        return true
      }
    }
    
    recursionStack.delete(nodeId)
    return false
  }
  
  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (hasCycle(node.id)) return true
    }
  }
  
  return false
}

export function topologicalSort(
  nodes: { id: string }[],
  edges: { source: string; target: string }[]
): string[][] {
  const inDegree = new Map<string, number>()
  const graph = new Map<string, string[]>()
  
  nodes.forEach((node) => {
    inDegree.set(node.id, 0)
    graph.set(node.id, [])
  })
  
  edges.forEach((edge) => {
    if (graph.has(edge.source)) {
      graph.get(edge.source)!.push(edge.target)
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1)
    }
  })
  
  const levels: string[][] = []
  const visited = new Set<string>()
  
  while (visited.size < nodes.length) {
    const level: string[] = []
    
    for (const [nodeId, degree] of Array.from(inDegree.entries())) {
      if (degree === 0 && !visited.has(nodeId)) {
        level.push(nodeId)
      }
    }
    
    if (level.length === 0) break
    
    levels.push(level)
    
    for (const nodeId of level) {
      visited.add(nodeId)
      const neighbors = graph.get(nodeId) || []
      for (const neighbor of neighbors) {
        inDegree.set(neighbor, (inDegree.get(neighbor) || 1) - 1)
      }
    }
  }
  
  return levels
}

export function getIndependentNodes(
  nodes: { id: string }[],
  edges: { source: string; target: string }[],
  executed: Set<string>
): string[] {
  const hasIncomingFromUnexecuted = new Map<string, boolean>()
  
  nodes.forEach((node) => {
    hasIncomingFromUnexecuted.set(node.id, false)
  })
  
  edges.forEach((edge) => {
    if (!executed.has(edge.source) && !executed.has(edge.target)) {
      return
    }
    if (!executed.has(edge.source) && executed.has(edge.target)) {
      hasIncomingFromUnexecuted.set(edge.target, true)
    }
  })
  
  return nodes
    .filter((node) => !executed.has(node.id) && !hasIncomingFromUnexecuted.get(node.id))
    .map((node) => node.id)
}
