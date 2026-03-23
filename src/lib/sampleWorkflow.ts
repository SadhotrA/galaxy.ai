import { createNode } from '@/lib/nodeConfigs'
import { WorkflowNode } from '@/types'
import { Edge } from 'reactflow'

export function createSampleWorkflow(): { nodes: WorkflowNode[]; edges: Edge[] } {
  const uploadImageNode = createNode('uploadImage', { x: 100, y: 100 }) as WorkflowNode
  const cropImageNode = createNode('cropImage', { x: 350, y: 100 }) as WorkflowNode
  cropImageNode.data.config = {
    x_percent: 10,
    y_percent: 10,
    width_percent: 80,
    height_percent: 80,
  }

  const textNode = createNode('text', { x: 100, y: 300 }) as WorkflowNode
  textNode.data.config = {
    text: 'Generate a creative product description based on the image and following these guidelines: Be concise, highlight key features, use persuasive language suitable for marketing.',
  }

  const llmNode1 = createNode('llm', { x: 600, y: 150 }) as WorkflowNode
  llmNode1.data.config = {
    system_prompt: 'You are a creative product copywriter. Keep descriptions under 100 words.',
    model: 'gemini-1.5-flash',
    temperature: 0.7,
  }

  const uploadVideoNode = createNode('uploadVideo', { x: 100, y: 500 }) as WorkflowNode
  const extractFrameNode = createNode('extractFrame', { x: 350, y: 500 }) as WorkflowNode
  extractFrameNode.data.config = {
    timestamp: 5,
  }

  const llmNode2 = createNode('llm', { x: 600, y: 350 }) as WorkflowNode
  llmNode2.data.config = {
    system_prompt: 'You are a marketing content strategist. Combine the product description and video frame into compelling marketing content.',
    model: 'gemini-1.5-flash',
    temperature: 0.8,
  }

  const nodes: WorkflowNode[] = [
    uploadImageNode,
    cropImageNode,
    textNode,
    llmNode1,
    uploadVideoNode,
    extractFrameNode,
    llmNode2,
  ]

  const edges: Edge[] = [
    {
      id: 'e1-2',
      source: uploadImageNode.id,
      target: cropImageNode.id,
      sourceHandle: 'image',
      targetHandle: 'image_url',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
    {
      id: 'e2-4',
      source: cropImageNode.id,
      target: llmNode1.id,
      sourceHandle: 'cropped_image',
      targetHandle: 'images',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
    {
      id: 'e3-4',
      source: textNode.id,
      target: llmNode1.id,
      sourceHandle: 'text',
      targetHandle: 'user_message',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
    {
      id: 'e5-6',
      source: uploadVideoNode.id,
      target: extractFrameNode.id,
      sourceHandle: 'video',
      targetHandle: 'video_url',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
    {
      id: 'e6-7',
      source: extractFrameNode.id,
      target: llmNode2.id,
      sourceHandle: 'frame',
      targetHandle: 'images',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
    {
      id: 'e4-7',
      source: llmNode1.id,
      target: llmNode2.id,
      sourceHandle: 'output',
      targetHandle: 'user_message',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    },
  ]

  return { nodes, edges }
}

export const SAMPLE_WORKFLOW_CONFIG = {
  name: 'Product Marketing Kit Generator',
  description: 'A workflow that processes images and videos to generate marketing content',
}
