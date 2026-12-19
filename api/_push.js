import crypto from "node:crypto";
import { q, q1 } from "./_db.js";

// Notificações no celular e no computador (Web Push), mesmo com a gestão fechada.
// As chaves (VAPID) são criadas sozinhas na primeira vez e ficam no banco: nada para configurar na Vercel.
// Cada aparelho escolhe o que quer receber. Um erro de notificação nunca atrapalha o resto do sistema.
export const TIPOS = {
  pedidos: "Pedidos de reserva pelo site",
  reservas: "Reservas novas (Booking, equipe)",
  fichas: "Ficha de hospedagem preenchida",
  pagamentos: "Pagamentos registrados",
  chegadas: "Resumo do dia de manhã (7h)",
  tarefas: "Tarefas para mim",
  manutencao: "Manutenção nas suítes",
  espera: "Vaga para a lista de espera",
};

let wp = null,
  pronto = null;
async function lib() {
  if (!wp) wp = (await import("web-push")).default;
  return wp;
}

async function tabela() {
  await q(`create table if not exists push_aparelhos (
    id text primary key, usuario_id int, endpoint text not null, p256dh text not null, auth text not null,
    prefs jsonb not null default '{}', criado_em timestamptz not null default now())`);
}

export async function vapid() {
  if (pronto) return pronto;
  const w = await lib();
  let k = await q1(`select valor from config where chave = 'push_vapid'`);
  if (!k) {
    const n = w.generateVAPIDKeys();
    await q(`insert into config(chave, valor) values ('push_vapid', $1::jsonb) on conflict (chave) do nothing`, [
      JSON.stringify(n),
    ]);
    k = await q1(`select valor from config where chave = 'push_vapid'`);
  }
  w.setVapidDetails("mailto:reservas@pousadamare.com.br", k.valor.publicKey, k.valor.privateKey);
  pronto = k.valor;
  return pronto;
}

const idDe = (endpoint) => crypto.createHash("sha256").update(String(endpoint)).digest("hex").slice(0, 24);
const prefsPadrao = (papel) =>
  Object.fromEntries(
    Object.keys(TIPOS).map((t) => [t, papel === "equipe" ? ["tarefas", "manutencao"].includes(t) : true]),
  );

export async function inscrever(u, sub, prefs) {
  if (!sub || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth)
    throw Object.assign(new Error("Inscrição inválida."), { status: 400 });
  await tabela();
  const p = Object.assign(
    prefsPadrao(u.papel),
    prefs && typeof prefs === "object"
      ? Object.fromEntries(
          Object.keys(TIPOS)
            .filter((t) => t in prefs)
            .map((t) => [t, !!prefs[t]]),
        )
      : {},
  );
  const id = idDe(sub.endpoint);
  await q(
    `insert into push_aparelhos(id, usuario_id, endpoint, p256dh, auth, prefs) values ($1,$2,$3,$4,$5,$6::jsonb)
           on conflict (id) do update set usuario_id = excluded.usuario_id, p256dh = excluded.p256dh, auth = excluded.auth, prefs = excluded.prefs`,
    [id, u.id, String(sub.endpoint).slice(0, 600), sub.keys.p256dh, sub.keys.auth, JSON.stringify(p)],
  );
  return { id, prefs: p };
}
export async function ler(endpoint) {
  await tabela();
  return q1(`select id, prefs from push_aparelhos where id = $1`, [idDe(endpoint)]);
}
export async function sair(endpoint) {
  await tabela();
  await q(`delete from push_aparelhos where id = $1`, [idDe(endpoint)]);
}

// tipo: chave de TIPOS. opções: usuarios (só esses ids), exceto (id de quem fez a ação), so (id do aparelho)
export async function avisar(tipo, msg, { usuarios, exceto, so } = {}) {
  try {
    await tabela();
    let ap = await q(
      `select a.*, us.papel from push_aparelhos a left join usuarios us on us.id = a.usuario_id where us.ativo is not false`,
    );
    ap = ap.filter(
      (a) =>
        (so ? a.id === so : true) &&
        (!tipo || (a.prefs || {})[tipo] !== false) &&
        (!exceto || a.usuario_id !== exceto) &&
        (!usuarios || usuarios.includes(a.usuario_id)),
    );
    if (!ap.length) return { enviados: 0 };
    const w = await lib();
    await vapid();
    const body = JSON.stringify({
      title: msg.title,
      body: msg.body || "",
      url: msg.url || "/gestao",
      tag: msg.tag || tipo || "mare",
    });
    const mortos = [];
    let n = 0;
    await Promise.all(
      ap.map((a) =>
        w
          .sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, body, {
            TTL: 86400,
            urgency: "high",
          })
          .then(() => {
            n++;
          })
          .catch((e) => {
            if (e && (e.statusCode === 404 || e.statusCode === 410)) mortos.push(a.id);
          }),
      ),
    );
    if (mortos.length) await q(`delete from push_aparelhos where id = any($1::text[])`, [mortos]);
    return { enviados: n };
  } catch (e) {
    console.error("push:", e && e.message);
    return { enviados: 0 };
  }
}
