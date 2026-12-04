// Serverga so'rov yuborish. Server har doim joriy holatni (state) qaytaradi.
export async function post(name, body) {
  const r = await fetch('/api/' + name, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Xatolik');
  return data;
}
