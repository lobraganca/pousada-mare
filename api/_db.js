import { QUARTOS_V2, QUARTOS_CODIGOS } from "./_quartos.js";
import crypto from "node:crypto";

// Conexão com o Postgres (Neon). A Vercel cria a variável DATABASE_URL
// sozinha quando você liga o Neon em Storage › Connect Database.
let _sql = null;
async function sql() {
  if (_sql) return _sql;
  const url = String(process.env.DATABASE_URL || process.env.POSTGRES_URL || "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!url) throw Object.assign(new Error("Banco de dados não configurado (falta DATABASE_URL na Vercel)."), { status: 503 });
  const { neon, types } = await import("@neondatabase/serverless");
  // Colunas "date" voltam como texto AAAA-MM-DD (sem virar data com hora e fuso, que quebrava as telas)
  // Valores em dinheiro (numeric) e contagens (bigint) voltam como número, não como texto
  // (texto fazia "4020.00" + "437.00" virar emenda em vez de soma, e o saldo da conta saía errado)
  const numero = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : v;
  };
  TIPOS = {
    getTypeParser: (oid, fmt) => (oid === 1082 ? (v) => v : oid === 1700 || oid === 20 ? numero : types.getTypeParser(oid, fmt)),
  };
  _sql = neon(url);
  return _sql;
}
let TIPOS;

// Executa SQL SEMPRE com parâmetros ($1, $2…) — nunca concatenando texto do usuário.
// Quando há um usuário logado, a consulta roda numa transação que grava quem fez (auditoria).
export async function q(text, params = [], uid = null) {
  try {
    if (globalThis.__TEST_DB) return await globalThis.__TEST_DB(text, params, uid);
    const s = await sql();
    if (uid == null) return await s.query(text, params, { types: TIPOS });
    const r = await s.transaction([
      s.query("select set_config('app.usuario', $1, true)", [String(uid)], { types: TIPOS }),
      s.query(text, params, { types: TIPOS }),
    ]);
    return r[1];
  } catch (e) {
    throw traduz(e);
  }
}
// Colunas novas criadas sozinhas (uma vez por instância), para não depender de rodar SQL no Neon à mão.
const COLUNAS = [
  ["ocupacoes", "camas", "text not null default ''"],
  ["reservas", "restricoes", "text not null default ''"],
  ["quartos", "limpeza", "text not null default 'limpa'"],
  ["quartos", "codigo", "text not null default ''"],
  ["quartos", "limpeza_obs", "text not null default ''"],
  ["quartos", "limpeza_por", "text not null default ''"],
  ["quartos", "limpeza_em", "timestamptz"],
  ["reservas", "conta_token", "text"],
  ["usuarios", "link_token", "text"],
  ["hospedes", "preferencias", "text not null default ''"],
  ["hospedes", "alerta", "text not null default ''"],
  ["hospedes", "alerta_nivel", "text not null default ''"],
  ["reservas", "acompanhantes_dados", "jsonb not null default '[]'"],
  ["hospedes", "nascimento", "date"],
  ["reservas", "motivo", "text not null default ''"],
  ["leads", "motivo", "text not null default ''"],
  ["contatos", "cidade", "text not null default ''"],
  ["contatos", "pais", "text not null default ''"],
  ["contatos", "fonte", "text not null default ''"],
];
// Tabelas novas, criadas sozinhas na primeira vez
const TABELAS = {
  escala: [
    `create table if not exists escala (
  id serial primary key,
  pessoa int not null,
  dia date not null,
  turno text not null check (turno in ('manha','tarde','noite','integral','folga','ferias','atestado')),
  obs text not null default '',
  unique (pessoa, dia)
)`,
  ],
  lista_espera: [
    `create table if not exists lista_espera (
  id serial primary key,
  nome text not null check (length(nome) between 2 and 120),
  telefone text not null default '' check (telefone ~ '^[0-9]{0,15}$'),
  checkin date not null,
  checkout date not null check (checkout > checkin),
  adultos int not null default 2 check (adultos between 1 and 40),
  criancas int not null default 0 check (criancas between 0 and 40),
  categoria_id int,
  obs text not null default '',
  origem text not null default 'gestao',
  status text not null default 'aguardando' check (status in ('aguardando','avisado','reservou','desistiu')),
  avisado_em timestamptz,
  criado_em timestamptz not null default now()
)`,
    `create index if not exists lista_espera_st on lista_espera(status, checkin)`,
  ],
  eventos: [
    `create table if not exists eventos (
  id bigserial primary key,
  em timestamptz not null default now(),
  vid text not null,
  e text not null,
  dev text not null default '',
  src text not null default '',
  pais text not null default '',
  estado text not null default '',
  cidade text not null default ''
)`,
    `create index if not exists eventos_em on eventos(em)`,
    `create index if not exists eventos_vid on eventos(vid, em)`,
  ],
  contatos: [
    `create table if not exists contatos (
  telefone text primary key check (telefone ~ '^[0-9]{8,15}$'),
  nome text not null default '',
  interesses text[] not null default '{}',
  ultimo text not null default '',
  idioma text not null default 'pt',
  cidade text not null default '',
  pais text not null default '',
  fonte text not null default '',
  status text not null default 'novo' check (status in ('novo','retornar','falei','nao_contatar')),
  retornar_em date,
  obs text not null default '',
  vezes int not null default 1,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
)`,
    `create index if not exists contatos_data on contatos(atualizado_em desc)`,
  ],
  caixa_saidas: [
    `create table if not exists caixa_saidas (
  id serial primary key,
  data date not null default current_date,
  descricao text not null check (length(descricao) between 2 and 120),
  categoria text not null default 'outros',
  valor numeric(10,2) not null check (valor > 0),
  forma text not null default 'dinheiro' check (forma in ('pix','cartao','dinheiro','transferencia','boleto','outro')),
  criado_por int references usuarios(id),
  criado_em timestamptz not null default now()
)`,
    `create index if not exists caixa_saidas_data on caixa_saidas(data)`,
    `create trigger tg_audit after insert or update or delete on caixa_saidas for each row execute function fn_auditoria()`,
  ],
};
let _colunas = null;
export function garanteColunas() {
  if (globalThis.__TEST_DB) return Promise.resolve();
  if (!_colunas)
    _colunas = (async () => {
      const tabs = new Set(
        (
          await q(
            `select table_name t from information_schema.tables where table_schema = current_schema() and table_name = any($1::text[])`,
            [Object.keys(TABELAS)],
          )
        ).map((x) => x.t),
      );
      for (const [nome, sqls] of Object.entries(TABELAS))
        if (!tabs.has(nome)) for (const s of sqls) await q(s).catch((e) => console.error("tabela " + nome + ":", e.message));
      const tem = await q(
        `select table_name || '.' || column_name c from information_schema.columns where table_schema = current_schema() and (table_name, column_name) in (${COLUNAS.map((_, i) => `($${2 * i + 1}, $${2 * i + 2})`).join(", ")})`,
        COLUNAS.flatMap((x) => [x[0], x[1]]),
      );
      const ja = new Set(tem.map((x) => x.c));
      for (const [t, c, tipo] of COLUNAS) if (!ja.has(t + "." + c)) await q(`alter table ${t} add column if not exists ${c} ${tipo}`);
      // Dados da empresa (aparecem no rodapé do site, na Política de Privacidade e no recibo). Só preenche se estiver vazio.
      await q(
        `insert into config(chave, valor) values ('empresa_cnpj', to_jsonb('32.198.303/0001-57'::text)), ('empresa_razao', to_jsonb('POUSADA MARE LTDA'::text)) on conflict (chave) do nothing`,
      ).catch(() => {});
      // Quartos com os nomes e tipos do sistema antigo (roda uma vez só)
      await q(QUARTOS_V2).catch((e) => console.error("quartos_v2:", e.message));
      await q(QUARTOS_CODIGOS).catch((e) => console.error("quartos_codigos:", e.message));
      // Trava contra reserva em duplicidade: o próprio banco recusa duas ocupações do mesmo quarto em datas que se cruzam.
      // Se por algum motivo a trava não existir (banco criado à mão), cria agora.
      const trava = await q(`select 1 from pg_constraint where conname = 'sem_overbooking'`);
      if (!trava.length) {
        await q(`create extension if not exists btree_gist`).catch(() => {});
        await q(
          `alter table ocupacoes add constraint sem_overbooking exclude using gist (quarto_id with =, periodo with &&) where (ativo)`,
        ).catch((e) => console.error("SEM TRAVA DE OVERBOOKING:", e.message));
      }
    })().catch((e) => {
      _colunas = null;
      console.error("garanteColunas:", e.message);
    });
  return _colunas;
}
export const q1 = async (text, params, uid) => (await q(text, params, uid))[0] || null;

// Erros de regra de negócio (P0001) viram mensagem amigável; o resto vira erro genérico.
function traduz(e) {
  if (e && e.code === "P0001") return Object.assign(new Error(e.message), { status: 400, amigavel: true });
  if (e && e.code === "23P01")
    return Object.assign(new Error("Conflito de datas: esse quarto já está ocupado nesse período."), {
      status: 409,
      amigavel: true,
    });
  if (e && e.code === "23505") return Object.assign(new Error("Já existe um registro com esse nome."), { status: 409, amigavel: true });
  if (e && (e.code === "23514" || e.code === "22P02" || e.code === "22007" || e.code === "22008"))
    return Object.assign(new Error("Algum dado está em formato inválido. Confira e tente de novo."), {
      status: 400,
      amigavel: true,
    });
  return e;
}

// Data de hoje no fuso de Cumuruxatiba (UTC−3)
export const hoje = (d = new Date()) => new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10);
export const isData = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));

export const hash = (v) => crypto.createHash("sha256").update(String(v)).digest("hex");
export const ipDe = (req) =>
  String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?")
    .split(",")[0]
    .trim()
    .slice(0, 60);

// Limite de tentativas (login, pedidos do site…) guardado no banco — vale para todos os servidores.
export async function limite(chave, max, janelaSeg) {
  const r = await q1(
    `insert into login_falhas(chave, n, ate) values ($1, 1, now() + make_interval(secs => $2))
     on conflict (chave) do update set
       n = case when login_falhas.ate < now() then 1 else login_falhas.n + 1 end,
       ate = case when login_falhas.ate < now() then now() + make_interval(secs => $2) else login_falhas.ate end
     returning n`,
    [hash(chave), janelaSeg],
  );
  return (r?.n || 0) <= max;
}
export async function contaLimite(chave) {
  const r = await q1(`select n from login_falhas where chave = $1 and ate > now()`, [hash(chave)]);
  return r?.n || 0;
}
export const zeraLimite = (chave) => q(`delete from login_falhas where chave = $1`, [hash(chave)]);

export function corpo(req) {
  let b = req.body;
  if (typeof b === "string") {
    try {
      b = JSON.parse(b || "{}");
    } catch {
      b = {};
    }
  }
  return b && typeof b === "object" ? b : {};
}

export function responde(res, status, data) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

export function falha(res, e) {
  if (e && e.amigavel) return responde(res, e.status || 400, { erro: e.message });
  if (e && e.status) return responde(res, e.status, { erro: e.message });
  console.error(e);
  return responde(res, 500, { erro: "Algo deu errado no servidor. Tente de novo em instantes." });
}

// Validação simples de texto (corta tamanho, tira < > para evitar HTML injetado)
export const txt = (v, n = 200) =>
  String(v ?? "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, n);
export const num = (v, min = 0, max = 1e7) => {
  const x = Number(v);
  if (!isFinite(x) || x < min || x > max) throw Object.assign(new Error("Número inválido."), { status: 400 });
  return Math.round(x * 100) / 100;
};
export const int = (v, min = 0, max = 1e9) => {
  const x = Number(v);
  if (!Number.isInteger(x) || x < min || x > max) throw Object.assign(new Error("Valor inválido."), { status: 400 });
  return x;
};
export const data = (v) => {
  if (!isData(v)) throw Object.assign(new Error("Data inválida."), { status: 400 });
  return v;
};
export const umDe = (v, lista, padrao) =>
  lista.includes(v)
    ? v
    : padrao === undefined
      ? (() => {
          throw Object.assign(new Error("Opção inválida."), { status: 400 });
        })()
      : padrao;
