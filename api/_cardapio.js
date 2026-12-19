// Cardápio oficial do Restaurante Maré (dez/2026). Na descrição, "Escolha: a | b" vira a lista de sabores no site.
// [tipo, grupo, nome, descrição, preço, ordem]
const VERSAO_CARDAPIO = "2026-12";
const CARDAPIO = [
  [
    "restaurante",
    "Petiscos",
    "Batata ou aipim",
    "Com manteiga de garrafa. Escolha: Batata frita | Batata cozida | Aipim frito | Aipim cozido",
    49,
    1,
  ],
  [
    "restaurante",
    "Petiscos",
    "Carne de sol com aipim ou batata frita",
    "400 g de cada. Escolha: Com aipim frito | Com batata frita",
    100,
    2,
  ],
  ["restaurante", "Petiscos", "Filé mignon acebolado", "500 g", 130, 3],
  [
    "restaurante",
    "Petiscos",
    "Filé mignon com fritas ou aipim",
    "400 g + 400 g. Escolha: Com fritas | Com aipim",
    130,
    4,
  ],
  ["restaurante", "Petiscos", "Iscas de peixe empanadas", "400 g", 100, 5],
  ["restaurante", "Petiscos", "Polvo ao vinagrete", "", 180, 6],
  ["restaurante", "Petiscos", "Ceviche de peixe", "", 100, 7],
  ["restaurante", "Petiscos", "Steak tartare", "Com salada, fritas e torradas", 120, 8],
  ["restaurante", "Petiscos", "Camarão maluco", "Camarão médio", 160, 9],
  ["restaurante", "Petiscos", "Porção de salgados", "", 60, 10],
  [
    "restaurante",
    "Petiscos",
    "Combo de carnes",
    "Filé mignon, carne de sol, aipim, fritas, vinagrete e torradas",
    240,
    11,
  ],
  [
    "restaurante",
    "Petiscos",
    "Combo do mar",
    "Camarão maluco, iscas de peixe, batata ou aipim, ceviche, sunomono e torradas",
    340,
    12,
  ],
  [
    "restaurante",
    "Risotos",
    "Risoto",
    "Escolha: Filé mignon | Camarão | Bacon | Frango com bacon | Alho-poró | Moranga com carne de sol | Shiitake",
    90,
    13,
  ],
  ["restaurante", "Risotos", "Risoto de polvo", "", 120, 14],
  [
    "restaurante",
    "Pratos individuais",
    "Prato feito",
    "Acompanha arroz, fritas e saladas. Escolha: Filé mignon | Peixe empanado | Frango",
    68,
    15,
  ],
  ["restaurante", "Pratos individuais", "Strogonoff", "Escolha: Filé mignon | Frango | Camarão pequeno", 68, 16],
  ["restaurante", "Pratos individuais", "Prato infantil", "", 40, 17],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Paella de frutos do mar", "Receita original", 280, 18],
  [
    "restaurante",
    "Frutos do mar, peixes e carnes (2 pessoas)",
    "Filé mignon ao molho",
    "Com arroz e fritas. Escolha: Molho madeira | Molho gorgonzola",
    280,
    19,
  ],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Arroz de polvo", "Com salada simples", 200, 20],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Moqueca de peixe", "", 190, 21],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Moqueca de peixe com camarão pequeno", "", 240, 22],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Moqueca de peixe com camarão grande", "", 280, 23],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Moqueca de camarão grande", "", 350, 24],
  [
    "restaurante",
    "Frutos do mar, peixes e carnes (2 pessoas)",
    "Moqueca vegetariana",
    "Banana-da-terra e alho-poró, com arroz e pirão",
    170,
    25,
  ],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Filé de peixe com batatas e alcaparras", "", 190, 26],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Filé de peixe à parmegiana mediterrânea", "", 190, 27],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Camarão na moranga, camarão pequeno", "", 190, 28],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Camarão na moranga, camarão grande", "", 280, 29],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Bobó de camarão pequeno", "", 180, 30],
  ["restaurante", "Frutos do mar, peixes e carnes (2 pessoas)", "Bobó de camarão grande", "", 280, 31],
  ["restaurante", "Massas", "Spaghetti de frutos do mar", "", 95, 32],
  [
    "restaurante",
    "Massas",
    "Spaghetti ao sugo, bolonhesa, frango ou camarão",
    "Escolha: Ao sugo | Bolonhesa | Frango | Camarão pequeno",
    52,
    33,
  ],
  [
    "restaurante",
    "Massas",
    "Spaghetti de filé mignon, alfredo ou shiitake",
    "Escolha: Filé mignon | Alfredo | Shiitake",
    65,
    34,
  ],
  ["restaurante", "Massas", "Spaghetti alla carbonara", "", 58, 35],
  ["restaurante", "Caldos e acompanhamentos", "Caldo", "Escolha: Feijão | Verde | Aipim | Legumes", 40, 36],
  ["restaurante", "Caldos e acompanhamentos", "Salada completa", "", 48, 37],
  ["restaurante", "Caldos e acompanhamentos", "Babaganoush com torradas", "", 38, 38],
  ["restaurante", "Caldos e acompanhamentos", "Guarnição", "Arroz, feijão e salada", 20, 39],
  ["restaurante", "Caldos e acompanhamentos", "Omelete de 3 ovos", "Queijo, presunto, tomate, cebola e ervas", 39, 40],
  ["bar", "Sucos e bebidas", "Suco de frutas", "Jarra de 500 ml. Consulte as opções", 20, 41],
  ["bar", "Sucos e bebidas", "Limonada suíça com leite condensado", "400 ml", 18, 42],
  ["bar", "Sucos e bebidas", "Refrigerante", "Consulte as opções", 8, 43],
  ["bar", "Sucos e bebidas", "Água", "Escolha: Sem gás | Com gás", 5, 44],
  ["bar", "Sucos e bebidas", "Água de coco", "", 18, 45],
  ["bar", "Cervejas", "Cerveja long neck", "Consulte as opções", 16, 46],
  ["bar", "Cervejas", "Cerveja Original", "600 ml", 22, 47],
  ["bar", "Cervejas", "Heineken", "600 ml", 25, 48],
  ["bar", "Drinks", "Caipirinha", "", 35, 49],
  ["bar", "Drinks", "Caipvodca com frutas", "Consulte as frutas", 45, 50],
  ["bar", "Drinks", "Caipcoco", "Leite condensado, coco, duas doses de vodca e sorvete de coco", 60, 51],
  ["bar", "Drinks", "Gin tônica", "", 25, 52],
  ["bar", "Destilados", "Whisky", "Escolha: Red Label | Ballantine's 12 anos", 28, 53],
  ["bar", "Destilados", "Vodca Smirnoff ou Orloff", "Escolha: Smirnoff | Orloff", 20, 54],
  ["bar", "Destilados", "Vodca Absolut", "", 25, 55],
  ["bar", "Destilados", "Cachaça 51", "", 10, 56],
  ["bar", "Destilados", "Cachaça Ypióca", "", 12, 57],
  ["bar", "Destilados", "Cachaça Seleta", "", 20, 58],
  ["bar", "Destilados", "Balde pequeno de gelo", "", 25, 59],
];

// Nomes dos itens de exemplo do protótipo: saem do cardápio (ficam inativos, o histórico de lançamentos continua).
const ANTIGOS = [
  "Paella de frutos do mar",
  "Moqueca de peixe",
  "Arroz de polvo",
  "Risoto de camarão",
  "Isca de peixe",
  "Camarão alho e óleo",
  "Batata frita",
  "Água mineral",
  "Refrigerante lata",
  "Suco natural",
  "Água de coco",
  "Cerveja long neck",
  "Cerveja 600 ml",
  "Caipirinha",
  "Caipiroska de frutas",
];
let feito = null;
// Troca o cardápio de exemplo pelo oficial uma única vez (marca a versão em config.cardapio_versao).
// Ajustes pontuais pedidos depois (só mexe na descrição destes itens, sem tocar em preços editados na gestão).
const AJUSTE = "2026-12-12-bebidas";
const AJUSTES = [
  ["Sucos e bebidas", "Suco de frutas", "Jarra de 500 ml. Consulte as opções"],
  ["Sucos e bebidas", "Refrigerante", "Consulte as opções"],
  ["Sucos e bebidas", "Água", "Escolha: Sem gás | Com gás"],
  ["Drinks", "Caipvodca com frutas", "Consulte as frutas"],
];
async function ajustes(q) {
  const v = await q(`select valor from config where chave = 'cardapio_ajuste'`);
  if (v[0] && v[0].valor === AJUSTE) return;
  for (const [grupo, nome, descricao] of AJUSTES)
    await q(`update produtos set descricao = $3 where tipo = 'bar' and grupo = $1 and nome = $2`, [
      grupo,
      nome,
      descricao,
    ]);
  await q(
    `insert into config(chave, valor) values ('cardapio_ajuste', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
    [JSON.stringify(AJUSTE)],
  );
}
export function garanteCardapio(q) {
  if (globalThis.__TEST_DB) return Promise.resolve();
  if (!feito)
    feito = (async () => {
      await ajustes(q);
      const v = await q(`select valor from config where chave = 'cardapio_versao'`);
      if (v[0] && v[0].valor === VERSAO_CARDAPIO) return;
      await q(
        `update produtos set ativo = false, no_cardapio = false where tipo in ('restaurante','bar') and nome = any($1::text[])`,
        [ANTIGOS],
      );
      for (const [tipo, grupo, nome, descricao, preco, ordem] of CARDAPIO) {
        const ja = await q(`select id from produtos where tipo = $1 and nome = $2 and grupo = $3 limit 1`, [
          tipo,
          nome,
          grupo,
        ]);
        if (ja.length)
          await q(
            `update produtos set descricao = $2, preco = $3, ordem = $4, ativo = true, no_cardapio = true where id = $1`,
            [ja[0].id, descricao, preco, ordem],
          );
        else
          await q(`insert into produtos(tipo, grupo, nome, descricao, preco, ordem) values ($1,$2,$3,$4,$5,$6)`, [
            tipo,
            grupo,
            nome,
            descricao,
            preco,
            ordem,
          ]);
      }
      await q(
        `insert into config(chave, valor) values ('cardapio_versao', $1::jsonb) on conflict (chave) do update set valor = excluded.valor, atualizado_em = now()`,
        [JSON.stringify(VERSAO_CARDAPIO)],
      );
    })().catch((e) => {
      feito = null;
      console.error("cardapio:", e.message);
    });
  return feito;
}
