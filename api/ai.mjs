// Perantara AI untuk Vercel. Simpan di repositori GitHub sebagai: api/ai.mjs
// Groq dan Mistral tidak bisa dipanggil langsung dari browser, jadi permintaannya diteruskan dari sini.
// Kunci API milik guru hanya lewat; tidak disimpan dan tidak dicatat.
const TUJUAN = { groq: 'https://api.groq.com/openai/v1', mistral: 'https://api.mistral.ai/v1' };
const JALUR = { model: ['GET', '/models'], chat: ['POST', '/chat/completions'] };
const jawab = (status, message) => Response.json({ error: { message } }, { status, headers: { 'cache-control': 'no-store', 'x-perantara-ai': '1' } });

export default {
  async fetch(request) {
    const q = new URL(request.url).searchParams, dasar = Object.hasOwn(TUJUAN, q.get('p') || '') && TUJUAN[q.get('p')], jalur = Object.hasOwn(JALUR, q.get('a') || '') && JALUR[q.get('a')];
    if (!dasar || !jalur) return jawab(400, 'Penyedia atau tujuan tidak dikenal.');
    if (request.method !== jalur[0]) return jawab(405, 'Metode tidak diizinkan.');
    const kunci = request.headers.get('authorization') || '';
    if (!/^Bearer \S{10,400}$/.test(kunci)) return jawab(401, 'Kunci API belum dikirim.');
    try {
      const r = await fetch(dasar + jalur[1], { method: jalur[0], headers: { authorization: kunci, 'content-type': 'application/json' }, body: jalur[0] === 'POST' ? await request.text() : undefined });
      return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json', 'cache-control': 'no-store', 'x-perantara-ai': '1' } });
    } catch {
      return jawab(502, 'Server AI tidak dapat dihubungi.');
    }
  }
};
