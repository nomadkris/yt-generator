export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  try {
    const body = await context.request.json();
    const apiKey = body.apiKey;

    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { 'Authorization': 'Bearer ' + apiKey }
    });

    if (res.ok) {
      return Response.json({ success: true });
    } else {
      const err = await res.json();
      return Response.json({ success: false, error: err.error?.message || '키를 확인해주세요' });
    }
  } catch (e) {
    return Response.json({ success: false, error: '서버 오류: ' + e.message });
  }
}
