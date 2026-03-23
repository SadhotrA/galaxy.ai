'use client'

import { ReactNode, useState } from 'react'
import { NodePalette } from '@/components/workflow/NodePalette'
import { RunHistoryPanel } from '@/components/workflow/RunHistoryPanel'
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas'
import { Button } from '@/components/ui/button'
import { Workflow } from 'lucide-react'
import { useWorkflowStore } from '@/features/workflow/stores/workflowStore'
import { ReactFlowProvider } from 'reactflow'

interface SidebarProps {
  children: ReactNode
  title: string
  defaultOpen?: boolean
}

function Sidebar({ children, title, defaultOpen = true }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div
      className={`${
        isOpen ? 'w-72' : 'w-12'
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}
    >
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        {isOpen && <h2 className="font-semibold text-sm text-gray-800">{title}</h2>}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="h-8 w-8 p-0"
        >
          {isOpen ? '<' : '>'}
        </Button>
      </div>
      {isOpen && <div className="flex-1 overflow-y-auto p-4">{children}</div>}
    </div>
  )
}

export default function HomePage() {
  const { workflowName, setWorkflowName } = useWorkflowStore()
  const [isEditingName, setIsEditingName] = useState(false)

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      <ReactFlowProvider>
        <Sidebar title="Nodes" defaultOpen={true}>
          <NodePalette />
        </Sidebar>

        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-14 border-b border-gray-200 bg-white px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Workflow className="w-5 h-5 text-blue-600" />
              </div>
              {isEditingName ? (
                <input
                  type="text"
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  onBlur={() => setIsEditingName(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                  className="font-semibold text-lg border-b-2 border-blue-500 bg-transparent outline-none px-1"
                  autoFocus
                />
              ) : (
                <h1
                  className="font-semibold text-lg text-gray-800 cursor-pointer hover:text-blue-600"
                  onClick={() => setIsEditingName(true)}
                >
                  {workflowName}
                </h1>
              )}
            </div>
            <div className="text-sm text-gray-500">
              Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">?</kbd> for shortcuts
            </div>
          </header>

          <main className="flex-1 overflow-hidden">
            <WorkflowCanvas />
          </main>
        </div>
      </ReactFlowProvider>

      <Sidebar title="History" defaultOpen={true}>
        <RunHistoryPanel />
      </Sidebar>
    </div>
  )
}
