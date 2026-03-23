import { NodeType, NodeData, InputConfig, OutputConfig } from '@/types'
import { generateId } from './utils'

export interface NodeConfig {
  type: NodeType
  label: string
  description: string
  icon: string
  inputs: Record<string, InputConfig>
  outputs: Record<string, OutputConfig>
  defaultConfig: Record<string, unknown>
}

export const nodeConfigs: Record<NodeType, NodeConfig> = {
  text: {
    type: 'text',
    label: 'Text',
    description: 'Enter text content',
    icon: 'Type',
    inputs: {},
    outputs: {
      text: {
        label: 'Text Output',
        type: 'text',
      },
    },
    defaultConfig: {
      text: '',
    },
  },
  uploadImage: {
    type: 'uploadImage',
    label: 'Upload Image',
    description: 'Upload an image file',
    icon: 'Image',
    inputs: {},
    outputs: {
      image: {
        label: 'Image URL',
        type: 'image',
      },
    },
    defaultConfig: {
      accept: 'image/jpeg,image/png,image/webp,image/gif',
    },
  },
  uploadVideo: {
    type: 'uploadVideo',
    label: 'Upload Video',
    description: 'Upload a video file',
    icon: 'Video',
    inputs: {},
    outputs: {
      video: {
        label: 'Video URL',
        type: 'video',
      },
    },
    defaultConfig: {
      accept: 'video/mp4,video/quicktime,video/webm,video/x-m4v',
    },
  },
  llm: {
    type: 'llm',
    label: 'LLM',
    description: 'Run AI model',
    icon: 'Brain',
    inputs: {
      system_prompt: {
        label: 'System Prompt',
        type: 'text',
        required: false,
        placeholder: 'Optional system instructions...',
      },
      user_message: {
        label: 'User Message',
        type: 'text',
        required: true,
        placeholder: 'Enter your message...',
      },
      images: {
        label: 'Images',
        type: 'image',
        required: false,
      },
    },
    outputs: {
      output: {
        label: 'Response',
        type: 'text',
      },
    },
    defaultConfig: {
      model: 'gemini-1.5-flash',
      temperature: 0.7,
    },
  },
  cropImage: {
    type: 'cropImage',
    label: 'Crop Image',
    description: 'Crop an image using FFmpeg',
    icon: 'Crop',
    inputs: {
      image_url: {
        label: 'Image URL',
        type: 'image',
        required: true,
      },
      x_percent: {
        label: 'X Position (%)',
        type: 'number',
        required: false,
        defaultValue: 0,
        placeholder: '0',
      },
      y_percent: {
        label: 'Y Position (%)',
        type: 'number',
        required: false,
        defaultValue: 0,
        placeholder: '0',
      },
      width_percent: {
        label: 'Width (%)',
        type: 'number',
        required: false,
        defaultValue: 100,
        placeholder: '100',
      },
      height_percent: {
        label: 'Height (%)',
        type: 'number',
        required: false,
        defaultValue: 100,
        placeholder: '100',
      },
    },
    outputs: {
      cropped_image: {
        label: 'Cropped Image',
        type: 'image',
      },
    },
    defaultConfig: {
      x_percent: 0,
      y_percent: 0,
      width_percent: 100,
      height_percent: 100,
    },
  },
  extractFrame: {
    type: 'extractFrame',
    label: 'Extract Frame',
    description: 'Extract a frame from video',
    icon: 'Film',
    inputs: {
      video_url: {
        label: 'Video URL',
        type: 'video',
        required: true,
      },
      timestamp: {
        label: 'Timestamp (sec)',
        type: 'number',
        required: false,
        defaultValue: 0,
        placeholder: '0',
      },
    },
    outputs: {
      frame: {
        label: 'Frame Image',
        type: 'image',
      },
    },
    defaultConfig: {
      timestamp: 0,
    },
  },
}

export interface CreatedNodeData {
  label: string
  inputs: Record<string, InputConfig>
  outputs: Record<string, OutputConfig>
  config: Record<string, unknown>
  status: 'idle'
}

export interface CreatedNode {
  id: string
  type: NodeType
  position: { x: number; y: number }
  data: CreatedNodeData
}

export function createNode(type: NodeType, position: { x: number; y: number }): CreatedNode {
  const config = nodeConfigs[type]
  return {
    id: generateId(),
    type,
    position,
    data: {
      label: config.label,
      inputs: { ...config.inputs },
      outputs: { ...config.outputs },
      config: { ...config.defaultConfig },
      status: 'idle' as const,
    },
  }
}
