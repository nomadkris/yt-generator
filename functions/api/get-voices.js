export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  try {
    const body = await context.request.json();
    const elevenLabsKey = body.elevenLabsKey;

    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': elevenLabsKey }
    });

    if (!res.ok) {
      return Response.json({ success: false, error: 'ElevenLabs 키를 확인해주세요' });
    }

    const data = await res.json();
    const voices = data.voices.map(function(v) {
      return { id: v.voice_id, name: v.name, category: v.category, labels: v.labels };
    });

    return Response.json({ success: true, voices: voices });
  } catch (e) {
    return Response.json({ success: false, error: e.message });
  }
}
