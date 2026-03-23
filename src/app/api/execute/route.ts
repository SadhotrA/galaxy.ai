import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '')

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
]

interface ExecuteRequest {
  nodeId: string
  nodeType: string
  inputs: Record<string, unknown>
  config: Record<string, unknown>
}

export async function POST(request: NextRequest) {
  try {
    const body: ExecuteRequest = await request.json()
    const { nodeType, inputs, config } = body

    switch (nodeType) {
      case 'llm':
        return await executeLLM(inputs, config)
      case 'cropImage':
        return await executeCropImage(inputs, config)
      case 'extractFrame':
        return await executeExtractFrame(inputs, config)
      case 'text':
        return executeText(inputs, config)
      case 'uploadImage':
        return executeUploadImage(inputs, config)
      case 'uploadVideo':
        return executeUploadVideo(inputs, config)
      default:
        return NextResponse.json({ error: `Unknown node type: ${nodeType}` }, { status: 400 })
    }
  } catch (error) {
    console.error('Execution error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Execution failed' },
      { status: 500 }
    )
  }
}

async function executeLLM(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { system_prompt, user_message, images } = inputs
  const { model, temperature } = config

  if (!user_message) {
    return NextResponse.json({ success: false, error: 'User message is required' }, { status: 400 })
  }

  try {
    const selectedModel = genAI.getGenerativeModel({ 
      model: model as string || 'gemini-1.5-flash',
      safetySettings,
      generationConfig: {
        temperature: temperature as number || 0.7,
        maxOutputTokens: 2048,
      },
    })

    let prompt = user_message as string
    if (system_prompt) {
      prompt = `${system_prompt}\n\n${user_message}`
    }

    let result
    if (images && Array.isArray(images) && images.length > 0) {
      const imageParts = await Promise.all(
        images.map(async (img: unknown) => {
          const imgData = img as string
          const response = await fetch(imgData)
          const arrayBuffer = await response.arrayBuffer()
          const base64 = Buffer.from(arrayBuffer).toString('base64')
          const mimeType = imgData.match(/data:([^;]+)/)?.[1] || 'image/jpeg'
          return {
            inlineData: {
              data: base64,
              mimeType,
            },
          }
        })
      )
      result = await selectedModel.generateContent([prompt, ...imageParts])
    } else {
      result = await selectedModel.generateContent(prompt)
    }

    const response = await result.response
    const text = response.text()

    return NextResponse.json({ success: true, output: text })
  } catch (error) {
    console.error('LLM execution error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'LLM execution failed' },
      { status: 500 }
    )
  }
}

async function executeCropImage(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { image_url } = inputs
  const { x_percent, y_percent, width_percent, height_percent } = config

  if (!image_url) {
    return NextResponse.json({ success: false, error: 'Image URL is required' }, { status: 400 })
  }

  try {
    const cropParams = {
      x: Math.round((x_percent as number || 0) / 100 * 1000),
      y: Math.round((y_percent as number || 0) / 100 * 1000),
      width: Math.round((width_percent as number || 100) / 100 * 1000),
      height: Math.round((height_percent as number || 100) / 100 * 1000),
    }

    const croppedUrl = `${image_url}?crop=${cropParams.x},${cropParams.y},${cropParams.width},${cropParams.height}`

    return NextResponse.json({ success: true, output: croppedUrl })
  } catch (error) {
    console.error('Crop image error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Crop failed' },
      { status: 500 }
    )
  }
}

async function executeExtractFrame(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { video_url } = inputs
  const { timestamp } = config

  if (!video_url) {
    return NextResponse.json({ success: false, error: 'Video URL is required' }, { status: 400 })
  }

  try {
    const frameUrl = `${video_url}?frame=${timestamp || 0}`

    return NextResponse.json({ success: true, output: frameUrl })
  } catch (error) {
    console.error('Extract frame error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Frame extraction failed' },
      { status: 500 }
    )
  }
}

function executeText(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { text } = config
  
  return NextResponse.json({ success: true, output: text || '' })
}

function executeUploadImage(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { fileUrl } = config
  
  return NextResponse.json({ success: true, output: fileUrl || '' })
}

function executeUploadVideo(inputs: Record<string, unknown>, config: Record<string, unknown>) {
  const { fileUrl } = config
  
  return NextResponse.json({ success: true, output: fileUrl || '' })
}
