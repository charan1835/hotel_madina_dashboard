export async function POST(req) {
  try {
    const formData = await req.formData()
    const file = formData.get('fileUpload')

    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), { status: 400 })
    }

    const MASTER_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL
    const HYGRAPH_TOKEN = process.env.HYGRAPH_TOKEN || process.env.NEXT_PUBLIC_HYGRAPH_TOKEN

    if (!MASTER_URL || !HYGRAPH_TOKEN) {
      return new Response(JSON.stringify({ error: 'Server is missing Hygraph env vars' }), { status: 500 })
    }

    const hygraphForm = new FormData()
    hygraphForm.append('fileUpload', file)

    const res = await fetch(`${MASTER_URL}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HYGRAPH_TOKEN}`,
      },
      body: hygraphForm,
      // No cache on uploads
      cache: 'no-store',
    })

    const text = await res.text()
    let data
    try { data = JSON.parse(text) } catch {
      data = { raw: text }
    }

    if (!res.ok) {
      return new Response(JSON.stringify({ error: 'Hygraph upload failed', status: res.status, data }), { status: 502 })
    }

    return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Unexpected error uploading', message: e.message }), { status: 500 })
  }
}


