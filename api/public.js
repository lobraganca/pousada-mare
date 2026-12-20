import { marcaLimpeza, listaLimpeza } from "./_limpeza.js";
import { avisar } from "./_push.js";
const br = (d) => (d ? String(d).slice(0, 10).split("-").reverse().slice(0, 2).join("/") : "");
import { q, q1, garanteColunas, corpo, responde, falha, ipDe, limite, txt, isData, hoje } from "./_db.js";
import { validaFicha } from "./_ficha.js";
import { garanteCardapio } from "./_cardapio.js";

// API pública do site. Só expõe: suítes, preços, nº de quartos livres, cardápio e vídeos.
// NUNCA devolve nomes, telefones ou reservas de hóspedes.
// Palavras que não ajudam a agrupar buscas ("tem estacionamento?" = "estacionamento")
const VAZIAS = new Set(
  "a o os as um uma uns umas de da do das dos e em no na nos nas para pra pro por com sem que se tem ter tenho voces voce vcs vc eu meu minha qual quais como onde quando posso pode podem ha ao aos la el los las es un una y con hay puedo the an is are do does can i you to of in for it there".split(
    " ",
  ),
);
export const normaliza = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const chaveBusca = (s) => {
  const n = normaliza(s);
  const k = n
    .split(" ")
    .filter((w) => w && !VAZIAS.has(w))
    .join(" ");
  return (k || n).slice(0, 120);
};

const CFG_PUBLICA = [
  "whatsapp",
  "vendas_ate",
  "site_pausado",
  "sinal_pct",
  "condicoes",
  "checkin_hora",
  "checkout_hora",
  "politica_pets",
  "empresa_razao",
  "empresa_cnpj",
  "empresa_endereco",
  "empresa_cadastur",
];

const decH = (v) => {
  try {
    return decodeURIComponent(String(v || "")).slice(0, 60);
  } catch {
    return String(v || "").slice(0, 60);
  }
};
const ROBO =
  /bot|crawl|spider|preview|facebookexternalhit|whatsapp|headless|lighthouse|screenshot|puppeteer|playwright|phantom|selenium|python|curl|wget|node-fetch|axios|go-http|vercel|slack|telegram|discord|skype|linkedin|pinterest|embedly|google-inspectiontool|bingpreview|yandex|baidu|semrush|ahrefs|mj12|petal|bytespider|gpt|claude|anthropic|perplexity|ccbot|dataforseo|uptime|monitor|pingdom|statuscake|feedfetcher|okhttp|java\/|libwww|httpclient|scrapy|externalagent|chrome-lighthouse|prerender|validator/i;
const TZBR =
  /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Maceio|Araguaina|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Santarem|Eirunepe|Noronha)$/;
// De onde a pessoa chegou ao site (link de origem ou utm_source)
export function fonteDe(ref) {
  const r = String(ref || "")
    .toLowerCase()
    .replace(/^www\./, "")
    .slice(0, 60);
  if (!r) return "direto";
  if (/instagram|linktr|^ig$/.test(r)) return "instagram";
  if (/facebook|fb\./.test(r)) return "facebook";
  if (/google/.test(r)) return "google";
  if (/whatsapp|wa\.me|^wa$/.test(r)) return "whatsapp";
  if (/booking/.test(r)) return "booking";
  if (/tripadvisor/.test(r)) return "tripadvisor";
  if (/bing|yahoo|duckduckgo/.test(r)) return "outros buscadores";
  if (/vercel\.app|pousadamare/.test(r)) return "direto";
  return r;
}
// Cidade, estado e país que a Vercel informa (sem guardar IP). Aparelho no fuso do Brasil passando por VPN conta como Brasil.
function local(req, tz) {
  let cidade = decH(req.headers["x-vercel-ip-city"]),
    estado = decH(req.headers["x-vercel-ip-country-region"]),
    pais = decH(req.headers["x-vercel-ip-country"]);
  if (pais && pais !== "BR" && TZBR.test(String(tz || ""))) {
    pais = "BR";
    estado = "";
    cidade = "";
  }
  return { cidade, estado, pais };
}

// Contatos de clientes: quem deixou nome e WhatsApp no site (hospedagem, mesa, casamento).
// Fica numa aba da gestão para a pousada voltar a falar com essas pessoas.
async function guardaContato({ nome, telefone, origem, detalhe, idioma, cidade = "", pais = "", fonte = "" }) {
  const tel = String(telefone || "")
    .replace(/\D/g, "")
    .slice(0, 15);
  if (tel.length < 8) return;
  await garanteColunas();
  const o = ["hospedagem", "mesa", "casamento"].includes(origem) ? origem : "hospedagem";
  await q(
    `insert into contatos(telefone, nome, interesses, ultimo, idioma, cidade, pais, fonte) values ($1,$2,array[$3]::text[],$4,$5,$6,$7,$8)
    on conflict (telefone) do update set nome = coalesce(nullif(excluded.nome,''), contatos.nome),
      interesses = (select array_agg(distinct x) from unnest(contatos.interesses || excluded.interesses) x),
      ultimo = excluded.ultimo, idioma = excluded.idioma, vezes = contatos.vezes + 1,
      cidade = coalesce(nullif(excluded.cidade,''), contatos.cidade), pais = coalesce(nullif(excluded.pais,''), contatos.pais), fonte = coalesce(nullif(contatos.fonte,''), excluded.fonte),
      status = case when contatos.status = 'falei' then 'novo' else contatos.status end, atualizado_em = now()`,
    [
      tel,
      txt(nome, 80),
      o,
      txt(detalhe, 300),
      ["pt", "es", "en"].includes(idioma) ? idioma : "pt",
      txt(cidade, 60),
      txt(pais, 4),
      txt(fonte, 40),
    ],
  ).catch((e) => console.error("contato:", e.message));
}

// Quem abriu o link da equipe: o link geral (recepção/cozinha) ou o link pessoal de uma camareira
async function quemEquipe(t) {
  t = String(t || "");
  if (!t) return null;
  const [tk, eq, tr] = await Promise.all([
    q1(`select valor from config where chave = 'equipe_token'`),
    q1(`select valor from config where chave = 'limpeza_equipes'`),
    q1(`select valor from config where chave = 'limpeza_transf'`).catch(() => null),
  ]);
  const equipes = eq && Array.isArray(eq.valor) ? eq.valor : null;
  if (tk && t === String(tk.valor))
    return { equipes: (equipes || []).map((e) => ({ nome: e.nome, quartos: e.quartos })) };
  const pessoa = (equipes || []).find((e) => e.token && e.token === t);
  if (!pessoa) return null;
  const h = hoje(),
    transf = (tr && Array.isArray(tr.valor) ? tr.valor : []).filter((x) => x && x.ini <= h && x.fim >= h);
  const saem = transf.filter((x) => x.para !== pessoa.nome).map((x) => x.quarto_id),
    entram = transf.filter((x) => x.para === pessoa.nome).map((x) => x.quarto_id);
  const quartosHoje = [...new Set(pessoa.quartos.filter((id) => !saem.includes(id)).concat(entram))];
  return {
    pessoa,
    quartosHoje,
    equipes,
    transfDela: transf.filter((x) => x.para === pessoa.nome || pessoa.quartos.includes(x.quarto_id)),
  };
}
export default async function handler(req, res) {
  try {
    const a = String(req.query?.a || "");
    if (a === "ficha") await garanteColunas();

    if (req.method === "GET" && a === "site") {
      await garanteCardapio(q);
      const [cats, cfg, menu, vids, temps] = await Promise.all([
        q(`select c.id, c.slug, c.nome, c.resumo, c.descricao, c.capacidade, c.area_m2, c.caracteristicas, c.fotos,
                  coalesce((select jsonb_object_agg(pessoas, valor) from tarifas t where t.categoria_id = c.id), '{}') tarifas,
                  (select count(*) from quartos q where q.categoria_id = c.id and q.ativo)::int quartos
             from categorias c where c.no_site order by c.ordem`),
        q(`select chave, valor from config where chave = any($1)`, [CFG_PUBLICA]),
        q(
          `select id, tipo, grupo, nome, descricao, preco from produtos where ativo and no_cardapio and tipo in ('restaurante','bar') order by ordem, nome`,
        ),
        q(`select id, titulo, url, capa from videos where ativo order by ordem, id`),
        q(
          `select nome, lower(periodo) ini, upper(periodo) fim, ajuste_pct, min_noites from temporadas where upper(periodo) >= current_date order by lower(periodo)`,
        ),
      ]);
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      return res.end(
        JSON.stringify({
          categorias: cats,
          cardapio: menu,
          videos: vids,
          temporadas: temps,
          config: Object.fromEntries(cfg.map((r) => [r.chave, r.valor])),
        }),
      );
    }

    if (req.method === "GET" && a === "disp") {
      const i = String(req.query.in || ""),
        o = String(req.query.out || "");
      if (!isData(i) || !isData(o) || i < hoje()) return responde(res, 400, { erro: "datas" });
      if (!(await limite(`disp:${ipDe(req)}`, 120, 600)))
        return responde(res, 429, { erro: "Muitas consultas. Aguarde alguns minutos." });
      const r = await q1(`select disponibilidade_publica($1::date, $2::date) d`, [i, o]);
      return responde(res, 200, r.d);
    }

    // Pré-reserva sendo montada no site: salva mesmo que a pessoa NÃO envie no WhatsApp.
    // Contador do site: visitas e o que as pessoas fazem (sem IP; o aparelho tem um código aleatório)
    if (req.method === "POST" && a === "hit") {
      const b = corpo(req),
        ua = String(req.headers["user-agent"] || "");
      const e = ["view", "whatsapp", "reserva", "mesa", "cardapio", "casamento", "rota"].includes(b.e) ? b.e : null,
        vid = String(b.v || "")
          .replace(/[^\w-]/g, "")
          .slice(0, 40);
      if (!e || vid.length < 6 || !ua || ROBO.test(ua)) return responde(res, 204, {});
      const lc = local(req, b.tz);
      if (lc.pais && lc.pais !== "BR" && (!b.tz || /^(UTC|Etc\/|GMT)/.test(String(b.tz))))
        return responde(res, 204, {}); // robô de servidor no exterior
      if (!(await limite(`hit:${ipDe(req)}`, 300, 3600))) return responde(res, 204, {});
      await garanteColunas();
      await q(`insert into eventos(vid, e, dev, src, pais, estado, cidade) values ($1,$2,$3,$4,$5,$6,$7)`, [
        vid,
        e,
        /Mobi|Android|iPhone/i.test(ua) ? "celular" : "computador",
        fonteDe(b.r),
        lc.pais,
        lc.estado,
        lc.cidade,
      ]).catch((x) => console.error("hit:", x.message));
      return responde(res, 204, {});
    }
    if (req.method === "POST" && a === "contato") {
      const b = corpo(req);
      if (!(await limite(`contato:${ipDe(req)}`, 20, 3600))) return responde(res, 204, {});
      const lc = local(req, b.tz);
      await guardaContato({
        nome: b.nome,
        telefone: b.telefone,
        origem: b.origem,
        detalhe: b.detalhe,
        idioma: b.idioma,
        cidade: lc.cidade,
        pais: lc.pais,
        fonte: fonteDe(b.r),
      });
      return responde(res, 204, {});
    }
    if (req.method === "POST" && a === "lead") {
      const b = corpo(req);
      let id = txt(b.id, 36).replace(/[^\w-]/g, "");
      const nome = txt(b.nome, 80),
        tel = String(b.telefone || "")
          .replace(/\D/g, "")
          .slice(0, 15);
      if (id.length < 6 || (nome.length < 2 && tel.length < 8)) {
        console.log("lead ignorado: sem nome/WhatsApp ainda", { etapa: b.etapa });
        return responde(res, 204, {});
      }
      // Se o pedido com esse código já virou reserva ou foi arquivado, e a pessoa montou outro no mesmo
      // navegador, ele vira um pedido NOVO (código-2, -3…) em vez de ser ignorado.
      const variantes = [id, ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${id}-${n}`)];
      const ja = await q(`select id, status from leads where id = any($1::text[])`, [variantes]);
      const st = Object.fromEntries(ja.map((x) => [x.id, x.status]));
      id = variantes.find((v) => !st[v] || ["novo", "contatado"].includes(st[v])) || variantes[variantes.length - 1];
      const existe = st[id] ? { status: st[id] } : null;
      if (!existe && !(await limite(`lead:${ipDe(req)}`, 15, 3600))) {
        console.log("lead ignorado: limite de 15 por hora neste IP");
        return responde(res, 204, {});
      }
      if (existe && !["novo", "contatado"].includes(existe.status))
        console.log("lead já tratado, não atualiza", { status: existe.status });
      const itens = Array.isArray(b.itens)
        ? b.itens.slice(0, 13).map((x) => ({
            categoria: txt(x.categoria, 80),
            quartos: Math.max(1, Math.min(13, parseInt(x.quartos) || 1)),
            adultos: Math.max(0, Math.min(12, parseInt(x.adultos) || 0)),
            criancas: Math.max(0, Math.min(12, parseInt(x.criancas) || 0)),
          }))
        : [];
      const ci = isData(b.checkin) ? b.checkin : null,
        co = isData(b.checkout) ? b.checkout : null;
      const cidade = (() => {
        try {
          return decodeURIComponent(String(req.headers["x-vercel-ip-city"] || "")).slice(0, 60);
        } catch {
          return "";
        }
      })();
      await q(
        `insert into leads(id, nome, telefone, cidade, checkin, checkout, adultos, criancas, itens, valor_estimado, obs, etapa, enviado, enviado_em, origem_aprox)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13, case when $13 then now() end, $14)
         on conflict (id) do update set
           nome = coalesce(nullif(excluded.nome,''), leads.nome), telefone = coalesce(nullif(excluded.telefone,''), leads.telefone),
           cidade = coalesce(nullif(excluded.cidade,''), leads.cidade), checkin = coalesce(excluded.checkin, leads.checkin),
           checkout = coalesce(excluded.checkout, leads.checkout), adultos = excluded.adultos, criancas = excluded.criancas,
           itens = excluded.itens, valor_estimado = excluded.valor_estimado, obs = excluded.obs,
           etapa = greatest(leads.etapa, excluded.etapa),
           enviado = leads.enviado or excluded.enviado, enviado_em = coalesce(leads.enviado_em, excluded.enviado_em),
           atualizado_em = now()
         where leads.status in ('novo','contatado')`,
        [
          id,
          nome,
          tel,
          txt(b.cidade, 60),
          ci,
          co,
          Math.min(60, parseInt(b.adultos) || 0),
          Math.min(60, parseInt(b.criancas) || 0),
          JSON.stringify(itens),
          Math.max(0, Math.min(1e6, Number(b.valor) || 0)),
          txt(b.obs, 400),
          Math.min(4, parseInt(b.etapa) || 1),
          !!b.enviado,
          cidade,
        ],
      );
      const MOT = [
        "descanso",
        "lua_de_mel",
        "familia",
        "casal",
        "aniversario",
        "amigos",
        "evento",
        "trabalho",
        "outro",
      ];
      if (MOT.includes(b.motivo)) await q(`update leads set motivo = $2 where id = $1`, [id, b.motivo]).catch(() => {});
      console.log("lead salvo", { novo: !existe, etapa: b.etapa, enviado: !!b.enviado });
      if (!existe)
        await avisar("pedidos", {
          title: "Novo pedido de reserva pelo site",
          body: [
            nome || "Sem nome",
            ci && co ? `${br(ci)} a ${br(co)}` : "",
            `${(parseInt(b.adultos) || 0) + (parseInt(b.criancas) || 0)} pessoas`,
          ]
            .filter(Boolean)
            .join(" · "),
          url: "/gestao#leads",
          tag: "lead-" + id,
        });
      if (b.enviado && tel.length >= 10)
        await guardaContato({
          nome,
          telefone: tel,
          origem: "hospedagem",
          idioma: b.idioma,
          ...local(req, b.tz),
          fonte: fonteDe(b.r),
          detalhe:
            "Hospedagem" +
            (ci && co ? ` de ${ci.split("-").reverse().join("/")} a ${co.split("-").reverse().join("/")}` : "") +
            `, ${parseInt(b.adultos) || 0} adultos` +
            (parseInt(b.criancas) || 0 ? ` e ${parseInt(b.criancas)} crianças` : ""),
        });
      return responde(res, 204, {});
    }

    // Central de dúvidas: perguntas e respostas publicadas (com o texto de Ajustes que algumas usam)
    // Check-in online: o hóspede abre o link secreto da reserva e preenche a ficha.
    // O link só funciona até o dia da saída e não mostra valores nem dados de outras reservas.
    if (a === "ficha") {
      const b = req.method === "POST" ? corpo(req) : {};
      const tk = String(req.method === "POST" ? b.t : req.query.t || "");
      if (!/^[A-Za-z0-9_-]{20,60}$/.test(tk)) return responde(res, 404, { erro: "link" });
      if (!(await limite(`ficha:${ipDe(req)}`, 40, 3600)))
        return responde(res, 429, { erro: "Muitas tentativas. Aguarde alguns minutos." });
      const r = await q1(
        `select r.id, r.codigo, r.status, r.checkin, r.checkout, r.adultos, r.criancas, r.ficha, r.ficha_em, h.nome
                            from reservas r join hospedes h on h.id = r.hospede_id
                           where r.checkin_token = $1 and r.status in ('pre','confirmada','hospedada') and r.checkout >= $2::date`,
        [tk, hoje()],
      );
      if (!r) return responde(res, 404, { erro: "link" });
      const fechada = r.status === "hospedada";
      if (req.method === "GET") {
        const [quartos, cfg] = await Promise.all([
          q(
            `select distinct c.nome from ocupacoes o join quartos qt on qt.id = o.quarto_id join categorias c on c.id = qt.categoria_id where o.reserva_id = $1 and o.ativo`,
            [r.id],
          ),
          q(`select chave, valor from config where chave = any($1)`, [["whatsapp", "checkin_hora", "checkout_hora"]]),
        ]);
        return responde(res, 200, {
          nome: r.nome,
          codigo: r.codigo,
          checkin: r.checkin,
          checkout: r.checkout,
          adultos: r.adultos,
          criancas: r.criancas,
          suites: quartos.map((x) => x.nome),
          ficha: r.ficha,
          ficha_em: r.ficha_em,
          fechada,
          config: Object.fromEntries(cfg.map((x) => [x.chave, x.valor])),
        });
      }
      if (req.method !== "POST") return responde(res, 405, { erro: "método" });
      if (fechada) return responde(res, 409, { erro: "O check-in desta reserva já foi feito na recepção." });
      const f = validaFicha(b.ficha, r);
      const nomes = f.acompanhantes.map((p) => p.nome).join("\n");
      await q(
        `update reservas set ficha = $2::jsonb, ficha_em = now(), ficha_conferida_em = null,
                      acompanhantes = case when $3 <> '' then $3 else acompanhantes end where id = $1`,
        [r.id, JSON.stringify(f), nomes],
      );
      await q(`update reservas set acompanhantes_dados = $2::jsonb where id = $1`, [
        r.id,
        JSON.stringify(
          f.acompanhantes.map((p) => ({
            nome: p.nome,
            doc_tipo: p.doc_tipo,
            doc: p.doc,
            nascimento: p.nascimento,
            vinculo: p.vinculo || "",
            parentesco: p.parentesco || "",
            sexo: p.sexo || "",
            nacionalidade: p.nacionalidade || "",
          })),
        ),
      ]).catch(() => {});
      await q(
        `update hospedes set documento = $2, email = case when $3 <> '' then $3 else email end, cidade = case when $4 <> '' then $4 else cidade end
                where id = (select hospede_id from reservas where id = $1)`,
        [
          r.id,
          (f.titular.doc_tipo === "cpf" ? "CPF " : f.titular.doc_tipo.toUpperCase() + " ") + f.titular.doc,
          f.titular.email,
          [f.titular.cidade, f.titular.uf].filter(Boolean).join(" / ").slice(0, 60),
        ],
      );
      await q(`update reservas set restricoes = $2 where id = $1`, [r.id, f.restricoes]);
      await avisar("fichas", {
        title: "Ficha de hospedagem preenchida",
        body: `${r.nome} · reserva #${r.codigo} · chega ${br(r.checkin instanceof Date ? r.checkin.toISOString() : r.checkin)}`,
        url: "/gestao#reservas",
        tag: "ficha-" + r.id,
      });
      if (f.titular.nascimento)
        await q(
          `update hospedes set nascimento = $2::date where id = (select hospede_id from reservas where id = $1)`,
          [r.id, f.titular.nascimento],
        ).catch(() => {});
      return responde(res, 200, { ok: true });
    }

    // Equipe (limpeza e café): só com o código secreto do link. Mostra primeiro nome, suíte, datas e nº de pessoas.
    // Conta do hóspede: consumo, pagamentos e saldo (link secreto enviado pela recepção)
    if (req.method === "GET" && a === "conta") {
      await garanteColunas();
      const tk = String(req.query.t || "");
      if (!/^[A-Za-z0-9_-]{20,60}$/.test(tk)) return responde(res, 404, { erro: "link" });
      if (!(await limite(`conta:${ipDe(req)}`, 120, 3600)))
        return responde(res, 429, { erro: "Muitas tentativas. Aguarde alguns minutos." });
      const r = await q1(
        `select r.id, r.codigo, r.status, r.checkin, r.checkout, r.adultos, r.criancas, r.valor_hospedagem, r.desconto, h.nome, h.documento,
            coalesce((select sum(total) from lancamentos l where l.reserva_id = r.id and not l.cancelado), 0) consumo,
            coalesce((select sum(case when p.tipo = 'reembolso' then -p.valor else p.valor end) from pagamentos p where p.reserva_id = r.id), 0) pago
          from reservas r join hospedes h on h.id = r.hospede_id where r.conta_token = $1 and r.status not in ('cancelada')`,
        [tk],
      );
      if (!r) return responde(res, 404, { erro: "link" });
      const [quartos, lanc, pags, cfg] = await Promise.all([
        q(
          `select qt.nome, lower(o.periodo) checkin, upper(o.periodo) checkout, o.valor_diaria from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = $1 and o.ativo order by qt.ordem`,
          [r.id],
        ),
        q(
          `select l.descricao, l.qtd, l.valor_unit, l.total, l.criado_em, qt.nome quarto from lancamentos l left join quartos qt on qt.id = l.quarto_id where l.reserva_id = $1 and not l.cancelado order by l.criado_em`,
          [r.id],
        ),
        q(`select tipo, valor, forma, data from pagamentos where reserva_id = $1 order by data, id`, [r.id]),
        q(`select chave, valor from config where chave = any($1)`, [
          [
            "whatsapp",
            "pix_chave",
            "pix_nome",
            "pix_banco",
            "empresa_razao",
            "empresa_cnpj",
            "empresa_endereco",
            "empresa_cadastur",
            "link_avaliacao",
          ],
        ]),
      ]);
      res.setHeader("Cache-Control", "no-store");
      return responde(res, 200, {
        reserva: r,
        quartos,
        lancamentos: lanc,
        pagamentos: pags,
        config: Object.fromEntries(cfg.map((x) => [x.chave, x.valor])),
      });
    }
    // Site: entrar na lista de espera quando as datas estão lotadas
    if (req.method === "POST" && a === "espera") {
      await garanteColunas();
      if (!(await limite(`espera:${ipDe(req)}`, 8, 3600)))
        return responde(res, 429, { erro: "Muitas tentativas. Aguarde alguns minutos." });
      const b = corpo(req);
      const nome = txt(b.nome, 120),
        tel = String(b.telefone || "")
          .replace(/\D/g, "")
          .slice(0, 15);
      if (nome.length < 2) return responde(res, 400, { erro: "Escreva o seu nome." });
      if (tel.length < 10) return responde(res, 400, { erro: "Informe o WhatsApp com DDD." });
      if (!isData(b.checkin) || !isData(b.checkout) || b.checkout <= b.checkin || b.checkin < hoje())
        return responde(res, 400, { erro: "Datas inválidas." });
      const ad = Math.min(Math.max(parseInt(b.adultos, 10) || 2, 1), 40),
        cr = Math.min(Math.max(parseInt(b.criancas, 10) || 0, 0), 40);
      const ja = await q1(
        `select id from lista_espera where telefone = $1 and checkin = $2 and checkout = $3 and status in ('aguardando','avisado')`,
        [tel, b.checkin, b.checkout],
      );
      if (!ja) {
        await q(
          `insert into lista_espera(nome, telefone, checkin, checkout, adultos, criancas, origem) values ($1,$2,$3,$4,$5,$6,'site')`,
          [nome, tel, b.checkin, b.checkout, ad, cr],
        );
        await avisar("pedidos", {
          title: "Entrou na lista de espera",
          body: `${nome} · ${br(b.checkin)} a ${br(b.checkout)} · ${ad + cr} pessoas`,
          url: "/gestao#espera",
          tag: "espera-site",
        });
      }
      return responde(res, 200, { ok: true });
    }
    // Camareira marca a situação da suíte pelo link da equipe
    if (req.method === "POST" && a === "equipe_status") {
      await garanteColunas();
      const b = corpo(req);
      const quem = await quemEquipe(b.t);
      if (!quem) return responde(res, 403, { erro: "Link inválido ou trocado. Peça o link novo à recepção." });
      if (!(await limite(`eqst:${ipDe(req)}`, 300, 3600)))
        return responde(res, 429, { erro: "Muitas alterações. Aguarde alguns minutos." });
      if (quem.pessoa && !quem.quartosHoje.includes(+b.quarto_id))
        return responde(res, 403, { erro: "Esta suíte não está com você hoje. Fale com a recepção." });
      return responde(
        res,
        200,
        await marcaLimpeza(b.quarto_id, b.status, b.obs, quem.pessoa ? quem.pessoa.nome : b.nome),
      );
    }
    if (req.method === "GET" && a === "equipe") {
      await garanteColunas();
      const quem = await quemEquipe(req.query.t);
      if (!quem) return responde(res, 403, { erro: "Link inválido ou trocado. Peça o link novo à recepção." });
      const ini = isData(req.query.ini) ? req.query.ini : hoje(),
        fim = isData(req.query.fim) ? req.query.fim : null;
      let quartos = await q(`select id, nome from quartos where ativo order by ordem, id`);
      let itens = await q(
        `select o.quarto_id, lower(o.periodo) checkin, upper(o.periodo) checkout, o.adultos, o.criancas, o.camas, r.status, r.restricoes,
            split_part(trim(h.nome), ' ', 1) || coalesce(' ' || nullif(left(split_part(trim(h.nome), ' ', 2), 1), '') || '.', '') hospede
          from ocupacoes o join reservas r on r.id = o.reserva_id join hospedes h on h.id = r.hospede_id
         where o.ativo and o.tipo = 'reserva' and r.status in ('pre','confirmada','hospedada','finalizada')
           and upper(o.periodo) >= $1::date and lower(o.periodo) <= coalesce($2::date, $1::date + 62)
         order by lower(o.periodo), o.quarto_id`,
        [ini, fim],
      );
      let limpeza = await listaLimpeza();
      let equipes = quem.equipes;
      // Link pessoal: só as suítes desta pessoa (com as transferências do dia)
      if (quem.pessoa) {
        const meus = quem.quartosHoje;
        quartos = quartos.filter((x) => meus.includes(x.id));
        itens = itens.filter((x) => meus.includes(x.quarto_id));
        limpeza = (limpeza || []).filter((x) => meus.includes(x.id));
        equipes = [{ nome: quem.pessoa.nome, quartos: meus }];
      }
      res.setHeader("Cache-Control", "no-store");
      const [ep, esc] = await Promise.all([
        q1(`select valor from config where chave = 'escala_pessoas'`),
        q(`select pessoa, dia, turno, obs from escala where dia between $1::date and $1::date + 45`, [ini]).catch(
          () => [],
        ),
      ]);
      return responde(res, 200, {
        pessoal: !!quem.pessoa,
        equipes,
        quartos,
        itens,
        limpeza,
        transf: quem.transfDela || [],
        escala: { pessoas: ep ? ep.valor : [], itens: esc },
      });
    }
    if (req.method === "GET" && a === "faq") {
      const [itens, cfg] = await Promise.all([
        q(`select id, tema, pergunta, resposta, palavras, traducoes from faq where ativo order by ordem, id`),
        q(`select chave, valor from config where chave = any($1)`, [
          ["whatsapp", "condicoes", "politica_pets", "checkin_hora", "checkout_hora"],
        ]),
      ]);
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      return res.end(JSON.stringify({ itens, config: Object.fromEntries(cfg.map((r) => [r.chave, r.valor])) }));
    }

    // Registra o que a pessoa procurou (só o texto da busca; nada que identifique quem foi).
    // Cada busca tem um id criado no navegador: enquanto a pessoa digita, a mesma linha é atualizada.
    if (req.method === "POST" && a === "busca") {
      const b = corpo(req);
      const id = String(b.id || "");
      const termo = txt(b.termo, 120);
      if (!/^[A-Za-z0-9_-]{8,40}$/.test(id) || termo.length < 2) return responde(res, 204, {});
      const chave = chaveBusca(termo);
      if (chave.length < 2) return responde(res, 204, {});
      const existe = await q1(`select 1 from faq_buscas where id = $1`, [id]);
      if (!existe && !(await limite(`busca:${ipDe(req)}`, 60, 3600))) return responde(res, 204, {});
      const faqId = Number.isInteger(b.faq_id) && b.faq_id > 0 ? b.faq_id : null;
      const idioma = ["pt", "es", "en"].includes(b.idioma) ? b.idioma : "pt";
      await q(
        `insert into faq_buscas(id, termo, termo_norm, idioma, achou, faq_id, perguntou)
         values ($1, $2, $3, $4, $5, (select id from faq where id = $6), $7)
         on conflict (id) do update set
           termo = excluded.termo, termo_norm = excluded.termo_norm, achou = excluded.achou,
           faq_id = coalesce(excluded.faq_id, faq_buscas.faq_id),
           perguntou = faq_buscas.perguntou or excluded.perguntou, atualizado_em = now()
         where faq_buscas.criado_em > now() - interval '1 day'`,
        [id, termo, chave, idioma, !!b.achou, faqId, !!b.perguntou],
      );
      return responde(res, 204, {});
    }

    return responde(res, 404, { erro: "não encontrado" });
  } catch (e) {
    return falha(res, e);
  }
}
