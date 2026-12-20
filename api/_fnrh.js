// Integração com a FNRH Digital (Ficha Nacional de Registro de Hóspedes, Ministério do Turismo / Serpro).
// Documentação: API FNRH v2.4 (gov.br/turismo › FNRH › Meios de hospedagem com PMS).
//
// Fica DESLIGADA até existirem, na Vercel (Settings › Environment Variables):
//   FNRH_USUARIO   usuário da chave de API gerada na FNRH Digital (menu API, com o gov.br do administrador)
//   FNRH_SENHA     senha da chave de API
//   FNRH_CPF       CPF de quem responde pela pousada na FNRH (vai no cabeçalho cpf_solicitante)
//   FNRH_AMBIENTE  "producao" para enviar de verdade; qualquer outro valor usa a homologação (testes)
//
// No check-in, envia a reserva e todos os hóspedes (POST /hospedagem/registrar, situação CHECKIN_REALIZADO).
// No check-out, registra a saída (POST /reservas/{id}/checkout). Erros não travam a pousada: ficam
// anotados na ficha (ficha.fnrh.erro) e a recepção reenvia pelo botão "Enviar de novo".

const URLS = {
  producao: "https://fnrh.turismo.serpro.gov.br/FNRH_API/rest/v2",
  homologacao: "https://homlowcode.serpro.gov.br/FNRH_API/rest/v2",
};

export function fnrhConfig() {
  const usuario = String(process.env.FNRH_USUARIO || "").trim(),
    senha = String(process.env.FNRH_SENHA || "");
  const cpf = String(process.env.FNRH_CPF || "").replace(/\D/g, "");
  const ambiente =
    String(process.env.FNRH_AMBIENTE || "")
      .trim()
      .toLowerCase() === "producao"
      ? "producao"
      : "homologacao";
  return { ativo: !!(usuario && senha && cpf.length === 11), ambiente, usuario, senha, cpf, url: URLS[ambiente] };
}

const erro = (m) => Object.assign(new Error(m), { status: 400 });
const so = (s) => String(s || "").replace(/\D/g, "");
const sem = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
const data = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d || "").slice(0, 10));

// Nacionalidade ou país (como a pessoa escreve) → código ISO de 2 letras, que a FNRH exige.
const PAISES = {
  BR: ["brasil", "brasileira", "brasileiro", "brazil", "brazilian"],
  AR: ["argentina", "argentino"],
  UY: ["uruguai", "uruguaia", "uruguaio", "uruguay", "uruguaya", "uruguayo"],
  PY: ["paraguai", "paraguaia", "paraguaio", "paraguay", "paraguaya", "paraguayo"],
  CL: ["chile", "chilena", "chileno"],
  BO: ["bolivia", "boliviana", "boliviano"],
  PE: ["peru", "peruana", "peruano"],
  CO: ["colombia", "colombiana", "colombiano"],
  VE: ["venezuela", "venezuelana", "venezuelano", "venezolana", "venezolano"],
  EC: ["equador", "ecuador", "equatoriana", "equatoriano", "ecuatoriana", "ecuatoriano"],
  MX: ["mexico", "mexicana", "mexicano"],
  US: ["estados unidos", "eua", "usa", "united states", "americana", "americano", "estadunidense", "american"],
  CA: ["canada", "canadense", "canadian"],
  PT: ["portugal", "portuguesa", "portugues", "portuguese"],
  ES: ["espanha", "espanhola", "espanhol", "espana", "spain", "spanish", "espanola"],
  FR: ["franca", "francesa", "frances", "france", "french"],
  IT: ["italia", "italiana", "italiano", "italy", "italian"],
  DE: ["alemanha", "alema", "alemao", "germany", "german"],
  GB: ["reino unido", "inglaterra", "britanica", "britanico", "inglesa", "ingles", "united kingdom", "uk", "british", "english"],
  NL: ["holanda", "paises baixos", "holandesa", "holandes", "netherlands", "dutch"],
  CH: ["suica", "suico", "switzerland", "swiss"],
  BE: ["belgica", "belga", "belgium", "belgian"],
  AT: ["austria", "austriaca", "austriaco", "austrian"],
  IL: ["israel", "israelense", "israeli"],
  JP: ["japao", "japonesa", "japones", "japan", "japanese"],
  CN: ["china", "chinesa", "chines", "chinese"],
  AU: ["australia", "australiana", "australiano", "australian"],
};
function paisISO(txt, padrao) {
  const t = sem(txt);
  if (!t) return padrao || "";
  if (/^[a-z]{2}$/.test(t)) return t.toUpperCase();
  for (const [k, v] of Object.entries(PAISES)) if (v.includes(t)) return k;
  return "";
}

// Motivo e transporte da ficha → listas oficiais da FNRH.
export const MOTIVOS = {
  "Lazer/férias": "LAZER_FERIAS",
  Negócios: "NEGOCIOS",
  "Congresso/evento": "CONGRESSO_FEIRA",
  "Visita a parentes ou amigos": "PARENTES_AMIGOS",
  Saúde: "SAUDE",
  "Estudos/cursos": "ESTUDOS_CURSOS",
  Compras: "COMPRAS",
  Religião: "RELIGIAO",
};
const TRANSPORTES = {
  Carro: "AUTOMOVEL",
  Ônibus: "ONIBUS",
  Avião: "AVIAO",
  Moto: "MOTO",
  Barco: "NAVIO_BARCO",
  "A pé": "PE",
  Bicicleta: "BICICLETA",
  Trem: "TREM",
};
const GENEROS = { feminino: "MULHER", masculino: "HOMEM", outro: "OUTRO" };

// Código IBGE da cidade (a FNRH pede quando a pessoa mora no Brasil). Se não achar, manda sem endereço.
const cacheIBGE = new Map();
async function cidadeIBGE(uf, cidade) {
  uf = String(uf || "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z]{2}$/.test(uf) || !cidade) return null;
  try {
    if (!cacheIBGE.has(uf)) {
      const r = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`, {
        signal: AbortSignal.timeout(6000),
      });
      cacheIBGE.set(uf, r.ok ? await r.json() : []);
    }
    const m = cacheIBGE.get(uf).find((x) => sem(x.nome) === sem(cidade));
    return m ? m.id : null;
  } catch {
    return null;
  }
}

function idade(nasc, ref) {
  const a = new Date(data(nasc) + "T12:00:00Z"),
    b = new Date(data(ref) + "T12:00:00Z");
  let i = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) i--;
  return i;
}

function documento(p, quem) {
  if (p.doc_tipo === "cpf") {
    const d = so(p.doc);
    if (d.length !== 11) throw erro(`${quem}: CPF inválido.`);
    return { numero_documento: d, tipo_documento_id: "CPF" };
  }
  if (p.doc_tipo === "passaporte") {
    const d = String(p.doc || "")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase();
    if (d.length < 4) throw erro(`${quem}: número do passaporte inválido.`);
    return { numero_documento: d, tipo_documento_id: "PASSAPORTE" };
  }
  throw erro(`${quem}: a FNRH só aceita CPF ou passaporte. Troque o documento (RG ou certidão não servem para a ficha do governo).`);
}

// Monta o corpo de POST /hospedagem/registrar a partir da reserva da gestão.
async function montaRegistro(r, h, quando) {
  const f = r.ficha || {},
    t = f.titular || {};
  const ref = data(r.checkin);
  if (!t.doc || !t.nascimento) throw erro("A ficha do titular está incompleta.");
  const motivo = MOTIVOS[f.motivo],
    transporte = TRANSPORTES[f.transporte];
  const faltam = [!motivo && "motivo da viagem", !transporte && "meio de transporte"].filter(Boolean);
  if (faltam.length) throw erro(`Na ficha do titular, informe ${faltam.join(" e ")} (a FNRH exige).`);
  const docT = documento(t, "Titular");
  const nacT = paisISO(t.nacionalidade, t.doc_tipo === "cpf" ? "BR" : "");
  if (!nacT) throw erro(`Titular: nacionalidade "${t.nacionalidade || ""}" não reconhecida. Escreva o país (ex.: Argentina).`);
  const resid = paisISO(t.pais, "BR") || "BR";
  const contato = {
    email: String(t.email || h.email || "").slice(0, 120),
    telefone: so(t.telefone || h.telefone).slice(0, 15),
    PaisResidencia_id: resid,
  };
  if (resid === "BR") {
    const ib = so(t.ibge);
    const c = ib.length === 7 ? +ib : await cidadeIBGE(t.uf, t.cidade);
    if (c) Object.assign(contato, { cidade_id: c, estado_id: String(t.uf).trim().toUpperCase() });
    if (so(t.cep).length === 8)
      Object.assign(contato, {
        cep: so(t.cep),
        logradouro: t.rua || undefined,
        numero: t.numero || undefined,
        complemento: t.compl || undefined,
        bairro: t.bairro || undefined,
      });
  }
  const RACA = { amarela: "AMARELA", branca: "BRANCA", indigena: "INDIGENA", parda: "PARDA", preta: "PRETA" },
    DEFT = { fisica: "FISICA", auditiva: "AUDITIVA_SURDEZ", visual: "VISUAL", intelectual: "INTELECTUAL", multipla: "MULTIPLA" };
  const pessoa = (p, nac) => ({
    nome: String(p.nome || "").toUpperCase(),
    nome_social: "",
    PaisNacionalidade_id: nac,
    genero_id: GENEROS[sem(p.sexo)] || "NAOINFORMADO",
    data_nascimento: data(p.nascimento),
    raca_id: RACA[p.raca] || "NAOINFORMAR",
    deficiencia_id: p.defic === "sim" ? "SIM" : p.defic === "nao" ? "NAO" : "NAOINFORMAR",
    tipo_deficiencia_id: p.defic === "sim" ? DEFT[p.defic_tipo] || "" : "",
  });
  const ficha = { motivo_viagem_id: motivo, meio_transporte_id: transporte };
  const iso = (quando || new Date()).toISOString();
  const hospedes = [
    {
      is_principal: true,
      situacao_hospede: "CHECKIN_REALIZADO",
      check_in_em: iso,
      check_out_em: "",
      dados_pessoais: Object.assign(pessoa(t, nacT), { documento_id: docT, contato }),
      responsavel: { numero_documento: "", tipo_documento_id: "" },
      dados_ficha: ficha,
    },
  ];
  let menores = 0;
  const ac = (Array.isArray(r.acompanhantes_dados) ? r.acompanhantes_dados : []).filter((p) => p && p.nome);
  for (const p of ac) {
    if (!p.nascimento) throw erro(`${p.nome}: falta a data de nascimento.`);
    const doc = documento(p, p.nome);
    const nac = paisISO(p.nacionalidade, p.doc_tipo === "cpf" ? "BR" : nacT) || nacT;
    const menor = idade(p.nascimento, ref) < 18;
    if (menor) menores++;
    hospedes.push({
      is_principal: false,
      situacao_hospede: "CHECKIN_REALIZADO",
      check_in_em: iso,
      check_out_em: "",
      dados_pessoais: Object.assign(pessoa(p, nac), {
        documento_id: doc,
        contato: { email: "", telefone: "", PaisResidencia_id: resid },
      }),
      // menor de idade: a FNRH pede o documento de um adulto responsável que esteja na reserva (aqui, o titular)
      responsavel: menor
        ? { numero_documento: docT.numero_documento, tipo_documento_id: docT.tipo_documento_id }
        : { numero_documento: "", tipo_documento_id: "" },
      dados_ficha: ficha,
    });
  }
  return {
    reserva: {
      numero_reserva: String(r.codigo || r.id),
      numero_reserva_ota: "",
      data_entrada: ref,
      data_saida: data(r.checkout),
      quantidade_hospede_adulto: hospedes.length - menores,
      quantidade_hospede_menor: menores,
      origem_reserva_id: "MEIOHOSPEDAGEM",
    },
    dados_hospede: hospedes,
  };
}

async function chama(cfg, metodo, caminho, corpo, texto) {
  const headers = {
    Authorization: "Basic " + Buffer.from(`${cfg.usuario}:${cfg.senha}`).toString("base64"),
    Accept: "application/json",
    cpf_solicitante: cfg.cpf,
  };
  if (corpo != null) headers["Content-Type"] = texto ? "text/plain" : "application/json";
  let resp;
  try {
    resp = await fetch(cfg.url + caminho, {
      method: metodo,
      headers,
      body: corpo == null ? undefined : texto ? corpo : JSON.stringify(corpo),
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    throw erro("Não foi possível falar com a FNRH agora (sem resposta). Tente de novo em alguns minutos.");
  }
  const bruto = await resp.text();
  let j = null;
  try {
    j = bruto ? JSON.parse(bruto) : null;
  } catch {
    /* resposta sem JSON */
  }
  if (!resp.ok) {
    const msg =
      (j &&
        (j.mensagem || j.message || j.erro || (Array.isArray(j.erros) && j.erros.map((x) => x.mensagem || x.message || x).join("; ")))) ||
      bruto.slice(0, 300) ||
      `HTTP ${resp.status}`;
    if (resp.status === 401)
      throw erro("A FNRH recusou o acesso: confira FNRH_USUARIO e FNRH_SENHA na Vercel (chave de API da FNRH Digital).");
    throw erro(`A FNRH recusou (${resp.status}): ${typeof msg === "string" ? msg : JSON.stringify(msg)}`);
  }
  return j;
}

// Check-in: registra reserva + hóspedes. Devolve o que guardar em ficha.fnrh.
export async function enviaCheckin(r, h) {
  const cfg = fnrhConfig();
  if (!cfg.ativo) throw erro("Integração com a FNRH desligada.");
  const corpo = await montaRegistro(r, h, new Date());
  const j = await chama(cfg, "POST", "/hospedagem/registrar", corpo);
  const d = (j && (j.dados || j)) || {};
  const res = d.reserva || {};
  return {
    enviada: true,
    ambiente: cfg.ambiente,
    em: new Date().toISOString(),
    reserva_id: res.reserva_id || "",
    protocolo: res.reserva_id || res.numero_reserva || "",
    hospedes: (d.dados_hospedes || []).map((x) => x.hospede_id).filter(Boolean),
  };
}

// Check-out de todos os hóspedes da reserva na FNRH.
export async function enviaCheckout(reservaIdFnrh) {
  const cfg = fnrhConfig();
  if (!cfg.ativo || !reservaIdFnrh) return null;
  await chama(cfg, "POST", `/reservas/${encodeURIComponent(reservaIdFnrh)}/checkout`, new Date().toISOString(), true);
  return { checkout_em: new Date().toISOString() };
}
