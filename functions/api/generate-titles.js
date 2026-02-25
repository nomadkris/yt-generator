export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  try {
    const body = await context.request.json();
    const apiKey = body.apiKey;
    const topic = body.topic;

    const prompt = '당신은 한국 유튜브에서 시니어(50~70대) 타겟 콘텐츠를 만드는 전문 기획자입니다.\n\n주제: "' + topic + '"\n\n이 주제로 유튜브 영상 제목 5개를 추천해주세요.\n\n조건:\n- 50~70대 시청자가 클릭하고 싶어지는 제목\n- 숫자가 들어간 리스트형 제목 포함\n- 전문가/권위자 시점이 느껴지는 제목 포함\n- 공포/호기심/실용 중 하나의 감정을 자극\n- 15~35자 사이\n\nJSON 배열로만 답해주세요:\n["제목1", "제목2", "제목3", "제목4", "제목5"]';

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 500, temperature: 0.8 })
    });

    if (!res.ok) {
      const err = await res.json();
      return Response.json({ success: false, error: err.error?.message || 'API 오류' });
    }

    const data = await res.json();
    const text = data.choices[0].message.content.trim();
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) {
      return Response.json({ success: false, error: '제목 파싱 실패' });
    }

    return Response.json({ success: true, titles: JSON.parse(match[0]) });
  } catch (e) {
    return Response.json({ success: false, error: e.message });
  }
}
