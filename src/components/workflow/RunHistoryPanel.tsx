'use client'

import React from 'react'
import { useWorkflowStore, RunHistoryItem } from '@/features/workflow/stores/workflowStore'
import { formatDate, formatDuration } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  History, 
  ChevronDown, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2,
  Play,
  Image as ImageIcon,
  Video,
  Type,
  Brain,
  Crop,
  Film
} from 'lucide-react'

const statusIcons = {
  PENDING: Clock,
  RUNNING: Loader2,
  SUCCESS: CheckCircle2,
  FAILED: XCircle,
}

const statusColors = {
  PENDING: 'text-gray-500',
  RUNNING: 'text-blue-500 animate-pulse',
  SUCCESS: 'text-green-500',
  FAILED: 'text-red-500',
}

const nodeIcons: Record<string, React.ElementType> = {
  text: Type,
  uploadImage: ImageIcon,
  uploadVideo: Video,
  llm: Brain,
  cropImage: Crop,
  extractFrame: Film,
}

interface RunHistoryPanelProps {
  onLoadRun?: (run: RunHistoryItem) => void
}

export const RunHistoryPanel: React.FC<RunHistoryPanelProps> = ({ onLoadRun }) => {
  const { runHistory } = useWorkflowStore()
  const [expandedRun, setExpandedRun] = React.useState<string | null>(null)

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-sm text-gray-800">Workflow History</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {runHistory.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No workflow runs yet</p>
            <p className="text-xs text-gray-400 mt-1">Run a workflow to see history</p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {runHistory.map((run) => {
              const StatusIcon = statusIcons[run.status]
              const isExpanded = expandedRun === run.id

              return (
                <div
                  key={run.id}
                  className="border rounded-lg bg-white overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedRun(isExpanded ? null : run.id)}
                    className="w-full p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
                  >
                    <StatusIcon className={`w-4 h-4 ${statusColors[run.status]}`} />
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-gray-800">
                        Run #{run.id.slice(-6)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(new Date(run.startedAt))}
                        {run.duration && ` • ${formatDuration(run.duration)}`}
                        <span className="ml-2 px-1.5 py-0.5 bg-gray-100 rounded text-xs">
                          {run.scope}
                        </span>
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </button>

                  {isExpanded && run.nodeLogs.length > 0 && (
                    <div className="border-t bg-gray-50 p-3 space-y-2">
                      <p className="text-xs font-medium text-gray-600 uppercase">Node Details</p>
                      {run.nodeLogs.map((log, index) => {
                        const NodeIcon = nodeIcons[log.nodeType] || Type
                        const logStatus = log.status as keyof typeof statusIcons
                        const LogStatusIcon = statusIcons[logStatus] || Clock
                        return (
                          <div key={index} className="bg-white rounded-lg p-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <NodeIcon className="w-3.5 h-3.5 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700">
                                {log.nodeType.charAt(0).toUpperCase() + log.nodeType.slice(1)}
                              </span>
                              <LogStatusIcon className={`w-3.5 h-3.5 ${statusColors[logStatus] || 'text-gray-500'}`} />
                              {log.executionTime && (
                                <span className="text-xs text-gray-400 ml-auto">
                                  {log.executionTime}ms
                                </span>
                              )}
                            </div>
                            
                            {log.inputs && Object.keys(log.inputs).length > 0 && (
                              <div className="pl-5">
                                <p className="text-xs text-gray-500 mb-1">Inputs:</p>
                                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-24">
                                  {JSON.stringify(log.inputs, null, 2)}
                                </pre>
                              </div>
                            )}
                            
                            {log.outputs && (
                              <div className="pl-5">
                                <p className="text-xs text-gray-500 mb-1">Outputs:</p>
                                <pre className="text-xs bg-green-50 p-2 rounded overflow-x-auto max-h-24">
                                  {typeof log.outputs === 'string' 
                                    ? log.outputs 
                                    : JSON.stringify(log.outputs, null, 2)}
                                </pre>
                              </div>
                            )}
                            
                            {log.error && (
                              <div className="pl-5">
                                <p className="text-xs text-red-500 mb-1">Error:</p>
                                <p className="text-xs bg-red-50 p-2 rounded text-red-700">
                                  {log.error}
                                </p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
