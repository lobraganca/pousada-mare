import { marcaLimpeza, listaLimpeza } from "./_limpeza.js";
import { avisar, inscrever, ler as lerPush, sair as sairPush, vapid, TIPOS as PUSH_TIPOS } from "./_push.js";
const br = (d) => (d ? String(d).slice(0, 10).split("-").reverse().slice(0, 2).join("/") : "");
import { q, q1, garanteColunas, corpo, responde, falha, txt, num, int, data, umDe, hoje, isData } from "./_db.js";
import { usuarioDe, origemOk, hashSenha, senhaForte } from "./_auth.js";
import { chaveBusca } from "./public.js";
import { validaAcompanhantes, validaFichaBalcao, pendenciasCheckin } from "./_ficha.js";
import { fnrhConfig, enviaCheckin, enviaCheckout } from "./_fnrh.js";
import crypto from "node:crypto";
import { enviaConfirmacao, emailOn } from "./_email.js";
import { garanteCardapio } from "./_cardapio.js";
import { channexOn, listas as cxListas, enviaARI, puxaReservas } from "./_channex.js";

// API da Gestão. Cada ação diz quais papéis podem usá-la:
//   dono = tudo · recepcao = operação do dia a dia · equipe = tarefas e lançamentos do bar
const D = ["dono"],
  DR = ["dono", "recepcao"],
  T = ["dono", "recepcao", "equipe"];
// Áreas que o dono libera para cada pessoa (Ajustes › Usuários). Dono vê tudo.
// Sem áreas marcadas, vale o padrão do papel.
const MOTIVOS = ["descanso", "lua_de_mel", "familia", "casal", "aniversario", "amigos", "evento", "trabalho", "outro"];
const AREAS = [
  "mapa",
  "reservas",
  "leads",
  "contatos",
  "consumo",
  "pagamentos",
  "tarefas",
  "tarefas_gerir",
  "relatorios",
  "caixa",
  "ajustes",
  "duvidas",
];
const AREAS_PADRAO = {
  recepcao: ["mapa", "reservas", "leads", "contatos", "consumo", "pagamentos", "tarefas", "tarefas_gerir"],
  equipe: ["consumo", "tarefas"],
};
const so_dono = ["usuario_salvar", "pagamento_del", "lead_del"];
const AREA_DE = {
  mapa: ["mapa"],
  mover: ["mapa"],
  bloqueio_criar: ["mapa"],
  bloqueio_remover: ["mapa"],
  reserva_salvar: ["reservas", "mapa"],
  reserva_status: ["reservas", "mapa"],
  email_confirmacao: ["reservas", "mapa"],
  msg_marcar: ["reservas", "mapa"],
  ficha_conferir: ["reservas", "mapa"],
  ficha_balcao: ["reservas", "mapa"],
  fnrh_marcar: ["reservas", "mapa"],
  fnrh_enviar: ["reservas", "mapa"],
  reservas_busca: ["reservas"],
  hospede_busca: ["reservas", "mapa", "leads"],
  acompanhantes: ["reservas", "mapa"],
  novidades: ["reservas", "mapa", "leads"],
  disponiveis: ["reservas", "mapa", "leads"],
  preco: ["reservas", "mapa", "leads"],
  reserva_get: ["reservas", "mapa", "leads", "pagamentos"],
  leads: ["leads"],
  lead_status: ["leads"],
  contatos: ["contatos"],
  contato_salvar: ["contatos"],
  site_stats: ["relatorios"],
  lancar: ["consumo"],
  consumo: ["pagamentos"],
  lancamento_cancelar: ["pagamentos"],
  pagamento_add: ["pagamentos"],
  tarefas: ["tarefas", "tarefas_gerir"],
  tarefa_status: ["tarefas", "tarefas_gerir"],
  tarefa_salvar: ["tarefas_gerir"],
  tarefa_del: ["tarefas_gerir"],
  relatorios: ["relatorios"],
  auditoria: ["relatorios"],
  caixa: ["caixa"],
  caixa_saida_salvar: ["caixa"],
  caixa_saida_del: ["caixa"],
  ajustes: ["ajustes"],
  tarifas_salvar: ["ajustes"],
  temporada_salvar: ["ajustes"],
  temporada_del: ["ajustes"],
  fechamento_salvar: ["ajustes"],
  fechamento_del: ["ajustes"],
  config_salvar: ["ajustes"],
  quarto_salvar: ["ajustes"],
  categoria_salvar: ["ajustes"],
  video_salvar: ["ajustes"],
  video_del: ["ajustes"],
  produto_salvar: ["ajustes"],
  precos_mes: ["ajustes"],
  precos_salvar: ["ajustes"],
  channex_info: ["ajustes"],
  channex_listas: ["ajustes"],
  channex_mapa_salvar: ["ajustes"],
  channex_enviar: ["ajustes"],
  channex_puxar: ["ajustes"],
  equipe_info: ["mapa", "reservas", "tarefas"],
  equipe_salvar: ["mapa", "reservas"],
  equipe_transferir: ["mapa", "reservas"],
  equipe_transf_del: ["mapa", "reservas"],
  camas_salvar: ["mapa", "reservas", "tarefas"],
  restricoes_salvar: ["reservas", "mapa"],
  hospede_perfil: ["reservas"],
  garcom_lista: ["pagamentos"],
  garcom_salvar: ["pagamentos"],
  espera_lista: ["leads", "reservas"],
  espera_salvar: ["leads", "reservas"],
  espera_status: ["leads", "reservas"],
  quarto_limpeza: ["mapa", "tarefas", "reservas"],
  suites_painel: ["mapa", "tarefas", "reservas"],
  faq_painel: ["duvidas"],
  faq_salvar: ["duvidas"],
  faq_del: ["duvidas"],
  faq_termo: ["duvidas"],
};
export const areasDe = (u) =>
  u.papel === "dono"
    ? AREAS.slice()
    : Array.isArray(u.areas) && u.areas.length
      ? u.areas.filter((x) => AREAS.includes(x))
      : AREAS_PADRAO[u.papel] || [];
const podeAcao = (nome, acao, u) => {
  if (u.papel === "dono") return true;
  if (so_dono.includes(nome)) return false;
  if (AREA_DE[nome]) {
    const a = areasDe(u);
    return AREA_DE[nome].some((x) => a.includes(x));
  }
  return acao[0].includes(u.papel);
};
// Envia check-in / check-out para a FNRH Digital (quando a integração está ligada). Nunca trava a pousada:
// o resultado, bom ou ruim, fica em ficha.fnrh e aparece no cartão da reserva.
async function fnrhSincroniza(id) {
  if (!fnrhConfig().ativo) return null;
  let r;
  try {
    r = await q1(
      `select r.id, r.codigo, r.status, r.checkin, r.checkout, r.ficha, r.acompanhantes_dados, h.email, h.telefone from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`,
      [id],
    );
  } catch (e) {
    if (!/acompanhantes_dados/.test(String(e.message))) throw e;
    r = await q1(
      `select r.id, r.codigo, r.status, r.checkin, r.checkout, r.ficha, '[]'::jsonb acompanhantes_dados, h.email, h.telefone from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`,
      [id],
    );
  }
  if (!r || !r.ficha || !["hospedada", "finalizada"].includes(r.status)) return null;
  const atual = r.ficha.fnrh || {};
  let novo = atual;
  try {
    if (!atual.enviada) novo = await enviaCheckin(r, r);
    if (r.status === "finalizada" && novo.reserva_id && !novo.checkout_em)
      novo = Object.assign({}, novo, await enviaCheckout(novo.reserva_id));
    delete novo.erro;
  } catch (e) {
    novo = Object.assign({}, novo, { erro: String(e.message || e).slice(0, 400), erro_em: new Date().toISOString() });
  }
  await q(`update reservas set ficha = coalesce(ficha, '{}'::jsonb) || jsonb_build_object('fnrh', $2::jsonb) where id = $1`, [
    id,
    JSON.stringify(novo),
  ]);
  return novo;
}

// Confere a ficha antes do check-in (FNRH + ECA). Lança erro com a lista do que falta.
async function exigeFicha(id) {
  let r;
  try {
    r = await q1(`select checkin, adultos, criancas, ficha, acompanhantes_dados from reservas where id = $1`, [id]);
  } catch (e) {
    if (!/acompanhantes_dados/.test(String(e.message))) throw e;
    r = await q1(`select checkin, adultos, criancas, ficha, '[]'::jsonb acompanhantes_dados from reservas where id = $1`, [id]);
  }
  if (!r) throw Object.assign(new Error("Reserva não encontrada."), { status: 404 });
  const p = pendenciasCheckin(r);
  if (p.length)
    throw Object.assign(new Error("Antes do check-in, complete a ficha: " + p.join(" ")), {
      status: 400,
      pendencias: p,
    });
}
// Grava os demais hóspedes (com documento). Se o banco ainda não tiver a coluna, avisa em vez de quebrar.
async function salvaDados(id, dados, uid) {
  try {
    await q(`update reservas set acompanhantes_dados = $2::jsonb where id = $1`, [id, JSON.stringify(dados)], uid);
  } catch (e) {
    if (/acompanhantes_dados/.test(String(e.message)))
      throw Object.assign(
        new Error(
          "Falta atualizar o banco: rode no Neon a linha de db/atendimento-automatico.sql que cria acompanhantes_dados. Os nomes foram salvos.",
        ),
        { status: 400, amigavel: true },
      );
    throw e;
  }
}
const SYNC_CHANNEX = new Set([
  "reserva_salvar",
  "reserva_status",
  "mover",
  "bloqueio_criar",
  "bloqueio_remover",
  "quarto_salvar",
  "precos_salvar",
  "tarifas_salvar",
  "temporada_salvar",
  "temporada_del",
]);
const MSG_TIPOS = ["pix", "confirmacao", "checkin", "chegar", "vespera", "avaliacao"];
const ORIGENS = ["site", "whatsapp", "booking", "telefone", "balcao", "outro"];
const STATUS = ["pre", "confirmada", "hospedada", "finalizada", "cancelada", "no_show"];
const ATIVOS = "('pre','confirmada','hospedada','finalizada')";

const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const intervalo = (b, max = 400) => {
  const ini = data(b.ini),
    fim = data(b.fim);
  if (fim < ini || dias(ini, fim) > max) throw Object.assign(new Error("Período inválido."), { status: 400 });
  return [ini, fim];
};

// Totais financeiros de uma reserva (hospedagem − desconto + consumo − pagamentos + reembolsos)
const FIN = `
  r.valor_hospedagem - r.desconto as total_hospedagem,
  coalesce((select sum(total) from lancamentos l where l.reserva_id = r.id and not l.cancelado), 0) as consumo,
  coalesce((select sum(case when p.tipo = 'reembolso' then -p.valor else p.valor end) from pagamentos p where p.reserva_id = r.id), 0) as pago`;

async function transfAtivas() {
  const r = await q1(`select valor from config where chave = 'limpeza_transf'`).catch(() => null);
  const h = hoje();
  return (r && Array.isArray(r.valor) ? r.valor : []).filter((t) => t && t.fim >= h);
}
const ACOES = {
  // ---------------- Base ----------------
  boot: [
    T,
    async (b, u) => {
      await garanteCardapio(q);
      const [quartos, categorias, produtos, usuarios, cfg] = await Promise.all([
        q(
          `select q.id, q.nome, q.categoria_id, q.ordem, q.ativo, q.obs, q.codigo, c.capacidade from quartos q join categorias c on c.id = q.categoria_id order by q.ordem, q.id`,
        ),
        q(`select id, slug, nome, capacidade, no_site, ordem from categorias order by ordem`),
        q(`select id, tipo, grupo, nome, descricao, preco, no_cardapio, ativo, ordem from produtos order by tipo, ordem, nome`),
        q(`select id, nome, papel from usuarios where ativo order by nome`),
        q(`select chave, valor from config`),
      ]);
      return {
        usuario: Object.assign({}, u, { areas: areasDe(u) }),
        hoje: hoje(),
        quartos,
        categorias,
        produtos,
        usuarios,
        config: Object.fromEntries(cfg.map((r) => [r.chave, r.valor])),
        fnrh: { ativo: fnrhConfig().ativo, ambiente: fnrhConfig().ambiente },
        email: emailOn(),
      };
    },
  ],

  // ---------------- Hoje (painel inicial) ----------------
  hoje: [
    T,
    async (b, u) => {
      const d = isData(b.data) ? b.data : hoje();
      const dinheiro = areasDe(u).includes("pagamentos");
      const [chegadas, saidas, hospedados, cafe, tarefas, leads, receber] = await Promise.all([
        q(
          `select r.id, r.codigo, r.status, r.origem, h.nome, h.telefone, r.adultos, r.criancas, r.checkout, to_jsonb(r)->>'motivo' motivo, ${FIN},
                r.ficha is not null ficha_ok, r.ficha_conferida_em is not null ficha_conf, r.ficha->>'chegada_hora' chegada_hora, to_jsonb(r)->>'restricoes' restricoes,
                to_jsonb(h)->>'nascimento' nascimento, to_jsonb(h)->>'alerta_nivel' alerta_nivel, to_jsonb(h)->>'preferencias' preferencias,
                (select count(*) from reservas r0 where r0.hospede_id = r.hospede_id and r0.id <> r.id and r0.status = 'finalizada')::int vezes,
                (select string_agg(to_jsonb(qt)->>'limpeza', ',') from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) limpezas,
                (select string_agg(qt.nome, ', ' order by qt.ordem) from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) quartos
           from reservas r join hospedes h on h.id = r.hospede_id where r.checkin = $1 and r.status in ('pre','confirmada','hospedada') order by h.nome`,
          [d],
        ),
        q(
          `select r.id, r.codigo, r.status, h.nome, ${FIN},
                (select string_agg(qt.nome, ', ' order by qt.ordem) from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) quartos
           from reservas r join hospedes h on h.id = r.hospede_id where r.checkout = $1 and r.status in ('confirmada','hospedada','finalizada') order by h.nome`,
          [d],
        ),
        q(
          `select r.id, r.codigo, h.nome, qt.id quarto_id, qt.nome quarto, o.adultos, o.criancas
           from ocupacoes o join reservas r on r.id = o.reserva_id join hospedes h on h.id = r.hospede_id join quartos qt on qt.id = o.quarto_id
          where o.ativo and o.periodo @> $1::date and r.status in ('confirmada','hospedada') order by qt.ordem`,
          [d],
        ),
        q(`select * from previsao_cafe($1::date, 7)`, [d]),
        q(
          `select t.*, qt.nome quarto, us.nome responsavel from tarefas t left join quartos qt on qt.id = t.quarto_id left join usuarios us on us.id = t.responsavel_id
          where t.status in ('aberta','andamento') and t.prazo <= $1::date + 1 ${!areasDe(u).includes("tarefas_gerir") ? "and (t.responsavel_id is null or t.responsavel_id = $2)" : "and $2::int is not null"} order by t.prazo, t.prioridade desc limit 50`,
          [d, u.id],
        ),
        dinheiro
          ? q(
              `select count(*) filter (where status = 'novo' and enviado)::int enviados, count(*) filter (where status = 'novo' and not enviado and length(telefone) >= 10)::int abandonados from leads where atualizado_em > now() - interval '30 days'`,
            )
          : [{}],
        dinheiro
          ? q(
              `select coalesce(sum(greatest(x.total_hospedagem + x.consumo - x.pago, 0)), 0) total from (select ${FIN} from reservas r where r.status in ('confirmada','hospedada') and r.checkin <= $1::date + 7) x`,
              [d],
            )
          : [{}],
      ]);
      const total = await q1(`select count(*)::int n from quartos where ativo`);
      if (!dinheiro) {
        saidas.forEach((s) => {
          delete s.total_hospedagem;
          delete s.consumo;
          delete s.pago;
        });
        chegadas.forEach((s) => {
          delete s.total_hospedagem;
          delete s.consumo;
          delete s.pago;
        });
      }
      // O que precisa de atenção hoje (cada item leva para a tela certa)
      const at = await q1(
        `select
        (select count(*) from quartos where ativo and to_jsonb(quartos)->>'limpeza' = 'suja')::int para_limpar,
        (select count(*) from quartos where ativo and to_jsonb(quartos)->>'limpeza' = 'limpando')::int limpando,
        (select count(*) from quartos where ativo and to_jsonb(quartos)->>'limpeza' = 'manutencao')::int manutencao,
        (select count(*) from reservas where status in ('pre','confirmada') and checkin between $1::date and $1::date + 1 and ficha is null)::int sem_ficha,
        (select count(*) from reservas where status in ('pre','confirmada','hospedada') and ficha is not null and ficha_conferida_em is null and checkin <= $1::date + 2)::int fichas_conferir,
        (select count(*) from reservas where status = 'pre' and criado_em < now() - interval '24 hours' and checkin >= $1::date)::int pre_sem_sinal,
        (select count(*) from tarefas where status in ('aberta','andamento') and prazo < $1::date)::int tarefas_atrasadas`,
        [d],
      ).catch(() => ({}));
      return {
        data: d,
        chegadas: dinheiro ? chegadas : chegadas.map(({ telefone, ...x }) => x),
        saidas,
        hospedados,
        cafe,
        tarefas,
        leads: leads[0],
        a_receber: receber[0]?.total,
        total_quartos: total.n,
        atencao: at,
      };
    },
  ],

  // ---------------- Mapa de quartos ----------------
  // ---- Equipe: links da limpeza e do café (sem login, protegidos por um código secreto) ----
  equipe_info: [
    T,
    async (b) => {
      let tk = await q1(`select valor from config where chave = 'equipe_token'`);
      if (!tk) {
        const novo = crypto.randomBytes(12).toString("base64url");
        await q(`insert into config(chave, valor) values ('equipe_token', $1::jsonb) on conflict (chave) do nothing`, [
          JSON.stringify(novo),
        ]);
        tk = { valor: novo };
      }
      const eq = await q1(`select valor from config where chave = 'limpeza_equipes'`);
      // cada pessoa tem o próprio link (só vê as suítes dela)
      let equipes = eq && Array.isArray(eq.valor) ? eq.valor : null;
      if (equipes && equipes.some((e) => !e.token)) {
        equipes = equipes.map((e) => (e.token ? e : { ...e, token: crypto.randomBytes(12).toString("base64url") }));
        await q(`update config set valor = $1::jsonb, atualizado_em = now() where chave = 'limpeza_equipes'`, [JSON.stringify(equipes)]);
      }
      const [ini, fim] = [b.ini && isData(b.ini) ? b.ini : hoje(), b.fim && isData(b.fim) ? b.fim : null];
      const itens = await q(
        `select o.id, o.quarto_id, lower(o.periodo) checkin, upper(o.periodo) checkout, o.adultos, o.criancas, o.camas, r.status, r.restricoes, h.nome hospede
        from ocupacoes o join reservas r on r.id = o.reserva_id join hospedes h on h.id = r.hospede_id
       where o.ativo and o.tipo = 'reserva' and r.status in ('pre','confirmada','hospedada') and upper(o.periodo) >= $1::date and lower(o.periodo) <= coalesce($2::date, $1::date + 45)
       order by lower(o.periodo), o.quarto_id`,
        [ini, fim],
      );
      return { token: tk.valor, equipes, itens, transf: await transfAtivas() };
    },
  ],
  equipe_salvar: [
    DR,
    async (b) => {
      const ant = await q1(`select valor from config where chave = 'limpeza_equipes'`);
      const tokAnt = {};
      (ant && Array.isArray(ant.valor) ? ant.valor : []).forEach((e) => {
        if (e && e.nome && e.token) tokAnt[String(e.nome).toLowerCase()] = e.token;
      });
      const eq = (Array.isArray(b.equipes) ? b.equipes : [])
        .slice(0, 8)
        .map((e) => {
          const nome = txt(e.nome, 40);
          return {
            nome,
            quartos: (Array.isArray(e.quartos) ? e.quartos : []).map(Number).filter(Boolean).slice(0, 60),
            token:
              (!b.novo_link && (tokAnt[nome.toLowerCase()] || (typeof e.token === "string" && e.token))) ||
              crypto.randomBytes(12).toString("base64url"),
          };
        })
        .filter((e) => e.nome);
      await q(
        `insert into config(chave, valor) values ('limpeza_equipes', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
        [JSON.stringify(eq)],
      );
      if (b.novo_link) await q(`delete from config where chave = 'equipe_token'`);
      return { ok: true };
    },
  ],
  // Transferir a limpeza de uma suíte para outra pessoa por alguns dias (folga, troca de turno)
  equipe_transferir: [
    DR,
    async (b) => {
      const quarto_id = int(b.quarto_id, 1),
        para = txt(b.para, 40),
        ini = isData(b.ini) ? b.ini : hoje(),
        fim = isData(b.fim) && b.fim >= ini ? b.fim : ini;
      const eq = await q1(`select valor from config where chave = 'limpeza_equipes'`);
      if (!eq || !(eq.valor || []).some((e) => e.nome === para))
        throw Object.assign(new Error("Escolha uma pessoa da equipe."), { status: 400 });
      const lista = (await transfAtivas()).filter((t) => !(t.quarto_id === quarto_id && t.ini <= fim && t.fim >= ini));
      lista.push({ quarto_id, para, ini, fim });
      await q(
        `insert into config(chave, valor) values ('limpeza_transf', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
        [JSON.stringify(lista)],
      );
      return { ok: true, transf: lista };
    },
  ],
  equipe_transf_del: [
    DR,
    async (b) => {
      const lista = (await transfAtivas()).filter(
        (t) => !(t.quarto_id === int(b.quarto_id, 1) && t.ini === String(b.ini || "") && t.para === String(b.para || "")),
      );
      await q(
        `insert into config(chave, valor) values ('limpeza_transf', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
        [JSON.stringify(lista)],
      );
      return { ok: true, transf: lista };
    },
  ],
  // ---- Notificações no aparelho (Web Push) ----
  push_chave: [T, async () => ({ chave: (await vapid()).publicKey, tipos: PUSH_TIPOS })],
  push_inscrever: [T, async (b, u) => inscrever(u, b.sub, b.prefs)],
  push_status: [T, async (b) => ({ aparelho: b.endpoint ? await lerPush(b.endpoint) : null, tipos: PUSH_TIPOS })],
  push_sair: [
    T,
    async (b) => {
      if (b.endpoint) await sairPush(b.endpoint);
      return { ok: true };
    },
  ],
  push_teste: [
    T,
    async (b, u) => {
      const ap = b.endpoint ? await lerPush(b.endpoint) : null;
      const r = await avisar(
        null,
        {
          title: "Avisos ligados ✓",
          body: `Olá, ${String(u.nome || "").split(" ")[0]}! É assim que os avisos da Pousada Maré vão aparecer.`,
          url: "/gestao",
          tag: "teste",
        },
        ap ? { so: ap.id } : { usuarios: [u.id] },
      );
      return r;
    },
  ],
  // ---- Escala e folgas da equipe (pessoas ficam em config.escala_pessoas; dias na tabela escala) ----
  escala_get: [
    T,
    async (b) => {
      await garanteColunas();
      const ini = isData(b.ini) ? b.ini : hoje(),
        fim = isData(b.fim) ? b.fim : ini;
      const [p, itens] = await Promise.all([
        q1(`select valor from config where chave = 'escala_pessoas'`),
        q(`select pessoa, dia, turno, obs from escala where dia between $1::date and $2::date and $2::date - $1::date <= 62`, [ini, fim]),
      ]);
      return { pessoas: p ? p.valor : null, itens };
    },
  ],
  escala_pessoas_salvar: [
    DR,
    async (b) => {
      const ps = (Array.isArray(b.pessoas) ? b.pessoas : [])
        .slice(0, 40)
        .map((x, i) => ({ id: int(x.id || i + 1, 1), nome: txt(x.nome, 40), funcao: txt(x.funcao, 40) }))
        .filter((x) => x.nome);
      await q(
        `insert into config(chave, valor) values ('escala_pessoas', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
        [JSON.stringify(ps)],
      );
      return { ok: true };
    },
  ],
  escala_set: [
    DR,
    async (b) => {
      await garanteColunas();
      const dias = (Array.isArray(b.dias) ? b.dias : [b.dia]).filter(isData).slice(0, 62),
        p = int(b.pessoa, 1);
      for (const d of dias) {
        if (!b.turno) await q(`delete from escala where pessoa = $1 and dia = $2`, [p, d]);
        else
          await q(
            `insert into escala(pessoa, dia, turno, obs) values ($1,$2,$3,$4) on conflict (pessoa, dia) do update set turno = excluded.turno, obs = excluded.obs`,
            [p, d, umDe(b.turno, ["manha", "tarde", "noite", "integral", "folga", "ferias", "atestado"]), txt(b.obs, 120)],
          );
      }
      return { ok: true };
    },
  ],
  escala_copiar: [
    DR,
    async (b) => {
      await garanteColunas();
      const de = data(b.de),
        para = data(b.para);
      await q(
        `insert into escala(pessoa, dia, turno, obs) select pessoa, dia + ($2::date - $1::date), turno, obs from escala where dia between $1::date and $1::date + 6
             on conflict (pessoa, dia) do update set turno = excluded.turno, obs = excluded.obs`,
        [de, para],
      );
      return { ok: true };
    },
  ],
  // ---- Lista de espera: quem queria datas lotadas; o sistema mostra quando abre vaga ----
  espera_lista: [
    DR,
    async (b) => {
      const todos = b.todos === true;
      const itens = await q(
        `select e.*, c.nome categoria,
            (select count(*) from quartos q where q.ativo and (e.categoria_id is null or q.categoria_id = e.categoria_id)
               and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange(e.checkin, e.checkout)))::int livres,
            (select coalesce(sum(c2.capacidade), 0) from quartos q join categorias c2 on c2.id = q.categoria_id where q.ativo and (e.categoria_id is null or q.categoria_id = e.categoria_id)
               and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange(e.checkin, e.checkout)))::int cap_livre
         from lista_espera e left join categorias c on c.id = e.categoria_id where e.checkout >= current_date and ($1 or e.status in ('aguardando','avisado')) order by e.checkin, e.id`,
        [todos],
      );
      return {
        itens: itens.map((x) => Object.assign(x, { vaga: x.cap_livre >= x.adultos + x.criancas && x.livres > 0 })),
      };
    },
  ],
  espera_salvar: [
    DR,
    async (b) => {
      const v = [
        txt(b.nome, 120),
        String(b.telefone || "")
          .replace(/\D/g, "")
          .slice(0, 15),
        data(b.checkin),
        data(b.checkout),
        int(b.adultos, 1, 40),
        int(b.criancas || 0, 0, 40),
        b.categoria_id ? int(b.categoria_id, 1) : null,
        txt(b.obs, 400),
      ];
      if (v[0].length < 2) throw Object.assign(new Error("Escreva o nome."), { status: 400 });
      if (v[3] <= v[2]) throw Object.assign(new Error("A saída precisa ser depois da chegada."), { status: 400 });
      if (b.id)
        await q(
          `update lista_espera set nome=$2, telefone=$3, checkin=$4, checkout=$5, adultos=$6, criancas=$7, categoria_id=$8, obs=$9 where id=$1`,
          [int(b.id, 1), ...v],
        );
      else
        await q(
          `insert into lista_espera(nome, telefone, checkin, checkout, adultos, criancas, categoria_id, obs) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
          v,
        );
      return { ok: true };
    },
  ],
  espera_status: [
    DR,
    async (b) => {
      const st = umDe(b.status, ["aguardando", "avisado", "reservou", "desistiu"], "aguardando");
      await q(`update lista_espera set status = $2, avisado_em = case when $2 = 'avisado' then now() else avisado_em end where id = $1`, [
        int(b.id, 1),
        st,
      ]);
      return { ok: true };
    },
  ],
  quarto_limpeza: [T, async (b, u) => marcaLimpeza(b.id, b.status, b.obs, u.nome, u.id)],
  // Painel das suítes: situação da limpeza + ocupação de hoje + quem cuida (atualiza com o link das camareiras)
  suites_painel: [
    T,
    async () => {
      await garanteColunas();
      const d = hoje();
      const [quartos, ocs, eq] = await Promise.all([
        q(
          `select q.id, q.nome, q.ordem, c.nome categoria, c.capacidade, to_jsonb(q)->>'limpeza' limpeza, to_jsonb(q)->>'limpeza_obs' limpeza_obs,
                  to_jsonb(q)->>'limpeza_por' limpeza_por, to_jsonb(q)->>'limpeza_em' limpeza_em
             from quartos q join categorias c on c.id = q.categoria_id where q.ativo order by q.ordem, q.id`,
        ),
        q(
          `select o.quarto_id, o.tipo, o.motivo, lower(o.periodo) checkin, upper(o.periodo) checkout, o.adultos, o.criancas,
                  r.id reserva_id, r.codigo, r.status, split_part(trim(h.nome), ' ', 1) || coalesce(' ' || nullif(left(split_part(trim(h.nome), ' ', 2), 1), '') || '.', '') hospede
             from ocupacoes o left join reservas r on r.id = o.reserva_id left join hospedes h on h.id = r.hospede_id
            where o.ativo and upper(o.periodo) >= $1::date and lower(o.periodo) <= $1::date + 30
              and (o.tipo = 'bloqueio' or r.status in ('pre','confirmada','hospedada','finalizada'))
            order by lower(o.periodo)`,
          [d],
        ),
        q1(`select valor from config where chave = 'limpeza_equipes'`),
      ]);
      const transf = (await transfAtivas()).filter((t) => t.ini <= d && t.fim >= d);
      const resp = {};
      (eq && Array.isArray(eq.valor) ? eq.valor : []).forEach((e) => (e.quartos || []).forEach((id) => (resp[id] = e.nome)));
      transf.forEach((t) => (resp[t.quarto_id] = t.para));
      const iso = (x) => (x instanceof Date ? x.toISOString().slice(0, 10) : String(x).slice(0, 10));
      return {
        hoje: d,
        quartos: quartos.map((qt) => {
          const meus = ocs.filter((o) => o.quarto_id === qt.id).map((o) => ({ ...o, checkin: iso(o.checkin), checkout: iso(o.checkout) }));
          const agora = meus.find(
              (o) => o.tipo === "reserva" && o.checkout > d && (o.status === "hospedada" || (o.checkin < d && o.status !== "finalizada")),
            ),
            sai = meus.find((o) => o.checkout === d && o.tipo === "reserva"),
            chega = meus.find((o) => o.checkin === d && o.tipo === "reserva" && o.status !== "hospedada"),
            bloq = meus.find((o) => o.tipo === "bloqueio" && o.checkin <= d && o.checkout > d),
            prox = meus.find((o) => o.tipo === "reserva" && o.checkin > d);
          return { ...qt, limpeza: qt.limpeza || "limpa", responsavel: resp[qt.id] || "", agora, sai, chega, bloq, prox };
        }),
      };
    },
  ],
  hospede_perfil: [
    DR,
    async (b) => {
      const nivel = ["", "atencao", "nao_aceitar"].includes(b.alerta_nivel) ? b.alerta_nivel : "";
      await q(`update hospedes set preferencias = $2, alerta = $3, alerta_nivel = $4 where id = $1`, [
        int(b.id, 1),
        txt(b.preferencias, 500),
        nivel ? txt(b.alerta, 300) : "",
        nivel,
      ]);
      return { ok: true };
    },
  ],
  restricoes_salvar: [
    DR,
    async (b) => {
      await q(`update reservas set restricoes = $2 where id = $1`, [int(b.id, 1), txt(b.restricoes, 300)]);
      return { ok: true };
    },
  ],
  camas_salvar: [
    T,
    async (b) => {
      await q(`update ocupacoes set camas = $2 where id = $1 and tipo = 'reserva'`, [+b.id, txt(b.camas, 40)]);
      return { ok: true };
    },
  ],
  mapa: [
    DR,
    async (b) => {
      const [ini, fim] = intervalo(b, 120);
      const itens = await q(
        `select o.id, o.quarto_id, lower(o.periodo) checkin, upper(o.periodo) checkout, o.tipo, o.motivo, o.adultos, o.criancas, o.valor_diaria,
              r.id reserva_id, r.codigo, r.status, r.origem, r.grupo_nome, h.nome hospede, h.telefone,
              (select count(*) from ocupacoes o2 where o2.reserva_id = r.id and o2.ativo)::int n_quartos,
              ${FIN.replace(/\n/g, " ")}
         from ocupacoes o left join reservas r on r.id = o.reserva_id left join hospedes h on h.id = r.hospede_id
        where o.ativo and o.periodo && daterange($1::date, $2::date + 1)
        order by lower(o.periodo)`,
        [ini, fim],
      );
      return { itens, limpeza: await listaLimpeza().catch(() => []) };
    },
  ],

  mover: [
    DR,
    async (b, u) => {
      const r = await q1(
        `select ocupacao_mover($1, $2, $3::date, $4::date, $5) r`,
        [int(b.id, 1), int(b.quarto_id, 1), data(b.checkin), data(b.checkout), u.id],
        u.id,
      );
      return r.r;
    },
  ],

  bloqueio_criar: [
    DR,
    async (b, u) => {
      const ids = Array.isArray(b.quartos) ? b.quartos.slice(0, 13).map((x) => int(x, 1)) : [int(b.quarto_id, 1)];
      const out = [];
      for (const qid of ids)
        out.push(
          (
            await q1(
              `select bloqueio_criar($1, $2::date, $3::date, $4, $5) id`,
              [qid, data(b.checkin), data(b.checkout), txt(b.motivo || "Manutenção", 200), u.id],
              u.id,
            )
          ).id,
        );
      return { ids: out };
    },
  ],
  bloqueio_remover: [
    DR,
    async (b, u) => {
      await q(`update ocupacoes set ativo = false where id = $1 and tipo = 'bloqueio'`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],

  // ---------------- Reservas ----------------
  reserva_get: [
    DR,
    async (b) => {
      const id = int(b.id, 1);
      // Garante o link do check-in online (token aleatório, criado uma vez por reserva)
      await q(`update reservas set checkin_token = $2 where id = $1 and checkin_token is null`, [
        id,
        crypto.randomBytes(18).toString("base64url"),
      ]);
      await q(`update reservas set conta_token = $2 where id = $1 and conta_token is null`, [
        id,
        crypto.randomBytes(18).toString("base64url"),
      ]).catch(() => {});
      const r = await q1(
        `select r.*, ${FIN}, row_to_json(h) hospede from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`,
        [id],
      );
      if (!r) throw Object.assign(new Error("Reserva não encontrada."), { status: 404 });
      const [quartos, pagamentos, lancamentos, historico, anteriores] = await Promise.all([
        q(
          `select o.id, o.quarto_id, qt.nome quarto, lower(o.periodo) checkin, upper(o.periodo) checkout, o.adultos, o.criancas, o.valor_diaria, o.ativo, to_jsonb(qt)->>'limpeza' limpeza, to_jsonb(qt)->>'limpeza_obs' limpeza_obs
           from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = $1 and o.ativo order by qt.ordem`,
          [id],
        ),
        q(
          `select p.*, us.nome por from pagamentos p left join usuarios us on us.id = p.criado_por where reserva_id = $1 order by data, id`,
          [id],
        ),
        q(
          `select l.*, us.nome por, qt.nome quarto from lancamentos l left join usuarios us on us.id = l.criado_por left join quartos qt on qt.id = l.quarto_id where reserva_id = $1 order by criado_em`,
          [id],
        ),
        q(
          `select a.em, a.acao, a.tabela, us.nome por, a.antes, a.depois from auditoria a left join usuarios us on us.id = a.usuario_id
          where (a.tabela = 'reservas' and a.registro_id = $1::text)
             or (a.tabela in ('ocupacoes','pagamentos','lancamentos') and (coalesce(a.depois, a.antes)->>'reserva_id') = $1::text)
          order by a.em desc limit 40`,
          [id],
        ),
        q(
          `select r2.id, r2.codigo, r2.checkin, r2.checkout, r2.status, r2.valor_hospedagem, to_jsonb(r2)->>'motivo' motivo, coalesce(nullif(to_jsonb(r2)->>'restricoes', ''), r2.ficha->>'restricoes') restricoes, (select string_agg(distinct c.nome, ', ') from ocupacoes o join quartos qt on qt.id = o.quarto_id join categorias c on c.id = qt.categoria_id where o.reserva_id = r2.id) cats from reservas r2 where r2.hospede_id = $1 and r2.id <> $2 order by r2.checkin desc limit 10`,
          [r.hospede_id, id],
        ),
      ]);
      return { reserva: r, quartos, pagamentos, lancamentos, historico, anteriores };
    },
  ],

  reserva_salvar: [
    DR,
    async (b, u) => {
      const quartos = Array.isArray(b.quartos)
        ? b.quartos.slice(0, 13).map((x) => ({
            quarto_id: int(x.quarto_id, 1),
            checkin: data(x.checkin),
            checkout: data(x.checkout),
            adultos: int(x.adultos ?? 0, 0, 12),
            criancas: int(x.criancas ?? 0, 0, 12),
            ...(x.valor_diaria !== undefined && x.valor_diaria !== "" && x.valor_diaria !== null
              ? { valor_diaria: num(x.valor_diaria, 0, 100000) }
              : {}),
          }))
        : [];
      if (b.status === "hospedada") {
        const at = b.id ? await q1(`select status from reservas where id = $1`, [int(b.id, 1)]) : null;
        if (!at)
          throw Object.assign(
            new Error("Para fazer check-in, salve a reserva como confirmada, preencha a ficha dos hóspedes e depois toque em Check-in."),
            { status: 400 },
          );
        if (at.status !== "hospedada") await exigeFicha(int(b.id, 1));
      }
      const h = b.hospede || {};
      const p = {
        id: b.id ? int(b.id, 1) : null,
        hospede: {
          id: h.id ? int(h.id, 1) : null,
          nome: txt(h.nome, 120),
          telefone: String(h.telefone || "")
            .replace(/\D/g, "")
            .slice(0, 15),
          email: txt(h.email, 120),
          documento: txt(h.documento, 40),
          cidade: txt(h.cidade, 80),
        },
        origem: umDe(b.origem, ORIGENS, "whatsapp"),
        status: b.status ? umDe(b.status, ["pre", "confirmada", "hospedada"]) : "",
        grupo_nome: txt(b.grupo_nome, 80),
        desconto: num(b.desconto || 0, 0, 1e6),
        condicoes_pagamento: txt(b.condicoes_pagamento, 500),
        sinal_previsto: num(b.sinal_previsto || 0, 0, 1e6),
        obs: txt(b.obs, 1000),
        acompanhantes: String(b.acompanhantes ?? "")
          .replace(/[<>]/g, "")
          .split(/\n+/)
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 12)
          .join("\n")
          .slice(0, 1000),
        lead_id: b.lead_id ? txt(b.lead_id, 40) : null,
        quartos,
      };
      // Demais hóspedes com documento: os nomes também vão para a lista simples (usada no Bar)
      const dados = validaAcompanhantes(b.acompanhantes_dados);
      if (dados)
        p.acompanhantes = dados
          .map((x) => x.nome)
          .join("\n")
          .slice(0, 1000);
      const r = await q1(`select reserva_salvar($1::jsonb, $2) r`, [JSON.stringify(p), u.id], u.id);
      if (dados) await salvaDados(r.r.id, dados, u.id);
      if (b.motivo !== undefined)
        await q(`update reservas set motivo = $2 where id = $1`, [r.r.id, umDe(b.motivo, ["", ...MOTIVOS], "")], u.id).catch(() => {});
      const nasc = String(h.nascimento || "");
      if (/^\d{4}-\d{2}-\d{2}$/.test(nasc) && nasc >= "1900-01-01" && nasc <= new Date().toISOString().slice(0, 10)) {
        try {
          await q(
            `update hospedes h set nascimento = $2::date from reservas r where r.id = $1 and h.id = r.hospede_id`,
            [r.r.id, nasc],
            u.id,
          );
        } catch (e) {
          if (/nascimento/.test(e.message || ""))
            throw Object.assign(
              new Error(
                "A reserva foi salva, mas falta atualizar o banco para guardar a data de nascimento. Rode a linha nova do LEIA-ME no Neon.",
              ),
              { status: 400 },
            );
          throw e;
        }
      }
      if (!b.id && r.r && r.r.id) {
        const x = await q1(
          `select r.codigo, r.checkin, r.checkout, r.adultos + r.criancas pes, h.nome from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`,
          [r.r.id],
        ).catch(() => null);
        if (x)
          await avisar(
            "reservas",
            {
              title: "Nova reserva",
              body: `${x.nome} · ${br(x.checkin instanceof Date ? x.checkin.toISOString() : x.checkin)} a ${br(x.checkout instanceof Date ? x.checkout.toISOString() : x.checkout)} · ${x.pes} pessoas · por ${u.nome}`,
              url: "/gestao#reservas",
              tag: "res-" + r.r.id,
            },
            { exceto: u.id },
          );
      }
      // reserva salva como confirmada: manda a confirmação por e-mail (uma vez só)
      if (r.r && r.r.id && p.status === "confirmada") {
        const em = await enviaConfirmacao(r.r.id, { auto: true, uid: u.id }).catch(() => null);
        if (em) return Object.assign({}, r.r, { email: em });
      }
      return r.r;
    },
  ],
  email_confirmacao: [DR, async (b, u) => enviaConfirmacao(int(b.id, 1), { uid: u.id })],

  // Mensagem pronta aberta no WhatsApp: guarda quando foi (aparece na reserva como "enviada")
  msg_marcar: [
    DR,
    async (b, u) => {
      const tipo = umDe(b.tipo, MSG_TIPOS);
      await q(
        `update reservas set mensagens = coalesce(mensagens, '{}'::jsonb) || jsonb_build_object($2::text, now()) where id = $1`,
        [int(b.id, 1), tipo],
        u.id,
      );
      return { ok: true };
    },
  ],
  ficha_conferir: [
    DR,
    async (b, u) => {
      await q(
        `update reservas set ficha_conferida_em = case when $2 then now() else null end where id = $1 and ficha is not null`,
        [int(b.id, 1), b.ok !== false],
        u.id,
      );
      return { ok: true };
    },
  ],
  ficha_balcao: [
    DR,
    async (b, u) => {
      const id = int(b.id, 1);
      const r = await q1(`select checkin, ficha from reservas where id = $1`, [id]);
      if (!r) throw Object.assign(new Error("Reserva não encontrada."), { status: 404 });
      const n = validaFichaBalcao(b, r);
      const f = Object.assign({}, r.ficha || {}, n, {
        titular: Object.assign({}, (r.ficha && r.ficha.titular) || {}, n.titular),
        origem: (r.ficha && r.ficha.origem) || "balcao",
      });
      if (!Array.isArray(f.acompanhantes)) f.acompanhantes = [];
      await q(
        `update reservas set ficha = $2::jsonb, ficha_em = coalesce(ficha_em, now()), ficha_conferida_em = now() where id = $1`,
        [id, JSON.stringify(f)],
        u.id,
      );
      const t = n.titular;
      await q(
        `update hospedes set nome = $2, documento = $3, email = case when $4 <> '' then $4 else email end, cidade = case when $5 <> '' then $5 else cidade end
              where id = (select hospede_id from reservas where id = $1)`,
        [
          id,
          t.nome,
          (t.doc_tipo === "cpf" ? "CPF " : t.doc_tipo.toUpperCase() + " ") + t.doc,
          t.email,
          [t.cidade, t.uf].filter(Boolean).join(" / ").slice(0, 60),
        ],
        u.id,
      );
      if (t.nascimento)
        await q(
          `update hospedes set nascimento = $2::date where id = (select hospede_id from reservas where id = $1)`,
          [id, t.nascimento],
          u.id,
        ).catch(() => {});
      return { ok: true };
    },
  ],
  fnrh_enviar: [
    DR,
    async (b) => {
      if (!fnrhConfig().ativo) throw Object.assign(new Error("A integração com a FNRH ainda não está ligada."), { status: 400 });
      const f = await fnrhSincroniza(int(b.id, 1));
      if (!f)
        throw Object.assign(new Error("Só dá para enviar à FNRH depois do check-in, com a ficha preenchida."), {
          status: 400,
        });
      if (f.erro) throw Object.assign(new Error(f.erro), { status: 400 });
      return { ok: true, fnrh: f };
    },
  ],
  fnrh_marcar: [
    DR,
    async (b, u) => {
      const id = int(b.id, 1);
      if (b.ok === false) await q(`update reservas set ficha = ficha - 'fnrh' where id = $1 and ficha is not null`, [id], u.id);
      else {
        const v = { em: new Date().toISOString(), por: u.nome, protocolo: txt(b.protocolo, 60) };
        const r = await q1(
          `update reservas set ficha = ficha || jsonb_build_object('fnrh', $2::jsonb) where id = $1 and ficha is not null returning id`,
          [id, JSON.stringify(v)],
          u.id,
        );
        if (!r)
          throw Object.assign(new Error("Preencha a ficha do titular antes de marcar o registro na FNRH."), {
            status: 400,
          });
      }
      return { ok: true };
    },
  ],
  reserva_status: [
    DR,
    async (b, u) => {
      const st = umDe(b.status, STATUS);
      if (st === "hospedada") {
        const at = await q1(`select status from reservas where id = $1`, [int(b.id, 1)]);
        if (at && at.status !== "hospedada") await exigeFicha(int(b.id, 1));
      }
      const r = await q1(`select reserva_status($1, $2, $3, $4) r`, [int(b.id, 1), st, txt(b.motivo, 300), u.id], u.id);
      if (st === "cancelada" || st === "no_show") {
        const vagas =
          await q(`select e.nome, e.checkin, e.checkout from lista_espera e where e.status = 'aguardando' and e.checkin >= current_date
          and (select coalesce(sum(c2.capacidade), 0) from quartos q join categorias c2 on c2.id = q.categoria_id where q.ativo and (e.categoria_id is null or q.categoria_id = e.categoria_id)
               and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange(e.checkin, e.checkout))) >= e.adultos + e.criancas`).catch(
            () => [],
          );
        if (vagas.length)
          await avisar("espera", {
            title: vagas.length === 1 ? "Abriu vaga para a lista de espera" : `Abriu vaga para ${vagas.length} da lista de espera`,
            body: vagas
              .slice(0, 3)
              .map((e) => `${e.nome} (${br(e.checkin instanceof Date ? e.checkin.toISOString() : e.checkin)})`)
              .join(", "),
            url: "/gestao#espera",
            tag: "espera",
          });
      }
      if (st === "finalizada")
        await q(
          `update quartos set limpeza = 'suja', limpeza_obs = '', limpeza_por = $2, limpeza_em = now() where id in (select quarto_id from ocupacoes where reserva_id = $1 and ativo)`,
          [int(b.id, 1), u.nome || ""],
        ).catch(() => {});
      if (st === "confirmada") {
        const em = await enviaConfirmacao(int(b.id, 1), { auto: true, uid: u.id }).catch(() => null);
        if (em && r.r && typeof r.r === "object") return Object.assign({}, r.r, { email: em });
      }
      if (st === "hospedada" || st === "finalizada") {
        const f = await fnrhSincroniza(int(b.id, 1));
        if (f && r.r && typeof r.r === "object") return Object.assign({}, r.r, { fnrh: f });
      }
      return r.r;
    },
  ],

  reservas_busca: [
    DR,
    async (b) => {
      const termo = txt(b.q, 60);
      const ini = isData(b.ini) ? b.ini : "1900-01-01",
        fim = isData(b.fim) ? b.fim : "2999-12-31";
      const st = STATUS.includes(b.status) ? b.status : null,
        og = ORIGENS.includes(b.origem) ? b.origem : null;
      return {
        itens: await q(
          `select r.id, r.codigo, r.status, r.origem, r.grupo_nome, to_jsonb(r)->>'motivo' motivo, r.checkin, r.checkout, r.adultos, r.criancas, h.nome, h.telefone, ${FIN},
              (select string_agg(qt.nome, ', ' order by qt.ordem) from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) quartos
         from reservas r join hospedes h on h.id = r.hospede_id
        where ($1 = '' or h.nome ilike '%' || $1 || '%' or h.telefone like '%' || regexp_replace($1, '\\D', '', 'g') || '%' and length(regexp_replace($1, '\\D', '', 'g')) >= 4 or r.codigo = upper($1) or r.grupo_nome ilike '%' || $1 || '%')
          and coalesce(r.checkout, r.criado_em::date) >= $2::date and coalesce(r.checkin, r.criado_em::date) <= $3::date
          and ($4::text is null or r.status::text = $4) and ($5::text is null or r.origem::text = $5)
        order by r.checkin desc nulls last limit 200`,
          [termo, ini, fim, st, og],
        ),
      };
    },
  ],

  hospede_busca: [
    DR,
    async (b) => {
      const t = txt(b.q, 60);
      if (t.length < 2) return { itens: [] };
      return {
        itens: await q(
          `select h.*, to_jsonb(h)->>'nascimento' nascimento, (select count(*) from reservas r where r.hospede_id = h.id and r.status in ${ATIVOS})::int estadias,
              (select max(checkout) from reservas r where r.hospede_id = h.id and r.status in ${ATIVOS}) ultima
         from hospedes h where h.nome ilike '%' || $1 || '%' or (length(regexp_replace($1, '\\D', '', 'g')) >= 4 and h.telefone like '%' || regexp_replace($1, '\\D', '', 'g') || '%')
        order by h.nome limit 15`,
          [t],
        ),
      };
    },
  ],

  disponiveis: [
    DR,
    async (b) => {
      const i = data(b.checkin),
        o = data(b.checkout);
      return {
        itens: await q(
          `select q.id, q.nome, c.nome categoria, c.capacidade, c.id categoria_id from quartos q join categorias c on c.id = q.categoria_id
        where q.ativo and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange($1::date, $2::date)
                                      and ($3::int is null or x.reserva_id is distinct from $3))
        order by q.ordem`,
          [i, o, b.reserva_id ? int(b.reserva_id, 1) : null],
        ),
      };
    },
  ],

  preco: [
    DR,
    async (b) => {
      const r = await q1(`select preco_estadia(q.categoria_id, $2, $3::date, $4::date) total from quartos q where q.id = $1`, [
        int(b.quarto_id, 1),
        int(b.pessoas, 1, 12),
        data(b.checkin),
        data(b.checkout),
      ]);
      return { total: r?.total || 0 };
    },
  ],

  // ---------------- Pagamentos ----------------
  pagamento_add: [
    DR,
    async (b, u) => {
      const r = await q1(
        `insert into pagamentos(reserva_id, tipo, valor, forma, data, obs, criado_por) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
        [
          int(b.reserva_id, 1),
          umDe(b.tipo, ["sinal", "saldo", "extra", "reembolso"]),
          num(b.valor, 0.01, 1e6),
          umDe(b.forma, ["pix", "cartao", "dinheiro", "transferencia", "booking", "outro"]),
          isData(b.data) ? b.data : hoje(),
          txt(b.obs, 300),
          u.id,
        ],
        u.id,
      );
      const x = await q1(`select r.codigo, h.nome from reservas r join hospedes h on h.id = r.hospede_id where r.id = $1`, [
        int(b.reserva_id, 1),
      ]).catch(() => null);
      if (x && b.tipo !== "reembolso")
        await avisar(
          "pagamentos",
          {
            title: `Pagamento recebido · ${Number(b.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`,
            body: `${x.nome} · #${x.codigo} · ${b.forma || ""} · lançado por ${u.nome}`,
            url: "/gestao#caixa",
            tag: "pag-" + r.id,
          },
          { exceto: u.id },
        );
      return r;
    },
  ],
  pagamento_del: [
    D,
    async (b, u) => {
      await q(`delete from pagamentos where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],

  // ---------------- Pré-reservas do site (leads) ----------------
  // Aviso na tela: pedidos do site e reservas que chegaram nos últimos 3 dias (feitas por outra pessoa ou pelo Booking)
  novidades: [
    DR,
    async (b, u) => {
      const [leads, reservas] = await Promise.all([
        q(`select id, nome, checkin, checkout, adultos, criancas, enviado, criado_em from leads
          where status = 'novo' and criado_em > now() - interval '3 days' and (length(nome) >= 2 or length(telefone) >= 8)
          order by criado_em desc limit 20`),
        q(
          `select r.id, r.codigo, h.nome, r.origem, r.status, r.checkin, r.checkout, r.adultos, r.criancas, r.criado_em from reservas r join hospedes h on h.id = r.hospede_id
          where r.criado_em > now() - interval '3 days' and r.criado_por is distinct from $1 and r.status not in ('cancelada','no_show')
          order by r.criado_em desc limit 20`,
          [u.id],
        ),
      ]);
      const espera = await q(`select e.*, c.nome categoria,
            (select count(*) from quartos q where q.ativo and (e.categoria_id is null or q.categoria_id = e.categoria_id)
               and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange(e.checkin, e.checkout)))::int livres,
            (select coalesce(sum(c2.capacidade), 0) from quartos q join categorias c2 on c2.id = q.categoria_id where q.ativo and (e.categoria_id is null or q.categoria_id = e.categoria_id)
               and not exists (select 1 from ocupacoes x where x.quarto_id = q.id and x.ativo and x.periodo && daterange(e.checkin, e.checkout)))::int cap_livre
         from lista_espera e left join categorias c on c.id = e.categoria_id where e.status = 'aguardando' and e.checkin >= current_date`)
        .then((l) => l.filter((x) => x.cap_livre >= x.adultos + x.criancas && x.livres > 0))
        .catch(() => []);
      return { leads, reservas, espera };
    },
  ],
  leads: [
    DR,
    async (b) => {
      const f = umDe(b.filtro, ["abertos", "enviados", "abandonados", "todos", "arquivados"], "abertos");
      const w = {
        abertos: "status in ('novo','contatado')",
        enviados: "enviado and status in ('novo','contatado')",
        abandonados: "not enviado and status in ('novo','contatado')",
        todos: "status <> 'arquivado'",
        arquivados: "status = 'arquivado'",
      }[f];
      const ok = "(length(telefone) >= 8 or length(nome) >= 2)";
      const [itens, ct] = await Promise.all([
        q(`select * from leads where ${w} and ${ok} order by atualizado_em desc limit 300`),
        q(`select
             count(*) filter (where status in ('novo','contatado'))::int as abertos,
             count(*) filter (where enviado and status in ('novo','contatado'))::int as enviados,
             count(*) filter (where not enviado and status in ('novo','contatado'))::int as abandonados,
             count(*) filter (where status <> 'arquivado')::int as todos,
             count(*) filter (where status = 'arquivado')::int as arquivados
           from leads where ${ok}`),
      ]);
      return { itens, contagem: ct[0] || {} };
    },
  ],
  acompanhantes: [
    DR,
    async (b, u) => {
      const dados = validaAcompanhantes(b.acompanhantes_dados);
      const lista = dados
        ? dados
            .map((x) => x.nome)
            .join("\n")
            .slice(0, 1000)
        : String(b.acompanhantes ?? "")
            .replace(/[<>]/g, "")
            .split(/\n+/)
            .map((x) => x.trim())
            .filter(Boolean)
            .slice(0, 12)
            .join("\n")
            .slice(0, 1000);
      await q(`update reservas set acompanhantes = $2 where id = $1`, [int(b.id, 1), lista], u.id);
      if (dados) await salvaDados(int(b.id, 1), dados, u.id);
      return { ok: true, acompanhantes: lista, acompanhantes_dados: dados };
    },
  ],
  lead_status: [
    DR,
    async (b, u) => {
      await q(
        `update leads set status = $2, obs = case when $3 = '' then obs else $3 end, atualizado_em = now() where id = $1`,
        [txt(b.id, 40), umDe(b.status, ["novo", "contatado", "perdido", "arquivado"]), txt(b.obs, 400)],
        u.id,
      );
      return { ok: true };
    },
  ],
  contatos: [
    DR,
    async (b) => {
      await garanteColunas();
      const f = umDe(b.filtro, ["todos", "novo", "retornar", "falei", "nao_contatar"], "todos");
      return {
        itens: await q(
          `select * from contatos ${f === "todos" ? "" : "where status = $1"} order by (status = 'retornar' and retornar_em <= current_date) desc, atualizado_em desc limit 1000`,
          f === "todos" ? [] : [f],
        ),
      };
    },
  ],
  contato_salvar: [
    DR,
    async (b, u) => {
      await garanteColunas();
      await q(
        `update contatos set status = $2, retornar_em = $3, obs = $4, nome = coalesce(nullif($5,''), nome), atualizado_em = now() where telefone = $1`,
        [
          String(b.telefone || "").replace(/\D/g, ""),
          umDe(b.status, ["novo", "retornar", "falei", "nao_contatar"], "novo"),
          isData(b.retornar_em) ? b.retornar_em : null,
          txt(b.obs, 400),
          txt(b.nome, 80),
        ],
        u.id,
      );
      return { ok: true };
    },
  ],
  // Indicadores do site: visitas, de onde vêm, quando, e quantos viram pedido
  site_stats: [
    D,
    async (b) => {
      await garanteColunas();
      const ate = isData(b.ate) ? b.ate : hoje(),
        de = isData(b.de) ? b.de : new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
      const P = [de, ate],
        W = `em >= ($1::date at time zone 'America/Bahia') and em < (($2::date + 1) at time zone 'America/Bahia')`,
        L = `(em at time zone 'America/Bahia')`;
      const conta = (col, filtro = "e = 'view'", lim = 30) =>
        q(
          `select ${col} k, count(distinct vid)::int n from eventos where ${W} and ${filtro} and ${col} <> '' group by 1 order by 2 desc limit ${lim}`,
          P,
        );
      const CT = "e in ('whatsapp','reserva','mesa','casamento')";
      const [dias, tot, novos, eventos, semana, hora, dev, src, pais, estado, cidade, csem, chora, csrc, cpais, ccid, ctt] =
        await Promise.all([
          q(
            `select to_char(${L}::date,'YYYY-MM-DD') dia, count(distinct vid) filter (where e='view')::int pessoas, count(*) filter (where e='view')::int visitas,
           count(*) filter (where e='whatsapp')::int whatsapp, count(*) filter (where e='reserva')::int reserva, count(*) filter (where e='mesa')::int mesa
         from eventos where ${W} group by 1 order by 1`,
            P,
          ),
          q1(`select count(distinct vid)::int pessoas, count(*) filter (where e='view')::int visitas from eventos where ${W}`, P),
          q1(
            `select count(*) filter (where p >= ($1::date at time zone 'America/Bahia'))::int novos, count(*) filter (where p < ($1::date at time zone 'America/Bahia'))::int voltaram
          from (select vid, min(em) p from eventos where vid in (select distinct vid from eventos where ${W} and e='view') group by vid) x`,
            P,
          ),
          q(`select e k, count(*)::int n from eventos where ${W} and e <> 'view' group by 1 order by 2 desc`, P),
          q(
            `select extract(dow from ${L})::int k, count(distinct vid || ${L}::date)::int n from eventos where ${W} and e='view' group by 1`,
            P,
          ),
          q(`select extract(hour from ${L})::int k, count(*)::int n from eventos where ${W} and e='view' group by 1`, P),
          conta("dev"),
          conta("src"),
          conta("pais"),
          conta("estado || '|' || pais"),
          conta("cidade || '|' || estado || '|' || pais"),
          q(`select extract(dow from ${L})::int k, count(*)::int n from eventos where ${W} and ${CT} group by 1`, P),
          q(`select extract(hour from ${L})::int k, count(*)::int n from eventos where ${W} and ${CT} group by 1`, P),
          conta("src", CT),
          conta("pais", CT),
          conta("cidade || '|' || estado || '|' || pais", CT),
          q1(
            `select count(*)::int contatos from contatos where criado_em >= ($1::date at time zone 'America/Bahia') and criado_em < (($2::date + 1) at time zone 'America/Bahia')`,
            P,
          ),
        ]);
      return {
        de,
        ate,
        dias,
        pessoas: tot.pessoas,
        visitas: tot.visitas,
        novos: novos.novos,
        voltaram: novos.voltaram,
        eventos,
        semana,
        hora,
        dev,
        src,
        pais,
        estado,
        cidade,
        contatos: { novos: ctt.contatos, semana: csem, hora: chora, src: csrc, pais: cpais, cidade: ccid },
      };
    },
  ],
  lead_del: [
    D,
    async (b, u) => {
      await q(`delete from leads where id = $1`, [txt(b.id, 40)], u.id);
      return { ok: true };
    },
  ],

  // ---------------- Bar, restaurante, produtos ----------------
  hospedados: [
    T,
    async (b) => {
      const d = isData(b.data) ? b.data : hoje();
      return {
        itens: await q(
          `select r.id reserva_id, r.codigo, h.nome, r.acompanhantes, qt.id quarto_id, qt.nome quarto from ocupacoes o join reservas r on r.id = o.reserva_id
         join hospedes h on h.id = r.hospede_id join quartos qt on qt.id = o.quarto_id
        where o.ativo and o.periodo @> $1::date and r.status in ('confirmada','hospedada') order by qt.ordem`,
          [d],
        ),
      };
    },
  ],
  lancar: [
    T,
    async (b, u) => {
      const rid = int(b.reserva_id, 1);
      const st = await q1(`select status from reservas where id = $1`, [rid]);
      if (!st || !["confirmada", "hospedada", "finalizada"].includes(st.status))
        throw Object.assign(new Error("Só dá para lançar consumo em reserva confirmada ou hospedada."), {
          status: 400,
        });
      const itens = (Array.isArray(b.itens) ? b.itens : []).slice(0, 40);
      if (!itens.length) throw Object.assign(new Error("Nenhum item."), { status: 400 });
      for (const it of itens) {
        let desc = txt(it.descricao, 120),
          preco = it.valor_unit,
          tipo = it.tipo,
          pid = it.produto_id ? int(it.produto_id, 1) : null;
        if (pid) {
          const p = await q1(`select nome, preco, tipo from produtos where id = $1 and ativo`, [pid]);
          if (!p) throw Object.assign(new Error("Produto não encontrado."), { status: 400 });
          desc = desc || p.nome;
          tipo = p.tipo;
          if (preco === undefined || preco === null || preco === "" || !areasDe(u).includes("pagamentos")) preco = p.preco;
        }
        if (!desc) throw Object.assign(new Error("Descreva o item."), { status: 400 });
        await q(
          `insert into lancamentos(reserva_id, quarto_id, produto_id, tipo, descricao, qtd, valor_unit, criado_por, pessoa) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            rid,
            it.quarto_id ? int(it.quarto_id, 1) : null,
            pid,
            umDe(tipo, ["bar", "restaurante", "produto", "servico", "extra"], "extra"),
            desc,
            num(it.qtd || 1, 0.01, 999),
            num(preco, 0, 1e5),
            u.id,
            txt(it.pessoa, 80),
          ],
          u.id,
        );
      }
      return { ok: true };
    },
  ],
  lancamento_cancelar: [
    DR,
    async (b, u) => {
      await q(`update lancamentos set cancelado = true where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  consumo: [
    DR,
    async (b) => {
      const [ini, fim] = intervalo(b, 400);
      return {
        itens: await q(
          `select l.*, h.nome hospede, r.codigo, qt.nome quarto, us.nome por from lancamentos l join reservas r on r.id = l.reserva_id join hospedes h on h.id = r.hospede_id
         left join quartos qt on qt.id = l.quarto_id left join usuarios us on us.id = l.criado_por
        where l.criado_em::date between $1::date and $2::date order by l.criado_em desc limit 500`,
          [ini, fim],
        ),
      };
    },
  ],
  produto_salvar: [
    D,
    async (b, u) => {
      const v = [
        umDe(b.tipo, ["bar", "restaurante", "produto", "servico"]),
        txt(b.grupo, 60),
        txt(b.nome, 100),
        txt(b.descricao, 300),
        num(b.preco, 0, 1e5),
        !!b.no_cardapio,
        b.ativo !== false,
        int(b.ordem || 0, 0, 9999),
      ];
      if (!v[2]) throw Object.assign(new Error("Informe o nome."), { status: 400 });
      if (b.id)
        await q(
          `update produtos set tipo=$2, grupo=$3, nome=$4, descricao=$5, preco=$6, no_cardapio=$7, ativo=$8, ordem=$9 where id=$1`,
          [int(b.id, 1), ...v],
          u.id,
        );
      else
        await q(
          `insert into produtos(tipo, grupo, nome, descricao, preco, no_cardapio, ativo, ordem) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
          v,
          u.id,
        );
      return { ok: true };
    },
  ],

  // ---------------- Tarefas ----------------
  tarefas: [
    T,
    async (b, u) => {
      const st = umDe(b.status, ["aberta", "feita", "quadro", "pendentes", "arquivada"], "aberta");
      const lista = {
        aberta: ["aberta"],
        feita: ["feita"],
        quadro: ["aberta", "andamento", "feita"],
        pendentes: ["aberta", "andamento"],
        arquivada: ["arquivada"],
      }[st];
      return {
        itens: await q(
          `select t.*, qt.nome quarto, us.nome responsavel, f.nome feita_por_nome from tarefas t left join quartos qt on qt.id = t.quarto_id
         left join usuarios us on us.id = t.responsavel_id left join usuarios f on f.id = t.feita_por
        where t.status = any($1::text[]) ${!areasDe(u).includes("tarefas_gerir") ? "and (t.responsavel_id is null or t.responsavel_id = $2)" : "and $2::int is not null"}
          and (t.status <> 'feita' or t.feita_em > now() - interval '30 days')
          and (t.status <> 'arquivada' or coalesce(t.feita_em, t.criado_em) > now() - interval '180 days')
        order by case when t.status in ('aberta','andamento') then t.prazo end, t.feita_em desc nulls last, t.id limit 300`,
          [lista, u.id],
        ),
      };
    },
  ],
  tarefa_salvar: [
    DR,
    async (b, u) => {
      const v = [
        txt(b.titulo, 140),
        txt(b.descricao, 600),
        b.quarto_id ? int(b.quarto_id, 1) : null,
        b.responsavel_id ? int(b.responsavel_id, 1) : null,
        isData(b.prazo) ? b.prazo : hoje(),
        umDe(b.prioridade, ["baixa", "normal", "alta"], "normal"),
      ];
      if (v[0].length < 2) throw Object.assign(new Error("Dê um título para a tarefa."), { status: 400 });
      if (b.id)
        await q(
          `update tarefas set titulo=$2, descricao=$3, quarto_id=$4, responsavel_id=$5, prazo=$6, prioridade=$7 where id=$1`,
          [int(b.id, 1), ...v],
          u.id,
        );
      else
        await q(
          `insert into tarefas(titulo, descricao, quarto_id, responsavel_id, prazo, prioridade, criado_por) values ($1,$2,$3,$4,$5,$6,$7)`,
          [...v, u.id],
          u.id,
        );
      if (v[3] && v[3] !== u.id && !b.id)
        await avisar(
          "tarefas",
          {
            title: "Nova tarefa para você",
            body: `${v[0]}${v[5] === "alta" ? " · urgente" : ""} · de ${u.nome}`,
            url: "/gestao#tarefas",
            tag: "tarefa",
          },
          { usuarios: [v[3]] },
        );
      return { ok: true };
    },
  ],
  tarefa_status: [
    T,
    async (b, u) => {
      const novo = umDe(b.status, ["aberta", "andamento", "feita", "arquivada"], "aberta"),
        feita = novo === "feita";
      if (novo === "arquivada") {
        const r = await q(
          `update tarefas set status = 'arquivada' where id = $1 and status = 'feita' and ($3 <> 'equipe' or responsavel_id is null or responsavel_id = $2) returning id`,
          [int(b.id, 1), u.id, areasDe(u).includes("tarefas_gerir") ? "gerente" : "equipe"],
          u.id,
        );
        if (!r.length) throw Object.assign(new Error("Só dá para arquivar tarefa concluída."), { status: 400 });
        return { ok: true };
      }
      const r = await q(
        `update tarefas set status = $2, feita_em = case when $3 then now() end, feita_por = case when $3 then $4::int end
                        where id = $1 and ($5 <> 'equipe' or responsavel_id is null or responsavel_id = $4) returning id`,
        [int(b.id, 1), novo, feita, u.id, areasDe(u).includes("tarefas_gerir") ? "gerente" : "equipe"],
        u.id,
      );
      if (!r.length) throw Object.assign(new Error("Tarefa não encontrada."), { status: 404 });
      return { ok: true };
    },
  ],
  tarefa_del: [
    DR,
    async (b, u) => {
      await q(`delete from tarefas where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],

  // ---------------- Relatórios ----------------
  relatorios: [
    D,
    async (b) => {
      const [ini, fim] = intervalo(b, 400);
      const comp = isData(b.ini2) && isData(b.fim2) ? intervalo({ ini: b.ini2, fim: b.fim2 }, 400) : null;
      const [diario, resumo, resumo2, cafe, top] = await Promise.all([
        q(`select * from relatorio_ocupacao($1::date, $2::date)`, [ini, fim]),
        q1(`select relatorio_resumo($1::date, $2::date) r`, [ini, fim]),
        comp ? q1(`select relatorio_resumo($1::date, $2::date) r`, comp) : null,
        q(`select * from previsao_cafe($1::date, 14)`, [hoje()]),
        q(
          `select l.descricao, sum(l.qtd)::numeric qtd, sum(l.total) total from lancamentos l where not l.cancelado and l.criado_em::date between $1::date and $2::date group by 1 order by 3 desc limit 10`,
          [ini, fim],
        ),
      ]);
      const [ocup, reservas] = await Promise.all([
        q(
          `select o.reserva_id, r.origem, c.nome categoria, qt.nome quarto, o.valor_diaria,
                (least(upper(o.periodo), $2::date + 1) - greatest(lower(o.periodo), $1::date))::int noites
           from ocupacoes o join reservas r on r.id = o.reserva_id join quartos qt on qt.id = o.quarto_id join categorias c on c.id = qt.categoria_id
          where o.ativo and o.tipo = 'reserva' and o.periodo && daterange($1::date, $2::date + 1) and r.status in ('pre','confirmada','hospedada','finalizada')`,
          [ini, fim],
        ),
        q(
          `select r.id, r.codigo, h.nome, h.telefone, h.cidade, r.origem, r.status, r.checkin, r.checkout, r.adultos, r.criancas, r.criado_em, ${FIN},
                (select string_agg(qt.nome, ', ' order by qt.ordem) from ocupacoes o join quartos qt on qt.id = o.quarto_id where o.reserva_id = r.id and o.ativo) quartos,
                exists (select 1 from reservas r0 where r0.hospede_id = r.hospede_id and r0.id <> r.id and r0.status = 'finalizada' and r0.checkout <= r.checkin) recorrente
           from reservas r join hospedes h on h.id = r.hospede_id
          where r.checkin <= $2::date and r.checkout > $1::date and r.status in ('pre','confirmada','hospedada','finalizada','cancelada','no_show')
          order by r.checkin`,
          [ini, fim],
        ),
      ]);
      return {
        diario,
        resumo: resumo.r,
        comparativo: resumo2 ? resumo2.r : null,
        cafe,
        top_consumo: top,
        ocup,
        reservas,
      };
    },
  ],
  // ---------------- Caixa: entradas (pagamentos), saídas (despesas) e o que falta receber ----------------
  caixa: [
    D,
    async (b) => {
      const [ini, fim] = intervalo(b, 400);
      const [entradas, saidas, abertas] = await Promise.all([
        q(
          `select p.id, p.data, p.tipo, p.forma, p.valor, p.obs, p.criado_em, r.id reserva_id, r.codigo, h.nome, us.nome por
           from pagamentos p join reservas r on r.id = p.reserva_id join hospedes h on h.id = r.hospede_id left join usuarios us on us.id = p.criado_por
          where p.data between $1::date and $2::date order by p.data desc, p.id desc`,
          [ini, fim],
        ),
        q(
          `select s.id, s.data, s.descricao, s.categoria, s.valor, s.forma, s.criado_em, us.nome por from caixa_saidas s left join usuarios us on us.id = s.criado_por
          where s.data between $1::date and $2::date order by s.data desc, s.id desc`,
          [ini, fim],
        ).catch(() => []),
        q(`select r.id, r.codigo, r.status, r.checkin, r.checkout, h.nome, h.telefone, ${FIN} from reservas r join hospedes h on h.id = r.hospede_id
          where r.status in ('confirmada','hospedada','finalizada') and r.checkin <= current_date + 7 and r.checkout >= current_date - 365`),
      ]);
      const receber = abertas
        .map((r) => ({
          ...r,
          saldo: Math.round((Number(r.total_hospedagem) + Number(r.consumo) - Number(r.pago)) * 100) / 100,
        }))
        .filter((r) => r.saldo > 0.009)
        .sort((a, b) => (a.checkin < b.checkin ? -1 : 1));
      return { entradas, saidas, receber };
    },
  ],
  caixa_saida_salvar: [
    D,
    async (b, u) => {
      const descricao = txt(b.descricao, 120);
      if (descricao.length < 2) throw Object.assign(new Error("Escreva o que foi pago."), { status: 400 });
      const r = await q1(
        `insert into caixa_saidas(data, descricao, categoria, valor, forma, criado_por) values ($1,$2,$3,$4,$5,$6) returning id`,
        [
          isData(b.data) ? b.data : hoje(),
          descricao,
          umDe(b.categoria, ["compras", "funcionarios", "contas", "manutencao", "impostos", "outros"], "outros"),
          num(b.valor, 0.01, 1e6),
          umDe(b.forma, ["pix", "cartao", "dinheiro", "transferencia", "boleto", "outro"], "dinheiro"),
          u.id,
        ],
        u.id,
      );
      return r;
    },
  ],
  caixa_saida_del: [
    D,
    async (b, u) => {
      await q(`delete from caixa_saidas where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  auditoria: [
    D,
    async (b) => ({
      itens: await q(
        `select a.id, a.em, a.acao, a.tabela, a.registro_id, us.nome por, a.antes, a.depois from auditoria a left join usuarios us on us.id = a.usuario_id
      where a.tabela <> 'config' or true order by a.em desc limit $1`,
        [int(b.limite || 150, 1, 1000)],
      ),
    }),
  ],

  // ---------------- Ajustes (só dono) ----------------
  ajustes: [
    D,
    async () => {
      const [tarifas, temporadas, fechamentos, videos, usuarios, categorias] = await Promise.all([
        q(`select * from tarifas order by categoria_id, pessoas`),
        q(`select id, nome, lower(periodo) ini, upper(periodo) - 1 fim, ajuste_pct, min_noites from temporadas order by lower(periodo)`),
        q(
          `select id, lower(periodo) ini, upper(periodo) - 1 fim, motivo from fechamentos_site where upper(periodo) >= current_date order by lower(periodo)`,
        ),
        q(`select * from videos order by ordem, id`),
        q(`select id, nome, login, papel, areas, ativo, criado_em from usuarios order by ativo desc, nome`),
        q(`select * from categorias order by ordem`),
      ]);
      return { tarifas, temporadas, fechamentos, videos, usuarios, categorias };
    },
  ],
  tarifas_salvar: [
    D,
    async (b, u) => {
      const lista = (Array.isArray(b.tarifas) ? b.tarifas : []).slice(0, 80);
      for (const t of lista) {
        await q(
          `insert into tarifas(categoria_id, pessoas, valor) values ($1,$2,$3) on conflict (categoria_id, pessoas) do update set valor = excluded.valor`,
          [int(t.categoria_id, 1), int(t.pessoas, 1, 12), num(t.valor, 0, 1e5)],
          u.id,
        );
      }
      return { ok: true };
    },
  ],
  // ---------------- Channex (Booking) ----------------
  channex_info: [
    D,
    async () => {
      const [cats, log, res, cfg] = await Promise.all([
        q(`select id, nome, channex_room_type, channex_rate_plan from categorias order by ordem`),
        q(`select em, tipo, ok, detalhe from channex_log order by em desc limit 30`),
        q(
          `select c.*, r.codigo from channex_reservas c left join reservas r on r.id = c.reserva_id order by c.atualizado_em desc limit 30`,
        ),
        q1(
          `select (select (valor->>0)::boolean from config where chave = 'channex_precos') precos, (select (valor->>0)::numeric from config where chave = 'channex_markup') markup`,
        ),
      ]);
      return {
        configurado: channexOn(),
        webhook: String(process.env.CHANNEX_WEBHOOK_SECRET || "").length >= 16,
        teste: /staging/.test(String(process.env.CHANNEX_URL || "")),
        categorias: cats,
        log,
        reservas: res,
        precos: !!cfg?.precos,
        markup: Number(cfg?.markup) || 0,
      };
    },
  ],
  channex_listas: [
    D,
    async () => {
      if (!channexOn()) throw Object.assign(new Error("Channex ainda não configurado na Vercel."), { status: 400 });
      return await cxListas();
    },
  ],
  channex_mapa_salvar: [
    D,
    async (b, u) => {
      const uuid = (v) => {
        const s = String(v || "").trim();
        if (s && !/^[0-9a-f-]{36}$/i.test(s)) throw Object.assign(new Error("Código do Channex inválido."), { status: 400 });
        return s || null;
      };
      for (const c of (Array.isArray(b.categorias) ? b.categorias : []).slice(0, 30))
        await q(
          `update categorias set channex_room_type = $2, channex_rate_plan = $3 where id = $1`,
          [int(c.id, 1), uuid(c.room_type), uuid(c.rate_plan)],
          u.id,
        );
      return {
        ok: true,
        envio: channexOn() ? await enviaARI("ligação das suítes salva").catch((e) => ({ erro: e.message })) : null,
      };
    },
  ],
  channex_enviar: [
    D,
    async () => {
      if (!channexOn()) throw Object.assign(new Error("Channex ainda não configurado na Vercel."), { status: 400 });
      return await enviaARI("enviado pela gestão");
    },
  ],
  channex_puxar: [
    D,
    async () => {
      if (!channexOn()) throw Object.assign(new Error("Channex ainda não configurado na Vercel."), { status: 400 });
      return await puxaReservas("buscado pela gestão");
    },
  ],

  // ---------------- Calendário de preços ----------------
  // Valor de cada dia (diária para 2 pessoas), o valor padrão (tabela × temporada), se foi definido à mão e quantos quartos estão livres.
  precos_mes: [
    D,
    async (b) => {
      const cat = int(b.categoria_id, 1),
        ini = data(b.ini),
        n = int(b.dias || 42, 1, 62);
      const itens = await q(
        `with ref as (select pessoas from tarifas where categoria_id = $1 order by (pessoas >= 2) desc, case when pessoas >= 2 then pessoas else -pessoas end limit 1),
            d as (select generate_series($2::date, $2::date + ($3 - 1), interval '1 day')::date dia)
       select d.dia, preco_noite($1, coalesce((select pessoas from ref), 2), d.dia) valor,
              round(coalesce((select valor from tarifas where categoria_id = $1 and pessoas = (select pessoas from ref)), 0)
                    * (1 + coalesce((select ajuste_pct from temporadas where periodo @> d.dia), 0) / 100), 2) padrao,
              exists (select 1 from precos_dia p where p.categoria_id = $1 and p.dia = d.dia) manual,
              (select nome from temporadas where periodo @> d.dia) temporada,
              (select count(*) from quartos q where q.categoria_id = $1 and q.ativo
                  and not exists (select 1 from ocupacoes o where o.quarto_id = q.id and o.ativo and o.periodo @> d.dia))::int livres
         from d order by d.dia`,
        [cat, ini, n],
      );
      const t = await q1(
        `select count(*)::int total, (select pessoas from tarifas where categoria_id = $1 order by (pessoas >= 2) desc, case when pessoas >= 2 then pessoas else -pessoas end limit 1) ref
                          from quartos where categoria_id = $1 and ativo`,
        [cat],
      );
      return { itens, total: t.total, ref_pessoas: t.ref || 2 };
    },
  ],
  precos_salvar: [
    D,
    async (b, u) => {
      const cats = [...new Set((Array.isArray(b.categorias) ? b.categorias : []).map((x) => int(x, 1)))].slice(0, 20);
      const dias = [...new Set((Array.isArray(b.dias) ? b.dias : []).map((x) => data(x)))].slice(0, 400);
      if (!cats.length || !dias.length) throw Object.assign(new Error("Escolha a suíte e os dias."), { status: 400 });
      const modo = umDe(b.modo, ["valor", "pct", "padrao"]);
      if (modo === "padrao")
        await q(`delete from precos_dia where categoria_id = any($1::int[]) and dia = any($2::date[])`, [cats, dias], u.id);
      else if (modo === "valor") {
        const v = num(b.valor, 1, 99999);
        await q(
          `insert into precos_dia(categoria_id, dia, valor) select c, d, $3 from unnest($1::int[]) c, unnest($2::date[]) d
               on conflict (categoria_id, dia) do update set valor = excluded.valor, atualizado_em = now()`,
          [cats, dias, v],
          u.id,
        );
      } else {
        const pct = num(b.valor, -90, 500);
        // aplica o % sobre o valor atual de cada dia (o definido à mão ou o padrão)
        await q(
          `insert into precos_dia(categoria_id, dia, valor)
               select c, d, round(preco_noite(c, coalesce((select pessoas from tarifas where categoria_id = c order by (pessoas >= 2) desc, case when pessoas >= 2 then pessoas else -pessoas end limit 1), 2), d) * (1 + $3 / 100.0))
                 from unnest($1::int[]) c, unnest($2::date[]) d
                where preco_noite(c, 2, d) > 0
               on conflict (categoria_id, dia) do update set valor = excluded.valor, atualizado_em = now()`,
          [cats, dias, pct],
          u.id,
        );
      }
      return { ok: true };
    },
  ],
  temporada_salvar: [
    D,
    async (b, u) => {
      const ini = data(b.ini),
        fim = data(b.fim);
      if (fim < ini) throw Object.assign(new Error("A data final precisa ser depois da inicial."), { status: 400 });
      const v = [txt(b.nome, 80) || "Temporada", ini, fim, num(b.ajuste_pct || 0, -99, 500), int(b.min_noites || 1, 1, 30)];
      try {
        if (b.id)
          await q(
            `update temporadas set nome=$2, periodo=daterange($3::date, $4::date + 1), ajuste_pct=$5, min_noites=$6 where id=$1`,
            [int(b.id, 1), ...v],
            u.id,
          );
        else
          await q(
            `insert into temporadas(nome, periodo, ajuste_pct, min_noites) values ($1, daterange($2::date, $3::date + 1), $4, $5)`,
            v,
            u.id,
          );
      } catch (e) {
        if (e.status === 409)
          throw Object.assign(new Error("Essa temporada se sobrepõe a outra. Ajuste as datas."), {
            status: 409,
            amigavel: true,
          });
        throw e;
      }
      return { ok: true };
    },
  ],
  temporada_del: [
    D,
    async (b, u) => {
      await q(`delete from temporadas where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  fechamento_salvar: [
    D,
    async (b, u) => {
      const ini = data(b.ini),
        fim = data(b.fim);
      if (fim < ini) throw Object.assign(new Error("Datas inválidas."), { status: 400 });
      await q(
        `insert into fechamentos_site(periodo, motivo) values (daterange($1::date, $2::date + 1), $3)`,
        [ini, fim, txt(b.motivo, 120)],
        u.id,
      );
      return { ok: true };
    },
  ],
  fechamento_del: [
    D,
    async (b, u) => {
      await q(`delete from fechamentos_site where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  config_salvar: [
    D,
    async (b, u) => {
      const permitidas = {
        whatsapp: (v) => String(v).replace(/\D/g, "").slice(0, 15),
        vendas_ate: (v) => [isData(v) ? v : ""],
        site_pausado: (v) => [!!v],
        sinal_pct: (v) => [num(v, 0, 100)],
        condicoes: (v) => txt(v, 1200),
        checkin_hora: (v) => txt(v, 10),
        checkout_hora: (v) => txt(v, 10),
        politica_pets: (v) => txt(v, 600),
        empresa_razao: (v) => txt(v, 120),
        empresa_cnpj: (v) => {
          const d = String(v || "").replace(/\D/g, "");
          if (d && d.length !== 14) throw Object.assign(new Error("O CNPJ precisa ter 14 números."), { status: 400 });
          return d ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5") : "";
        },
        empresa_endereco: (v) => txt(v, 200),
        empresa_cadastur: (v) => txt(v, 40),
        fnrh_link: (v) => {
          const s = String(v || "").trim();
          if (s && !/^https:\/\/\S+$/.test(s))
            throw Object.assign(new Error("O link da FNRH precisa começar com https://"), { status: 400 });
          return s.slice(0, 300);
        },
        // Mensagens prontas (Ajustes › Mensagens)
        channex_precos: (v) => [!!v],
        channex_markup: (v) => [num(v || 0, -50, 200)],
        pix_chave: (v) => txt(v, 140),
        pix_nome: (v) => txt(v, 80),
        pix_banco: (v) => txt(v, 60),
        link_avaliacao: (v) => {
          const s = String(v || "").trim();
          if (s && !/^https:\/\/\S+$/.test(s))
            throw Object.assign(new Error("O link de avaliação precisa começar com https://"), { status: 400 });
          return s.slice(0, 300);
        },
        msg_modelos: (v) =>
          Object.fromEntries(
            MSG_TIPOS.filter((k) => v && typeof v[k] === "string" && v[k].trim()).map((k) => [
              k,
              String(v[k]).replace(/[<>]/g, "").slice(0, 1500),
            ]),
          ),
      };
      for (const [k, f] of Object.entries(permitidas)) {
        if (b[k] === undefined) continue;
        await q(
          `insert into config(chave, valor) values ($1, $2::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
          [k, JSON.stringify(f(b[k]))],
          u.id,
        );
      }
      return { ok: true };
    },
  ],
  quarto_salvar: [
    D,
    async (b, u) => {
      const v = [
        txt(b.nome, 60),
        int(b.categoria_id, 1),
        int(b.ordem || 0, 0, 999),
        b.ativo !== false,
        txt(b.obs, 300),
        txt(b.codigo, 12).toUpperCase(),
      ];
      if (v[0].length < 2) throw Object.assign(new Error("Dê um nome ao quarto."), { status: 400 });
      if (b.id)
        await q(
          `update quartos set nome=$2, categoria_id=$3, ordem=$4, ativo=$5, obs=$6, codigo=$7 where id=$1`,
          [int(b.id, 1), ...v],
          u.id,
        );
      else await q(`insert into quartos(nome, categoria_id, ordem, ativo, obs, codigo) values ($1,$2,$3,$4,$5,$6)`, v, u.id);
      return { ok: true };
    },
  ],
  categoria_salvar: [
    D,
    async (b, u) => {
      const fotos = (Array.isArray(b.fotos) ? b.fotos : []).filter((x) => /^https:\/\/\S+$/.test(String(x))).slice(0, 12);
      const car = (Array.isArray(b.caracteristicas) ? b.caracteristicas : [])
        .map((x) => txt(x, 40))
        .filter(Boolean)
        .slice(0, 12);
      await q(
        `update categorias set nome=$2, resumo=$3, descricao=$4, capacidade=$5, no_site=$6, fotos=$7::jsonb, caracteristicas=$8::jsonb where id=$1`,
        [
          int(b.id, 1),
          txt(b.nome, 80),
          txt(b.resumo, 160),
          txt(b.descricao, 1200),
          int(b.capacidade, 1, 12),
          b.no_site !== false,
          JSON.stringify(fotos),
          JSON.stringify(car),
        ],
        u.id,
      );
      return { ok: true };
    },
  ],
  video_salvar: [
    D,
    async (b, u) => {
      const url = String(b.url || "").trim();
      if (!/^https:\/\/\S+$/.test(url)) throw Object.assign(new Error("Link do vídeo inválido."), { status: 400 });
      const capa = /^https:\/\/\S+$/.test(String(b.capa || "")) ? String(b.capa) : "";
      if (b.id)
        await q(
          `update videos set titulo=$2, url=$3, capa=$4, ordem=$5, ativo=$6 where id=$1`,
          [int(b.id, 1), txt(b.titulo, 80), url, capa, int(b.ordem || 0, 0, 999), b.ativo !== false],
          u.id,
        );
      else
        await q(
          `insert into videos(titulo, url, capa, ordem) values ($1,$2,$3,$4)`,
          [txt(b.titulo, 80), url, capa, int(b.ordem || 0, 0, 999)],
          u.id,
        );
      return { ok: true };
    },
  ],
  video_del: [
    D,
    async (b, u) => {
      await q(`delete from videos where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  // ---------------- Central de dúvidas do site ----------------
  faq_painel: [
    D,
    async (b) => {
      const dias = int(b.dias || 30, 1, 365);
      const [itens, resumo, falta, vistas] = await Promise.all([
        q(`select id, tema, pergunta, resposta, palavras, traducoes, ordem, ativo, atualizado_em from faq order by ordem, id`),
        q1(
          `select count(*)::int buscas, count(*) filter (where achou)::int acharam, count(*) filter (where faq_id is not null)::int abriram,
                 count(*) filter (where perguntou)::int perguntaram
            from faq_buscas where atualizado_em > now() - make_interval(days => $1)`,
          [dias],
        ),
        // O que procuraram e não acharam (ou acharam, mas ainda foram perguntar no WhatsApp)
        q(
          `select x.termo_norm, x.n, x.sem_resposta, x.perguntaram, x.ultima,
                (select termo from faq_buscas f where f.termo_norm = x.termo_norm order by atualizado_em desc limit 1) termo,
                (select string_agg(distinct idioma, ',') from faq_buscas f where f.termo_norm = x.termo_norm) idiomas
           from (select f.termo_norm, count(*)::int n, count(*) filter (where not f.achou)::int sem_resposta,
                        count(*) filter (where f.perguntou)::int perguntaram, max(f.atualizado_em) ultima
                   from faq_buscas f left join faq_termos t on t.termo_norm = f.termo_norm
                  where f.atualizado_em > now() - make_interval(days => $1) and (not f.achou or f.perguntou)
                    and (t.em is null or f.atualizado_em > t.em)   -- já respondido/ignorado: só conta o que veio depois
                  group by f.termo_norm) x
          order by x.n desc, x.ultima desc limit 60`,
          [dias],
        ),
        q(
          `select faq_id, count(*)::int n from faq_buscas where faq_id is not null and atualizado_em > now() - make_interval(days => $1) group by faq_id`,
          [dias],
        ),
      ]);
      return { itens, resumo, falta, vistas: Object.fromEntries(vistas.map((r) => [r.faq_id, r.n])), dias };
    },
  ],
  faq_salvar: [
    D,
    async (b, u) => {
      const pergunta = txt(b.pergunta, 200),
        resposta = String(b.resposta ?? "")
          .replace(/[<>]/g, "")
          .trim()
          .slice(0, 1500);
      if (pergunta.length < 3) throw Object.assign(new Error("Escreva a pergunta."), { status: 400 });
      if (resposta.length < 2) throw Object.assign(new Error("Escreva a resposta."), { status: 400 });
      const tr = {};
      for (const l of ["es", "en"]) {
        const x = (b.traducoes && b.traducoes[l]) || {};
        const y = {
          t: txt(x.t, 60),
          p: txt(x.p, 200),
          r: String(x.r ?? "")
            .replace(/[<>]/g, "")
            .trim()
            .slice(0, 1500),
        };
        if (y.p && y.r) tr[l] = y;
      }
      const v = [
        txt(b.tema, 60) || "Geral",
        pergunta,
        resposta,
        txt(b.palavras, 400),
        JSON.stringify(tr),
        int(b.ordem || 0, 0, 9999),
        b.ativo !== false,
      ];
      let id;
      if (b.id) {
        id = int(b.id, 1);
        await q(
          `update faq set tema=$2, pergunta=$3, resposta=$4, palavras=$5, traducoes=$6::jsonb, ordem=$7, ativo=$8, atualizado_em=now() where id=$1`,
          [id, ...v],
          u.id,
        );
      } else
        id = (
          await q1(
            `insert into faq(tema, pergunta, resposta, palavras, traducoes, ordem, ativo) values ($1,$2,$3,$4,$5::jsonb,$6,$7) returning id`,
            v,
            u.id,
          )
        ).id;
      // Respondendo a uma busca sem resposta: ela sai da lista
      const termos = (Array.isArray(b.termos) ? b.termos : [])
        .map((x) => chaveBusca(x))
        .filter((x) => x.length >= 2)
        .slice(0, 20);
      for (const k of termos)
        await q(
          `insert into faq_termos(termo_norm, como, faq_id) values ($1,'respondido',$2) on conflict (termo_norm) do update set como='respondido', faq_id=$2, em=now()`,
          [k, id],
        );
      return { ok: true, id };
    },
  ],
  faq_del: [
    D,
    async (b, u) => {
      await q(`delete from faq where id = $1`, [int(b.id, 1)], u.id);
      return { ok: true };
    },
  ],
  faq_termo: [
    D,
    async (b) => {
      const k = chaveBusca(b.termo);
      if (k.length < 2) throw Object.assign(new Error("Termo inválido."), { status: 400 });
      if (b.voltar) await q(`delete from faq_termos where termo_norm = $1`, [k]);
      else
        await q(
          `insert into faq_termos(termo_norm, como) values ($1,'ignorado') on conflict (termo_norm) do update set como='ignorado', em=now()`,
          [k],
        );
      return { ok: true };
    },
  ],

  // Links do garçom: um acesso só ao Bar (lançar consumo na conta do hóspede), sem senha
  garcom_lista: [
    DR,
    async () => {
      await garanteColunas();
      return {
        itens: await q(
          `select id, nome, link_token, ativo from usuarios where papel = 'equipe' and areas = array['consumo']::text[] and link_token is not null order by nome`,
        ),
      };
    },
  ],
  garcom_salvar: [
    DR,
    async (b, u) => {
      await garanteColunas();
      const tk = crypto.randomBytes(24).toString("base64url");
      if (b.id) {
        const id = int(b.id, 1);
        const g = await q1(`select id from usuarios where id = $1 and papel = 'equipe' and areas = array['consumo']::text[]`, [id]);
        if (!g) throw Object.assign(new Error("Garçom não encontrado."), { status: 404 });
        if (b.remover) {
          await q(`update usuarios set ativo = false, link_token = null where id = $1`, [id], u.id);
          await q(`delete from sessoes where usuario_id = $1`, [id]);
          return { ok: true };
        }
        if (b.nome) await q(`update usuarios set nome = $2 where id = $1`, [id, txt(b.nome, 80)], u.id);
        if (b.novo_link) {
          await q(`update usuarios set link_token = $2 where id = $1`, [id, tk], u.id);
          await q(`delete from sessoes where usuario_id = $1`, [id]);
        }
        return { ok: true };
      }
      const nome = txt(b.nome, 80);
      if (nome.length < 2) throw Object.assign(new Error("Escreva o nome do garçom."), { status: 400 });
      const base =
        "garcom-" +
        nome
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 24);
      let login = base,
        n = 1;
      while (await q1(`select 1 from usuarios where login = $1`, [login])) login = `${base}-${++n}`;
      await q(
        `insert into usuarios(nome, login, senha_hash, papel, areas, link_token) values ($1,$2,$3,'equipe',array['consumo']::text[],$4)`,
        [nome, login, hashSenha(crypto.randomBytes(18).toString("base64url") + "a1"), tk],
        u.id,
      );
      return { ok: true };
    },
  ],
  usuario_salvar: [
    D,
    async (b, u) => {
      const login = txt(b.login, 40).toLowerCase(),
        papel = umDe(b.papel, ["dono", "recepcao", "equipe"]);
      if (!/^[a-z0-9._-]{3,40}$/.test(login))
        throw Object.assign(new Error("Login: use 3 a 40 letras minúsculas, números, ponto ou traço."), {
          status: 400,
        });
      if (b.id && int(b.id, 1) === u.id && (papel !== "dono" || b.ativo === false))
        throw Object.assign(new Error("Você não pode tirar o seu próprio acesso de dono."), { status: 400 });
      const areas =
        papel === "dono" ? null : Array.isArray(b.areas) ? [...new Set(b.areas.map(String).filter((x) => AREAS.includes(x)))] : null;
      if (b.senha) {
        const f = senhaForte(b.senha);
        if (f) throw Object.assign(new Error(f), { status: 400 });
      }
      if (b.id) {
        await q(
          `update usuarios set nome=$2, login=$3, papel=$4, ativo=$5, areas=$6 where id=$1`,
          [int(b.id, 1), txt(b.nome, 80), login, papel, b.ativo !== false, areas],
          u.id,
        );
        if (b.senha) await q(`update usuarios set senha_hash=$2 where id=$1`, [int(b.id, 1), hashSenha(b.senha)], u.id);
        if (b.senha || b.ativo === false) await q(`delete from sessoes where usuario_id = $1`, [int(b.id, 1)]);
      } else {
        if (!b.senha) throw Object.assign(new Error("Defina uma senha inicial."), { status: 400 });
        await q(
          `insert into usuarios(nome, login, senha_hash, papel, areas) values ($1,$2,$3,$4,$5)`,
          [txt(b.nome, 80), login, hashSenha(b.senha), papel, areas],
          u.id,
        );
      }
      return { ok: true };
    },
  ],
};

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return responde(res, 405, { erro: "método" });
    if (!origemOk(req)) return responde(res, 403, { erro: "origem" });
    const u = await usuarioDe(req);
    if (!u) return responde(res, 401, { erro: "sessao" });
    const b = corpo(req);
    const acao = ACOES[String(b.a || "")];
    if (!acao) return responde(res, 400, { erro: "Ação desconhecida." });
    if (!podeAcao(String(b.a), acao, u)) return responde(res, 403, { erro: "Seu usuário não tem permissão para isso." });
    await garanteColunas();
    const out = await acao[1](b, u);
    // Mudou ocupação ou preço: avisa o Channex (Booking) na hora. Se o Channex falhar, a ação já foi salva; fica no log.
    if (SYNC_CHANNEX.has(String(b.a)) && channexOn())
      await enviaARI(`após ${b.a}`).catch((e) => import("./_channex.js").then((m) => m.log("envio", false, e.message)));
    return responde(res, 200, out);
  } catch (e) {
    return falha(res, e);
  }
}
export { ACOES };
