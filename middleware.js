// Protege tudo do site com senha, menos o Gerador de Bios (/bio), que é público.
// Usuário e senha ficam nas variáveis CRM_USER e CRM_PASSWORD do Vercel (nunca no código).

const PUBLIC = [/^\/bio(\/.*)?$/, /^\/api\/bio(-config)?\/?$/, /^\/favicon\.ico$/];

function denied(message) {
  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Área restrita</title>
<body style="font-family:system-ui,sans-serif;background:#f4ede3;color:#2b1f18;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:16px">
<div><h1 style="font-size:22px">Área restrita</h1><p>${message}</p>
<p><a href="/bio" style="color:#2b1f18;font-weight:600">Ir para o Gerador de Bios</a></p></div>`,
    {
      status: 401,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "WWW-Authenticate": 'Basic realm="Tenas Digital", charset="UTF-8"',
        "Cache-Control": "no-store"
      }
    }
  );
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const { pathname } = new URL(request.url);
  if (PUBLIC.some((re) => re.test(pathname))) return; // segue normalmente

  const user = process.env.CRM_USER || "";
  const pass = process.env.CRM_PASSWORD || "";
  if (!user || !pass) return denied("Acesso desativado.");

  const header = request.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    let decoded = "";
    try {
      decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
    } catch {}
    const i = decoded.indexOf(":");
    if (i > 0 && safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass)) return;
  }
  return denied("Esta página é particular.");
}
