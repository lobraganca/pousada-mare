import { q, q1, txt } from "./_db.js";
import { avisar } from "./_push.js";

// Situação de cada suíte para a recepção: marcada pela camareira no link da equipe ou pela própria gestão.
const SITUACOES = ["suja", "limpando", "limpa", "manutencao"];

export async function marcaLimpeza(id, sit, obs, por, usuarioId) {
  if (!SITUACOES.includes(sit)) throw Object.assign(new Error("Situação inválida."), { status: 400 });
  obs = txt(obs, 200);
  if (sit === "manutencao" && obs.length < 3)
    throw Object.assign(new Error("Conte o que precisa de manutenção."), { status: 400 });
  const qt = await q1(
    `update quartos set limpeza = $2, limpeza_obs = $3, limpeza_por = $4, limpeza_em = now() where id = $1 returning id, nome`,
    [+id, sit, sit === "limpa" ? "" : obs, txt(por, 40)],
  );
  if (!qt) throw Object.assign(new Error("Suíte não encontrada."), { status: 404 });
  // suíte limpa: conclui a tarefa automática de arrumação dela
  if (sit === "limpa")
    await q(
      `update tarefas set status = 'feita', feita_em = now(), feita_por = $2 where quarto_id = $1 and origem = 'auto_checkout' and status in ('aberta','andamento')`,
      [qt.id, usuarioId || null],
    );
  // manutenção: abre uma tarefa urgente para a recepção/dono
  if (sit === "manutencao")
    await q(
      `insert into tarefas(titulo, descricao, quarto_id, prazo, prioridade, origem, criado_por) values ($1, $2, $3, current_date, 'alta', 'manutencao', $4)`,
      [
        `Manutenção: ${qt.nome}`.slice(0, 140),
        `${obs}${por ? ` (avisado por ${txt(por, 40)})` : ""}`,
        qt.id,
        usuarioId || null,
      ],
    );
  if (sit === "manutencao")
    await avisar(
      "manutencao",
      {
        title: `Manutenção: ${qt.nome}`,
        body: `${obs}${por ? ` · ${txt(por, 40)}` : ""}`,
        url: "/gestao#tarefas",
        tag: "manut-" + qt.id,
      },
      { exceto: usuarioId || undefined },
    );
  return { ok: true };
}
export const listaLimpeza = () =>
  q(`select id, limpeza, limpeza_obs, limpeza_por, limpeza_em from quartos where ativo order by ordem, id`);
