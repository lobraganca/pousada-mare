import { q, q1, corpo, responde, falha, ipDe, limite, contaLimite, zeraLimite, txt } from "./_db.js";
import {
  hashSenha,
  confereSenha,
  igual,
  senhaForte,
  criaSessao,
  apagaCookie,
  encerraSessao,
  usuarioDe,
  origemOk,
} from "./_auth.js";

// Login da Gestão. Primeira vez: entre com ADMIN_USER / ADMIN_PASS (variáveis da Vercel)
// e o sistema cria o usuário "dono". Depois disso a senha passa a valer só do banco.
export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const u = await usuarioDe(req);
      return responde(res, u ? 200 : 401, u ? { usuario: u } : { erro: "sessao" });
    }
    if (req.method !== "POST") return responde(res, 405, { erro: "método" });
    if (!origemOk(req)) return responde(res, 403, { erro: "origem" });
    const b = corpo(req);

    if (b.acao === "login") {
      const login = txt(b.login, 40).toLowerCase(),
        senha = String(b.senha || "").slice(0, 200);
      const chave = `login:${ipDe(req)}`,
        chaveUser = `login-user:${login}`;
      if ((await contaLimite(chave)) >= 8 || (await contaLimite(chaveUser)) >= 10)
        return responde(res, 429, { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." });

      let u = await q1(`select id, nome, login, papel, senha_hash from usuarios where login = $1 and ativo`, [login]);
      let ok = !!u && confereSenha(senha, u.senha_hash);

      // Primeiro acesso (nenhum usuário ainda): cria o dono a partir de ADMIN_USER / ADMIN_PASS da Vercel.
      // Recuperação: com ADMIN_RESET=sim na Vercel, essas variáveis voltam a valer para o dono. Depois, apague ADMIN_RESET.
      if (!ok) {
        const AU = String(process.env.ADMIN_USER || "")
            .trim()
            .toLowerCase(),
          AP = String(process.env.ADMIN_PASS || "").trim(),
          sn = senha.trim();
        const n = await q1(`select count(*)::int n from usuarios`);
        const reset = String(process.env.ADMIN_RESET || "").toLowerCase() === "sim";
        if (n.n === 0 || reset) {
          // Configuração inicial: mensagens claras para quem está criando o acesso do dono.
          if (!AU || !AP)
            return responde(res, 400, {
              erro: "Faltam as variáveis ADMIN_USER e ADMIN_PASS na Vercel (Production). Cadastre e faça Redeploy.",
            });
          if (!/^[a-z0-9._-]{3,40}$/.test(AU))
            return responde(res, 400, {
              erro: "O ADMIN_USER da Vercel precisa ser uma palavra só, sem espaço, acento ou @ (ex.: isidro). Ajuste na Vercel e faça Redeploy.",
            });
          if (AP.length < 8)
            return responde(res, 400, {
              erro: "O ADMIN_PASS da Vercel precisa ter pelo menos 8 caracteres. Ajuste na Vercel e faça Redeploy.",
            });
          if (igual(login, AU) && igual(sn, AP)) {
            const novo = await q1(
              `insert into usuarios(nome, login, senha_hash, papel) values ('Dono', $1, $2, 'dono')
               on conflict (login) do update set senha_hash = excluded.senha_hash, papel = 'dono', ativo = true
               returning id, nome, login, papel`,
              [AU, hashSenha(AP)],
            );
            if (novo) {
              u = novo;
              ok = true;
            }
          } else if (n.n === 0) {
            await limite(chave, 8, 900);
            await new Promise((r) => setTimeout(r, 400));
            return responde(res, 401, {
              erro: !igual(login, AU)
                ? "Primeiro acesso: o usuário digitado não é o ADMIN_USER cadastrado na Vercel."
                : "Primeiro acesso: o usuário está certo, mas a senha não é a do ADMIN_PASS da Vercel.",
            });
          }
        }
      }
      if (!ok) {
        await limite(chave, 8, 900);
        await limite(chaveUser, 10, 900);
        await new Promise((r) => setTimeout(r, 400));
        return responde(res, 401, { erro: "Login ou senha incorretos." });
      }
      await zeraLimite(chave);
      await zeraLimite(chaveUser);
      await q(`delete from sessoes where expira_em < now()`);
      await criaSessao(res, u.id, req);
      return responde(res, 200, { usuario: { id: u.id, nome: u.nome, login: u.login, papel: u.papel } });
    }

    // Link direto (ex.: garçom): entra sem senha, só com as áreas daquele usuário
    if (b.acao === "link") {
      const t = String(b.t || "");
      if (!/^[A-Za-z0-9_-]{24,64}$/.test(t)) return responde(res, 401, { erro: "Link inválido." });
      const chave = `link:${ipDe(req)}`;
      if ((await contaLimite(chave)) >= 20)
        return responde(res, 429, { erro: "Muitas tentativas. Espere 15 minutos." });
      const u = await q1(`select id, nome, login, papel, areas from usuarios where link_token = $1 and ativo`, [
        t,
      ]).catch(() => null);
      if (!u) {
        await limite(chave, 20, 900);
        return responde(res, 401, { erro: "Este link não vale mais. Peça o link novo à recepção." });
      }
      await criaSessao(res, u.id, req);
      return responde(res, 200, {
        usuario: { id: u.id, nome: u.nome, login: u.login, papel: u.papel, areas: u.areas },
      });
    }

    if (b.acao === "logout") {
      await encerraSessao(req);
      apagaCookie(res);
      return responde(res, 200, { ok: true });
    }

    if (b.acao === "senha") {
      const u = await usuarioDe(req);
      if (!u) return responde(res, 401, { erro: "sessao" });
      const atual = await q1(`select senha_hash from usuarios where id = $1`, [u.id]);
      if (!confereSenha(String(b.atual || ""), atual.senha_hash))
        return responde(res, 400, { erro: "A senha atual não confere." });
      const fraca = senhaForte(b.nova);
      if (fraca) return responde(res, 400, { erro: fraca });
      await q(`update usuarios set senha_hash = $1 where id = $2`, [hashSenha(b.nova), u.id], u.id);
      await q(`delete from sessoes where usuario_id = $1`, [u.id]); // derruba outras sessões
      await criaSessao(res, u.id, req);
      return responde(res, 200, { ok: true });
    }

    return responde(res, 400, { erro: "ação" });
  } catch (e) {
    return falha(res, e);
  }
}
