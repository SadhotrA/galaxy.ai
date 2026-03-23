import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const authKey = process.env.TRANSLOADIT_AUTH_KEY
    const authSecret = process.env.TRANSLOADIT_AUTH_SECRET
    if (!authKey || !authSecret) {
      return NextResponse.json({ error: 'Upload service not configured' }, { status: 503 })
    }

    const fileType = file.type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/quicktime', 'video/webm']
    if (!allowedTypes.includes(fileType)) {
      return NextResponse.json({ error: 'File type not allowed' }, { status: 400 })
    }

    const maxSize = 50 * 1024 * 1024
    if (buffer.length > maxSize) {
      return NextResponse.json({ error: 'File too large (max 50MB)' }, { status: 400 })
    }

    const timestamp = Math.floor(Date.now() / 1000)
    const form = new FormData()
    form.append('file', new Blob([buffer], { type: file.type }), file.name)
    form.append('auth', JSON.stringify({
      key: authKey,
      secret: authSecret,
      expiration: timestamp + 300,
    }))
    form.append('template', 'workflow-upload')

    const uploadResponse = await fetch('https://api.transloadit.com/assemblies', {
      method: 'POST',
      headers: {
        'Authorization': `OAuth ${process.env.TRANSLOADIT_AUTH_KEY}`,
      },
      body: form,
    })

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text()
      console.error('Transloadit error:', errorText)
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }

    const result = await uploadResponse.json() as { results?: { files?: Array<{ ssl_url?: string }> }; ssl_url?: string }
    
    const fileUrl = result.results?.files?.[0]?.ssl_url || result.ssl_url || ''

    if (!fileUrl) {
      console.error('No file URL in response:', result)
      return NextResponse.json({ error: 'Upload failed - no URL returned' }, { status: 500 })
    }

    return NextResponse.json({ url: fileUrl, success: true })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
