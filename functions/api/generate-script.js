export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  try {
    const body = await context.request.json();
    const apiKey = body.apiKey;
    const title = body.title;

    const prompt = '당신은 한국 유튜브 시니어 채널의 전문 대본 작가입니다.\n\n제목: "' + title + '"\n\n아래 조건에 맞춰 유튜브 영상 대본을 작성하세요.\n\n[대본 조건]\n1. 분량: 정확히 5,000자 내외 (4,800~5,200자)\n2. 문체: 전문가가 시청자에게 직접 말하는 구어체 (존댓말)\n3. 구조:\n   - 도입부 (충격적 사실/질문으로 시작, 시청자 고정)\n   - 본문 (번호 리스트 형태, 각 항목마다 구체적 사례/데이터 포함)\n   - 마무리 (요약 + 구독 유도)\n4. 화자 설정: 해당 분야 전문가 (의사, 영양사, 정리수납 전문가 등 제목에 맞게)\n5. 환자/고객 사례를 2~3개 포함 (가상의 구체적 사례)\n6. "구독"과 "좋아요" 요청은 자연스럽게 1~2회만\n7. 자막용이므로 한 문장은 40자 이내로\n\n대본만 작성하세요. 설명이나 메모 없이 순수 대본 텍스트만 출력하세요.';

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 4000, temperature: 0.8 })
    });

    if (!res.ok) {
      const err = await res.json();
      return Response.json({ success: false, error: err.error?.message || 'API 오류' });
    }

    const data = await res.json();
    return Response.json({ success: true, script: data.choices[0].message.content.trim() });
  } catch (e) {
    return Response.json({ success: false, error: e.message });
  }
}
