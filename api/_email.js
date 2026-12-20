// E-mail de confirmação da reserva para o hóspede.
// Usa o Resend (resend.com). Na Vercel: RESEND_API_KEY e EMAIL_DE
// (ex.: "Pousada Maré <reservas@pousadamarecumuru.com.br>", com o domínio verificado no Resend).
// Sem a chave, nada é enviado e a gestão avisa que o e-mail não está configurado.
import { q, q1 } from "./_db.js";

export const emailOn = () => !!process.env.RESEND_API_KEY;
const SITE = "https://www.pousadamarecumuru.com.br";
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d || "").slice(0, 10));
const SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataLonga = (s) => {
  const d = new Date(iso(s) + "T12:00:00Z");
  return `${SEM[d.getUTCDay()]}, ${d.getUTCDate()} de ${MES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
};
const brl = (n) => "R$ " + (+n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const emailValido = (e) => /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(String(e || "").trim());

async function dados(id) {
  const r = await q1(
    `select r.id, r.codigo, r.status, r.checkin, r.checkout, r.adultos, r.criancas, r.condicoes_pagamento, r.checkin_token,
            r.valor_hospedagem - r.desconto total,
            coalesce((select sum(case when p.tipo = 'reembolso' then -p.valor else p.valor end) from pagamentos p where p.reserva_id = r.id), 0) pago,
            h.nome, h.email,
            (select string_agg(distinct qt.nome, ', ' order by qt.nome) from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) suites
       from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`,
    [id],
  );
  if (!r) return null;
  const cfg = {};
  (
    await q(`select chave, valor from config where chave = any($1)`, [
      ["checkin_hora", "checkout_hora", "whatsapp", "empresa_razao", "empresa_cnpj"],
    ])
  ).forEach((x) => (cfg[x.chave] = x.valor));
  return { r, cfg };
}

export function montaConfirmacao({ r, cfg }) {
  const nome =
    String(r.nome || "")
      .trim()
      .split(/\s+/)[0] || "";
  const noites = Math.round((Date.parse(iso(r.checkout)) - Date.parse(iso(r.checkin))) / 864e5);
  const pess =
    (+r.adultos || 0) +
    " adulto" +
    (+r.adultos === 1 ? "" : "s") +
    (+r.criancas ? ` e ${r.criancas} criança${+r.criancas === 1 ? "" : "s"}` : "");
  const saldo = Math.max((+r.total || 0) - (+r.pago || 0), 0);
  const zap = String(cfg.whatsapp || "5573998456129").replace(/\D/g, "");
  const ficha = r.checkin_token ? `${SITE}/checkin?t=${encodeURIComponent(r.checkin_token)}` : "";
  const linha = (k, v) =>
    `<tr><td style="padding:9px 0;color:#56696d;font-size:14px;border-bottom:1px solid #e6eeec">${k}</td><td style="padding:9px 0;text-align:right;font-weight:700;font-size:14px;color:#0e2a30;border-bottom:1px solid #e6eeec">${v}</td></tr>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reserva confirmada</title></head>
<body style="margin:0;background:#eef4f3;font-family:Helvetica,Arial,sans-serif;color:#0e2a30">
<div style="display:none;max-height:0;overflow:hidden">Sua reserva ${esc(r.codigo)} na Pousada Maré está confirmada: ${esc(dataLonga(r.checkin))}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef4f3"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="background:#0b3b45;padding:28px 28px 26px">
  <img src="${SITE}/img/logo-mare.png" alt="Pousada Maré" width="120" style="display:block;border:0;margin-bottom:22px">
  <p style="margin:0 0 6px;color:#4be3b4;font-size:13px;font-weight:700">Reserva confirmada · ${esc(r.codigo)}</p>
  <h1 style="margin:0;color:#ffffff;font-size:26px;line-height:1.2">${nome ? esc(nome) + ", sua" : "Sua"} estadia está garantida</h1>
  <p style="margin:10px 0 0;color:#d5ecec;font-size:15px;line-height:1.5">Que alegria receber você em Cumuruxatiba. Guarde este e-mail: aqui estão os dados da sua reserva.</p>
</td></tr>
<tr><td style="padding:24px 28px 6px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td width="50%" style="padding:0 8px 0 0;vertical-align:top"><p style="margin:0;font-size:12px;color:#56696d;font-weight:700">CHEGADA</p><p style="margin:4px 0 0;font-size:16px;font-weight:700">${esc(dataLonga(r.checkin))}</p><p style="margin:2px 0 0;font-size:13px;color:#56696d">a partir das ${esc(cfg.checkin_hora || "14h")}</p></td>
        <td width="50%" style="padding:0 0 0 8px;vertical-align:top"><p style="margin:0;font-size:12px;color:#56696d;font-weight:700">SAÍDA</p><p style="margin:4px 0 0;font-size:16px;font-weight:700">${esc(dataLonga(r.checkout))}</p><p style="margin:2px 0 0;font-size:13px;color:#56696d">até as ${esc(cfg.checkout_hora || "12h")}</p></td></tr>
  </table>
</td></tr>
<tr><td style="padding:14px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
  ${linha("Hóspede", esc(r.nome))}
  ${linha("Suíte", esc(r.suites || "—"))}
  ${linha("Hóspedes", esc(pess))}
  ${linha("Diárias", noites)}
  ${+r.total ? linha("Valor da hospedagem", brl(r.total)) : ""}
  ${+r.pago ? linha("Já recebido", brl(r.pago)) : ""}
  ${+r.total ? linha("Saldo a pagar", brl(saldo)) : ""}
</table>
${r.condicoes_pagamento ? `<p style="margin:12px 0 0;font-size:13px;color:#56696d;line-height:1.5">${esc(r.condicoes_pagamento)}</p>` : ""}
</td></tr>
${
  ficha
    ? `<tr><td style="padding:22px 28px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef7f5"><tr><td style="padding:18px">
  <p style="margin:0;font-size:15px;font-weight:700">Adiante o check-in</p>
  <p style="margin:6px 0 14px;font-size:14px;color:#56696d;line-height:1.5">Preencha a ficha dos hóspedes antes de viajar e chegue direto para descansar.</p>
  <a href="${ficha}" style="display:inline-block;background:#0b3b45;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px">Preencher a ficha</a>
</td></tr></table></td></tr>`
    : ""
}
<tr><td style="padding:22px 28px 6px">
  <p style="margin:0 0 6px;font-size:15px;font-weight:700">Como chegar</p>
  <p style="margin:0;font-size:14px;color:#56696d;line-height:1.55">Alameda Roberto Pompeu, 15 · Rio do Peixe Grande, Cumuruxatiba, Prado (BA). O último trecho, de cerca de 30 km, é de estrada de terra. A portaria funciona das 7h às 19h; se for chegar mais tarde, avise pelo WhatsApp.</p>
  <p style="margin:12px 0 0"><a href="https://www.google.com/maps/search/?api=1&query=Pousada+Mar%C3%A9+Cumuruxatiba" style="color:#0a7f98;font-weight:700;font-size:14px">Abrir no mapa</a></p>
</td></tr>
<tr><td style="padding:22px 28px 28px">
  <a href="https://wa.me/${zap}?text=${encodeURIComponent("Olá! Tenho a reserva " + r.codigo + ".")}" style="display:block;text-align:center;background:#1e9e6a;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px">Falar com a pousada no WhatsApp</a>
</td></tr>
<tr><td style="background:#f4f8f7;padding:18px 28px;font-size:12px;color:#7a8b8e;line-height:1.5">
  ${esc(cfg.empresa_razao || "POUSADA MARE LTDA")} · CNPJ ${esc(cfg.empresa_cnpj || "32.198.303/0001-57")}<br>
  <a href="${SITE}" style="color:#7a8b8e">pousadamarecumuru.com.br</a> · <a href="${SITE}/privacidade" style="color:#7a8b8e">Política de privacidade</a>
</td></tr>
</table></td></tr></table></body></html>`;
  const texto = [
    `${nome ? nome + ", sua" : "Sua"} reserva ${r.codigo} na Pousada Maré está confirmada.`,
    ``,
    `Chegada: ${dataLonga(r.checkin)}, a partir das ${cfg.checkin_hora || "14h"}`,
    `Saída: ${dataLonga(r.checkout)}, até as ${cfg.checkout_hora || "12h"}`,
    `Suíte: ${r.suites || "—"} · ${pess} · ${noites} diárias`,
    +r.total ? `Hospedagem: ${brl(r.total)} · recebido: ${brl(r.pago)} · saldo: ${brl(saldo)}` : "",
    ficha ? `\nAdiante o check-in: ${ficha}` : "",
    `\nAlameda Roberto Pompeu, 15 · Rio do Peixe Grande, Cumuruxatiba, Prado (BA)`,
    `WhatsApp: https://wa.me/${zap}`,
  ]
    .filter((x) => x !== "")
    .join("\n");
  return { assunto: `Reserva confirmada · Pousada Maré · ${r.codigo}`, html, texto };
}

async function envia({ para, assunto, html, texto }) {
  const de = process.env.EMAIL_DE || "Pousada Maré <reservas@pousadamarecumuru.com.br>";
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: de, to: [para], subject: assunto, html, text: texto, reply_to: process.env.EMAIL_RESPOSTA || undefined }),
  });
  if (!resp.ok) {
    const j = await resp.json().catch(() => ({}));
    throw Object.assign(new Error("O e-mail não saiu: " + (j.message || "erro " + resp.status) + "."), { status: 502 });
  }
  return true;
}

// Envia a confirmação. auto = chamada sozinha ao confirmar (não reenvia e não dá erro)
export async function enviaConfirmacao(id, { auto = false, uid = null } = {}) {
  if (!emailOn()) {
    if (auto) return { enviado: false, motivo: "nao_configurado" };
    throw Object.assign(new Error("O envio de e-mail ainda não foi configurado na Vercel (RESEND_API_KEY)."), { status: 400 });
  }
  const d = await dados(id);
  if (!d) throw Object.assign(new Error("Reserva não encontrada."), { status: 404 });
  const ja = await q1(`select mensagens->>'email_confirmacao' em from reservas where id = $1`, [id]);
  if (auto && ja && ja.em) return { enviado: false, motivo: "ja_enviado" };
  if (!["confirmada", "hospedada"].includes(d.r.status)) {
    if (auto) return { enviado: false, motivo: "status" };
    throw Object.assign(new Error("Só dá para enviar a confirmação de uma reserva confirmada."), { status: 400 });
  }
  if (!emailValido(d.r.email)) {
    if (auto) return { enviado: false, motivo: "sem_email" };
    throw Object.assign(new Error("O hóspede não tem um e-mail válido. Coloque o e-mail na reserva e tente de novo."), { status: 400 });
  }
  const m = montaConfirmacao(d);
  try {
    await envia({ para: String(d.r.email).trim(), ...m });
  } catch (e) {
    if (auto) {
      console.error("email confirmação:", e.message);
      return { enviado: false, motivo: "falhou" };
    }
    throw e;
  }
  await q(
    `update reservas set mensagens = coalesce(mensagens, '{}'::jsonb) || jsonb_build_object('email_confirmacao', now()) where id = $1`,
    [id],
    uid,
  );
  return { enviado: true, para: d.r.email };
}
