export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  try {
    const body = await context.request.json();
    const elevenLabsKey = body.elevenLabsKey;
    const text = body.text;
    const voiceId = body.voiceId;

    const res = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + voiceId, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': elevenLabsKey
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true
        }
      })
    });

    if (!res.ok) {
      var errMsg = 'ElevenLabs API 오류';
      try {
        var errText = await res.text();
        var errJson = JSON.parse(errText);
        errMsg = errJson.detail?.message || errJson.detail || errMsg;
      } catch (ignored) {}
      return Response.json({ success: false, error: errMsg });
    }

    var audioBuffer = await res.arrayBuffer();
    var bytes = new Uint8Array(audioBuffer);

    var binary = '';
    var chunkSize = 8192;
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, chunk);
    }
    var base64Audio = btoa(binary);

    return Response.json({ success: true, audio: base64Audio });
  } catch (e) {
    return Response.json({ success: false, error: e.message });
  }
}
