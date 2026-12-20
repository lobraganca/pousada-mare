// Quartos e tipos iguais ao sistema antigo da pousada (dez/2026).
// Roda uma vez só no banco (marca 'quartos_v2' em config). Mantém os ids dos quartos que já existem,
// então reservas, limpeza e histórico continuam ligados.
export const QUARTOS_V2 = `
do $$
declare
  cats jsonb := '[
    ["dupla-vista-mar","Suíte Vista Mar","Varanda com rede de frente para o mar","Suíte com varanda e rede de frente para o mar, ar-condicionado split, frigobar e banheiro privativo. Térreo ou piso superior.",3,true,1,"[\\"Vista para o mar\\",\\"Varanda com rede\\",\\"Ar-condicionado\\",\\"Frigobar\\"]"],
    ["varanda-acessivel","Suíte Varanda Reservada","Varanda reservada, até 4 pessoas","Suíte com varanda reservada, ar-condicionado split e frigobar. A Suíte 1, no térreo, é adaptada para pessoas com deficiência.",4,true,2,"[\\"Varanda reservada\\",\\"Ar-condicionado\\",\\"Frigobar\\",\\"Opção acessível\\"]"],
    ["panoramica","Suíte Panorâmica","Varanda telada e ampla, até 4 pessoas","No piso superior, com varanda telada e mais ampla: indicada para famílias com bebês e pets.",4,true,3,"[\\"Varanda telada\\",\\"Piso superior\\",\\"Ar-condicionado\\",\\"Frigobar\\"]"],
    ["vista-piscina","Suíte Vista Piscina","Vista para a piscina, até 3 pessoas","Suíte com vista para a piscina, ar-condicionado split, frigobar e banheiro privativo.",3,true,4,"[\\"Vista para a piscina\\",\\"Ar-condicionado\\",\\"Frigobar\\"]"],
    ["tripla","Suíte Tripla","3 camas de solteiro, vista piscina","Suíte com três camas de solteiro, vista para a piscina, ar-condicionado split e frigobar.",3,true,5,"[\\"3 camas de solteiro\\",\\"Vista para a piscina\\",\\"Ar-condicionado\\"]"],
    ["economica","Suíte Econômica · Sem varanda","Sem varanda, até 4 pessoas","Suíte arejada com janelas, ar-condicionado split e frigobar. Ótimo custo-benefício. Não possui varanda.",4,true,6,"[\\"Sem varanda\\",\\"Ar-condicionado\\",\\"Frigobar\\"]"],
    ["quadrupla-conjugada","Quarto conjugado (anexo)","Anexo que se junta à suíte do lado","Quarto anexo entre duas suítes. Junto com a suíte vira a Suíte Conjugada, para famílias.",2,false,7,"[\\"Anexo\\",\\"Conjuga com a suíte\\"]"],
    ["chale","Chalé Maré","Chalé da pousada","Chalé da Pousada Maré.",4,false,8,"[]"]
  ]';
  qs jsonb := '[
    ["Chalé Maré","chale"],["Suíte 1 (c/ acessibilidade)","varanda-acessivel"],["Q. Conjugado 1/2","quadrupla-conjugada"],
    ["Suíte 2","dupla-vista-mar"],["Suíte 3","tripla"],["Q. Conjugado 3/4","quadrupla-conjugada"],
    ["Suíte 4","dupla-vista-mar"],["Suíte 5","varanda-acessivel"],["Q. Conjugado 5/6","quadrupla-conjugada"],
    ["Suíte 6","dupla-vista-mar"],["Suíte 7","vista-piscina"],["Q. Conjugado 7/8","quadrupla-conjugada"],
    ["Suíte 8","dupla-vista-mar"],["Suíte 9","panoramica"],["Suíte 10","vista-piscina"],
    ["Quarto 11 (econômico)","economica"],["Quarto 12 (econômico)","economica"]
  ]';
  tar jsonb := '[
    ["dupla-vista-mar",2,680],["dupla-vista-mar",3,800],
    ["varanda-acessivel",2,590],["varanda-acessivel",3,710],["varanda-acessivel",4,830],
    ["panoramica",2,650],["panoramica",3,770],["panoramica",4,890],
    ["vista-piscina",2,620],["vista-piscina",3,740],
    ["tripla",2,800],["tripla",3,800],
    ["economica",2,550],["economica",3,670],["economica",4,790]
  ]';
  c jsonb; x jsonb; i int := 0; ids int[]; n int;
begin
  if exists (select 1 from config where chave = 'quartos_v2') then return; end if;
  for c in select * from jsonb_array_elements(cats) loop
    insert into categorias (slug, nome, resumo, descricao, capacidade, no_site, ordem, caracteristicas)
    values (c->>0, c->>1, c->>2, c->>3, (c->>4)::int, (c->>5)::boolean, (c->>6)::int, (c->>7)::jsonb)
    on conflict (slug) do update set nome = excluded.nome, resumo = excluded.resumo, descricao = excluded.descricao,
      capacidade = excluded.capacidade, no_site = excluded.no_site, ordem = excluded.ordem, caracteristicas = excluded.caracteristicas;
  end loop;
  delete from tarifas where categoria_id in (select id from categorias where slug in (select jsonb_array_elements(cats)->>0));
  for x in select * from jsonb_array_elements(tar) loop
    insert into tarifas (categoria_id, pessoas, valor) select id, (x->>1)::int, (x->>2)::numeric from categorias where slug = x->>0;
  end loop;
  select array_agg(id order by id) into ids from quartos;
  update quartos set nome = 'tmp-' || id;
  n := jsonb_array_length(qs);
  for x in select * from jsonb_array_elements(qs) loop
    i := i + 1;
    if ids is not null and i <= array_length(ids, 1) then
      update quartos set nome = x->>0, ordem = i, ativo = true,
        categoria_id = (select id from categorias where slug = x->>1) where id = ids[i];
    else
      insert into quartos (nome, categoria_id, ordem, ativo) values (x->>0, (select id from categorias where slug = x->>1), i, true);
    end if;
  end loop;
  if ids is not null and array_length(ids, 1) > n then
    update quartos set ativo = false, nome = 'Desativado ' || id where id = any(ids[n + 1:]);
  end if;
  -- quem limpa: refaz a divisão combinada pelos números (Marília 5–9 e 11, Jeizy 1–4, 10, 12 e chalé); o anexo vai com a suíte do número dele
  update config set valor = (
    select coalesce(jsonb_agg(
      case when e->>'nome' ~* '^mar[ií]lia' then jsonb_set(e, '{quartos}', (select coalesce(jsonb_agg(id order by ordem), '[]') from quartos
             where ativo and substring(nome from '[0-9]+')::int in (5,6,7,8,9,11)))
           when e->>'nome' ~* '^jeizy' then jsonb_set(e, '{quartos}', (select coalesce(jsonb_agg(id order by ordem), '[]') from quartos
             where ativo and (substring(nome from '[0-9]+')::int in (1,2,3,4,10,12) or nome ~* 'chal')))
           else jsonb_set(e, '{quartos}', '[]') end), '[]')
    from jsonb_array_elements(valor) e)
  where chave = 'limpeza_equipes' and jsonb_typeof(valor) = 'array';
  delete from config where chave = 'limpeza_transf';
  insert into config (chave, valor) values ('quartos_v2', to_jsonb(now()::text));
end $$`;

// Legenda de cada quarto, igual ao sistema antigo (só preenche onde ainda está vazio)
export const QUARTOS_CODIGOS = `
update quartos q set codigo = v.c from (values
  ('Chalé Maré','CHALE'),('Suíte 1 (c/ acessibilidade)','QTVR'),('Q. Conjugado 1/2','ANEXO'),('Suíte 2','DTFM'),
  ('Suíte 3','TTVP'),('Q. Conjugado 3/4','ANEXO'),('Suíte 4','CTFM'),('Suíte 5','QSVR'),('Q. Conjugado 5/6','ANEXO'),
  ('Suíte 6','DSFM'),('Suíte 7','DSVP'),('Q. Conjugado 7/8','ANEXO'),('Suíte 8','CSFM'),('Suíte 9','QSPANO'),
  ('Suíte 10','QSVP'),('Quarto 11 (econômico)','QSSV'),('Quarto 12 (econômico)','DSSV')
) v(n, c) where q.nome = v.n and q.codigo = ''`;
