(function () {
  "use strict";
  /* =================== Utilidades =================== */
  var $ = function (s, el) {
      return (el || document).querySelector(s);
    },
    $$ = function (s, el) {
      return Array.prototype.slice.call((el || document).querySelectorAll(s));
    };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var brl = function (v) {
    return (Number(v) || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: Number(v) % 1 ? 2 : 0,
    });
  };
  var hojeStr = function () {
    return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  };
  var add = function (s, n) {
    var d = new Date(s + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  var dias = function (a, b) {
    return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
  };
  var fd = function (s, o) {
    if (!s) return "";
    var d = new Date(String(s).slice(0, 10) + "T12:00:00Z");
    return d.toLocaleDateString("pt-BR", Object.assign({ day: "2-digit", month: "2-digit", timeZone: "UTC" }, o || {}));
  };
  var fdw = function (s) {
    return fd(s, { weekday: "short" });
  };
  var fdt = function (s) {
    if (!s) return "";
    var d = new Date(s);
    return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  };
  var wa = function (tel, msg) {
    tel = String(tel || "").replace(/\D/g, "");
    if (tel.length <= 11) tel = "55" + tel;
    return "https://wa.me/" + tel + (msg ? "?text=" + encodeURIComponent(msg) : "");
  };
  function ftel(t) {
    var d = String(t || "").replace(/\D/g, "");
    if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2);
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return esc(t);
  }
  var ORIG = {
    site: "Site",
    whatsapp: "WhatsApp",
    booking: "Booking",
    telefone: "Telefone",
    balcao: "Balcão",
    outro: "Outro",
  };
  var STAT = {
    pre: "Pré-reserva",
    confirmada: "Confirmada",
    hospedada: "Hospedada",
    finalizada: "Finalizada",
    cancelada: "Cancelada",
    no_show: "No-show",
  };
  var PAPEL = { dono: "Dono", recepcao: "Recepção", equipe: "Equipe" };
  var ICON = {
    hoje: '<path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>',
    mapa: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
    reservas: '<path d="M8 3v3M16 3v3"/><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 14h3M8 17h6"/>',
    leads: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12Z"/><path d="M9 11h6M9 14h4"/>',
    consumo: '<path d="M5 3h14l-1.5 9a5.5 5.5 0 0 1-11 0Z"/><path d="M12 17v4M8 21h8"/>',
    tarefas: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 12 2.5 2.5L16 9"/>',
    relatorios: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    caixa: '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10.5h19M7 15h3M16.5 15h1"/><path d="M6 6l9-3 1.2 3"/>',
    ajustes:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/>',
    duvidas: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.6"/><path d="M12 17h.01"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    wa: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12Z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    l: '<path d="m15 18-6-6 6-6"/>',
    r: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
  };
  ICON.equipe = '<path d="M14 3 9 13"/><path d="M5.5 14h9l1.5 7H4l1.5-7Z"/><path d="M8 17v4M12 17v4"/>';
  ICON.site = '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 14l3-3 3 2 4-5M8 21h8"/>';
  ICON.dl = '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>';
  ICON.contatos =
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.7.8 2.7 2.6 3 5.2"/>';
  // nome curto do quarto para etiquetas pequenas: "1", "C 1/2", "Chalé", "11"
  function qCurto(n) {
    n = String(n || "");
    var c = n.match(/conjugad\w*\s*(\d+\s*\/\s*\d+)/i),
      m = n.match(/\d+/);
    if (c) return "C " + c[1].replace(/\s/g, "");
    if (/chal/i.test(n)) return "Chalé";
    return m ? String(+m[0]) : n;
  }
  var ic = function (n, s) {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" width="' +
      (s || 18) +
      '" height="' +
      (s || 18) +
      '" aria-hidden="true">' +
      ICON[n] +
      "</svg>"
    );
  };
  function toast(m, err) {
    var t = $("#toast");
    t.textContent = m;
    t.className = "toast on" + (err ? " err" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(
      function () {
        t.className = "toast" + (err ? " err" : "");
      },
      err ? 5200 : 2600,
    );
  }
  var stTag = function (s) {
    return '<span class="tag st-' + s + '">' + STAT[s] + "</span>";
  };
  var orTag = function (o) {
    return (
      '<span class="tag" style="background:#fff;border:1px solid var(--linha);color:var(--txt)"><i style="color:var(--o-' +
      o +
      ')"></i>' +
      ORIG[o] +
      "</span>"
    );
  };

  /* =================== API (servidor real ou demonstração) =================== */
  var DEMO = false;
  function api(path, body) {
    if (DEMO) {
      return new Promise(function (ok, no) {
        setTimeout(function () {
          try {
            ok(path === "/api/auth" ? MareDemo.auth(body) : MareDemo.g(body));
          } catch (e) {
            no(e);
          }
        }, 120);
      });
    }
    return fetch(path, {
      method: body ? "POST" : "GET",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Mare": "1" },
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (r) {
      return r
        .json()
        .catch(function () {
          return {};
        })
        .then(function (j) {
          if (!r.ok) {
            var e = new Error(j.erro || "Erro " + r.status);
            e.status = r.status;
            throw e;
          }
          return j;
        });
    });
  }
  var G0 = function (a, b) {
    return api("/api/g", Object.assign({ a: a }, b || {})).catch(function (e) {
      if (e.status === 401 && e.message === "sessao") {
        mostraLogin();
      }
      throw e;
    });
  };
  var CONF = {
    acompanhantes: ["Salvar hóspedes?", "A lista de hóspedes desta reserva será atualizada.", "Salvar"],
    reserva_salvar: ["Salvar reserva?", "Os dados da reserva serão gravados.", "Salvar"],
    reserva_status: ["Mudar a situação da reserva?", "A reserva passa para a nova situação.", "Confirmar"],
    mover: ["Mover reserva?", "A reserva muda de quarto ou de datas.", "Mover"],
    lancar: ["Lançar na conta?", "Os itens do pedido entram na conta do hóspede.", "Lançar"],
    lancamento_cancelar: ["Cancelar este item?", "O item sai da conta do hóspede.", "Cancelar item", "danger"],
    pagamento_add: ["Registrar pagamento?", "O valor entra no financeiro da reserva.", "Registrar"],
    pagamento_del: ["Apagar pagamento?", "O valor sai do financeiro da reserva.", "Apagar", "danger"],
    bloqueio_criar: ["Bloquear quarto?", "O quarto fica indisponível nessas datas.", "Bloquear"],
    bloqueio_remover: ["Liberar quarto?", "O bloqueio será removido.", "Liberar"],
    lead_status: ["Atualizar pré-reserva?", "A situação da pré-reserva será alterada.", "Confirmar"],
    lead_del: ["Apagar pré-reserva?", "Ela sai da lista e não volta.", "Apagar", "danger"],
    tarefa_salvar: ["Salvar tarefa?", "A tarefa será gravada para a equipe.", "Salvar"],
    tarefa_status: ["Atualizar tarefa?", "A tarefa muda de situação.", "Confirmar"],
    tarefa_del: ["Apagar tarefa?", "Ela sai da lista e não volta.", "Apagar", "danger"],
    produto_salvar: ["Salvar item do cardápio?", "Nome e preço serão atualizados.", "Salvar"],
    quarto_salvar: ["Salvar quarto?", "As mudanças aparecem no mapa.", "Salvar"],
    categoria_salvar: ["Salvar suíte?", "As mudanças aparecem no site.", "Salvar"],
    config_salvar: ["Salvar ajustes do site?", "As mudanças aparecem no site.", "Salvar"],
    tarifas_salvar: ["Salvar preços?", "Os novos valores passam a valer no site e nas reservas.", "Salvar"],
    temporada_salvar: ["Salvar temporada?", "O ajuste de preço passa a valer nessas datas.", "Salvar"],
    temporada_del: ["Apagar temporada?", "O ajuste de preço deixa de valer.", "Apagar", "danger"],
    fechamento_salvar: ["Fechar datas no site?", "O site deixa de aceitar pré-reservas nessas datas.", "Fechar datas"],
    fechamento_del: ["Reabrir datas?", "O site volta a aceitar pré-reservas nessas datas.", "Reabrir"],
    usuario_salvar: ["Salvar usuário?", "O acesso da pessoa será atualizado.", "Salvar"],
    equipe_transferir: ["Transferir a limpeza?", "A suíte passa para a outra pessoa nesses dias. O link dela já mostra.", "Transferir"],
    equipe_transf_del: ["Desfazer a transferência?", "A suíte volta para quem cuidava dela.", "Desfazer"],
    video_salvar: ["Salvar vídeo?", "O vídeo aparece no site.", "Salvar"],
    video_del: ["Apagar vídeo?", "Ele sai do site.", "Apagar", "danger"],
    faq_salvar: ["Publicar resposta?", "A pergunta e a resposta aparecem na Central de dúvidas do site.", "Publicar"],
    faq_termo: ["Ignorar esta busca?", "Ela sai da lista. Se voltarem a procurar, aparece de novo.", "Ignorar"],
  };
  var G = function (a, b) {
    var c = CONF[a];
    if (!c || Date.now() - (S._confOk || 0) < 2500) {
      S._confOk = 0;
      return G0(a, b);
    }
    return confirma(c[0], c[1], c[2], c[3]).then(function (ok) {
      if (!ok) {
        var e = new Error("Ação cancelada");
        e.cancelado = true;
        throw e;
      }
      S._confOk = 0;
      return G0(a, b);
    });
  };
  function tenta(p, okMsg) {
    return p
      .then(function (r) {
        if (okMsg) toast(okMsg);
        return r;
      })
      .catch(function (e) {
        if (!e || !e.cancelado) toast((e && e.message) || "Erro", true);
        throw e;
      });
  }

  /* =================== Estado =================== */
  var S = {
    u: null,
    boot: null,
    tab: "hoje",
    mapIni: hojeStr().slice(0, 8) + "01",
    mapDias: 31,
    mapDia: hojeStr(),
    mapBusca: "",
    mapFiltro: "todas",
  };
  var P = function () {
    return S.u ? S.u.papel : "";
  };
  var podeDR = function () {
    return P() === "dono" || P() === "recepcao";
  };
  var TABS = [
    ["hoje", "Hoje", "*"],
    ["mapa", "Mapa", "mapa"],
    ["reservas", "Reservas", "reservas"],
    ["leads", "Pré-reservas", "leads"],
    ["contatos", "Contatos", "contatos"],
    ["espera", "Lista de espera", "leads"],
    ["site", "Visitas do site", "relatorios"],
    ["consumo", "Bar & consumo", "consumo"],
    ["tarefas", "Tarefas", "tarefas"],
    ["equipe", "Limpeza e café", "tarefas"],
    ["escala", "Escala e folgas", "*"],
    ["relatorios", "Relatórios", "relatorios"],
    ["caixa", "Caixa", "caixa"],
    ["duvidas", "Dúvidas do site", "duvidas"],
    ["ajustes", "Ajustes", "ajustes"],
  ];
  var AREAS = [
    ["mapa", "Mapa de quartos", "ver o mapa, mover reservas e bloquear quartos"],
    ["reservas", "Reservas", "criar, editar, check-in e check-out"],
    ["leads", "Pré-reservas do site", "pedidos que chegam pelo site"],
    ["contatos", "Contatos de clientes", "nome e WhatsApp de quem pediu reserva, mesa ou casamento pelo site"],
    ["consumo", "Bar: lançar pedidos", "lançar o que o hóspede pediu"],
    ["pagamentos", "Valores e pagamentos", "ver contas, receber pagamentos, cancelar lançamentos"],
    ["tarefas", "Tarefas", "ver e concluir as próprias tarefas"],
    ["tarefas_gerir", "Distribuir tarefas", "criar tarefas para a equipe e ver as de todos"],
    ["relatorios", "Relatórios", "faturamento e ocupação"],
    ["caixa", "Caixa", "entradas, saídas e saldo do dinheiro da pousada"],
    ["ajustes", "Ajustes", "preços, temporadas, site, quartos e cardápio"],
    ["duvidas", "Dúvidas do site", "ver o que procuram no site e cadastrar respostas"],
  ];
  var AREAS_PADRAO = {
    recepcao: ["mapa", "reservas", "leads", "contatos", "consumo", "pagamentos", "tarefas", "tarefas_gerir"],
    equipe: ["consumo", "tarefas"],
  };
  function minhasAreas() {
    var u = (S.boot && S.boot.usuario) || S.u || {};
    if (u.papel === "dono")
      return AREAS.map(function (a) {
        return a[0];
      });
    return u.areas && u.areas.length ? u.areas : AREAS_PADRAO[u.papel] || [];
  }
  function pode(a) {
    return P() === "dono" || minhasAreas().indexOf(a) >= 0;
  }
  function permitido(r) {
    return r === "*" || (r === "tarefas" ? pode("tarefas") || pode("tarefas_gerir") : pode(r));
  }

  /* Menu enxuto: 5 grupos; cada grupo tem subabas no topo da tela */
  var GRUPOS = [
    ["hoje", "Hoje", ["hoje", "tarefas"]],
    ["reservas", "Reservas", ["mapa", "reservas", "leads", "espera", "contatos"]],
    ["equipe", "Equipe", ["equipe", "escala"]],
    ["consumo", "Bar", ["consumo"]],
    ["dinheiro", "Dinheiro", ["caixa", "relatorios"]],
    ["site", "Site", ["site", "duvidas"]],
    ["ajustes", "Ajustes", ["ajustes"]],
  ];

  var SUBN = {
    escala: "Escala",
    espera: "Lista de espera",
    hoje: "Painel do dia",
    tarefas: "Tarefas",
    equipe: "Limpeza e café",
    mapa: "Mapa",
    reservas: "Lista de reservas",
    leads: "Pedidos do site",
    contatos: "Clientes",
    site: "Visitas",
    consumo: "Bar",
    caixa: "Caixa",
    relatorios: "Relatórios",
    ajustes: "Ajustes",
    duvidas: "Dúvidas dos visitantes",
  };
  function tabOk(id) {
    var tt = TABS.filter(function (x) {
      return x[0] === id;
    })[0];
    return !!tt && permitido(tt[2]);
  }
  function grupoDe(id) {
    return GRUPOS.filter(function (g) {
      return g[2].indexOf(id) >= 0;
    })[0];
  }
  function membros(g) {
    return g[2].filter(tabOk);
  }
  function bdgDe(id) {
    return id === "espera" ? S.nEsp || 0 : id === "leads" ? S.nLeads || 0 : id === "tarefas" ? S.nTar || 0 : 0;
  }
  function navGrupos(lateral) {
    if (!S.ultSub) {
      try {
        S.ultSub = JSON.parse(localStorage.mareUlt || "{}") || {};
      } catch (e) {
        S.ultSub = {};
      }
    }
    var h = "";
    GRUPOS.forEach(function (g) {
      var ms = membros(g);
      if (!ms.length) return;
      var alvo = ms.indexOf(S.ultSub[g[0]]) >= 0 ? S.ultSub[g[0]] : ms[0],
        on = g[2].indexOf(S.tab) >= 0,
        n = ms.reduce(function (s, m) {
          return s + bdgDe(m);
        }, 0),
        icone = ic(g[0] === "dinheiro" ? "caixa" : g[0], 20);
      // barra lateral: cada seção mostra sempre todos os itens (sem abrir/fechar); um clique leva direto à tela
      if (lateral && ms.length > 1) {
        var ab = on || S.navAb === g[0];
        h +=
          '<div class="nv-g' +
          (on ? " on" : "") +
          (ab ? " ab" : "") +
          '" data-g="' +
          g[0] +
          '"><button class="nv nv-h' +
          (on ? " on" : "") +
          '" title="' +
          g[1] +
          '" data-tab="' +
          alvo +
          '">' +
          icone +
          "<span>" +
          g[1] +
          "</span>" +
          (n ? '<span class="bdg">' + n + "</span>" : "") +
          '<span class="nv-sv" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></span>' +
          '</button><div class="nv-sub">' +
          ms
            .map(function (m) {
              var k = bdgDe(m);
              return (
                '<button class="nvs' +
                (m === S.tab ? " on" : "") +
                '" data-tab="' +
                m +
                '"' +
                (m === S.tab ? ' aria-current="page"' : "") +
                "><span>" +
                SUBN[m] +
                "</span>" +
                (k ? '<span class="bdg">' + k + "</span>" : "") +
                "</button>"
              );
            })
            .join("") +
          "</div></div>";
        return;
      }
      h +=
        '<button class="nv' +
        (lateral ? " nv-1" : "") +
        (on ? " on" : "") +
        '" title="' +
        g[1] +
        '" data-tab="' +
        alvo +
        '"' +
        (on && lateral ? ' aria-current="page"' : "") +
        ">" +
        icone +
        "<span>" +
        g[1] +
        "</span>" +
        (n ? '<span class="bdg">' + n + "</span>" : "") +
        "</button>";
    });
    return h;
  }
  function navHtml() {
    return navGrupos(true);
  }
  function bnavHtml() {
    return navGrupos();
  }
  document.addEventListener("click", function (e) {
    var tg = e.target.closest("[data-rbtg]");
    if (tg) {
      var c = tg.closest(".rb-card");
      c.classList.toggle("fl-off");
      tg.textContent = c.classList.contains("fl-off") ? "Filtros" : "Fechar filtros";
    }
    if (e.target.closest("#bn-mais")) {
      document.getElementById("mais-sh").classList.add("on");
      document.getElementById("mais-ov").classList.add("on");
    }
  });
  function renderNav() {
    $("#navl").innerHTML = navHtml();
    $("#bnav").innerHTML = bnavHtml();
    $("#who").innerHTML = esc(S.u.nome) + ' · <span style="opacity:.7">' + PAPEL[S.u.papel] + "</span>";
    if ($("#who-i"))
      $("#who-i").textContent = String(S.u.nome || "?")
        .replace(/^(sr|sra|dr|dra)\.?\s+/i, "")
        .trim()
        .charAt(0)
        .toUpperCase();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]");
    if (b) {
      ir(b.dataset.tab);
    }
  });
  function ir(t) {
    var tt = TABS.filter(function (x) {
      return x[0] === t;
    })[0];
    if (tt && !permitido(tt[2])) {
      toast("Seu usuário não tem acesso a essa área.", true);
      return;
    }
    S.tab = t;
    var gg = grupoDe(t);
    if (gg) {
      S.ultSub = S.ultSub || {};
      S.ultSub[gg[0]] = t;
      try {
        localStorage.mareUlt = JSON.stringify(S.ultSub);
      } catch (e) {}
    }
    S.navAb = null;
    V.classList.add("troca");
    void V.offsetWidth;
    V.classList.remove("troca");
    try {
      history.replaceState(null, "", "#" + t);
    } catch (e) {}
    renderNav();
    window.scrollTo(0, 0);
    VIEWS[t]();
    if (t === "tarefas") avisoTarefas();
  }

  /* =================== Login / início =================== */
  function mostraLogin() {
    $("#app").classList.add("hide");
    $("#login").classList.remove("hide");
    setTimeout(function () {
      $("#lg-u").focus();
    }, 50);
  }
  $("#lgf").addEventListener("submit", function (e) {
    e.preventDefault();
    $("#lg-msg").textContent = "Entrando…";
    api("/api/auth", { acao: "login", login: $("#lg-u").value.trim(), senha: $("#lg-p").value })
      .then(function (r) {
        $("#lg-p").value = "";
        $("#lg-msg").textContent = "";
        inicia(r.usuario);
      })
      .catch(function (e) {
        if (e.status === 503 && !/pousadamarecumuru\.com\.br$/.test(location.hostname) && !DEMO) {
          var u = $("#lg-u").value.trim(),
            pw = $("#lg-p").value;
          var sc = document.createElement("script");
          sc.src = "/js/demo.js";
          sc.onload = function () {
            DEMO = true;
            api("/api/auth", { acao: "login", login: u, senha: pw })
              .then(function (r) {
                $("#lg-p").value = "";
                $("#lg-msg").textContent = "";
                inicia(r.usuario);
              })
              .catch(function (x) {
                $("#lg-msg").innerHTML = "Demonstração: entre com <b>dono</b>, <b>brenda</b> ou <b>jaci</b> e a senha <b>mare2026</b>.";
              });
          };
          document.head.appendChild(sc);
          return;
        }
        $("#lg-msg").textContent = e.message;
      });
  });
  $("#sair").onclick = function () {
    api("/api/auth", { acao: "logout" }).finally(function () {
      S.u = null;
      mostraLogin();
    });
  };
  $("#demo-reset").onclick = function () {
    confirma("Recomeçar a demonstração?", "Tudo o que foi feito aqui é apagado e os dados de exemplo voltam.", "Recomeçar", "danger").then(
      function (v) {
        if (v) {
          MareDemo.reset();
          location.reload();
        }
      },
    );
  };
  function modoGarcom() {
    return S.u && S.u.papel === "equipe" && minhasAreas().join() === "consumo";
  }
  function inicia(u) {
    S.u = u;
    G("boot").then(function (b) {
      S.boot = b;
      document.body.classList.toggle("modo-garcom", modoGarcom());
      if (modoGarcom()) location.hash = "consumo";
      $("#login").classList.add("hide");
      $("#app").classList.remove("hide");
      $("#demo-bar").classList.toggle("hide", !DEMO);
      var h = (location.hash || "").slice(1);
      var t = TABS.filter(function (x) {
        return x[0] === h && permitido(x[2]);
      })[0];
      S.tab = t ? h : "hoje";
      renderNav();
      VIEWS[S.tab]();
      contaLeads();
      avisoTarefas();
      avisoNovas();
    });
  }
  /* ---- aviso de tarefas novas para a equipe ---- */
  function avisoTarefas() {
    if (!S.u || !permitido("tarefas")) return;
    clearTimeout(S._tkT);
    S._tkT = setTimeout(avisoTarefas, 60000);
    G("tarefas", { status: "pendentes" })
      .then(function (r) {
        var meu = function (t) {
          return pode("tarefas_gerir") ? !t.responsavel_id || t.responsavel_id === S.u.id : true;
        };
        var ls = r.itens.filter(meu),
          k = "mareTkV_" + S.u.id,
          vis = [];
        try {
          vis = JSON.parse(localStorage[k] || "[]");
        } catch (e) {}
        var n = r.itens.filter(function (t) {
          return t.responsavel_id === S.u.id || !t.responsavel_id;
        }).length;
        if (n !== S.nTar) {
          S.nTar = n;
          renderNav();
        }
        var novas = ls.filter(function (t) {
          return vis.indexOf(t.id) < 0 && t.criado_por !== S.u.id;
        });
        if (novas.length && S.tab === "tarefas") {
          try {
            localStorage[k] = JSON.stringify(
              vis
                .concat(
                  novas.map(function (t) {
                    return t.id;
                  }),
                )
                .slice(-400),
            );
          } catch (e) {}
          novas = [];
        }
        if (!novas.length) {
          var b0 = $("#tk-av");
          if (b0) b0.remove();
          return;
        }
        var marca = function () {
          try {
            localStorage[k] = JSON.stringify(
              vis
                .concat(
                  novas.map(function (t) {
                    return t.id;
                  }),
                )
                .slice(-400),
            );
          } catch (e) {}
          var b = $("#tk-av");
          if (b) {
            b.classList.remove("on");
            setTimeout(function () {
              b.remove();
            }, 300);
          }
        };
        var ja = $("#tk-av");
        if (ja && ja.dataset.n === String(novas.length)) return;
        if (ja) ja.remove();
        var hj = hojeStr();
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div class="tk-av" id="tk-av" role="alert" data-n="' +
            novas.length +
            '"><div class="tk-h"><span class="tk-i">' +
            ic("tarefas", 20) +
            "</span><div><b>" +
            (novas.length === 1 ? "Nova tarefa para você" : novas.length + " tarefas novas para você") +
            "</b><small>" +
            (novas.length === 1 ? "Cadastrada" : "Cadastradas") +
            " na gestão. Toque em Ver tarefas.</small></div></div><ul>" +
            novas
              .slice(0, 3)
              .map(function (t) {
                return (
                  "<li><b>" +
                  esc(t.titulo) +
                  "</b><small>" +
                  (t.prioridade === "alta" ? '<span class="tk-alta">urgente</span> · ' : "") +
                  (t.prazo < hj
                    ? "atrasada"
                    : t.prazo === hj
                      ? "para hoje"
                      : "até " + fd(t.prazo, { weekday: "short", day: "2-digit", month: "2-digit" })) +
                  (t.quarto ? " · " + esc(t.quarto) : "") +
                  "</small></li>"
                );
              })
              .join("") +
            (novas.length > 3 ? '<li class="tiny muted">e mais ' + (novas.length - 3) + "…</li>" : "") +
            '</ul><div class="tk-a">' +
            ("Notification" in window && Notification.permission === "default"
              ? '<button type="button" class="btn ghost sm" id="tk-nt">Avisar também no celular</button>'
              : "") +
            '<button type="button" class="btn sec sm" id="tk-ok">Ok, vi</button><button type="button" class="btn agua sm" id="tk-ver">Ver tarefas</button></div></div>',
        );
        var b = $("#tk-av");
        requestAnimationFrame(function () {
          b.classList.add("on");
        });
        try {
          if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        } catch (e) {}
        try {
          if (document.hidden && "Notification" in window && Notification.permission === "granted")
            new Notification("Pousada Maré · " + (novas.length === 1 ? "Nova tarefa" : novas.length + " tarefas novas"), {
              body: novas
                .slice(0, 3)
                .map(function (t) {
                  return t.titulo;
                })
                .join(" · "),
              tag: "mare-tarefas",
            });
        } catch (e) {}
        $("#tk-ok").onclick = marca;
        $("#tk-ver").onclick = function () {
          marca();
          ir("tarefas");
        };
        if ($("#tk-nt"))
          $("#tk-nt").onclick = function () {
            try {
              Notification.requestPermission().then(function () {
                var x = $("#tk-nt");
                if (x) x.remove();
              });
            } catch (e) {}
          };
      })
      .catch(function () {});
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && S.u && S.boot) {
      avisoTarefas();
      avisoNovas();
    }
  });
  /* ---------- Avisos no aparelho (Web Push): chegam mesmo com a gestão fechada ---------- */
  if ("serviceWorker" in navigator) {
    try {
      navigator.serviceWorker.register("/gestao-sw.js").catch(function () {});
      navigator.serviceWorker.addEventListener("message", function (e) {
        var u = e.data && e.data.url;
        if (u && u.indexOf("#") >= 0) {
          var t = u.split("#")[1];
          if (VIEWS[t] && S.u) ir(t);
        }
      });
    } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-avisos]")) painelAvisos();
  });
  function b64u(s) {
    var p = "=".repeat((4 - (s.length % 4)) % 4),
      b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")),
      a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function painelAvisos() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent),
      app = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    var pode = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    var cab =
      '<h3>Avisos no celular</h3><p class="tiny muted" style="margin:-6px 0 12px">Chegam como as notificações do WhatsApp, mesmo com a gestão fechada. Cada aparelho escolhe o que quer receber.</p>';
    if (DEMO) {
      modal(
        cab +
          '<div class="av-box">No modo demonstração os avisos aparecem só aqui na tela. Os avisos no celular começam a funcionar assim que o banco de dados da pousada for ligado.</div><div class="acts"><button class="btn agua" id="av-x">Entendi</button></div>',
      );
      $("#av-x").onclick = fechaModal;
      return;
    }
    if (ios && !app) {
      modal(
        cab +
          '<div class="av-box"><b>No iPhone, primeiro coloque a gestão na tela de início:</b><ol><li>Toque em <b>Compartilhar</b> (o quadrado com a seta) no Safari.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra a gestão pelo novo ícone e toque em Avisos de novo.</li></ol><span class="tiny muted">A Apple só libera avisos para sites instalados assim (iOS 16.4 ou mais novo).</span></div><div class="acts"><button class="btn agua" id="av-x">Entendi</button></div>',
      );
      $("#av-x").onclick = fechaModal;
      return;
    }
    if (!pode) {
      modal(
        cab +
          '<div class="av-box">Este navegador não aceita avisos. No celular, use o Chrome (Android) ou o Safari com a gestão na tela de início (iPhone).</div><div class="acts"><button class="btn agua" id="av-x">Fechar</button></div>',
      );
      $("#av-x").onclick = fechaModal;
      return;
    }
    modal(cab + '<div id="av-c"><div class="empty">Carregando…</div></div>');
    navigator.serviceWorker
      .register("/gestao-sw.js")
      .then(function () {
        return navigator.serviceWorker.ready;
      })
      .then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          return G("push_status", { endpoint: sub ? sub.endpoint : "" }).then(function (st) {
            desenha(reg, sub, st);
          });
        });
      })
      .catch(function (e) {
        $("#av-c").innerHTML = '<div class="av-box">' + esc(e.message || "Não foi possível abrir os avisos.") + "</div>";
      });
    function desenha(reg, sub, st) {
      var tipos = st.tipos || {},
        ap = sub && st.aparelho,
        pr = (ap && ap.prefs) || {},
        neg = Notification.permission === "denied";
      var lista =
        '<div class="av-l">' +
        Object.keys(tipos)
          .map(function (k) {
            var on = ap ? pr[k] !== false : S.u.papel === "equipe" ? ["tarefas", "manutencao"].indexOf(k) >= 0 : true;
            return (
              '<label class="av-t"><span>' +
              esc(tipos[k]) +
              '</span><input type="checkbox" data-av="' +
              k +
              '"' +
              (on ? " checked" : "") +
              "><i></i></label>"
            );
          })
          .join("") +
        "</div>";
      $("#av-c").innerHTML =
        (neg
          ? '<div class="av-box" style="background:#FDECEA;color:#8C1D13">Os avisos estão bloqueados para este site. Libere nas configurações do navegador (cadeado ao lado do endereço › Notificações › Permitir) e tente de novo.</div>'
          : "") +
        (ap ? '<div class="av-ok">✓ Avisos ligados neste aparelho</div>' : "") +
        lista +
        '<div class="acts" style="flex-wrap:wrap">' +
        (ap
          ? '<button class="btn ghost" id="av-off">Desligar neste aparelho</button><button class="btn sec" id="av-t">Enviar um teste</button><button class="btn agua" id="av-s">Salvar</button>'
          : '<button class="btn sec" id="av-x">Agora não</button><button class="btn agua" id="av-on"' +
            (neg ? " disabled" : "") +
            ">Ligar avisos neste aparelho</button>") +
        "</div>";
      var prefs = function () {
        var o = {};
        $$("[data-av]").forEach(function (c) {
          o[c.dataset.av] = c.checked;
        });
        return o;
      };
      if ($("#av-x")) $("#av-x").onclick = fechaModal;
      if ($("#av-on"))
        $("#av-on").onclick = function () {
          var b = this;
          b.disabled = true;
          b.textContent = "Ligando…";
          Notification.requestPermission()
            .then(function (p) {
              if (p !== "granted") throw new Error("Você não permitiu os avisos. Toque de novo e escolha Permitir.");
              return G("push_chave", {});
            })
            .then(function (k) {
              return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.chave) });
            })
            .then(function (s) {
              return G("push_inscrever", { sub: s.toJSON(), prefs: prefs() }).then(function () {
                return G("push_teste", { endpoint: s.endpoint });
              });
            })
            .then(function () {
              toast("Avisos ligados ✓ Chegou um teste?");
              painelAvisos();
            })
            .catch(function (e) {
              b.disabled = false;
              b.textContent = "Ligar avisos neste aparelho";
              toast(e.message || "Não foi possível ligar os avisos.", true);
            });
        };
      if ($("#av-s"))
        $("#av-s").onclick = function () {
          tenta(G("push_inscrever", { sub: sub.toJSON(), prefs: prefs() }), "Preferências salvas ✓").then(fechaModal);
        };
      if ($("#av-t"))
        $("#av-t").onclick = function () {
          tenta(G("push_teste", { endpoint: sub.endpoint }), "Teste enviado. Deve chegar em instantes.");
        };
      if ($("#av-off"))
        $("#av-off").onclick = function () {
          var ep = sub.endpoint;
          sub
            .unsubscribe()
            .catch(function () {})
            .then(function () {
              return G("push_sair", { endpoint: ep });
            })
            .then(function () {
              toast("Avisos desligados neste aparelho");
              fechaModal();
            });
        };
    }
  }
  /* ---- aviso na tela: chegou reserva nova (pedido do site, Booking ou outra pessoa da equipe) ---- */
  function bip() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var c = S._ac || (S._ac = new C()),
        t = c.currentTime;
      [0, 0.18].forEach(function (d, i) {
        var o = c.createOscillator(),
          g = c.createGain();
        o.type = "sine";
        o.frequency.value = i ? 1046 : 784;
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35);
        o.connect(g);
        g.connect(c.destination);
        o.start(t + d);
        o.stop(t + d + 0.4);
      });
    } catch (e) {}
  }
  function avisoNovas() {
    if (!S.u || !(pode("reservas") || pode("mapa") || pode("leads"))) return;
    clearTimeout(S._rsT);
    S._rsT = setTimeout(avisoNovas, 30000);
    G0("novidades", {})
      .then(function (r) {
        S.nEsp = (r.espera || []).length;
        var bd = $('.subt [data-tab="espera"]');
        if (bd) {
          var sp = bd.querySelector(".bdg");
          if (S.nEsp) {
            if (!sp) bd.insertAdjacentHTML("beforeend", '<span class="bdg"></span>');
            bd.querySelector(".bdg").textContent = S.nEsp;
          } else if (sp) sp.remove();
        }
        var k = "mareRsV_" + S.u.id,
          vis = null;
        try {
          vis = JSON.parse(localStorage[k] || "null");
        } catch (e) {}
        var ls = (pode("leads") ? r.leads : [])
          .map(function (l) {
            return {
              k: "l" + l.id,
              tipo: "lead",
              id: l.id,
              nome: l.nome || "(sem nome)",
              ci: l.checkin,
              co: l.checkout,
              pes: (l.adultos || 0) + (l.criancas || 0),
              txt: l.enviado ? "Pedido do site · enviou no WhatsApp" : "Pedido do site · ainda não enviou no WhatsApp",
            };
          })
          .concat(
            (pode("leads") ? r.espera || [] : []).map(function (e) {
              return {
                k: "e" + e.id + "_" + e.livres,
                tipo: "espera",
                id: e.id,
                nome: e.nome,
                ci: e.checkin,
                co: e.checkout,
                pes: e.adultos + e.criancas,
                txt: "Abriu vaga · lista de espera (" + e.livres + (e.livres > 1 ? " suítes livres)" : " suíte livre)"),
              };
            }),
          )
          .concat(
            (pode("reservas") || pode("mapa") ? r.reservas : []).map(function (x) {
              return {
                k: "r" + x.id,
                tipo: "res",
                id: x.id,
                nome: x.nome,
                ci: x.checkin,
                co: x.checkout,
                pes: (x.adultos || 0) + (x.criancas || 0),
                txt: "Reserva " + (ORIG[x.origem] || x.origem) + " · #" + x.codigo,
              };
            }),
          );
        // primeira vez neste aparelho: só registra o que já existe, sem avisar
        if (!vis) {
          try {
            localStorage[k] = JSON.stringify(
              ls.map(function (x) {
                return x.k;
              }),
            );
          } catch (e) {}
          return;
        }
        var novas = ls.filter(function (x) {
          return vis.indexOf(x.k) < 0;
        });
        var guarda = function () {
          try {
            localStorage[k] = JSON.stringify(
              vis
                .concat(
                  novas.map(function (x) {
                    return x.k;
                  }),
                )
                .slice(-400),
            );
          } catch (e) {}
        };
        if (!novas.length) {
          return;
        }
        var ja = $("#rs-av");
        if (
          ja &&
          ja.dataset.ks ===
            novas
              .map(function (x) {
                return x.k;
              })
              .join(",")
        )
          return;
        if (ja) ja.remove();
        var fecha1 = function () {
          guarda();
          var b = $("#rs-av");
          if (b) {
            b.classList.remove("on");
            setTimeout(function () {
              b.remove();
            }, 300);
          }
        };
        var per = function (x) {
          return x.ci
            ? fd(x.ci, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                " → " +
                fd(x.co, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                (x.ci && x.co ? " · " + dias(x.ci, x.co) + " noites" : "")
            : "datas a combinar";
        };
        var tit =
          novas.length === 1
            ? novas[0].tipo === "lead"
              ? "Novo pedido de reserva pelo site"
              : novas[0].tipo === "espera"
                ? "Abriu vaga para a lista de espera"
                : "Nova reserva"
            : novas.every(function (x) {
                  return x.tipo === "espera";
                })
              ? "Abriu vaga para " + novas.length + " da lista de espera"
              : novas.length + " novidades";
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div class="tk-av rs-av" id="rs-av" role="alert" data-ks="' +
            esc(
              novas
                .map(function (x) {
                  return x.k;
                })
                .join(","),
            ) +
            '"><div class="tk-h"><span class="tk-i">' +
            ic("reservas", 20) +
            "</span><div><b>" +
            tit +
            "</b><small>Chegou agora. Toque no nome para abrir.</small></div></div><ul>" +
            novas
              .slice(0, 4)
              .map(function (x, i) {
                return (
                  '<li><button type="button" class="rs-it" data-i="' +
                  i +
                  '"><b>' +
                  esc(x.nome) +
                  "</b><small>" +
                  esc(x.txt) +
                  " · " +
                  per(x) +
                  (x.pes ? " · " + x.pes + (x.pes > 1 ? " pessoas" : " pessoa") : "") +
                  "</small></button></li>"
                );
              })
              .join("") +
            (novas.length > 4 ? "<li><small>e mais " + (novas.length - 4) + "…</small></li>" : "") +
            '</ul><div class="acts" style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="btn sm sec" id="rs-ok">OK, vi</button>' +
            (novas.some(function (x) {
              return x.tipo === "lead";
            })
              ? '<button class="btn sm agua" id="rs-ld">Ver pedidos do site</button>'
              : "") +
            "</div></div>",
        );
        var b = $("#rs-av");
        requestAnimationFrame(function () {
          b.classList.add("on");
        });
        bip();
        try {
          if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
        } catch (e) {}
        try {
          if (document.hidden && "Notification" in window && Notification.permission === "granted")
            new Notification("Pousada Maré · " + tit, {
              body: novas
                .slice(0, 3)
                .map(function (x) {
                  return x.nome + " · " + per(x);
                })
                .join("\n"),
              tag: "mare-reservas",
            });
        } catch (e) {}
        $("#rs-ok").onclick = fecha1;
        if ($("#rs-ld"))
          $("#rs-ld").onclick = function () {
            fecha1();
            ir("leads");
          };
        $$("#rs-av .rs-it").forEach(function (el) {
          el.onclick = function () {
            var x = novas[+el.dataset.i];
            fecha1();
            if (x.tipo === "lead") ir("leads");
            else if (x.tipo === "espera") ir("espera");
            else abreReserva(x.id);
          };
        });
        if (
          S.tab === "leads" &&
          novas.some(function (x) {
            return x.tipo === "lead";
          })
        )
          VIEWS.leads();
        contaLeads();
      })
      .catch(function () {});
  }
  function contaLeads() {
    if (!pode("leads")) return;
    G("leads", { filtro: "abertos" })
      .then(function (r) {
        S.nLeads = r.itens.filter(function (l) {
          return l.status === "novo";
        }).length;
        renderNav();
      })
      .catch(function () {});
  }
  function boot() {
    // Link direto do garçom: /gestao?g=CÓDIGO → entra sem senha, só no Bar
    var gm = location.search.match(/[?&]g=([A-Za-z0-9_-]{20,64})/),
      GT = gm ? gm[1] : "";
    if (GT) {
      try {
        history.replaceState(
          null,
          "",
          location.pathname + location.search.replace(/([?&])g=[^&]*&?/, "$1").replace(/[?&]$/, "") + "#consumo",
        );
      } catch (e) {}
    }
    var porLink = function (viaDemo) {
      if (!GT) return null;
      return viaDemo
        ? Promise.resolve().then(function () {
            return MareDemo.auth({ acao: "link", t: GT }).usuario;
          })
        : fetch("/api/auth", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ acao: "link", t: GT }),
          }).then(function (r) {
            return r.json().then(function (j) {
              if (!r.ok) throw new Error(j.erro || "Link inválido.");
              return j.usuario;
            });
          });
    };
    var falhaLink = function (e) {
      mostraLogin();
      $("#lg-msg").textContent = e.message || "Este link não vale mais. Peça o link novo à recepção.";
    };
    var prod = /pousadamarecumuru\.com\.br$/.test(location.hostname);
    // Fora do domínio da pousada, a gestão é só demonstração (dados de exemplo no navegador).
    var soDemo = !prod && !/[?&]real=1/.test(location.search);
    if (GT && !soDemo) {
      porLink(false).then(inicia).catch(falhaLink);
      return;
    }
    (soDemo
      ? Promise.reject(new Error("demo"))
      : fetch("/api/auth", { credentials: "same-origin" }).then(function (r) {
          var ct = r.headers.get("content-type") || "";
          if (ct.indexOf("json") < 0) throw new Error("sem api");
          return r.json().then(function (j) {
            if (r.ok) inicia(j.usuario);
            else if (r.status === 503 && !prod) throw new Error("sem banco");
            else mostraLogin();
          });
        })
    ).catch(function () {
      if (prod) {
        document.body.innerHTML =
          '<p style="padding:40px;font-family:sans-serif">Não foi possível falar com o servidor. Verifique a internet e recarregue a página.</p>';
        return;
      }
      var s = document.createElement("script");
      s.src = "/js/demo.js";
      s.onload = function () {
        DEMO = true;
        if (GT) {
          porLink(true).then(inicia).catch(falhaLink);
          return;
        }
        try {
          inicia(MareDemo.auth().usuario);
        } catch (e) {
          mostraLogin();
          $("#lg-msg").innerHTML = "Demonstração: entre com <b>dono</b>, <b>brenda</b> ou <b>jaci</b> e a senha <b>mare2026</b>.";
        }
      };
      document.head.appendChild(s);
    });
  }

  /* =================== Painel lateral & modal =================== */
  function abre(t, body, foot) {
    $("#tip").style.opacity = 0;
    $("#drawer").classList.remove("largo");
    $("#d-t").innerHTML = t;
    $("#d-b").innerHTML = body;
    $("#d-f").innerHTML = foot || "";
    $("#d-f").classList.toggle("hide", !foot);
    $("#ov").classList.add("on");
    $("#drawer").classList.add("on");
    $("#d-b").scrollTop = 0;
  }
  function fecha() {
    $("#ov").classList.remove("on");
    $("#drawer").classList.remove("on");
  }
  $("#ov").onclick = fecha;
  $("#d-x").onclick = fecha;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if ($("#modal").classList.contains("on")) fechaModal();
      else fecha();
    }
  });
  addEventListener("unhandledrejection", function (e) {
    if (e.reason && e.reason.cancelado) e.preventDefault();
  });
  document.addEventListener(
    "submit",
    function (e) {
      if (e.target.closest("#modal")) S._confOk = Date.now();
    },
    true,
  );
  document.addEventListener(
    "click",
    function (e) {
      var m = e.target.closest("#modal button");
      if (m && m.id !== "m-n" && !/sec|ghost/.test(m.className)) S._confOk = Date.now();
    },
    true,
  );
  function modal(html) {
    $("#tip").style.opacity = 0;
    $("#modal").innerHTML = html;
    $("#modal").classList.add("on");
    $("#mov").classList.add("on");
    var f = $("#modal input,#modal select,#modal textarea");
    if (f)
      setTimeout(function () {
        f.focus();
      }, 60);
  }
  function fechaModal() {
    $("#modal").classList.remove("on");
    $("#mov").classList.remove("on");
  }
  $("#mov").onclick = fechaModal;
  function confirma(titulo, texto, btn, cls) {
    return new Promise(function (ok) {
      var n = document.getElementById("ntf");
      if (!n) {
        document.body.insertAdjacentHTML(
          "beforeend",
          '<div class="ntf-ov" id="ntf-ov"></div><div class="ntf" id="ntf" role="alertdialog" aria-modal="true" aria-labelledby="ntf-t"></div>',
        );
        n = document.getElementById("ntf");
      }
      var ov = document.getElementById("ntf-ov");
      n.innerHTML =
        '<div class="ntf-i' +
        (cls === "danger" ? " d" : "") +
        '">' +
        (cls === "danger"
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9.5"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>') +
        '</div><div class="ntf-m"><b id="ntf-t">' +
        titulo +
        "</b>" +
        (texto ? "<span>" + texto + "</span>" : "") +
        '</div><div class="ntf-a"><button class="btn sec" id="ntf-n">Voltar</button><button class="btn ' +
        (cls === "danger" ? "danger-f" : "agua") +
        '" id="ntf-s">' +
        (btn || "Confirmar") +
        "</button></div>";
      var fim = function (v) {
        n.classList.remove("on");
        ov.classList.remove("on");
        document.removeEventListener("keydown", kd, true);
        if (v) S._confOk = Date.now();
        ok(v);
      };
      var kd = function (e) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          fim(false);
        }
      };
      document.addEventListener("keydown", kd, true);
      $("#ntf-n").onclick = function () {
        fim(false);
      };
      $("#ntf-s").onclick = function () {
        fim(true);
      };
      ov.onclick = function () {
        fim(false);
      };
      requestAnimationFrame(function () {
        n.classList.add("on");
        ov.classList.add("on");
        setTimeout(function () {
          $("#ntf-s").focus();
        }, 60);
      });
    });
  }
  function pergunta(titulo, texto, campos, btn) {
    return new Promise(function (ok) {
      modal(
        "<h3>" +
          titulo +
          "</h3>" +
          (texto ? "<p>" + texto + "</p>" : "") +
          '<form id="m-f" class="grid" style="gap:10px">' +
          campos +
          '<div class="acts"><button type="button" class="btn sec" id="m-n">Voltar</button><button class="btn">' +
          (btn || "Salvar") +
          "</button></div></form>",
      );
      $("#m-n").onclick = function () {
        fechaModal();
        ok(null);
      };
      $("#m-f").onsubmit = function (e) {
        e.preventDefault();
        var o = {};
        $$("[name]", $("#m-f")).forEach(function (i) {
          o[i.name] = i.type === "checkbox" ? i.checked : i.value;
        });
        fechaModal();
        ok(o);
      };
    });
  }

  var nomeQuarto = function (id) {
    var q = (S.boot.quartos || []).filter(function (x) {
      return x.id === +id;
    })[0];
    return q ? q.nome : "";
  };
  var catDe = function (id) {
    return (
      (S.boot.categorias || []).filter(function (c) {
        return c.id === +id;
      })[0] || {}
    );
  };
  var V = $("#view");
  function topo(t, extra) {
    var g = grupoDe(S.tab),
      ms = g ? membros(g) : [];
    if (g && ms.length > 1 && g[0] !== "hoje") t = g[1];
    var sub =
      ms.length > 1
        ? '<div class="subt" role="tablist">' +
          ms
            .map(function (m) {
              var n = bdgDe(m);
              return (
                '<button role="tab" class="' +
                (m === S.tab ? "on" : "") +
                '" data-tab="' +
                m +
                '">' +
                SUBN[m] +
                (n ? '<span class="bdg">' + n + "</span>" : "") +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        : "";
    return (
      '<div class="top"><h2 class="serif">' +
      t +
      '</h2><div class="sp"></div>' +
      (extra || "") +
      (g && g[0] === "hoje" ? '<button class="btn ghost sm sair-cel" data-ac2="sair">Sair</button>' : "") +
      "</div>" +
      sub
    );
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-ac2=sair]")) {
      var s = document.getElementById("sair");
      if (s) s.click();
    }
  });
  var VIEWS = {};

  /* =================== HOJE =================== */
  function primeiroNome(n) {
    var p = String(n || "")
      .trim()
      .split(/\s+/);
    while (p.length > 1 && /^(sr|sra|srta|dr|dra|chef|prof|profa|dona|seu)\.?$/i.test(p[0])) p.shift();
    return p[0] || "";
  }
  function saud() {
    var h = new Date(Date.now() - 3 * 3600e3).getUTCHours();
    return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  }
  VIEWS.hoje = function () {
    V.innerHTML =
      topo(
        saud() + (S.u.nome ? ", " + esc(primeiroNome(S.u.nome)) : ""),
        '<span class="muted">' + fd(hojeStr(), { weekday: "long", day: "2-digit", month: "long" }) + "</span>",
      ) + '<div class="empty">Carregando…</div>';
    G("hoje")
      .then(function (d) {
        var ocup = {};
        d.hospedados.forEach(function (h) {
          ocup[h.quarto_id] = 1;
        });
        var nOc = Object.keys(ocup).length;
        var pess = d.hospedados.reduce(function (s, h) {
          return s + h.adultos + h.criancas;
        }, 0);
        var cafeAm = d.cafe[1] || { adultos: 0, criancas: 0 };
        var cafeHj = d.cafe[0] || { adultos: 0, criancas: 0 };
        var din = pode("pagamentos");
        var h = topo(
          saud() + (S.u.nome ? ", " + esc(primeiroNome(S.u.nome)) : ""),
          '<span class="muted">' +
            fd(d.data, { weekday: "long", day: "2-digit", month: "long" }) +
            '</span><button class="btn sec sm" data-avisos="1" title="Avisos no celular" aria-label="Avisos no celular">' +
            ic("bell", 15) +
            '<span class="lb">Avisos</span></button>' +
            (din ? '<button class="btn agua" data-nova="1">' + ic("plus", 16) + "Nova reserva</button>" : ""),
        );
        var pc = Math.round((nOc / Math.max(d.total_quartos, 1)) * 100),
          C = 2 * Math.PI * 26;
        var ring =
          '<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="rb"/><circle cx="32" cy="32" r="26" class="rf" stroke-dasharray="' +
          ((C * pc) / 100).toFixed(1) +
          " " +
          C.toFixed(1) +
          '"/><text x="32" y="37" text-anchor="middle">' +
          pc +
          "%</text></svg>";
        // faixa do dia: os números que importam, numa linha só
        var num = function (rot, v, sub, cls, tab) {
          return (
            '<button class="hj-n' +
            (cls ? " " + cls : "") +
            '"' +
            (tab ? ' data-tab="' + tab + '"' : "") +
            "><small>" +
            rot +
            "</small><b>" +
            v +
            "</b>" +
            (sub ? "<span>" + sub + "</span>" : "") +
            "</button>"
          );
        };
        h +=
          '<section class="hj-band"><div class="hj-oc">' +
          ring +
          "<div><small>Ocupação hoje</small><b>" +
          nOc +
          "<em> de " +
          d.total_quartos +
          " quartos</em></b><span>" +
          pess +
          (pess === 1 ? " pessoa" : " pessoas") +
          " na casa</span></div></div>" +
          num("Chegadas", d.chegadas.length, d.chegadas.length ? "hoje" : "nenhuma hoje", "", "") +
          num("Saídas", d.saidas.length, d.saidas.length ? "hoje" : "nenhuma hoje", "", "") +
          num("Café hoje", cafeHj.adultos + cafeHj.criancas, "amanhã: " + (cafeAm.adultos + cafeAm.criancas), "", "") +
          (din
            ? num(
                "A receber · 7 dias",
                brl(d.a_receber),
                (d.leads.enviados || 0) + ((d.leads.enviados || 0) === 1 ? " pedido novo do site" : " pedidos novos do site"),
                "din",
                "leads",
              )
            : num("Tarefas hoje", d.tarefas.length, "abertas", "", "tarefas")) +
          "</section>";
        var at = d.atencao || {},
          al = [];
        var pa = function (n, ic2, t1, t2, tab, cls) {
          if (n)
            al.push(
              '<button class="at ' +
                (cls || "") +
                '" data-tab="' +
                tab +
                '"><span class="ai">' +
                ic2 +
                "</span><span><b>" +
                n +
                "</b> " +
                (n === 1 ? t1 : t2) +
                "</span></button>",
            );
        };
        pa(at.manutencao, "", "suíte em manutenção", "suítes em manutenção", "tarefas", "r");
        pa(at.tarefas_atrasadas, "⏰", "tarefa atrasada", "tarefas atrasadas", "tarefas", "r");
        pa(at.para_limpar, "", "suíte para limpar", "suítes para limpar", "mapa", "a");
        pa(at.limpando, "", "suíte em limpeza", "suítes em limpeza", "mapa", "");
        if (pode("reservas")) {
          pa(at.sem_ficha, "", "chegada sem ficha (hoje/amanhã)", "chegadas sem ficha (hoje/amanhã)", "reservas", "a");
          pa(at.fichas_conferir, "", "ficha para conferir", "fichas para conferir", "reservas", "");
          pa(at.pre_sem_sinal, "", "pré-reserva sem sinal há +24h", "pré-reservas sem sinal há +24h", "reservas", "a");
        }
        if (pode("leads")) pa(S.nEsp || 0, "⏳", "vaga para a lista de espera", "vagas para a lista de espera", "espera", "g");
        var atencaoH =
          '<div class="card atc"><h3>Precisa de atenção</h3>' +
          (al.length ? '<div class="ats">' + al.join("") + "</div>" : '<p class="ok-all">Tudo em ordem. Nenhuma pendência agora.</p>') +
          "</div>";
        var ini2 = function (n) {
          var p = String(n || "")
            .trim()
            .split(/\s+/);
          return ((p[0] || "")[0] || "") + ((p[1] || "")[0] || "");
        };
        var bdg = function (r) {
          var b = [];
          if (r.alerta_nivel)
            b.push(
              '<span class="bd ' +
                (r.alerta_nivel === "nao_aceitar" ? "bd-r" : "bd-a") +
                '">' +
                (r.alerta_nivel === "nao_aceitar" ? "Alerta" : "Atenção") +
                "</span>",
            );
          if (r.vezes) b.push('<span class="bd bd-v">↺ ' + (r.vezes + 1) + "ª vez</span>");
          var an = r.nascimento ? aniversario(r.nascimento, hojeStr(), r.checkout) : null;
          if (an && an.durante) b.push('<span class="bd bd-p">Aniversário ' + an.dia + "</span>");
          if (r.restricoes) b.push('<span class="bd bd-r" title="' + esc(r.restricoes) + '">Restrição alimentar</span>');
          if (r.motivo) b.push('<span class="bd">' + esc(motivoTxt(r.motivo)) + "</span>");
          var cu = cuidadosDe(
            {
              motivo: r.motivo,
              criancas: r.criancas,
              checkin: hojeStr(),
              checkout: r.checkout,
              restricoes: r.restricoes,
            },
            { nascimento: r.nascimento, preferencias: r.preferencias },
            Array.apply(null, Array(r.vezes || 0)).map(function () {
              return { status: "finalizada" };
            }),
          );
          if (cu.mimos.length)
            b.push(
              '<span class="bd bd-p" title="' +
                esc(
                  cu.mimos
                    .map(function (x) {
                      return x[1] + ": " + x[2];
                    })
                    .join(" | "),
                ) +
                '">Preparar cuidado</span>',
            );
          return b.join("");
        };
        var chips = function (r, tipo) {
          var c = [];
          if (tipo === "ch") {
            c.push(
              r.ficha_ok
                ? '<span class="st ok">✓ Ficha' + (r.ficha_conf ? " conferida" : " enviada") + "</span>"
                : '<span class="st pend">Ficha pendente</span>',
            );
            var lz = String(r.limpezas || "")
                .split(",")
                .filter(Boolean),
              nl = lz.filter(function (x) {
                return x !== "limpa";
              }).length;
            if (lz.length)
              c.push(
                nl
                  ? '<span class="st pend">' + nl + (nl > 1 ? " suítes não estão limpas" : " suíte não está limpa") + "</span>"
                  : '<span class="st ok">✓ Suíte limpa</span>',
              );
            if (r.chegada_hora) c.push('<span class="st">Chega ~' + esc(r.chegada_hora) + "</span>");
          }
          if (din && r.total_hospedagem != null) {
            var sd = (+r.total_hospedagem || 0) + (+r.consumo || 0) - (+r.pago || 0);
            c.push(sd > 0.009 ? '<span class="st pend">Saldo ' + brl(sd) + "</span>" : '<span class="st ok">✓ Pago</span>');
          }
          return c.join("");
        };
        var pessoa = function (r, tipo) {
          return (
            '<div class="pp"><span class="av">' +
            esc(ini2(r.nome).toUpperCase()) +
            '</span><div class="pm"><div class="pn"><b>' +
            esc(r.nome) +
            "</b>" +
            (tipo === "ch" ? bdg(r) : "") +
            "</div><small>" +
            esc(r.quartos || "") +
            (r.adultos != null ? " · " + (r.adultos + r.criancas) + " pess." : "") +
            (r.checkout && tipo === "ch" ? " · até " + fd(r.checkout, { weekday: "short", day: "2-digit", month: "2-digit" }) : "") +
            '</small><div class="sts2">' +
            chips(r, tipo) +
            '</div></div><div class="pa">' +
            (tipo === "ch"
              ? din && r.status !== "hospedada"
                ? '<button class="btn sm agua" data-st="hospedada" data-id="' + r.id + '">Check-in</button>'
                : stTag(r.status)
              : din && r.status !== "finalizada"
                ? '<button class="btn sm agua" data-st="finalizada" data-id="' + r.id + '">Check-out</button>'
                : stTag(r.status)) +
            (din ? '<button class="btn sm sec" data-res="' + r.id + '">Abrir</button>' : "") +
            "</div></div>"
          );
        };
        var mov =
          '<div class="card hj-mov"><div class="hj-col"><h3>Chegadas <span class="tag">' +
          d.chegadas.length +
          '</span></h3><div class="pl">' +
          (d.chegadas
            .map(function (r) {
              return pessoa(r, "ch");
            })
            .join("") || '<p class="hj-vz">Nenhuma chegada hoje.</p>') +
          '</div></div><div class="hj-col"><h3>Saídas <span class="tag">' +
          d.saidas.length +
          '</span></h3><div class="pl">' +
          (d.saidas
            .map(function (r) {
              return pessoa(r, "sa");
            })
            .join("") || '<p class="hj-vz">Nenhuma saída hoje.</p>') +
          "</div></div></div>";
        var cafe =
          '<div class="card"><h3>Café da manhã · 7 dias</h3>' +
          chartBarras(
            d.cafe.map(function (c) {
              return {
                l: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(c.dia + "T12:00:00").getDay()] + " " + c.dia.slice(8, 10),
                v: c.adultos + c.criancas,
                t:
                  fd(c.dia, { weekday: "long", day: "2-digit", month: "2-digit" }) +
                  ": " +
                  c.adultos +
                  " adultos + " +
                  c.criancas +
                  " crianças",
              };
            }),
            150,
            { valores: true, w: 420 },
          ) +
          '<p class="tiny muted" style="margin:6px 0 0">Quem dormiu na pousada na noite anterior.</p></div>';
        var taref =
          '<div class="card"><h3>Tarefas de hoje <span class="sp"></span><button class="btn sm ghost" data-tab="tarefas">Ver todas</button></h3>' +
          (d.tarefas.map(tarefaHtml).join("") || '<p class="hj-vz">Tudo em dia. </p>') +
          "</div>";
        var suites =
          '<div class="card hj-st"><h3>Suítes agora <span class="sp"></span><button class="btn sm ghost" data-tab="mapa">Abrir mapa</button></h3>' +
          '<div class="hj-sg" id="hj-sg"><p class="hj-vz">Carregando…</p></div>' +
          '<div class="hj-lg"><span><i class="oc"></i>Hospedado</span><span><i class="ch"></i>Chega hoje</span><span><i class="sa"></i>Sai hoje</span><span><i class="vg"></i>Livre</span><span><i class="bl"></i>Bloqueado</span><span><i class="dot"></i>Precisa de limpeza</span></div></div>';
        h +=
          '<div class="hj-main"><div class="hj-esq">' +
          suites +
          mov +
          '</div><div class="hj-dir">' +
          atencaoH +
          taref +
          cafe +
          "</div></div>";
        V.innerHTML = h;
        ligaTarefas(VIEWS.hoje);
        // suítes agora: cada quarto com quem está, quem chega/sai e se precisa de limpeza
        G0("suites_painel", {})
          .then(function (r) {
            var el = $("#hj-sg");
            if (!el) return;
            el.innerHTML = r.quartos
              .map(function (q) {
                var o = q.agora,
                  cls = q.bloq
                    ? "bl"
                    : o
                      ? q.sai && q.sai.reserva_id === o.reserva_id
                        ? "sa"
                        : "oc"
                      : q.chega
                        ? "ch"
                        : q.sai
                          ? "sa"
                          : "vg",
                  quem = q.bloq ? "Bloqueado" : o ? o.hospede : q.chega ? q.chega.hospede : q.sai ? "Saiu " + q.sai.hospede : "Livre",
                  res = (o && o.reserva_id) || (q.chega && q.chega.reserva_id) || (q.sai && q.sai.reserva_id) || "",
                  sujo = q.limpeza !== "limpa";
                return (
                  '<button class="hj-q ' +
                  cls +
                  '"' +
                  (res ? ' data-res="' + res + '"' : ' data-tab="mapa"') +
                  ' title="' +
                  esc(q.nome + " · " + q.categoria + (sujo ? " · " + (LZ[q.limpeza] || [""])[0] : "")) +
                  '"><b>' +
                  esc(qCurto(q.nome)) +
                  "</b><span>" +
                  esc(String(quem).split(" ")[0]) +
                  "</span>" +
                  (sujo ? '<i class="lz lz-' + q.limpeza + '"></i>' : "") +
                  "</button>"
                );
              })
              .join("");
          })
          .catch(function () {
            var el = $("#hj-sg");
            if (el) el.closest(".card").remove();
          });
      })
      .catch(function (e) {
        V.innerHTML = topo("Hoje") + '<div class="card empty">' + esc(e.message) + "</div>";
      });
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-st]");
    if (b && !b.closest("#drawer")) {
      mudaStatus(+b.dataset.id, b.dataset.st);
      return;
    }
    b = e.target.closest("[data-res]");
    if (b) {
      abreReserva(+b.dataset.res);
      return;
    }
    b = e.target.closest("[data-nova]");
    if (b) {
      formReserva({});
      return;
    }
  });

  /* =================== Gráfico de barras (SVG, uma série) =================== */
  function chartBarras(dados, altura, opts) {
    opts = opts || {};
    var W =
        opts.w ||
        Math.max(300, Math.round(((V.clientWidth || 900) - (innerWidth > 900 ? 60 : 30)) / (opts.full || innerWidth <= 900 ? 1 : 2)) - 58),
      H = altura || 180,
      pl = 38,
      pb = 22,
      pt = 10,
      n = dados.length || 1,
      max = Math.max(
        opts.max || 0,
        1,
        Math.max.apply(
          null,
          dados.map(function (d) {
            return d.v;
          }),
        ),
      );
    var bw = (W - pl) / n,
      gap = Math.min(6, bw * 0.25),
      s =
        '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "gráfico") + '"><g class="grid">';
    var passos = 4;
    // números inteiros sem repetir na escala (ex.: 0,1,2,3 em vez de 0,1,2,2,3)
    if (!opts.pct && max < 4) {
      max = Math.ceil(max);
      passos = max;
    } else if (!opts.pct && max % 4) max = Math.ceil(max / 4) * 4;
    for (var i = 0; i <= passos; i++) {
      var y = pt + (H - pt - pb) * (1 - i / passos);
      s +=
        '<line x1="' +
        pl +
        '" x2="' +
        W +
        '" y1="' +
        y +
        '" y2="' +
        y +
        '"/><text x="' +
        (pl - 6) +
        '" y="' +
        (y + 4) +
        '" text-anchor="end">' +
        (opts.pct ? Math.round((max * i) / passos) + "%" : Math.round((max * i) / passos)) +
        "</text>";
    }
    s += "</g>";
    var cada = Math.ceil(n / Math.max(4, Math.floor(W / 56)));
    dados.forEach(function (d, i) {
      var h = (H - pt - pb) * (d.v / max),
        x = pl + i * bw + gap / 2,
        y = H - pb - h,
        w = Math.max(bw - gap, 2);
      s +=
        '<rect class="' +
        (d.c || "b") +
        '" x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        Math.max(h, 0) +
        '" rx="' +
        Math.min(4, w / 2) +
        '" data-tip="' +
        esc(d.t || d.l + ": " + d.v) +
        '"/>';
      s +=
        '<rect x="' +
        (pl + i * bw) +
        '" y="' +
        pt +
        '" width="' +
        bw +
        '" height="' +
        (H - pt - pb) +
        '" fill="transparent" data-tip="' +
        esc(d.t || d.l + ": " + d.v) +
        '"/>';
      if (i % cada === 0) s += '<text x="' + (x + w / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(d.l) + "</text>";
      // número em cima de cada barra
      if (opts.valores && d.v > 0) {
        var dentro = h >= 22;
        s +=
          '<text class="cv' +
          (dentro ? " in" : "") +
          '" x="' +
          (x + w / 2) +
          '" y="' +
          (dentro ? y + 16 : y - 5) +
          '" text-anchor="middle">' +
          (opts.pct ? Math.round(d.v) + "%" : d.v) +
          "</text>";
      }
    });
    return s + "</svg>";
  }
  document.addEventListener("mousemove", function (e) {
    var t = e.target.closest && e.target.closest("[data-tip]"),
      tip = $("#tip");
    if (!t) {
      tip.style.opacity = 0;
      return;
    }
    tip.textContent = t.dataset.tip;
    tip.style.opacity = 1;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = e.clientY - 38 + "px";
  });

  /* =================== MAPA DE QUARTOS =================== */
  VIEWS.mapa = function () {
    V.innerHTML =
      topo(
        "Mapa de quartos",
        '<div class="map-ctrl"><button class="btn sec sm" id="mp-p" aria-label="Anterior">' +
          ic("l", 16) +
          '</button><button class="btn sec sm" id="mp-h">Hoje</button><button class="btn sec sm" id="mp-n" aria-label="Próximo">' +
          ic("r", 16) +
          '</button><input type="date" id="mp-d" value="' +
          S.mapIni +
          '" style="max-width:160px"><div class="seg" id="mp-s"><button data-d="7">1 sem</button><button data-d="14">2 sem</button><button data-d="21">3 sem</button><button data-d="31">1 mês</button><button data-d="62">2 meses</button></div></div>' +
          '<button class="btn agua" data-nova="1">' +
          ic("plus", 16) +
          "Nova reserva</button>",
      ) +
      '<div class="mp-gira"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>Vire o celular de lado para ver o mês inteiro.</div>' +
      '<div class="mp-bar"><div class="mp-fil"><label class="mp-bu">' +
      ic("busca", 16) +
      '<input id="mp-q" type="search" placeholder="Buscar hóspede no mapa" value="' +
      esc(S.mapBusca) +
      '"></label><div class="seg mp-st" id="mp-st">' +
      [
        ["todas", "Todas"],
        ["pre", "Pré-reservas"],
        ["confirmada", "Confirmadas"],
        ["hospedada", "Hospedadas"],
        ["saldo", "Com saldo"],
        ["bloqueio", "Bloqueios"],
      ]
        .map(function (x) {
          return '<button data-f="' + x[0] + '"' + (S.mapFiltro === x[0] ? ' class="on"' : "") + ">" + x[1] + "</button>";
        })
        .join("") +
      '</div></div><div class="mp-dia" id="mp-dia"></div></div>' +
      '<div class="map-wrap" id="mw"><div class="empty">Carregando mapa…</div></div>' +
      '<div class="legend"><span><i style="background:#3A9BE8"></i>Reserva</span><span><i style="background:repeating-linear-gradient(135deg,#8CC4F2 0 4px,#A6D2F6 4px 8px)"></i>Pré-reserva (aguarda pagamento)</span><span><i style="background:#2E9E48"></i>Hospedado</span><span><i style="background:#E8822A"></i>Check-out realizado</span><span><i style="background:#0A97B4;width:3px;height:14px"></i>Hoje</span><span><i style="background:#FFB84D;border-radius:50%;width:8px;height:8px"></i>Saldo a receber</span><span><i style="background:#4BE3B4;width:4px;height:14px"></i>Chega no dia escolhido</span><span><i style="background:#FF8A65;width:4px;height:14px"></i>Sai no dia escolhido</span><span><i style="background:repeating-linear-gradient(135deg,#8E9A9D 0 4px,#A7B2B4 4px 8px)"></i>Bloqueado</span><span style="margin-left:8px">Origem (ponto colorido):</span>' +
      Object.keys(ORIG)
        .map(function (o) {
          return '<span><i style="background:var(--o-' + o + ');width:8px;height:8px;border-radius:50%"></i>' + ORIG[o] + "</span>";
        })
        .join("") +
      "</div>";
    $$("#mp-s button").forEach(function (b) {
      b.classList.toggle("on", +b.dataset.d === S.mapDias);
      b.onclick = function () {
        S.mapDias = +b.dataset.d;
        S.mapLivre = false;
        if (S.mapDias === 31) {
          S.mapIni = (S.mapIni <= hojeStr() && add(S.mapIni, 40) > hojeStr() ? hojeStr() : S.mapIni).slice(0, 8) + "01";
          desenhaMapa._scrolled = false;
        }
        VIEWS.mapa();
      };
    });
    $("#mp-p").onclick = function () {
      S.mapLivre = false;
      if (S.mapDias === 31) {
        S.mapIni = add(S.mapIni.slice(0, 8) + "01", -1).slice(0, 8) + "01";
        desenhaMapa._scrolled = true;
        S._mapIrFim = 1;
        mapaVai(-1);
        return;
      }
      S.mapIni = add(S.mapIni, -Math.max(7, Math.floor(S.mapDias / 2)));
      mapaVai(-1);
    };
    $("#mp-n").onclick = function () {
      S.mapLivre = false;
      if (S.mapDias === 31) {
        S.mapIni = add(S.mapIni.slice(0, 8) + "01", 32).slice(0, 8) + "01";
        desenhaMapa._scrolled = true;
        S._mapIr0 = 1;
        mapaVai(1);
        return;
      }
      S.mapIni = add(S.mapIni, Math.max(7, Math.floor(S.mapDias / 2)));
      mapaVai(1);
    };
    $("#mp-h").onclick = function () {
      S.mapLivre = false;
      if (S.mapDias === 31) {
        S.mapIni = hojeStr().slice(0, 8) + "01";
        desenhaMapa._scrolled = false;
      } else S.mapIni = add(hojeStr(), -2);
      mapaVai(0);
    };
    $("#mp-d").onchange = function () {
      if (this.value) {
        S.mapIni = this.value;
        S.mapDia = this.value;
        VIEWS.mapa();
      }
    };
    var tq = 0;
    $("#mp-q").oninput = function () {
      var v = this.value;
      clearTimeout(tq);
      tq = setTimeout(function () {
        S.mapBusca = v;
        aplicaFiltroMapa();
      }, 120);
    };
    $$("#mp-st button").forEach(function (b) {
      b.onclick = function () {
        S.mapFiltro = b.dataset.f;
        $$("#mp-st button").forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        aplicaFiltroMapa();
      };
    });
    carregaMapa();
  };
  window.__mareShift = function (d, c) {
    var w = $("#mw");
    S._mapKeep = w ? Math.max(0, w.scrollLeft - d * c) : 0;
    S.mapLivre = true;
    desenhaMapa._scrolled = true;
    S.mapIni = add(S.mapIni, d);
    mapaVai(d < 0 ? -1 : 1);
  };
  // Troca de período sem recarregar a tela: o mapa atual fica até chegar o novo, que entra deslizando
  function mapaVai(dir) {
    if (!$("#mw")) return VIEWS.mapa();
    var dt = $("#mp-d");
    if (dt) dt.value = S.mapIni;
    S._mapDir = dir || 0;
    carregaMapa();
  }
  function carregaMapa() {
    if (S.mapDias === 31 && !S.mapLivre) S.mapIni = S.mapIni.slice(0, 8) + "01";
    var ini = S.mapIni,
      n = S.mapDias === 31 ? (S.mapLivre ? 31 : dias(ini, add(ini, 32).slice(0, 8) + "01")) : S.mapDias,
      fim = add(ini, n - 1);
    var tk = (carregaMapa._t = (carregaMapa._t || 0) + 1);
    G("mapa", { ini: ini, fim: fim })
      .then(function (r) {
        if (tk !== carregaMapa._t) return;
        S.mapItens = r.itens;
        guardaLimpeza(r.limpeza);
        desenhaMapa(ini, n);
      })
      .catch(function (e) {
        $("#mw").innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
      });
  }
  // Computador: o mapa cabe inteiro na tela (todas as suítes, sem rolar), afinando as linhas quando precisa
  function mapaCabe() {
    var mw = $("#mw");
    if (!mw) return;
    mw.classList.remove("compacto");
    mw.style.removeProperty("--rowh");
    mw.style.maxHeight = "";
    var deit = innerWidth > innerHeight && innerHeight <= 520;
    if ((innerWidth < 901 && !deit) || matchMedia("print").matches) return;
    // computador: o mapa fica inteiro e quem rola é a página; as linhas afinam para caber o máximo na tela
    // e a linha das datas fica presa no topo ao rolar
    if (!deit) {
      mw.style.maxHeight = "none";
      var hd0 = $(".map-head", mw),
        nq0 = $$(".mrow:not(.catrow)", mw).length;
      if (hd0 && nq0) {
        var topo0 = mw.getBoundingClientRect().top + scrollY,
          disp0 = innerHeight - Math.min(topo0, innerHeight * 0.45) - 12,
          rh0 = Math.floor((disp0 - hd0.offsetHeight - 2) / nq0);
        rh0 = Math.max(30, Math.min(44, rh0));
        mw.style.setProperty("--rowh", rh0 + "px");
        if (rh0 < 40) mw.classList.add("compacto");
      }
      mw.classList.toggle("semx", mw.scrollWidth <= mw.clientWidth + 1);
      return;
    }
    var nq = $$(".mrow:not(.catrow)", mw).length,
      nc = $$(".mrow.catrow", mw).length,
      hd = $(".map-head", mw);
    if (!nq || !hd) return;
    var disp = innerHeight - mw.getBoundingClientRect().top - (deit ? 4 : 14),
      cab = hd.offsetHeight + 2,
      rh = Math.floor((disp - cab - nc * 30) / nq);
    if (rh >= 48) return;
    mw.classList.add("compacto");
    rh = Math.floor((disp - cab - nc * 22) / nq);
    rh = Math.max(deit ? 26 : 36, Math.min(48, rh));
    mw.style.setProperty("--rowh", rh + "px");
    if (cab + nc * 22 + nq * rh <= disp + 1) mw.style.maxHeight = "none";
  }
  var _mapRz = 0;
  addEventListener("resize", function () {
    clearTimeout(_mapRz);
    _mapRz = setTimeout(function () {
      if (S.tab === "mapa" && S._mapArgs && S.mapItens && $("#mw")) desenhaMapa(S._mapArgs[0], S._mapArgs[1]);
    }, 180);
  });
  function desenhaMapa(ini, n) {
    var DEIT = innerWidth > innerHeight && innerHeight <= 520;
    if (DEIT) {
      var sdL = innerWidth < 700 ? 78 : 96;
      document.documentElement.style.setProperty("--side", sdL + "px");
      document.documentElement.style.setProperty("--cell", Math.max(18, Math.floor((innerWidth - 18 - sdL) / Math.min(n, 31))) + "px");
    } else if (innerWidth < 900) {
      var sd = innerWidth < 400 ? 88 : 104;
      document.documentElement.style.setProperty("--side", sd + "px");
      document.documentElement.style.setProperty(
        "--cell",
        Math.max(30, Math.floor((Math.min(innerWidth, 900) - 30 - sd) / Math.min(n, innerWidth < 600 ? 7 : 14))) + "px",
      );
    } else {
      var de = document.documentElement;
      de.style.removeProperty("--side");
      de.style.removeProperty("--cell");
      var mwx = $("#mw");
      if (mwx && n > 14) {
        var sd2 = parseFloat(getComputedStyle(de).getPropertyValue("--side")) || 160,
          cw0 = parseFloat(getComputedStyle(de).getPropertyValue("--cell")) || 44,
          cf = Math.floor((mwx.clientWidth - sd2 - 2) / n);
        de.style.setProperty("--cell", Math.max(n <= 31 ? 24 : 30, Math.min(cw0, cf)) + "px");
      }
    }
    S._mapArgs = [ini, n];
    var cw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cell")) || 44,
      td = hojeStr();
    var qs = S.boot.quartos.filter(function (q) {
        return q.ativo;
      }),
      itens = S.mapItens;
    var porDia = [];
    for (var i = 0; i < n; i++) {
      var d = add(ini, i),
        c = {};
      itens.forEach(function (o) {
        if (o.tipo === "reserva" && o.checkin <= d && o.checkout > d) c[o.quarto_id] = 1;
      });
      porDia.push(Object.keys(c).length);
    }
    var h =
      '<div class="map" id="map" style="width:calc(var(--side) + ' +
      n +
      ' * var(--cell))"><div class="map-head"><div class="corner">' +
      new Date(ini + "T12:00:00Z").toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }) +
      "</div>";
    for (i = 0; i < n; i++) {
      var d2 = add(ini, i),
        dw = new Date(d2 + "T12:00:00Z").getUTCDay(),
        pc = Math.round((porDia[i] / qs.length) * 100);
      var lv = qs.length - porDia[i];
      h +=
        '<div class="day' +
        (dw === 0 || dw === 6 ? " we" : "") +
        (d2 === td ? " td" : "") +
        (d2 === S.mapDia ? " sel" : "") +
        (i && d2.slice(8) === "01" ? " m1" : "") +
        '" data-dia="' +
        d2 +
        '" data-tip="' +
        fd(d2, { weekday: "long", day: "2-digit", month: "2-digit" }) +
        ": " +
        porDia[i] +
        " de " +
        qs.length +
        " ocupados (" +
        pc +
        "%) · " +
        lv +
        ' livres · toque para ver o dia">' +
        fdw(d2).replace(".", "").slice(0, 3) +
        "<b>" +
        d2.slice(8) +
        '</b><span class="liv' +
        (lv === 0 ? " lot" : lv <= 2 ? " poucos" : "") +
        '">' +
        (lv === 0 ? "lotado" : lv) +
        "</span></div>";
    }
    h += "</div>";
    // quartos na ordem da pousada (igual ao sistema antigo), com o tipo embaixo do nome
    qs.forEach(function (q) {
      var tp = String(catDe(q.categoria_id).nome || "")
        .replace(/^Suíte /, "")
        .replace(/ · .*$/, "")
        .replace(/^Quarto conjugado \(anexo\)$/, "Anexo");
      h +=
        '<div class="mrow" data-q="' +
        q.id +
        '"><div class="rn" title="' +
        esc(catDe(q.categoria_id).nome || "") +
        " · até " +
        q.capacidade +
        ' pessoas"><b><span class="rn-l">' +
        esc(q.nome) +
        '</span><span class="rn-s">' +
        esc(
          String(q.nome)
            .replace(/\s*\(.*\)\s*/, "")
            .replace(/^Q\. Conjugado /i, "Conj. ")
            .replace(/^Chalé Maré$/, "Chalé"),
        ) +
        "</span>" +
        (q.codigo ? '<small class="rn-cd">' + esc(q.codigo) + "</small>" : "") +
        "</b>" +
        lzPill(q.id) +
        '</div><div class="cells">';
      for (var i = 0; i < n; i++) {
        var d = add(ini, i),
          dw = new Date(d + "T12:00:00Z").getUTCDay();
        h +=
          '<div class="cell' +
          (dw === 0 || dw === 6 ? " we" : "") +
          (d === td ? " td" : "") +
          (i && d.slice(8) === "01" ? " m1" : "") +
          '" data-d="' +
          d +
          '"></div>';
      }
      itens
        .filter(function (o) {
          return o.quarto_id === q.id;
        })
        .forEach(function (o) {
          var a0 = dias(ini, o.checkin),
            z = Math.min(dias(ini, o.checkout), n + 1);
          if (z <= 0 || a0 >= n) return;
          var cont = a0 < 0,
            left = cont ? 0 : (a0 + 0.5) * cw,
            w = cont ? (z + 0.5) * cw - 4 : (z - a0) * cw - 4;
          var cls = o.tipo === "bloqueio" ? "bloq" : "s-" + o.status,
            lbl,
            saldo = o.tipo === "reserva" ? o.total_hospedagem + o.consumo - o.pago : 0;
          lbl =
            o.tipo === "bloqueio"
              ? '<span class="bn">' + esc(o.motivo || "Bloqueado") + "</span>"
              : (cont ? "◂ " : "") +
                '<span class="bn">' +
                (o.grupo_nome ? "" + esc(o.grupo_nome) : esc(o.hospede)) +
                "</span>" +
                (w > 150
                  ? '<span class="bi">' +
                    (o.adultos + o.criancas) +
                    "p" +
                    (saldo > 0.009 && o.status !== "pre" ? " · " + brl(saldo) : "") +
                    "</span>"
                  : "") +
                (saldo > 0.009 && o.status !== "pre" && o.tipo === "reserva" ? '<span class="sd" title="Saldo a receber"></span>' : "");
          var tip =
            o.tipo === "bloqueio"
              ? "Bloqueado: " + (o.motivo || "") + " (" + fd(o.checkin) + " → " + fd(o.checkout) + ")"
              : o.hospede +
                " · " +
                STAT[o.status] +
                " · " +
                ORIG[o.origem] +
                " · " +
                fd(o.checkin) +
                " → " +
                fd(o.checkout) +
                " · " +
                o.adultos +
                " ad + " +
                o.criancas +
                " cr" +
                (o.n_quartos > 1 ? " · grupo com " + o.n_quartos + " quartos" : "") +
                " · total " +
                brl(o.total_hospedagem + o.consumo) +
                ", pago " +
                brl(o.pago);
          var fx = o.tipo === "bloqueio" ? "bloqueio" : o.status;
          h +=
            '<div class="bar ' +
            cls +
            (cont ? " cont" : "") +
            (o.checkin === S.mapDia ? " chega" : "") +
            (o.checkout === S.mapDia ? " sai" : "") +
            '" style="left:' +
            left +
            "px;width:" +
            w +
            "px;" +
            (o.tipo === "reserva" ? "--oc:var(--o-" + o.origem + ")" : "--oc:transparent") +
            '" data-o="' +
            o.id +
            '" data-f="' +
            fx +
            '" data-saldo="' +
            (saldo > 0.009 ? 1 : 0) +
            '" data-nome="' +
            esc(((o.hospede || "") + " " + (o.grupo_nome || "") + " " + (o.motivo || "")).toLowerCase()) +
            '" data-tip="' +
            esc(tip) +
            '">' +
            lbl +
            '<span class="rs"></span></div>';
        });
      h += "</div></div>";
    });
    h += "</div>";
    $("#mw").innerHTML = h;
    if (S._mapDir) {
      var mp = $("#map");
      if (mp) {
        mp.classList.add(S._mapDir < 0 ? "entra-e" : "entra-d");
        setTimeout(function () {
          mp.classList.remove("entra-e", "entra-d");
        }, 400);
      }
      S._mapDir = 0;
    }
    mapaCabe();
    painelDia();
    aplicaFiltroMapa();
    $$(".map-head .day[data-dia]").forEach(function (d) {
      d.onclick = function () {
        S.mapDia = d.dataset.dia;
        desenhaMapa(S._mapArgs[0], S._mapArgs[1]);
      };
    });
    var mw = $("#mw");
    if (S._mapKeep != null) {
      mw.scrollLeft = S._mapKeep;
      S._mapKeep = null;
    }
    if (S._mapIr0) {
      S._mapIr0 = 0;
      mw.scrollLeft = 0;
    }
    if (S._mapIrFim) {
      S._mapIrFim = 0;
      mw.scrollLeft = mw.scrollWidth;
    }
    if (!desenhaMapa._scrolled) {
      var offs = mw.scrollWidth - mw.clientWidth < cw * 2 ? 0 : dias(ini, td);
      if (offs > 3) mw.scrollLeft = (offs - 2) * cw;
      desenhaMapa._scrolled = true;
    }
    ligaMapa(ini, n, cw);
  }

  /* ---- mapa: resumo do dia escolhido e filtros ---- */
  function painelDia() {
    var box = $("#mp-dia");
    if (!box) return;
    var d = S.mapDia || hojeStr(),
      it = S.mapItens || [],
      qs = S.boot.quartos.filter(function (q) {
        return q.ativo;
      });
    var res = it.filter(function (o) {
      return o.tipo === "reserva" && o.status !== "cancelada";
    });
    var oc = res.filter(function (o) {
        return o.checkin <= d && o.checkout > d;
      }),
      bl = it.filter(function (o) {
        return o.tipo === "bloqueio" && o.checkin <= d && o.checkout > d;
      });
    var ch = res.filter(function (o) {
        return o.checkin === d;
      }),
      sa = res.filter(function (o) {
        return o.checkout === d;
      }),
      pre = res.filter(function (o) {
        return o.status === "pre" && o.checkout > d;
      });
    var ocq = {};
    oc.forEach(function (o) {
      ocq[o.quarto_id] = 1;
    });
    var livres = qs.length - Object.keys(ocq).length - bl.length;
    var pes = oc.reduce(function (a, o) {
      return a + o.adultos + o.criancas;
    }, 0);
    var rec = res
      .filter(function (o) {
        return o.status !== "pre" && o.checkout >= d && o.checkin <= add(d, 7);
      })
      .reduce(function (a, o) {
        return a + Math.max(0, o.total_hospedagem + o.consumo - o.pago);
      }, 0);
    var ehHoje = d === hojeStr();
    box.innerHTML =
      '<div class="md-t"><b>' +
      (ehHoje ? "Hoje, " : "") +
      fd(d, { weekday: "long", day: "2-digit", month: "long" }) +
      "</b>" +
      (ehHoje ? "" : '<button class="lnk" id="md-h">voltar para hoje</button>') +
      "</div>" +
      '<div class="md-k">' +
      '<button class="md-c" data-l="ch"><small>Chegadas</small><b>' +
      ch.length +
      "</b></button>" +
      '<button class="md-c" data-l="sa"><small>Saídas</small><b>' +
      sa.length +
      "</b></button>" +
      '<button class="md-c" data-l="oc"><small>Ocupados</small><b>' +
      Object.keys(ocq).length +
      "<i>/" +
      qs.length +
      "</i></b><span>" +
      pes +
      " pessoas</span></button>" +
      '<div class="md-c' +
      (livres <= 0 ? " alerta" : "") +
      '"><small>Livres</small><b>' +
      Math.max(0, livres) +
      "</b>" +
      (bl.length ? "<span>" + bl.length + " bloqueado" + (bl.length > 1 ? "s" : "") + "</span>" : "") +
      "</div>" +
      '<button class="md-c' +
      (pre.length ? " aviso" : "") +
      '" data-l="pre"><small>Pré-reservas</small><b>' +
      pre.length +
      "</b><span>aguardam pagamento</span></button>" +
      '<div class="md-c"><small>A receber · 7 dias</small><b class="md-v">' +
      brl(rec) +
      "</b></div></div>";
    var h = $("#md-h");
    if (h)
      h.onclick = function () {
        S.mapDia = hojeStr();
        S.mapIni = hojeStr().slice(0, 8) + "01";
        desenhaMapa._scrolled = false;
        VIEWS.mapa();
      };
    var LS = {
      ch: ["Chegadas", ch],
      sa: ["Saídas", sa],
      oc: ["Hospedados neste dia", oc],
      pre: ["Pré-reservas aguardando pagamento", pre],
    };
    $$(".md-c[data-l]", box).forEach(function (b) {
      b.onclick = function () {
        var l = LS[b.dataset.l];
        modal(
          "<h3>" +
            l[0] +
            '</h3><p class="muted tiny">' +
            fd(d, { weekday: "long", day: "2-digit", month: "2-digit" }) +
            "</p>" +
            (l[1].length
              ? '<div class="md-lista">' +
                l[1]
                  .map(function (o) {
                    var sd = o.total_hospedagem + o.consumo - o.pago;
                    return (
                      '<button class="md-it" data-r="' +
                      o.reserva_id +
                      '"><b>' +
                      esc(o.grupo_nome || o.hospede) +
                      "</b><small>" +
                      esc(nomeQuarto(o.quarto_id)) +
                      " · " +
                      fd(o.checkin) +
                      " → " +
                      fd(o.checkout) +
                      " · " +
                      (o.adultos + o.criancas) +
                      " pess." +
                      (sd > 0.009 ? " · saldo " + brl(sd) : "") +
                      "</small></button>"
                    );
                  })
                  .join("") +
                "</div>"
              : '<div class="empty">Nada neste dia.</div>') +
            '<div class="acts"><button class="btn sec" id="md-x">Fechar</button></div>',
        );
        $("#md-x").onclick = fechaModal;
        $$(".md-it").forEach(function (x) {
          x.onclick = function () {
            fechaModal();
            abreReserva(+x.dataset.r);
          };
        });
      };
    });
  }
  function aplicaFiltroMapa() {
    var q = (S.mapBusca || "").trim().toLowerCase(),
      f = S.mapFiltro || "todas",
      n = 0;
    $$("#map .bar").forEach(function (b) {
      var ok = (!q || b.dataset.nome.indexOf(q) >= 0) && (f === "todas" || (f === "saldo" ? b.dataset.saldo === "1" : b.dataset.f === f));
      b.classList.toggle("apaga", !ok);
      b.classList.toggle("acha", ok && (!!q || f !== "todas"));
      if (ok) n++;
    });
    var w = $("#mp-res");
    if (!w) {
      var fl = $(".mp-fil");
      if (fl) {
        fl.insertAdjacentHTML("beforeend", '<span class="muted tiny" id="mp-res"></span>');
        w = $("#mp-res");
      }
    }
    if (w) w.textContent = q || f !== "todas" ? n + " encontrada" + (n === 1 ? "" : "s") : "";
    if (q) {
      var pri = $("#map .bar.acha");
      if (pri) {
        var mw = $("#mw");
        var l = parseFloat(pri.style.left);
        if (l < mw.scrollLeft || l > mw.scrollLeft + mw.clientWidth - 80) mw.scrollTo({ left: Math.max(0, l - 60), behavior: "smooth" });
      }
    }
  }
  function ligaMapa(ini, n, cw) {
    var map = $("#map");
    if (!map) return;
    var rows = $$(".mrow[data-q]", map);
    function rowAt(y) {
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i].getBoundingClientRect();
        if (y >= r.top && y < r.bottom) return rows[i];
      }
      return null;
    }
    // ---- arrastar reserva/bloqueio ----
    $$(".bar", map).forEach(function (bar) {
      bar.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        var o = S.mapItens.filter(function (x) {
          return x.id === +bar.dataset.o;
        })[0];
        if (!o) return;
        var resize = e.target.classList.contains("rs"),
          x0 = e.clientX,
          y0 = e.clientY,
          moved = false,
          left0 = parseFloat(bar.style.left),
          w0 = parseFloat(bar.style.width),
          row0 = bar.closest(".mrow"),
          alvo = row0,
          dd = 0,
          dn = 0;
        bar.setPointerCapture(e.pointerId);
        var mv = function (ev) {
          var dx = ev.clientX - x0,
            dy = ev.clientY - y0;
          if (!moved && Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          moved = true;
          bar.classList.add("drag");
          $("#tip").style.opacity = 0;
          if (resize) {
            dn = Math.round(dx / cw);
            var nw = Math.max(cw - 4, w0 + dn * cw);
            bar.style.width = nw + "px";
            dn = Math.round((nw - w0) / cw);
          } else {
            dd = Math.round(dx / cw);
            bar.style.left = left0 + dd * cw + "px";
            var r = rowAt(ev.clientY);
            if (r) {
              alvo = r;
              bar.style.transform = "translateY(" + (r.getBoundingClientRect().top - row0.getBoundingClientRect().top) + "px)";
            }
          }
          var ni = add(o.checkin, resize ? 0 : dd),
            no = add(o.checkout, resize ? dn : dd),
            qid = +alvo.dataset.q;
          var q = S.boot.quartos.filter(function (x) {
            return x.id === qid;
          })[0];
          var bad =
            no <= ni ||
            S.mapItens.some(function (x) {
              return x.id !== o.id && x.quarto_id === qid && x.checkin < no && ni < x.checkout;
            }) ||
            (o.tipo === "reserva" && q && o.adultos + o.criancas > q.capacidade);
          bar.classList.toggle("bad", bad);
          bar.classList.toggle("ok", !bad);
        };
        var up = function () {
          bar.removeEventListener("pointermove", mv);
          bar.removeEventListener("pointerup", up);
          bar.removeEventListener("pointercancel", up);
          if (!moved) {
            if (o.tipo === "reserva") abreReserva(o.reserva_id);
            else opcoesBloqueio(o);
            return;
          }
          var ni = add(o.checkin, resize ? 0 : dd),
            no = add(o.checkout, resize ? dn : dd),
            qid = +alvo.dataset.q;
          if (ni === o.checkin && no === o.checkout && qid === o.quarto_id) {
            desenhaMapa(ini, n);
            return;
          }
          var bad = bar.classList.contains("bad"),
            txt =
              "<b>" +
              esc(o.tipo === "bloqueio" ? "Bloqueio" : o.hospede) +
              "</b><br>" +
              esc(nomeQuarto(o.quarto_id)) +
              " · " +
              fd(o.checkin) +
              " → " +
              fd(o.checkout) +
              "<br>para <b>" +
              esc(nomeQuarto(qid)) +
              " · " +
              fd(ni) +
              " → " +
              fd(no) +
              "</b> (" +
              dias(ni, no) +
              " noites)";
          if (
            o.tipo === "reserva" &&
            qid !== o.quarto_id &&
            catDe(
              (
                S.boot.quartos.filter(function (x) {
                  return x.id === qid;
                })[0] || {}
              ).categoria_id,
            ).id !==
              catDe(
                (
                  S.boot.quartos.filter(function (x) {
                    return x.id === o.quarto_id;
                  })[0] || {}
                ).categoria_id,
              ).id
          )
            txt += "<br><small>Outra categoria: a diária será recalculada pela tabela.</small>";
          if (bad) txt += '<br><br><b style="color:var(--err)">Parece haver conflito ou o quarto não comporta. O sistema vai conferir.</b>';
          confirma(
            o.tipo === "bloqueio" ? "Mover bloqueio?" : qid !== o.quarto_id ? "Transferir reserva?" : "Remarcar datas?",
            txt,
            "Confirmar",
          ).then(function (sim) {
            if (!sim) {
              desenhaMapa(ini, n);
              return;
            }
            tenta(G("mover", { id: o.id, quarto_id: qid, checkin: ni, checkout: no }), "Mapa atualizado ✓")
              .then(carregaMapa)
              .catch(function () {
                desenhaMapa(ini, n);
              });
          });
        };
        bar.addEventListener("pointermove", mv);
        bar.addEventListener("pointerup", up);
        bar.addEventListener("pointercancel", up);
      });
    });
    // ---- selecionar dias vazios para criar ----
    $$(".mrow[data-q] .cells", map).forEach(function (cells) {
      cells.addEventListener("pointerdown", function (e) {
        var c = e.target.closest(".cell");
        if (!c || e.button !== 0) return;
        if (e.pointerType === "touch") {
          /* no celular: toque simples cria reserva de 1 noite */ c.dataset.touch = 1;
        }
        var qid = +cells.parentNode.dataset.q,
          d0 = c.dataset.d,
          d1 = d0,
          lista = $$(".cell", cells);
        var pinta = function () {
          var a = d0 < d1 ? d0 : d1,
            z = d0 < d1 ? d1 : d0;
          lista.forEach(function (x) {
            x.classList.toggle("sel", x.dataset.d >= a && x.dataset.d <= z);
          });
        };
        pinta();
        if (e.pointerType !== "touch") cells.setPointerCapture(e.pointerId);
        var mv = function (ev) {
          var el = document.elementFromPoint(ev.clientX, ev.clientY);
          el = el && el.closest(".cell");
          if (el && el.parentNode === cells) {
            d1 = el.dataset.d;
            pinta();
          }
        };
        var up = function () {
          cells.removeEventListener("pointermove", mv);
          cells.removeEventListener("pointerup", up);
          var a = d0 < d1 ? d0 : d1,
            z = d0 < d1 ? d1 : d0;
          lista.forEach(function (x) {
            x.classList.remove("sel");
          });
          escolhaCelula(qid, a, add(z, 1));
        };
        cells.addEventListener("pointermove", mv);
        cells.addEventListener("pointerup", up);
      });
    });
  }
  function escolhaCelula(qid, ci, co) {
    modal(
      "<h3>" +
        esc(nomeQuarto(qid)) +
        "</h3><p>" +
        fd(ci, { weekday: "short", day: "2-digit", month: "2-digit" }) +
        " → " +
        fd(co, { weekday: "short", day: "2-digit", month: "2-digit" }) +
        " · " +
        dias(ci, co) +
        ' noite(s)</p><div class="grid" style="gap:8px"><button class="btn agua" id="c-r">' +
        ic("plus", 16) +
        'Criar reserva aqui</button><button class="btn sec" id="c-b">' +
        ic("lock", 16) +
        'Bloquear (manutenção)</button><button class="btn ghost" id="c-x">Cancelar</button></div>',
    );
    $("#c-r").onclick = function () {
      fechaModal();
      formReserva({
        quartos: [
          {
            quarto_id: qid,
            checkin: ci,
            checkout: co,
            adultos: Math.min(
              2,
              (
                S.boot.quartos.filter(function (q) {
                  return q.id === qid;
                })[0] || {}
              ).capacidade || 2,
            ),
            criancas: 0,
          },
        ],
      });
    };
    $("#c-b").onclick = function () {
      fechaModal();
      formBloqueio({ quarto_id: qid, checkin: ci, checkout: co });
    };
    $("#c-x").onclick = fechaModal;
  }
  function opcoesBloqueio(o) {
    modal(
      "<h3>" +
        esc(nomeQuarto(o.quarto_id)) +
        " bloqueado</h3><p>" +
        esc(o.motivo || "Manutenção") +
        "<br>" +
        fd(o.checkin) +
        " → " +
        fd(o.checkout) +
        '</p><div class="acts"><button class="btn sec" id="b-x">Fechar</button><button class="btn danger" id="b-d">Desbloquear</button></div>',
    );
    $("#b-x").onclick = fechaModal;
    $("#b-d").onclick = function () {
      fechaModal();
      tenta(G("bloqueio_remover", { id: o.id }), "Quarto liberado ✓").then(carregaMapa);
    };
  }
  function formBloqueio(p) {
    var opts = S.boot.quartos
      .filter(function (q) {
        return q.ativo;
      })
      .map(function (q) {
        return (
          '<label style="display:flex;gap:6px;align-items:center;font-weight:500;font-size:13px"><input type="checkbox" name="q' +
          q.id +
          '" ' +
          (p.quarto_id === q.id ? "checked" : "") +
          ">" +
          esc(q.nome) +
          "</label>"
        );
      })
      .join("");
    pergunta(
      "Bloquear quartos",
      "Use para manutenção, reforma ou uso próprio. O quarto some da venda no site e no mapa fica cinza.",
      '<div class="row"><label class="f">De<input type="date" name="checkin" required value="' +
        (p.checkin || hojeStr()) +
        '"></label><label class="f">Até (dia que libera)<input type="date" name="checkout" required value="' +
        (p.checkout || add(hojeStr(), 1)) +
        '"></label></div><label class="f">Motivo<input name="motivo" value="Manutenção" maxlength="200"></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:200px;overflow:auto">' +
        opts +
        "</div>",
      "Bloquear",
    ).then(function (o) {
      if (!o) return;
      var ids = Object.keys(o)
        .filter(function (k) {
          return /^q\d+$/.test(k) && o[k];
        })
        .map(function (k) {
          return +k.slice(1);
        });
      if (!ids.length) {
        toast("Escolha pelo menos um quarto", true);
        return;
      }
      tenta(G("bloqueio_criar", { quartos: ids, checkin: o.checkin, checkout: o.checkout, motivo: o.motivo }), "Bloqueado ✓").then(
        function () {
          if (S.tab === "mapa") carregaMapa();
        },
      );
    });
  }

  function editaHospedes(id, titular, lista, cap, depois) {
    modal(
      '<h3>Hóspedes da reserva</h3><p class="muted tiny" style="margin:0 0 10px">Titular: <b>' +
        esc(titular) +
        "</b>. Cadastre os demais (até " +
        Math.max(1, cap - 1) +
        ' pela ocupação, máx. 12). Para o check-in, a lei pede documento e nascimento de todos (FNRH). Para menores de 18 anos, escolha o vínculo: se não estiverem com pai, mãe ou responsável legal, confira a autorização escrita dos pais com firma reconhecida (ECA, art. 82). Bebês podem usar a certidão de nascimento.</p><form id="hp-f"><div class="hpe" id="hp-e"></div><div class="acts" style="margin-top:14px"><button type="button" class="btn sec" id="hp-x">Voltar</button><button class="btn agua">Salvar hóspedes</button></div></form>',
    );
    $("#modal").classList.add("largo");
    var ed = hpEditor($("#hp-e"), lista, Math.min(3, Math.max(1, cap - 1)));
    $("#hp-x").onclick = function () {
      $("#modal").classList.remove("largo");
      fechaModal();
    };
    $("#hp-f").onsubmit = function (e) {
      e.preventDefault();
      var v = ed.get();
      tenta(G0("acompanhantes", { id: id, acompanhantes_dados: v }), "Hóspedes salvos ✓")
        .then(function () {
          $("#modal").classList.remove("largo");
          fechaModal();
          depois();
        })
        .catch(function () {});
    };
    setTimeout(function () {
      var i = $("#hp-e input");
      if (i && !i.value) i.focus();
    }, 60);
  }
  /* =================== RESERVA: detalhes =================== */
  function abreReserva(id) {
    abre("Carregando…", '<div class="empty">…</div>');
    G("reserva_get", { id: id })
      .then(function (d) {
        var r = d.reserva,
          h = r.hospede,
          tot = r.total_hospedagem + r.consumo,
          saldo = tot - r.pago,
          ab = ["pre", "confirmada", "hospedada"].indexOf(r.status) >= 0;
        var noites = r.checkin && r.checkout ? dias(r.checkin, r.checkout) : 0;
        var dCurta = function (x) {
          var dt = new Date(String(x).slice(0, 10) + "T12:00:00");
          return (
            "<b>" +
            dt.getDate() +
            " " +
            ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][dt.getMonth()] +
            "</b><span>" +
            ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][dt.getDay()] +
            "</span>"
          );
        };
        var b =
          '<section class="rh"><div class="rh-top"><div class="rh-tags">' +
          stTag(r.status) +
          orTag(r.origem) +
          (r.motivo ? '<span class="tag tag-mot">' + esc(motivoTxt(r.motivo)) + "</span>" : "") +
          (r.grupo_nome ? '<span class="tag">' + esc(r.grupo_nome) + "</span>" : "") +
          '</div><h2 class="rh-n">' +
          esc(nomeBonito(h.nome)) +
          '</h2><div class="rh-c">' +
          (h.telefone
            ? '<a href="' + wa(h.telefone) + '" target="_blank" rel="noopener">' + ic("wa", 14) + ftel(h.telefone) + "</a>"
            : "<span>sem telefone</span>") +
          (h.email ? "<span>" + esc(h.email) + "</span>" : "") +
          (h.cidade ? "<span>" + esc(h.cidade) + "</span>" : "") +
          '</div></div><div class="rh-f"><div><small>Chegada</small>' +
          dCurta(r.checkin) +
          "</div><div><small>Saída</small>" +
          dCurta(r.checkout) +
          "</div><div><small>Estadia</small><b>" +
          noites +
          (noites === 1 ? " noite" : " noites") +
          "</b><span>" +
          r.adultos +
          (r.adultos === 1 ? " adulto" : " adultos") +
          (r.criancas ? " + " + r.criancas + (r.criancas === 1 ? " criança" : " crianças") : "") +
          '</span></div><div class="rh-s' +
          (saldo > 0.009 ? " deve" : "") +
          '"><small>' +
          (saldo > 0.009 ? "Falta receber" : saldo < -0.009 ? "A devolver" : "Pagamento") +
          "</small><b>" +
          (Math.abs(saldo) > 0.009 ? brl(Math.abs(saldo)) : "Quitado") +
          "</b><span>total " +
          brl(tot) +
          '</span></div></div><div class="rh-q">' +
          d.quartos
            .map(function (q) {
              return '<span class="rh-qt">' + esc(q.quarto) + "</span>";
            })
            .join("") +
          "</div>" +
          (r.obs ? '<div class="rp-obs">' + esc(r.obs) + "</div>" : "") +
          (r.motivo_status ? '<div class="tiny muted" style="margin-top:6px">Motivo: ' + esc(r.motivo_status) + "</div>" : "") +
          "</section>";
        S._cuidR = {
          id: r.id,
          codigo: r.codigo,
          nome: h.nome,
          checkin: r.checkin,
          quarto_id: (d.quartos[0] || {}).quarto_id || null,
        };
        r.link_checkin =
          r.checkin_token && (r.status === "pre" || r.status === "confirmada")
            ? location.origin +
              (/\.html$/.test(location.pathname) ? "/checkin.html" : "/checkin") +
              "?t=" +
              encodeURIComponent(r.checkin_token)
            : "";
        // falar com o hóspede: mensagens prontas do WhatsApp e e-mail de confirmação, à vista
        if (r.status !== "cancelada" && r.status !== "no_show") {
          var sug = msgSugeridas(r),
            tps = MSG_TIPOS.filter(function (t) {
              return (t[0] !== "checkin" || r.link_checkin) && (t[0] !== "conta" || r.conta_token);
            }).sort(function (a, c) {
              return (sug.indexOf(c[0]) >= 0) - (sug.indexOf(a[0]) >= 0);
            }),
            emOk = h.email && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(h.email),
            emEm = (r.mensagens || {}).email_confirmacao;
          b +=
            '<div class="card rp-fala"><div class="rp-fh"><h3>' +
            ic("wa", 16) +
            " Mensagens para " +
            esc(nomeBonito(h.nome).split(" ")[0]) +
            "</h3>" +
            (h.telefone
              ? '<a class="rp-cv" target="_blank" rel="noopener" href="' + wa(h.telefone) + '">Abrir conversa</a>'
              : '<span class="tiny muted">sem WhatsApp na reserva</span>') +
            '</div><div class="rp-ms' +
            (S._rpMsAb || !sug.length ? " ab" : "") +
            '">' +
            tps
              .map(function (t, i) {
                var e = (r.mensagens || {})[t[0]],
                  sg = sug.indexOf(t[0]) >= 0;
                return (
                  (i ===
                  sug.filter(function (k) {
                    return tps.some(function (t2) {
                      return t2[0] === k;
                    });
                  }).length
                    ? '<button type="button" class="rp-mais" id="rp-mais">' + (S._rpMsAb ? "Menos" : "Outras mensagens") + "</button>"
                    : "") +
                  '<button class="rp-m' +
                  (sg ? " sug" : " out") +
                  (e ? " ok" : "") +
                  '" data-msg="' +
                  t[0] +
                  '" title="' +
                  esc(t[2] || "") +
                  '">' +
                  (e ? "✓ " : "") +
                  esc(t[1]) +
                  (e ? "<small>" + esc(fd(e, { day: "2-digit", month: "2-digit" })) + "</small>" : "") +
                  "</button>"
                );
              })
              .join("") +
            '<a class="rp-m out" target="_blank" rel="noopener" href="' +
            (h.telefone ? wa(h.telefone, msgReserva(r, d)) : "#") +
            '"' +
            (h.telefone ? "" : ' data-semzap="1"') +
            ">Resumo da reserva</a></div>" +
            (r.status === "confirmada" || r.status === "hospedada"
              ? '<div class="rp-em"><span>E-mail de confirmação: ' +
                (emEm
                  ? "<b>enviado " + esc(fdt(emEm)) + "</b>"
                  : !emOk
                    ? '<span class="muted">o hóspede não tem e-mail na reserva</span>'
                    : S.boot && S.boot.email === false
                      ? '<span class="muted">envio ainda não configurado</span>'
                      : '<span class="muted">ainda não enviado</span>') +
                "</span>" +
                (emOk ? '<button class="btn sm sec" id="r-email">' + (emEm ? "Reenviar" : "Enviar agora") + "</button>" : "") +
                "</div>"
              : "") +
            "</div>";
        }
        b += perfilCard(r, h, d.anteriores || []);
        var docs = "";
        if (["pre", "confirmada", "hospedada", "finalizada"].indexOf(r.status) >= 0) docs += checkinCard(r);
        if (r.status !== "cancelada" && r.status !== "no_show") {
          docs +=
            '<div class="card rst-c' +
            (r.restricoes ? " tem" : "") +
            '"><h3>Alimentação <span class="sp"></span>' +
            (pode("reservas") || pode("mapa")
              ? '<button class="btn sm ghost" id="r-rst">' + (r.restricoes ? "Editar" : "Anotar") + "</button>"
              : "") +
            '</h3><p style="margin:0">' +
            (r.restricoes ? "" + esc(r.restricoes) : '<span class="muted">Nenhuma alergia ou restrição informada.</span>') +
            '</p><p class="tiny muted" style="margin:6px 0 0">Aparece na lista do café da manhã. O hóspede também responde na ficha.</p></div>';
          docs += fichaCard(r);
        }
        var acsD = hpLista(r.acompanhantes_dados, r.acompanhantes),
          acs = acsD.map(function (x) {
            return x.nome;
          });
        var docTxt = function (x) {
          var t = [];
          if (x.doc) t.push((DOC_T[x.doc_tipo] || "Doc.") + " " + x.doc);
          if (x.nascimento) {
            var id = idadeEm(x.nascimento, r.checkin);
            t.push(fd(x.nascimento, { day: "2-digit", month: "2-digit", year: "numeric" }) + " (" + id + " anos)");
          }
          if (x.parentesco) t.push(x.parentesco);
          return t.join(" · ");
        };
        var hpc =
          '<div class="hp-card"><h3>Hóspedes <small class="muted tiny" style="font-family:inherit;font-weight:500">' +
          (1 + acs.length) +
          " de " +
          (r.adultos + r.criancas) +
          '</small><span class="sp"></span>' +
          (pode("reservas") || pode("mapa")
            ? '<button class="btn sm agua" id="r-hsp">' + ic("plus", 14) + (acs.length ? "Editar" : "Incluir hóspedes") + "</button>"
            : "") +
          "</h3>" +
          '<div class="list"><div class="li"><div class="m"><b>' +
          esc(h.nome) +
          ' <span class="tag">titular</span></b><small>' +
          (h.documento ? esc(h.documento) : '<span style="color:var(--txt3)">sem documento</span>') +
          (h.nascimento
            ? " · " +
              fd(String(h.nascimento).slice(0, 10), { day: "2-digit", month: "2-digit", year: "numeric" }) +
              " (" +
              idadeEm(String(h.nascimento).slice(0, 10), r.checkin) +
              " anos)"
            : "") +
          "</small></div></div>" +
          acsD
            .map(function (x) {
              var d = docTxt(x),
                menor = x.nascimento && idadeEm(x.nascimento, r.checkin) < 18;
              return (
                '<div class="li"><div class="m"><b>' +
                esc(x.nome) +
                (menor ? ' <span class="tag" style="background:#FFF1DC;color:#9A5B00">menor</span>' : "") +
                "</b><small>" +
                (d ? esc(d) : '<span style="color:var(--txt3)">sem documento</span>') +
                "</small></div></div>"
              );
            })
            .join("") +
          "</div>" +
          (acs.length < r.adultos + r.criancas - 1
            ? '<p class="tiny muted" style="margin:8px 0 0">Cadastre quem está com o titular (nome e documento): agiliza o check-in e, no Bar, o pedido fica com o nome de quem pediu.</p>'
            : "") +
          "</div>";
        var qtc =
          '<div class="rp-sub"><h4>Diárias</h4><div class="list">' +
          d.quartos
            .map(function (q) {
              return (
                '<div class="li"><div class="m"><b>' +
                esc(q.quarto) +
                "</b><small>" +
                fd(q.checkin) +
                " → " +
                fd(q.checkout) +
                " · " +
                q.adultos +
                " ad" +
                (q.criancas ? " + " + q.criancas + " cr" : "") +
                '</small></div><span class="num">' +
                brl(q.valor_diaria) +
                "/noite</span></div>"
              );
            })
            .join("") +
          "</div></div>";
        var finc =
          '<div class="rp-sub"><h4>Valores e pagamentos</h4>' +
          '<div class="sum"><span>Hospedagem</span><span>' +
          brl(r.valor_hospedagem) +
          "</span>" +
          (r.desconto ? "<span>Desconto</span><span>− " + brl(r.desconto) + "</span>" : "") +
          "<span>Consumo / extras</span><span>" +
          brl(r.consumo) +
          '</span><span class="t">Total</span><span class="t">' +
          brl(tot) +
          '</span><span>Pago</span><span style="color:var(--ok);font-weight:700">' +
          brl(r.pago) +
          '</span><span style="font-weight:800">' +
          (saldo < -0.009 ? "A devolver" : "Saldo") +
          '</span><span style="font-weight:800;color:' +
          (saldo > 0.009 ? "var(--err)" : "var(--ok)") +
          '">' +
          brl(Math.abs(saldo)) +
          "</span></div>" +
          (r.sinal_previsto
            ? '<p class="tiny muted" style="margin:10px 0 0">Sinal combinado: <b>' +
              brl(r.sinal_previsto) +
              "</b>" +
              (r.pago >= r.sinal_previsto ? " ✓ recebido" : " — falta " + brl(r.sinal_previsto - r.pago)) +
              "</p>"
            : "") +
          (r.condicoes_pagamento
            ? '<p class="tiny" style="margin:8px 0 0;background:var(--areia);padding:8px 10px;border-radius:8px">' +
              esc(r.condicoes_pagamento) +
              "</p>"
            : "") +
          (d.pagamentos.length
            ? '<table class="t" style="margin-top:10px"><tbody>' +
              d.pagamentos
                .map(function (p) {
                  return (
                    "<tr><td>" +
                    fd(p.data) +
                    "</td><td><b>" +
                    { sinal: "Sinal", saldo: "Saldo", extra: "Extra", reembolso: "Reembolso" }[p.tipo] +
                    "</b> · " +
                    esc(p.forma) +
                    (p.obs ? ' <span class="muted">(' + esc(p.obs) + ")</span>" : "") +
                    '</td><td class="num" style="color:' +
                    (p.tipo === "reembolso" ? "var(--err)" : "inherit") +
                    '">' +
                    (p.tipo === "reembolso" ? "− " : "") +
                    brl(p.valor) +
                    "</td>" +
                    (P() === "dono"
                      ? '<td style="width:30px"><button class="btn ghost sm" data-pdel="' + p.id + '" title="Apagar">×</button></td>'
                      : "") +
                    "</tr>"
                  );
                })
                .join("") +
              "</tbody></table>"
            : "") +
          "</div>";
        var conc =
          '<div class="rp-sub"><h4>Consumo</h4>' +
          "" +
          (d.lancamentos.length
            ? '<table class="t"><tbody>' +
              d.lancamentos
                .map(function (l) {
                  return (
                    '<tr style="' +
                    (l.cancelado ? "opacity:.45;text-decoration:line-through" : "") +
                    '"><td class="tiny muted">' +
                    fdt(l.criado_em) +
                    "</td><td>" +
                    +l.qtd +
                    "× " +
                    esc(l.descricao) +
                    (l.quarto || l.pessoa
                      ? ' <span class="muted tiny">' + esc([l.quarto, l.pessoa].filter(Boolean).join(" · ")) + "</span>"
                      : "") +
                    '</td><td class="num">' +
                    brl(l.total) +
                    '</td><td style="width:30px">' +
                    (!l.cancelado ? '<button class="btn ghost sm" data-lcan="' + l.id + '" title="Cancelar">×</button>' : "") +
                    "</td></tr>"
                  );
                })
                .join("") +
              "</tbody></table>"
            : '<div class="muted tiny">Nada lançado.</div>') +
          "</div>";
        var cx = ["cancelada", "no_show"].indexOf(r.status) < 0;
        b +=
          '<div class="card rp-din"><h3>Dinheiro<span class="sp"></span>' +
          (cx && (ab || r.status === "finalizada") ? '<button class="btn sm sec" id="r-lan">+ Consumo</button>' : "") +
          (ab || r.status === "finalizada" ? '<button class="btn sm agua" id="r-pag">Receber</button>' : "") +
          "</h3>" +
          '<div class="rp-3"><div><small>Total</small><b>' +
          brl(tot) +
          '</b></div><div><small>Pago</small><b style="color:var(--ok)">' +
          brl(r.pago) +
          "</b></div><div><small>" +
          (saldo < -0.009 ? "A devolver" : "Falta") +
          '</small><b style="color:' +
          (saldo > 0.009 ? "var(--err)" : "var(--ok)") +
          '">' +
          brl(Math.abs(saldo)) +
          "</b></div></div>" +
          (r.status === "pre" && r.sinal_previsto && r.pago < r.sinal_previsto
            ? '<p class="tiny" style="margin:10px 0 0">Sinal combinado: <b>' +
              brl(r.sinal_previsto) +
              "</b>. Quando o hóspede pagar, toque em <b>Receber</b>.</p>"
            : "") +
          '<details class="rp-det"><summary>Ver diárias, pagamentos e consumo</summary>' +
          qtc +
          finc +
          conc +
          "</details></div>";
        if (cx) b += '<div class="card rp-hd">' + hpc + (docs ? '<div class="rp-docs">' + docs + "</div>" : "") + "</div>";
        if (d.anteriores.length)
          b +=
            '<details class="card"><summary style="font-weight:700;cursor:pointer">Outras estadias deste hóspede (' +
            d.anteriores.length +
            ')</summary><div class="list">' +
            d.anteriores
              .map(function (x) {
                return (
                  '<div class="li" style="cursor:pointer" data-res="' +
                  x.id +
                  '"><div class="m"><b>' +
                  fd(x.checkin, { day: "2-digit", month: "short", year: "numeric" }) +
                  " → " +
                  fd(x.checkout) +
                  "</b><small>#" +
                  esc(x.codigo) +
                  " · " +
                  brl(x.valor_hospedagem) +
                  "</small></div>" +
                  stTag(x.status) +
                  "</div>"
                );
              })
              .join("") +
            "</div></details>";
        b +=
          '<details class="card rp-hist"><summary style="font-weight:700;cursor:pointer">Histórico de alterações</summary><div class="list" style="margin-top:8px">' +
          (d.historico
            .map(function (a) {
              return (
                '<div class="li tiny"><div class="m"><b>' +
                esc(a.tabela) +
                " · " +
                esc(a.acao) +
                "</b><small>" +
                esc(a.por || "sistema") +
                " · " +
                fdt(a.em) +
                "</small></div></div>"
              );
            })
            .join("") || '<div class="muted tiny">Sem registros.</div>') +
          "</div></details>";
        var f = "";
        if (h.telefone && cx) f += '<button class="btn sec" id="r-wa">' + ic("wa", 16) + "WhatsApp</button>";
        f += '<button class="btn sec" id="r-mais2">Mais</button><span class="sp" style="flex:1"></span>';
        if (r.status === "pre") f += '<button class="btn agua rp-p" data-rst="confirmada">Confirmar reserva</button>';
        else if (r.status === "confirmada")
          f += pendCheckin(r).length
            ? '<button class="btn agua rp-p" id="r-ckp">Completar ficha para o check-in</button>'
            : '<button class="btn agua rp-p" data-rst="hospedada">Fazer check-in</button>';
        else if (r.status === "hospedada")
          f +=
            '<button class="btn agua rp-p" data-rst="finalizada">Fazer check-out' +
            (saldo > 0.009 ? " · falta " + brl(saldo) : "") +
            "</button>";
        else if (r.status === "finalizada" && saldo > 0.009)
          f += '<button class="btn agua rp-p" id="r-pag2">Receber ' + brl(saldo) + "</button>";
        else if (!cx) f += '<button class="btn sec rp-p" data-rst="confirmada">Reabrir reserva</button>';
        b += "<div hidden>" + (ab ? '<button id="r-ed"></button><button id="r-mais"></button>' : "") + "</div>";
        abre('Reserva <span class="muted" style="font-weight:600">#' + esc(r.codigo) + "</span>", b, f);
        if ($("#rp-mais"))
          $("#rp-mais").onclick = function () {
            S._rpMsAb = !S._rpMsAb;
            this.parentNode.classList.toggle("ab", S._rpMsAb);
            this.textContent = S._rpMsAb ? "Menos" : "Outras mensagens";
          };
        var re = function () {
          abreReserva(id);
          if (S.tab === "mapa") carregaMapa();
          else if (VIEWS[S.tab] && S.tab !== "mapa") VIEWS[S.tab]();
        };
        $$("[data-rst]", $("#drawer")).forEach(function (x) {
          x.onclick = function () {
            mudaStatus(id, x.dataset.rst, re);
          };
        });
        if ($("#r-wa"))
          $("#r-wa").onclick = function () {
            modal(
              "<h3>WhatsApp · " +
                esc(h.nome.split(" ")[0]) +
                '</h3><p class="muted tiny" style="margin:-4px 0 12px">Escolha a mensagem. O texto abre pronto para conferir e enviar.</p><div class="wa-l">' +
                MSG_TIPOS.filter(function (t) {
                  return (t[0] !== "checkin" || r.link_checkin) && (t[0] !== "conta" || r.conta_token);
                })
                  .map(function (t) {
                    var e = (r.mensagens || {})[t[0]],
                      sg = msgSugeridas(r).indexOf(t[0]) >= 0;
                    return (
                      '<button class="wa-i' +
                      (sg ? " sug" : "") +
                      '" data-msg="' +
                      t[0] +
                      '"><b>' +
                      esc(t[1]) +
                      (sg ? ' <span class="tag st-pre">sugerida</span>' : "") +
                      "</b><small>" +
                      esc(t[2] || "") +
                      (e ? " · enviada " + esc(fd(e, { day: "2-digit", month: "2-digit" })) : "") +
                      "</small></button>"
                    );
                  })
                  .join("") +
                '<a class="wa-i" target="_blank" rel="noopener" href="' +
                wa(h.telefone, msgReserva(r, d)) +
                '"><b>Resumo da reserva</b><small>datas, suítes e valores</small></a><a class="wa-i" target="_blank" rel="noopener" href="' +
                wa(h.telefone) +
                '"><b>Só abrir a conversa</b><small>sem mensagem pronta</small></a></div><div class="acts"><button class="btn sec" id="m-n">Fechar</button></div>',
            );
            $("#m-n").onclick = fechaModal;
            $$("#modal [data-msg]").forEach(function (x) {
              x.onclick = function () {
                fechaModal();
                msgAbre(x.dataset.msg, r, d, function () {
                  abreReserva(id);
                });
              };
            });
            $$("#modal a.wa-i").forEach(function (a) {
              a.addEventListener("click", function () {
                fechaModal();
              });
            });
          };
        if ($("#r-pag2"))
          $("#r-pag2").onclick = function () {
            $("#r-pag").click();
          };
        $("#r-mais2").onclick = function () {
          var it = [];
          if (ab) it.push(["r2-ed", "Editar ou transferir", "mudar datas, suítes, valores ou hóspede"]);
          if (r.status === "pre") it.push(["r2-ckin", "Fazer check-in direto", "sem passar por confirmada"]);
          if (ab) it.push(["r2-cx", "Cancelar ou no-show", "libera as suítes no mapa e no site"]);
          if (r.status === "finalizada") it.push(["r2-re", "Reabrir reserva", "volta para confirmada"]);
          it.push(["r2-hist", "Histórico de alterações", "quem mudou o quê e quando"]);
          modal(
            "<h3>Reserva #" +
              esc(r.codigo) +
              '</h3><div class="wa-l">' +
              it
                .map(function (x) {
                  return (
                    '<button class="wa-i' +
                    (x[0] === "r2-cx" ? " dang" : "") +
                    '" id="' +
                    x[0] +
                    '"><b>' +
                    x[1] +
                    "</b><small>" +
                    x[2] +
                    "</small></button>"
                  );
                })
                .join("") +
              '</div><div class="acts"><button class="btn sec" id="m-n">Fechar</button></div>',
          );
          $("#m-n").onclick = fechaModal;
          var go = function (sel, fn) {
            var e = $(sel);
            if (e)
              e.onclick = function () {
                fechaModal();
                fn();
              };
          };
          go("#r2-ed", function () {
            $("#r-ed").click();
          });
          go("#r2-cx", function () {
            $("#r-mais").click();
          });
          go("#r2-ckin", function () {
            mudaStatus(id, "hospedada", re);
          });
          go("#r2-out", function () {
            mudaStatus(id, "finalizada", re);
          });
          go("#r2-re", function () {
            mudaStatus(id, "confirmada", re);
          });
          go("#r2-hist", function () {
            var dt = $("#drawer details.rp-hist");
            if (dt) {
              dt.open = true;
              dt.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          });
        };
        if ($("#r-ckp"))
          $("#r-ckp").onclick = function () {
            var c = $("#drawer .ck-card");
            if (c) {
              c.scrollIntoView({ behavior: "smooth", block: "start" });
              c.classList.add("pisca");
              setTimeout(function () {
                c.classList.remove("pisca");
              }, 1600);
            }
            toast("Complete a ficha de hospedagem para liberar o check-in.", true);
          };
        if ($("#r-email"))
          $("#r-email").onclick = function () {
            var bt = this;
            bt.disabled = true;
            G0("email_confirmacao", { id: id })
              .then(function (x) {
                toast("Confirmação enviada para " + x.para + " ✓");
                abreReserva(id);
              })
              .catch(function (e) {
                bt.disabled = false;
                toast(e.message, true);
              });
          };
        $$("[data-semzap]", $("#drawer")).forEach(function (a) {
          a.onclick = function (e) {
            e.preventDefault();
            toast("Esta reserva não tem WhatsApp cadastrado.", true);
          };
        });
        $$("[data-msg]", $("#drawer")).forEach(function (x) {
          x.onclick = function () {
            if (!h.telefone && x.dataset.msg !== "encaminhar") {
              toast("Esta reserva não tem WhatsApp cadastrado.", true);
              return;
            }
            msgAbre(x.dataset.msg, r, d, function () {
              abreReserva(id);
            });
          };
        });
        if ($("#r-perf"))
          $("#r-perf").onclick = function () {
            editaPerfil(h, re);
          };
        if ($("#r-rst"))
          $("#r-rst").onclick = function () {
            modal(
              '<h3>Alergias e restrições alimentares</h3><p class="tiny muted" style="margin:-6px 0 10px">Diga quais e de quem. Deixe em branco se não houver.</p><textarea id="rs-t" rows="3" maxlength="300" style="width:100%" placeholder="Ex.: Ana é celíaca; Pedro tem alergia a camarão">' +
                esc(r.restricoes || "") +
                '</textarea><div class="acts"><button class="btn sec" id="rs-n">Cancelar</button><button class="btn agua" id="rs-s">Salvar</button></div>',
            );
            $("#rs-n").onclick = fechaModal;
            $("#rs-s").onclick = function () {
              tenta(G("restricoes_salvar", { id: id, restricoes: $("#rs-t").value.trim() }), "Salvo ✓").then(function () {
                fechaModal();
                abreReserva(id);
              });
            };
          };
        if ($("#fc-cp"))
          $("#fc-cp").onclick = function () {
            var ok = function () {
              toast("Link copiado ✓");
            };
            if (navigator.clipboard)
              navigator.clipboard.writeText(r.link_checkin).then(ok, function () {
                prompt("Copie o link:", r.link_checkin);
              });
            else prompt("Copie o link:", r.link_checkin);
          };
        if ($("#fc-ok"))
          $("#fc-ok").onclick = function () {
            var v = $("#fc-ok").dataset.v === "1";
            tenta(G0("ficha_conferir", { id: id, ok: v }), v ? "Ficha conferida ✓" : "Desfeito").then(function () {
              abreReserva(id);
            });
          };
        if ($("#r-ed"))
          $("#r-ed").onclick = function () {
            formReserva({
              id: id,
              hospede: h,
              motivo: r.motivo || "",
              origem: r.origem,
              status: r.status,
              grupo_nome: r.grupo_nome,
              desconto: r.desconto,
              sinal_previsto: r.sinal_previsto,
              condicoes_pagamento: r.condicoes_pagamento,
              obs: r.obs,
              acompanhantes: r.acompanhantes || "",
              acompanhantes_dados: r.acompanhantes_dados || [],
              quartos: d.quartos.map(function (q) {
                return {
                  quarto_id: q.quarto_id,
                  checkin: q.checkin,
                  checkout: q.checkout,
                  adultos: q.adultos,
                  criancas: q.criancas,
                  valor_diaria: q.valor_diaria,
                };
              }),
            });
          };
        if ($("#r-hsp"))
          $("#r-hsp").onclick = function () {
            editaHospedes(id, h.nome, acsD, r.adultos + r.criancas, re);
          };
        if ($("#ck-hp2"))
          $("#ck-hp2").onclick = function () {
            $("#ck-hp").click();
          };
        if ($("#ck-hp"))
          $("#ck-hp").onclick = function () {
            editaHospedes(id, h.nome, acsD, r.adultos + r.criancas, re);
          };
        if ($("#ck-fb"))
          $("#ck-fb").onclick = function () {
            fichaBalcao(r, h, re);
          };
        if ($("#ck-fe"))
          $("#ck-fe").onclick = function () {
            var b = this;
            b.disabled = true;
            b.textContent = "Enviando…";
            G0("fnrh_enviar", { id: id })
              .then(function () {
                toast("Ficha enviada à FNRH ✓");
                re();
              })
              .catch(function (e) {
                toast(e.message, true);
                re();
              });
          };
        if ($("#ck-fn"))
          $("#ck-fn").onclick = function () {
            var v = $("#ck-fn").dataset.v === "1";
            if (!v) {
              tenta(G0("fnrh_marcar", { id: id, ok: false }), "Desfeito").then(re);
              return;
            }
            pergunta(
              "Registro na FNRH Digital",
              "Confirme que a entrada do hóspede foi registrada no sistema do Ministério do Turismo.",
              '<label class="f">Número ou protocolo da ficha (opcional)<input name="protocolo" maxlength="60"></label>',
              "Marcar como registrada",
            ).then(function (o) {
              if (o) tenta(G0("fnrh_marcar", { id: id, ok: true, protocolo: o.protocolo }), "Registro na FNRH anotado ✓").then(re);
            });
          };
        if ($("#r-mais"))
          $("#r-mais").onclick = function () {
            modal(
              "<h3>Encerrar reserva #" +
                esc(r.codigo) +
                '</h3><p>Os quartos voltam a ficar livres no mapa e no site. Pagamentos continuam registrados — lance o reembolso, se houver.</p><form id="m-f" class="grid" style="gap:10px"><label class="f">O que aconteceu?<select name="st"><option value="cancelada">Cancelamento</option><option value="no_show">No-show (não compareceu)</option></select></label><label class="f">Motivo / observação<input name="motivo" maxlength="300" placeholder="ex.: cancelou com 40 dias, sinal devolvido"></label><div class="acts"><button type="button" class="btn sec" id="m-n">Voltar</button><button class="btn danger" style="background:var(--err);color:#fff">Encerrar</button></div></form>',
            );
            $("#m-n").onclick = fechaModal;
            $("#m-f").onsubmit = function (e) {
              e.preventDefault();
              var st = this.st.value,
                m = this.motivo.value;
              fechaModal();
              tenta(
                G("reserva_status", { id: id, status: st, motivo: m }),
                st === "cancelada" ? "Reserva cancelada" : "Marcado como no-show",
              ).then(re);
            };
          };
        if ($("#r-pag"))
          $("#r-pag").onclick = function () {
            var sug = saldo > 0 ? Math.round(saldo * 100) / 100 : "";
            var sinalF = r.pago < 0.01 && r.sinal_previsto ? r.sinal_previsto : sug;
            pergunta(
              "Registrar pagamento",
              null,
              '<div class="row"><label class="f">Tipo<select name="tipo"><option value="sinal" ' +
                (r.pago < 0.01 ? "selected" : "") +
                '>Sinal</option><option value="saldo" ' +
                (r.pago >= 0.01 ? "selected" : "") +
                '>Saldo</option><option value="extra">Extra / consumo</option><option value="reembolso">Reembolso (devolução)</option></select></label><label class="f">Valor (R$)<input name="valor" type="number" step="0.01" min="0.01" required value="' +
                sinalF +
                '"></label></div><div class="row"><label class="f">Forma<select name="forma"><option value="pix">PIX</option><option value="cartao">Cartão</option><option value="dinheiro">Dinheiro</option><option value="transferencia">Transferência</option><option value="booking">Pago via Booking</option><option value="outro">Outro</option></select></label><label class="f">Data<input type="date" name="data" value="' +
                hojeStr() +
                '"></label></div><label class="f">Observação<input name="obs" maxlength="300"></label>',
              "Registrar",
            ).then(function (o) {
              if (o) tenta(G("pagamento_add", Object.assign({ reserva_id: id }, o)), "Pagamento registrado ✓").then(re);
            });
          };
        if ($("#r-lan"))
          $("#r-lan").onclick = function () {
            fecha();
            S.posReserva = id;
            ir("consumo");
          };
        $$("[data-pdel]", $("#drawer")).forEach(function (x) {
          x.onclick = function () {
            confirma(
              "Apagar pagamento?",
              "Use só para corrigir um lançamento errado. Fica registrado no histórico.",
              "Apagar",
              "danger",
            ).then(function (s) {
              if (s) tenta(G("pagamento_del", { id: +x.dataset.pdel }), "Apagado").then(re);
            });
          };
        });
        $$("[data-lcan]", $("#drawer")).forEach(function (x) {
          x.onclick = function () {
            confirma("Cancelar item?", "O item sai da conta do hóspede.", "Cancelar item", "danger").then(function (s) {
              if (s) tenta(G("lancamento_cancelar", { id: +x.dataset.lcan }), "Item cancelado").then(re);
            });
          };
        });
      })
      .catch(function (e) {
        abre("Reserva", '<div class="empty">' + esc(e.message) + "</div>");
      });
  }
  /* =================== MENSAGENS PRONTAS (WhatsApp) =================== */
  var MSG_TIPOS = [
    ["pix", "Dados do Pix", "para o hóspede pagar o sinal"],
    ["confirmacao", "Reserva confirmada", "resumo com valores e saldo"],
    ["checkin", "Link do check-in online", "para preencher a ficha antes de vir"],
    ["chegar", "Como chegar", "endereço, mapa e dicas da estrada"],
    ["vespera", "Lembrete da véspera", "um dia antes da chegada"],
    ["conta", "Conta e extrato", "consumo, pagamentos e recibo"],
    ["avaliacao", "Pedir avaliação no Google", "depois da saída"],
    ["encaminhar", "Encaminhar reserva", "resumo para outra pessoa ou grupo"],
  ];
  var MSG_PADRAO = {
    pix: "Olá, {nome}! Aqui é da Pousada Maré 🌊\n\nPara confirmar sua reserva #{codigo} ({checkin} a {checkout}, {noites}), o sinal é de *{sinal}* via Pix:\n\n🔑 Chave Pix: {pix_chave}\n👤 {pix_nome}\n🏦 {pix_banco}\n\nAssim que fizer, é só mandar o comprovante por aqui. O total da estadia é {total}.",
    confirmacao:
      "Olá, {nome}! Sua reserva na Pousada Maré está confirmada ✅\n\n#{codigo}\n📅 {checkin} a {checkout} ({noites})\n🛏 {quartos}\n👥 {hospedes}\n💰 Total: {total}\n✔️ Pago: {pago}\n💳 Saldo no check-in: {saldo}\n\nCheck-in a partir das {checkin_hora} e check-out até as {checkout_hora}.\n📝 Adiante seu check-in: {link_checkin}\n\nQualquer dúvida, é só chamar. Até breve!",
    checkin:
      "Olá, {nome}! Para a sua chegada na Pousada Maré ser mais rápida, preencha a ficha de hospedagem pelo link abaixo. Leva uns 2 minutinhos:\n\n📝 {link_checkin}\n\nNa chegada, é só apresentar o documento do titular. Até breve! 🌊",
    chegar:
      "Olá, {nome}! Seguem as dicas para chegar à Pousada Maré 🌊\n\n📍 Alameda Roberto Pompeu, 15 – Rio do Peixe Grande, Cumuruxatiba, Prado (BA)\n🗺 https://www.google.com/maps/search/?api=1&query=Pousada+Mar%C3%A9+Cumuruxatiba\n\n✈️ Aeroportos mais próximos: Teixeira de Freitas (110 km, cerca de 2 h) e Porto Seguro (230 km, cerca de 4 h).\n🚗 Os últimos 30 km, mais ou menos, são de estrada de terra.\n🕖 A portaria funciona das 7h às 19h. Se for chegar depois, avise por aqui.\n📶 Na praia, só a Vivo tem sinal de celular.",
    vespera:
      "Olá, {nome}! Amanhã é dia de Maré 🌊\n\nEstamos te esperando a partir das {checkin_hora}. A portaria fica aberta até as 19h; se for chegar mais tarde, avise por aqui.\n💳 Saldo a pagar no check-in: {saldo}\n📝 Para agilizar a chegada, preencha a ficha antes: {link_checkin}\n\nBoa viagem!",
    conta:
      "Olá, {nome}! Aqui está a sua conta na Pousada Maré 🌊\n\nNo link você vê as diárias, o consumo e os pagamentos, sempre atualizados. Depois do check-out, o mesmo link vira o recibo (dá para salvar em PDF):\n🧾 {link_conta}\n\n💳 Saldo agora: {saldo}",
    encaminhar:
      "Reserva #{codigo} · Pousada Maré\n👤 {nome_completo} · {telefone}\n📅 {checkin} a {checkout} ({noites})\n🛏 {quartos}\n👥 {hospedes}\n💰 Total: {total} · Pago: {pago} · Saldo: {saldo}\n📌 Situação: {situacao}",
    avaliacao:
      "Olá, {nome}! Obrigado por ficar com a gente na Pousada Maré 💙\n\nSe puder, conte como foi a sua estadia. Leva um minutinho e ajuda muito a pousada:\n⭐ {link_avaliacao}\n\nVolte sempre!",
  };
  var MSG_VARS = [
    ["nome", "primeiro nome do hóspede"],
    ["codigo", "código da reserva"],
    ["checkin", "data de chegada"],
    ["checkout", "data de saída"],
    ["noites", "ex.: 3 noites"],
    ["quartos", "suítes da reserva"],
    ["hospedes", "ex.: 2 adultos + 1 criança"],
    ["total", "total da hospedagem"],
    ["sinal", "valor do sinal"],
    ["pago", "quanto já pagou"],
    ["saldo", "quanto falta pagar"],
    ["checkin_hora", "horário de check-in"],
    ["checkout_hora", "horário de check-out"],
    ["pix_chave", "chave Pix"],
    ["pix_nome", "nome no Pix"],
    ["pix_banco", "banco"],
    ["link_avaliacao", "link para avaliar"],
    ["link_checkin", "link do check-in online"],
  ];
  function cfgTxt(k, d) {
    var c = (S.boot && S.boot.config) || {},
      v = c[k];
    if (Array.isArray(v)) v = v[0];
    return v == null || v === "" ? d || "" : String(v);
  }
  function msgModelo(t) {
    var m = (S.boot && S.boot.config && S.boot.config.msg_modelos) || {};
    return m[t] || MSG_PADRAO[t];
  }
  function msgVars(r, d) {
    var sinalPct = +cfgTxt("sinal_pct", 50) || 50,
      tot = +r.total_hospedagem || 0,
      saldo = Math.max(tot + (+r.consumo || 0) - (+r.pago || 0), 0),
      n = dias(r.checkin, r.checkout);
    var qs = [];
    (d.quartos || []).forEach(function (x) {
      if (qs.indexOf(x.quarto) < 0) qs.push(x.quarto);
    });
    return {
      nome: String(r.hospede.nome || "").split(" ")[0],
      codigo: r.codigo,
      checkin: fd(r.checkin, { weekday: "short", day: "2-digit", month: "2-digit" }),
      checkout: fd(r.checkout, { weekday: "short", day: "2-digit", month: "2-digit" }),
      noites: n + (n > 1 ? " noites" : " noite"),
      quartos: qs.join(", "),
      hospedes:
        r.adultos +
        (r.adultos > 1 ? " adultos" : " adulto") +
        (r.criancas ? " + " + r.criancas + (r.criancas > 1 ? " crianças" : " criança") : ""),
      total: brl(tot),
      sinal: brl(r.sinal_previsto || Math.round(tot * sinalPct) / 100),
      pago: brl(+r.pago || 0),
      saldo: brl(saldo),
      checkin_hora: cfgTxt("checkin_hora", "14h"),
      checkout_hora: cfgTxt("checkout_hora", "12h"),
      pix_chave: cfgTxt("pix_chave"),
      pix_nome: cfgTxt("pix_nome"),
      pix_banco: cfgTxt("pix_banco"),
      link_avaliacao: cfgTxt("link_avaliacao", "https://www.google.com/maps/search/?api=1&query=Pousada+Mar%C3%A9+Cumuruxatiba"),
      link_checkin: r.link_checkin || "",
      link_conta: r.conta_token ? location.origin + "/conta.html?t=" + encodeURIComponent(r.conta_token) : "",
      nome_completo: r.hospede.nome || "",
      telefone: ftel(r.hospede.telefone || ""),
      situacao:
        {
          pre: "pré-reserva",
          confirmada: "confirmada",
          hospedada: "hospedada",
          finalizada: "finalizada",
          cancelada: "cancelada",
          no_show: "no-show",
        }[r.status] || r.status,
    };
  }
  // Troca as {variáveis}; a linha cuja variável ficou vazia some (ex.: sem banco cadastrado)
  function msgMonta(modelo, v) {
    return String(modelo || "")
      .split("\n")
      .filter(function (l) {
        var m = l.match(/\{(\w+)\}/g);
        return (
          !m ||
          m.every(function (x) {
            var k = x.slice(1, -1);
            return !(k in v) || String(v[k]).trim() !== "";
          })
        );
      })
      .join("\n")
      .replace(/\{(\w+)\}/g, function (x, k) {
        return k in v ? v[k] : x;
      })
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  function msgSugeridas(r) {
    var h = hojeStr(),
      ate = r.checkin ? dias(h, r.checkin) : 99;
    if (r.status === "pre") return ["pix"];
    if (r.status === "confirmada")
      return ate <= 2 && ate >= 0
        ? ["vespera", "chegar"].concat(r.ficha ? [] : ["checkin"])
        : ["confirmacao"].concat(r.ficha ? ["chegar"] : ["checkin"]);
    if (r.status === "finalizada") return ["conta", "avaliacao"];
    if (r.status === "hospedada") return ["conta"];
    return [];
  }

  /* ---------- Check-in online (ficha preenchida pelo hóspede) ---------- */
  /* Motivo da estadia */
  var MOTIVOS = [
    ["descanso", "Descanso", ""],
    ["lua_de_mel", "Lua de mel", ""],
    ["familia", "Passeio em família", ""],
    ["casal", "Viagem a dois", ""],
    ["aniversario", "Aniversário", ""],
    ["amigos", "Viagem com amigos", ""],
    ["evento", "Casamento ou evento", ""],
    ["trabalho", "Trabalho", ""],
    ["outro", "Outro", ""],
  ];
  function nomeBonito(n) {
    var t = String(n || "").trim();
    if (!t) return "";
    // só ajusta nomes escritos todo em MAIÚSCULAS ou todo em minúsculas
    if (t !== t.toUpperCase() && t !== t.toLowerCase()) return t;
    return t
      .toLowerCase()
      .replace(/(^|[\s'-])(\S)/g, function (m, e, c) {
        return e + c.toUpperCase();
      })
      .replace(/\s(Da|De|Do|Das|Dos|E)(?=\s)/g, function (m) {
        return m.toLowerCase();
      });
  }
  function motivoTxt(k) {
    var m = MOTIVOS.filter(function (x) {
      return x[0] === k;
    })[0];
    return m ? m[1] : "";
  }
  var DOC_T = { cpf: "CPF", rg: "RG", passaporte: "Passaporte", certidao: "Certidão", outro: "Documento" };
  function idadeEm(n, ref) {
    var a = new Date(n + "T12:00:00Z"),
      b = new Date(String(ref || hojeStr()).slice(0, 10) + "T12:00:00Z"),
      i = b.getUTCFullYear() - a.getUTCFullYear();
    if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) i--;
    return i;
  }
  function fichaPessoa(p, ref, tit) {
    var id = p.nascimento ? idadeEm(p.nascimento, ref) : null;
    return (
      '<div class="li"><div class="m"><b>' +
      esc(p.nome) +
      (tit ? ' <span class="tag">titular</span>' : "") +
      (id != null && id < 18 ? ' <span class="tag" style="background:#FFF1DC;color:#9A5B00">' + id + " anos</span>" : "") +
      "</b><small>" +
      esc(DOC_T[p.doc_tipo] || "Doc.") +
      " " +
      esc(p.doc) +
      (p.nascimento
        ? " · nasc. " +
          fd(p.nascimento, { day: "2-digit", month: "2-digit", year: "numeric" }) +
          (id != null && id >= 18 ? " (" + id + " anos)" : "")
        : "") +
      (p.nacionalidade ? " · " + esc(p.nacionalidade) : "") +
      (p.parentesco ? " · " + esc(p.parentesco) + " do titular" : "") +
      (tit && (p.email || p.cidade || p.telefone)
        ? "<br>" +
          [
            p.telefone ? ftel(p.telefone) : "",
            p.email,
            [p.rua ? p.rua + (p.numero ? ", " + p.numero : "") + (p.compl ? " " + p.compl : "") : "", p.bairro].filter(Boolean).join(" · "),
            [p.cidade, p.uf, p.pais && p.pais !== "Brasil" ? p.pais : ""].filter(Boolean).join(" / ") +
              (p.cep ? " · CEP " + String(p.cep).replace(/^(\d{5})(\d{3})$/, "$1-$2") : ""),
          ]
            .filter(Boolean)
            .map(esc)
            .join(" · ")
        : "") +
      "</small></div></div>"
    );
  }
  /* ---------- Ficha de hospedagem (FNRH) e conferência de menores (ECA) antes do check-in ---------- */
  var FNRH_URL = "https://fnrh.turismo.serpro.gov.br/FNRH_SRH";
  function pendCheckin(r) {
    var out = [],
      t = (r.ficha && r.ficha.titular) || null,
      ref = r.checkin || hojeStr();
    if (!t || !t.doc || !t.nascimento || !t.nacionalidade)
      out.push({ k: "tit", m: "Ficha do titular: documento, data de nascimento e nacionalidade." });
    var ac = hpLista(r.acompanhantes_dados, r.acompanhantes),
      tot = (r.adultos || 0) + (r.criancas || 0);
    if (1 + ac.length < tot)
      out.push({
        k: "hp",
        m:
          "Cadastrar " + (tot - 1 - ac.length) + " hóspede(s): a reserva é para " + tot + " pessoas e há " + (1 + ac.length) + " na ficha.",
      });
    ac.forEach(function (p) {
      var f = [];
      if (!p.doc) f.push("documento");
      if (!p.nascimento) f.push("data de nascimento");
      if (f.length) {
        out.push({ k: "hp", m: p.nome + ": falta " + f.join(" e ") + "." });
        return;
      }
      var id = idadeEm(p.nascimento, ref);
      if (id < 18) {
        if (!p.vinculo && !p.parentesco)
          out.push({ k: "hp", m: p.nome + " (" + id + " anos): informe o vínculo com quem está na reserva." });
        else if (VINC_AUT.indexOf(p.vinculo) >= 0 && !p.autorizacao)
          out.push({
            k: "hp",
            m: p.nome + " (" + id + " anos): confira a autorização escrita dos pais, com firma reconhecida (ECA, art. 82).",
            eca: 1,
          });
      }
    });
    if (FNRH_ON()) {
      var f = r.ficha || {};
      if (t && (!f.motivo || !f.transporte))
        out.push({ k: "tit", m: "Ficha do titular: motivo da viagem e meio de transporte (a FNRH exige)." });
      [t].concat(ac).forEach(function (p) {
        if (p && p.doc && p.doc_tipo && p.doc_tipo !== "cpf" && p.doc_tipo !== "passaporte")
          out.push({
            k: p === t ? "tit" : "hp",
            m: (p === t ? "Titular" : p.nome) + ": a FNRH só aceita CPF ou passaporte.",
          });
      });
    }
    return out;
  }
  function FNRH_ON() {
    return !!(S.boot && S.boot.fnrh && S.boot.fnrh.ativo);
  }
  function checkinCard(r) {
    var antes = r.status === "pre" || r.status === "confirmada",
      pend = pendCheckin(r),
      fn = r.ficha && r.ficha.fnrh,
      cfg = (S.boot && S.boot.config) || {},
      lk = typeof cfg.fnrh_link === "string" ? cfg.fnrh_link : "",
      f = r.ficha || {},
      t = f.titular || null,
      ref = r.checkin || hojeStr(),
      edita = pode("reservas") || pode("mapa");
    var ac = hpLista(r.acompanhantes_dados, r.acompanhantes),
      tot = (r.adultos || 0) + (r.criancas || 0);
    var menores = ac.filter(function (p) {
      return p.nascimento && idadeEm(p.nascimento, ref) < 18;
    });
    var pTit = pend.filter(function (p) {
        return p.k === "tit";
      }),
      pEca = pend.filter(function (p) {
        return p.eca;
      }),
      pHp = pend.filter(function (p) {
        return p.k === "hp" && !p.eca;
      });
    var passo = function (n, ok, tit, sub, acoes, extra) {
      return (
        '<li class="ck-p' +
        (ok === true ? " ok" : ok === false ? " falta" : "") +
        '"><span class="ck-n">' +
        (ok === true ? "✓" : n) +
        '</span><div class="ck-c"><b>' +
        tit +
        "</b>" +
        (sub ? "<small>" + sub + "</small>" : "") +
        (extra || "") +
        (acoes ? '<div class="ck-a">' + acoes + "</div>" : "") +
        "</div></li>"
      );
    };
    var h =
      '<div class="card ck-card' +
      (antes && pend.length ? " ck-pend" : "") +
      '"><div class="ck-top"><h3>Ficha de hospedagem</h3>' +
      (antes
        ? pend.length
          ? '<span class="tag st-pre">falta ' + pend.length + (pend.length > 1 ? " itens" : " item") + "</span>"
          : '<span class="tag st-confirmada">✓ pronta para o check-in</span>'
        : fn
          ? '<span class="tag st-confirmada">✓ registrada na FNRH</span>'
          : '<span class="tag st-pre">registrar na FNRH</span>') +
      '</div><ol class="ck-ps">';
    // 1. link pessoal do hóspede
    if (r.link_checkin)
      h += passo(
        1,
        r.ficha_em ? true : null,
        r.ficha_em ? "Hóspede preencheu a ficha pelo link" : "Mandar o link da ficha para o hóspede",
        r.ficha_em
          ? "Enviada em " + fdt(r.ficha_em) + (r.ficha_conferida_em ? " · conferida" : " · confira o documento na chegada")
          : "Link só desta reserva. O hóspede preenche no celular antes de chegar e os dados caem aqui." +
              ((r.mensagens || {}).checkin
                ? " Enviado por WhatsApp em " + esc(fd((r.mensagens || {}).checkin, { day: "2-digit", month: "2-digit" })) + "."
                : ""),
        (r.hospede && r.hospede.telefone
          ? '<button class="btn sm ' +
            (r.ficha_em ? "sec" : "agua") +
            '" data-msg="checkin">' +
            ic("wa", 14) +
            "Enviar no WhatsApp</button>"
          : "") +
          '<button class="btn sm sec" id="fc-cp">Copiar link</button><a class="btn sm ghost" target="_blank" rel="noopener" href="' +
          esc(r.link_checkin) +
          '">Ver como o hóspede vê</a>',
      );
    // 2. titular
    h += passo(
      2,
      !pTit.length,
      "Titular",
      t
        ? esc(t.nome || (r.hospede || {}).nome || "") +
            (t.doc ? " · " + esc((DOC_T[t.doc_tipo] || "Doc.") + " " + t.doc) : "") +
            (t.nascimento ? " · " + idadeEm(t.nascimento, ref) + " anos" : "") +
            (t.nacionalidade ? " · " + esc(t.nacionalidade) : "") +
            (pTit.length
              ? '<br><span class="ck-f">' +
                pTit
                  .map(function (p) {
                    return esc(p.m.replace(/^Ficha do titular: /, "Falta: "));
                  })
                  .join("<br>") +
                "</span>"
              : "")
        : '<span class="ck-f">Falta documento, data de nascimento e nacionalidade.</span>',
      edita
        ? '<button class="btn sm ' +
            (pTit.length ? "agua" : "sec") +
            '" id="ck-fb">' +
            (t ? "Editar" : "Preencher na recepção") +
            "</button>"
        : "",
    );
    // 3. demais hóspedes
    if (tot > 1)
      h += passo(
        3,
        !pHp.length,
        "Demais hóspedes · " + Math.min(1 + ac.length, tot) + " de " + tot + " na ficha",
        (ac.length
          ? ac
              .map(function (p) {
                var id = p.nascimento ? idadeEm(p.nascimento, ref) : null;
                return esc(p.nome) + (id != null ? " (" + id + ")" : "");
              })
              .join(", ")
          : "Ninguém cadastrado ainda.") +
          (pHp.length
            ? '<br><span class="ck-f">' +
              pHp
                .map(function (p) {
                  return esc(p.m);
                })
                .join("<br>") +
              "</span>"
            : ""),
        edita
          ? '<button class="btn sm ' +
              (pHp.length ? "agua" : "sec") +
              '" id="ck-hp">' +
              (ac.length ? "Editar hóspedes" : "Cadastrar hóspedes") +
              "</button>"
          : "",
      );
    // 4. menores
    if (menores.length)
      h += passo(
        tot > 1 ? 4 : 3,
        !pEca.length,
        "Menores de idade · " + menores.length,
        menores
          .map(function (p) {
            return esc(p.nome) + " (" + idadeEm(p.nascimento, ref) + " anos" + (p.parentesco ? ", " + esc(p.parentesco) : "") + ")";
          })
          .join(", ") +
          '<br><span class="' +
          (pEca.length ? "ck-f" : "muted") +
          '">' +
          (pEca.length
            ? "Sem os pais: confira a autorização escrita com firma reconhecida (ECA, art. 82)."
            : "Com os pais ou com autorização conferida.") +
          "</span>",
        edita && pEca.length ? '<button class="btn sm agua" id="ck-hp2">Conferir autorização</button>' : "",
      );
    h += "</ol>";
    if (FNRH_ON()) {
      var amb = S.boot.fnrh.ambiente === "producao" ? "" : " (ambiente de teste)";
      h +=
        '<div class="ck-fn"><b>5 · FNRH Digital (governo)</b> ' +
        (fn && fn.enviada
          ? '<span class="tiny">✓ enviada' +
            amb +
            " em " +
            fdt(fn.em) +
            (fn.checkout_em ? " · saída registrada em " + fdt(fn.checkout_em) : "") +
            (fn.protocolo ? " · nº " + esc(String(fn.protocolo).slice(0, 13)) : "") +
            "</span>"
          : '<span class="tiny muted">' +
            (antes
              ? "vai sozinha para o Ministério do Turismo quando você fizer o check-in" + amb + "."
              : "ainda não enviada" + amb + ".") +
            "</span>") +
        (fn && fn.erro ? '<p class="ck-err">A FNRH não aceitou: ' + esc(fn.erro) + "</p>" : "") +
        '<div class="msg-bt" style="margin-top:8px">' +
        ((!antes && fn && fn.erro) || (!antes && !(fn && fn.enviada))
          ? '<button class="btn sm agua" id="ck-fe">Enviar de novo</button>'
          : "") +
        '<a class="btn sm ghost" href="' +
        FNRH_URL +
        '" target="_blank" rel="noopener">Abrir FNRH Digital</a></div></div></div>';
      return h;
    }
    h +=
      '<div class="ck-fn"><b>FNRH Digital (governo)</b> ' +
      (fn
        ? '<span class="tiny">✓ registrada em ' +
          fdt(fn.em) +
          (fn.por ? " por " + esc(fn.por) : "") +
          (fn.protocolo ? " · nº " + esc(fn.protocolo) : "") +
          "</span>"
        : '<span class="tiny muted">' +
          (antes
            ? "depois do check-in, registre a entrada no site do Ministério do Turismo."
            : "registre a entrada e a saída no site do Ministério do Turismo.") +
          "</span>") +
      '<div class="msg-bt" style="margin-top:8px"><a class="btn sm ghost" href="' +
      FNRH_URL +
      '" target="_blank" rel="noopener">Abrir FNRH Digital</a>' +
      (lk && r.hospede && r.hospede.telefone && antes
        ? '<a class="btn sm ghost" target="_blank" rel="noopener" href="' +
          wa(
            r.hospede.telefone,
            "Olá, " +
              String(r.hospede.nome || "").split(" ")[0] +
              "! Para agilizar sua chegada à Pousada Maré, faça o pré-check-in na Ficha Nacional de Registro de Hóspedes (FNRH Digital), do Ministério do Turismo:\n\n" +
              lk,
          ) +
          '">' +
          ic("wa", 14) +
          "Pré-check-in da FNRH</a>"
        : "") +
      (r.ficha
        ? fn
          ? '<button class="btn sm ghost" id="ck-fn" data-v="0">Desfazer registro</button>'
          : antes
            ? ""
            : '<button class="btn sm agua" id="ck-fn" data-v="1">Marcar como registrada</button>'
        : "") +
      "</div></div></div>";
    return h;
  }
  function fichaBalcao(r, h, depois) {
    var t = Object.assign({ nome: h.nome, email: h.email }, (r.ficha && r.ficha.titular) || {}),
      f = r.ficha || {};
    var sel = function (n, ops, v) {
      return (
        '<select name="' +
        n +
        '">' +
        ops
          .map(function (o) {
            o = Array.isArray(o) ? o : [o, o];
            return '<option value="' + esc(o[0]) + '"' + (o[0] === (v || "") ? " selected" : "") + ">" + esc(o[1]) + "</option>";
          })
          .join("") +
        "</select>"
      );
    };
    modal(
      '<h3>Ficha do titular</h3><p class="muted tiny" style="margin:-4px 0 12px">Preencha com o documento em mãos. Os campos com * são exigidos pela Ficha Nacional de Registro de Hóspedes (FNRH).</p><form id="fb-f" class="grid" style="gap:10px" autocomplete="off">' +
        '<label class="f">Nome completo *<input name="nome" required maxlength="120" value="' +
        esc(t.nome || "") +
        '"></label>' +
        '<div class="row"><label class="f">Documento *' +
        sel(
          "doc_tipo",
          DOC_OPC.filter(function (o) {
            return o[0] !== "certidao";
          }),
          t.doc_tipo || "cpf",
        ) +
        '</label><label class="f">Número *<input name="doc" required maxlength="30" value="' +
        esc(t.doc || "") +
        '"></label></div>' +
        '<div class="row"><label class="f">Nascimento *<input name="nascimento" type="date" required max="' +
        hojeStr() +
        '" value="' +
        esc(t.nascimento || "") +
        '"></label><label class="f">Nacionalidade *<input name="nacionalidade" required maxlength="40" value="' +
        esc(t.nacionalidade || "Brasileira") +
        '"></label></div>' +
        '<div class="row"><label class="f">Sexo' +
        sel("sexo", [["", "—"], "Feminino", "Masculino", "Outro", "Prefere não informar"], t.sexo) +
        '</label><label class="f">Profissão<input name="profissao" maxlength="60" value="' +
        esc(t.profissao || "") +
        '"></label></div>' +
        '<label class="f">E-mail<input name="email" type="email" maxlength="120" value="' +
        esc(t.email || "") +
        '"></label>' +
        '<div class="row"><label class="f">Cidade de residência<input name="cidade" maxlength="60" value="' +
        esc(t.cidade || "") +
        '"></label><label class="f">Estado<input name="uf" maxlength="30" value="' +
        esc(t.uf || "") +
        '"></label><label class="f">País<input name="pais" maxlength="40" value="' +
        esc(t.pais || "Brasil") +
        '"></label></div>' +
        '<div class="row"><label class="f">Motivo da viagem' +
        (FNRH_ON() ? " *" : "") +
        sel(
          "motivo",
          [
            ["", "—"],
            "Lazer/férias",
            "Visita a parentes ou amigos",
            "Negócios",
            "Congresso/evento",
            "Saúde",
            "Estudos/cursos",
            "Compras",
            "Religião",
          ],
          f.motivo,
        ) +
        '</label><label class="f">Meio de transporte' +
        (FNRH_ON() ? " *" : "") +
        sel("transporte", [["", "—"], "Carro", "Ônibus", "Avião", "Moto", "Barco", "A pé", "Bicicleta", "Trem"], f.transporte) +
        "</label></div>" +
        '<div class="row"><label class="f">Placa do carro<input name="placa" maxlength="8" placeholder="ABC1D23" value="' +
        esc(f.placa || "") +
        '"></label><label class="f">Última procedência<input name="procedencia" maxlength="80" placeholder="cidade de onde veio" value="' +
        esc(f.procedencia || "") +
        '"></label><label class="f">Próximo destino<input name="destino" maxlength="80" value="' +
        esc(f.destino || "") +
        '"></label></div>' +
        '<div class="acts"><button type="button" class="btn sec" id="fb-x">Voltar</button><button class="btn agua">Salvar ficha</button></div></form>',
    );
    $("#modal").classList.add("largo");
    $("#fb-x").onclick = function () {
      $("#modal").classList.remove("largo");
      fechaModal();
    };
    $("#fb-f").onsubmit = function (e) {
      e.preventDefault();
      var o = {};
      $$("input,select", this).forEach(function (i) {
        if (i.name) o[i.name] = i.value.trim();
      });
      tenta(
        G0("ficha_balcao", {
          id: r.id,
          titular: {
            nome: o.nome,
            doc_tipo: o.doc_tipo,
            doc: o.doc,
            nascimento: o.nascimento,
            nacionalidade: o.nacionalidade,
            sexo: o.sexo,
            profissao: o.profissao,
            email: o.email,
            cidade: o.cidade,
            uf: o.uf,
            pais: o.pais,
          },
          placa: o.placa,
          motivo: o.motivo,
          transporte: o.transporte,
          procedencia: o.procedencia,
          destino: o.destino,
        }),
        "Ficha salva ✓",
      )
        .then(function () {
          $("#modal").classList.remove("largo");
          fechaModal();
          depois();
        })
        .catch(function () {});
    };
  }
  function fichaCard(r) {
    var f = r.ficha;
    if (!f) {
      return "";
      return (
        '<div class="card"><h3>Check-in online <span class="tag" style="background:#F1F4F4;color:var(--txt2)">ainda não preenchido</span></h3><p class="muted tiny" style="margin:-4px 0 10px">O hóspede preenche a ficha de hospedagem pelo link (documento, nascimento, gênero, acompanhantes, motivo da viagem, carro e horário). Os dados aparecem aqui e, no check-in, vão para a FNRH do governo com um clique.</p><div class="msg-bt"><button class="btn sm agua" data-msg="checkin">' +
        ic("wa", 14) +
        'Enviar o link</button><button class="btn sm sec" id="fc-cp">Copiar link</button></div></div>'
      );
    }
    var ref = r.checkin;
    return (
      '<div class="card"><h3>O que o hóspede preencheu ' +
      (r.ficha_conferida_em
        ? '<span class="tag st-confirmada">✓ conferido</span>'
        : '<span class="tag st-pre">preenchido · conferir</span>') +
      '<span class="sp"></span>' +
      (r.ficha_conferida_em
        ? '<button class="btn sm ghost" id="fc-ok" data-v="0">Desfazer</button>'
        : '<button class="btn sm agua" id="fc-ok" data-v="1">Marcar como conferido</button>') +
      "</h3>" +
      '<p class="tiny muted" style="margin:-4px 0 6px">Enviado pelo hóspede ' +
      fdt(r.ficha_em) +
      '. Confira o documento do titular na chegada.</p><div class="list">' +
      fichaPessoa(f.titular || {}, ref, true) +
      (f.acompanhantes || [])
        .map(function (p) {
          return fichaPessoa(p, ref, false);
        })
        .join("") +
      "</div>" +
      '<div class="sum" style="margin-top:10px">' +
      (f.chegada_hora ? "<span>Chegada prevista</span><span><b>" + esc(f.chegada_hora) + "</b></span>" : "") +
      (f.placa || f.carro ? "<span>Carro</span><span><b>" + esc(f.placa || "") + "</b> " + esc(f.carro || "") + "</span>" : "") +
      "</div>" +
      (f.obs
        ? '<p class="tiny" style="margin:10px 0 0;background:var(--areia);padding:8px 10px;border-radius:8px">“' + esc(f.obs) + "”</p>"
        : "") +
      "</div>"
    );
  }
  function msgAbre(tipo, r, d, depois) {
    var t = MSG_TIPOS.filter(function (x) {
        return x[0] === tipo;
      })[0],
      v = msgVars(r, d),
      txt = msgMonta(msgModelo(tipo), v),
      falta = "";
    if (tipo === "pix" && !v.pix_chave) falta = "A chave Pix ainda não foi cadastrada. Preencha em Ajustes › Mensagens.";
    if (tipo === "avaliacao" && !v.link_avaliacao) falta = "O link de avaliação ainda não foi cadastrado. Preencha em Ajustes › Mensagens.";
    modal(
      "<h3>" +
        esc(t[1]) +
        '</h3><p class="tiny muted" style="margin:-6px 0 10px">Para ' +
        esc(r.hospede.nome) +
        " · " +
        ftel(r.hospede.telefone) +
        ". Pode ajustar o texto antes de enviar.</p>" +
        (falta
          ? '<div class="tiny" style="background:#FDECEA;color:var(--err);border-radius:10px;padding:8px 10px;margin-bottom:10px">' +
            esc(falta) +
            "</div>"
          : "") +
        '<textarea id="msg-t" rows="12" style="width:100%">' +
        esc(txt) +
        '</textarea><div class="acts"><button type="button" class="btn sec" id="msg-v">Voltar</button><button type="button" class="btn sec" id="msg-c">Copiar</button><a class="btn agua" id="msg-w" target="_blank" rel="noopener" href="#">' +
        ic("wa", 16) +
        "Abrir no WhatsApp</a></div>",
    );
    var ta = $("#msg-t"),
      lk = $("#msg-w"),
      upd = function () {
        lk.href = tipo === "encaminhar" ? "https://wa.me/?text=" + encodeURIComponent(ta.value) : wa(r.hospede.telefone, ta.value);
      };
    upd();
    ta.oninput = upd;
    $("#msg-v").onclick = fechaModal;
    $("#msg-c").onclick = function () {
      var ok = function () {
        toast("Texto copiado ✓");
      };
      if (navigator.clipboard)
        navigator.clipboard.writeText(ta.value).then(ok, function () {
          ta.select();
          document.execCommand("copy");
          ok();
        });
      else {
        ta.select();
        document.execCommand("copy");
        ok();
      }
    };
    lk.onclick = function () {
      fechaModal();
      G0("msg_marcar", { id: r.id, tipo: tipo })
        .then(function () {
          if (depois) depois();
        })
        .catch(function () {});
    };
  }
  function msgReserva(r, d) {
    var c = S.boot.config || {},
      q = d.quartos
        .map(function (x) {
          return x.quarto;
        })
        .join(", ");
    var s =
      "Olá, " +
      r.hospede.nome.split(" ")[0] +
      "! Aqui é da Pousada Maré 🌊\n\nSua reserva #" +
      r.codigo +
      ":\n📅 " +
      fd(r.checkin) +
      " a " +
      fd(r.checkout) +
      " (" +
      dias(r.checkin, r.checkout) +
      " noites)\n🛏 " +
      q +
      "\n👥 " +
      r.adultos +
      " adultos" +
      (r.criancas ? " + " + r.criancas + " crianças" : "") +
      "\n💰 Total: " +
      brl(r.total_hospedagem);
    if (r.status === "pre") {
      var sinal = r.sinal_previsto || Math.round(r.total_hospedagem * ((c.sinal_pct && c.sinal_pct[0]) || 50)) / 100;
      s += "\n\nPara confirmar, o sinal é de " + brl(sinal) + " via PIX. Assim que recebermos, enviamos a confirmação. 🙏";
    } else if (r.pago > 0) s += "\nPago: " + brl(r.pago) + " · Saldo: " + brl(Math.max(r.total_hospedagem + r.consumo - r.pago, 0));
    if (r.condicoes_pagamento) s += "\n\n" + r.condicoes_pagamento;
    return s + "\n\nCheck-in a partir das " + (c.checkin_hora || "14h") + " · check-out até " + (c.checkout_hora || "12h") + ".";
  }
  var LZ = {
    suja: ["Para limpar", "#E8432E"],
    limpando: ["Em limpeza", "#D49A00"],
    limpa: ["Limpa", "#1E9E6A"],
    manutencao: ["Manutenção", "#6B4FBB"],
  };
  function guardaLimpeza(l) {
    if (!l) return;
    S.limpeza = {};
    l.forEach(function (x) {
      S.limpeza[x.id] = x;
    });
  }
  function lzPill(id) {
    var x = (S.limpeza || {})[id] || { limpeza: "limpa" },
      s = LZ[x.limpeza] || LZ.limpa;
    return (
      '<button type="button" class="lz" data-lz="' +
      id +
      '" style="--c:' +
      s[1] +
      '" title="' +
      esc(x.limpeza_obs || "Toque para mudar") +
      '"><i></i>' +
      (x.limpeza === "limpa" ? "" : "<span>" + s[0] + "</span>") +
      "</button>"
    );
  }
  function mudaLimpeza(id, depois) {
    var x = (S.limpeza || {})[id] || { limpeza: "limpa" };
    modal(
      "<h3>" +
        esc(nomeQuarto(id)) +
        '</h3><p class="tiny muted" style="margin:-6px 0 12px">Situação agora: <b>' +
        (LZ[x.limpeza] || LZ.limpa)[0] +
        "</b>" +
        (x.limpeza_por ? " · " + esc(x.limpeza_por) : "") +
        (x.limpeza_em ? " · " + fdt(x.limpeza_em) : "") +
        (x.limpeza_obs ? "<br>“" + esc(x.limpeza_obs) + "”" : "") +
        '</p><div class="wa-l">' +
        Object.keys(LZ)
          .map(function (k) {
            return (
              '<button class="wa-i" data-nlz="' +
              k +
              '"><b><span class="lz-dot" style="background:' +
              LZ[k][1] +
              '"></span>' +
              LZ[k][0] +
              "</b></button>"
            );
          })
          .join("") +
        '</div><label class="f" style="margin-top:10px">Recado para a camareira <small class="muted">aparece no link dela</small><textarea id="lz-t" rows="2" maxlength="200" placeholder="Ex.: trocar a capa do sofá">' +
        esc(x.limpeza !== "limpa" ? x.limpeza_obs || "" : "") +
        '</textarea></label><div class="acts"><button class="btn sec" id="lz-n">Fechar</button></div>',
    );
    $("#lz-n").onclick = fechaModal;
    var salva = function (k, obs) {
      tenta(G("quarto_limpeza", { id: id, status: k, obs: obs || "" }), LZ[k][0] + " ✓").then(function () {
        S.limpeza = S.limpeza || {};
        S.limpeza[id] = {
          id: id,
          limpeza: k,
          limpeza_obs: obs || "",
          limpeza_por: (S.u && S.u.nome) || "",
          limpeza_em: new Date().toISOString(),
        };
        fechaModal();
        (depois || function () {})();
      });
    };
    $$("[data-nlz]").forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.nlz,
          ob = $("#lz-t").value.trim();
        if (k === "manutencao" && ob.length < 3) {
          toast("Conte no recado o que precisa de manutenção.", true);
          $("#lz-t").focus();
          return;
        }
        salva(k, k === "limpa" ? "" : ob);
      };
    });
  }
  document.addEventListener(
    "click",
    function (e) {
      var b = e.target.closest("[data-lz]");
      if (!b) return;
      e.stopPropagation();
      e.preventDefault();
      var id = +b.dataset.lz;
      mudaLimpeza(id, function () {
        $$('[data-lz="' + id + '"]').forEach(function (x) {
          x.outerHTML = lzPill(id);
        });
      });
    },
    true,
  );
  /* Perfil do hóspede: histórico, aniversário, preferências e alertas */
  // Hóspede que volta: alergias, ocasião e sugestões de mimo para a equipe preparar
  function cuidadosDe(r, h, ant) {
    ant = ant || [];
    var vezes = ant.filter(function (x) {
        return x.status === "finalizada" || x.status === "hospedada";
      }).length,
      alergia =
        r.restricoes ||
        (r.ficha && r.ficha.restricoes) ||
        (
          ant.filter(function (x) {
            return x.restricoes;
          })[0] || {}
        ).restricoes ||
        "",
      alergiaAntiga = !r.restricoes && !(r.ficha && r.ficha.restricoes) && !!alergia,
      an = aniversario(h.nascimento, r.checkin, r.checkout),
      m = [];
    if (an && an.durante)
      m.push(["", "Aniversário de " + an.idade + " anos em " + an.dia, "Bolo ou vela no café da manhã do dia e um cartão da equipe."]);
    if (r.motivo === "lua_de_mel") m.push(["", "Lua de mel", "Pétalas na cama e espumante gelado na chegada."]);
    if (r.motivo === "casal") m.push(["", "Viagem a dois", "Flores e um bilhete de boas-vindas na suíte."]);
    if (r.motivo === "aniversario" && !(an && an.durante))
      m.push(["", "Viagem de aniversário", "Pergunte na chegada de quem é o aniversário e prepare uma surpresa no café."]);
    if (r.motivo === "evento") m.push(["", "Casamento ou evento", "Água e frutas na suíte no dia do evento."]);
    if (+r.criancas > 0 || r.motivo === "familia") m.push(["", "Família com crianças", "Kit de boas-vindas para as crianças na suíte."]);
    if (vezes >= 3) m.push(["", "Hóspede fiel (" + (vezes + 1) + "ª vez)", "Drinque de cortesia no bar na primeira noite."]);
    else if (vezes >= 1)
      m.push(["↺", "Voltou à Maré", "Bilhete de “bem-vindo de volta”; se houver suíte melhor livre, ofereça o upgrade."]);
    if (h.preferencias) m.push(["", "Preferências", "Deixe pronto: " + h.preferencias]);
    return { vezes: vezes, alergia: alergia, alergiaAntiga: alergiaAntiga, mimos: m, an: an };
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-mimo]");
    if (!b || !S._cuid || !S._cuidR) return;
    var x = S._cuid.mimos[+b.dataset.mimo],
      R = S._cuidR;
    if (!x) return;
    b.disabled = true;
    tenta(
      G("tarefa_salvar", {
        titulo: "Cuidado: " + x[1] + " · " + String(R.nome || "").split(" ")[0],
        descricao: x[2] + " (reserva " + R.codigo + ")",
        quarto_id: R.quarto_id,
        prazo: R.checkin < hojeStr() ? hojeStr() : R.checkin,
        prioridade: "normal",
      }),
      "Tarefa criada ✓",
    )
      .then(function () {
        b.textContent = "✓ Tarefa criada";
      })
      .catch(function () {
        b.disabled = false;
      });
  });
  function cuidadosHtml(c, comBotao) {
    var h = "";
    if (c.alergia)
      h +=
        '<div class="cd-al"><b>Alergia / restrição:</b> ' +
        esc(c.alergia) +
        (c.alergiaAntiga ? " <small>(informada numa estadia anterior)</small>" : "") +
        " — avise a cozinha.</div>";
    if (c.mimos.length)
      h +=
        '<div class="cd-m"><small>Sugestão de cuidado</small>' +
        c.mimos
          .map(function (x, i) {
            return (
              '<div class="cd-i"><span class="cd-e">' +
              x[0] +
              "</span><div><b>" +
              esc(x[1]) +
              "</b><span>" +
              esc(x[2]) +
              "</span></div>" +
              (comBotao ? '<button type="button" class="btn sm sec" data-mimo="' + i + '">Criar tarefa</button>' : "") +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    return h;
  }
  function aniversario(nasc, ini, fim) {
    if (!nasc) return null;
    nasc = String(nasc).slice(0, 10);
    var md = nasc.slice(5),
      ano = +String(ini || hojeStr()).slice(0, 4),
      cand = [ano - 1, ano, ano + 1].map(function (a) {
        return a + "-" + md;
      }),
      dur =
        ini && fim
          ? cand.filter(function (x) {
              return x >= ini && x <= fim;
            })[0]
          : null;
    var prox = cand.filter(function (x) {
        return x >= hojeStr();
      })[0],
      ate = prox ? dias(hojeStr(), prox) : 999;
    return {
      dia: fd("2000-" + md, { day: "2-digit", month: "long" }),
      durante: !!dur,
      ate: ate,
      idade: dur ? +dur.slice(0, 4) - +nasc.slice(0, 4) : null,
    };
  }
  function perfilCard(r, h, ants) {
    var fe = ants.filter(function (x) {
        return x.status === "finalizada" || x.status === "hospedada";
      }),
      n = fe.length,
      cont = {};
    fe.forEach(function (x) {
      String(x.cats || "")
        .split(", ")
        .forEach(function (c) {
          if (c) cont[c] = (cont[c] || 0) + 1;
        });
    });
    var pref = Object.keys(cont).sort(function (a, b) {
        return cont[b] - cont[a];
      })[0],
      gasto = fe.reduce(function (s, x) {
        return s + (+x.valor_hospedagem || 0);
      }, 0),
      an = aniversario(h.nascimento, r.checkin, r.checkout);
    var al = h.alerta_nivel
      ? '<div class="pf-al ' +
        h.alerta_nivel +
        '"><b>' +
        (h.alerta_nivel === "nao_aceitar" ? "Não aceitar novas reservas" : "Atenção") +
        "</b>" +
        (h.alerta ? "<span>" + esc(h.alerta) + "</span>" : "") +
        "</div>"
      : "";
    var ch = [];
    ch.push(n ? '<span class="pf-c v">↺ ' + (n + 1) + "ª estadia</span>" : '<span class="pf-c">Primeira vez na Maré</span>');
    if (n) ch.push('<span class="pf-c">Última: ' + fd(fe[0].checkout, { month: "short", year: "numeric" }) + "</span>");
    if (n && gasto) ch.push('<span class="pf-c">Já gastou ' + brl(gasto) + " em hospedagem</span>");
    if (pref) ch.push('<span class="pf-c">Costuma ficar na ' + esc(pref) + "</span>");
    if (an)
      ch.push(
        '<span class="pf-c' +
          (an.durante ? " bd" : "") +
          '">' +
          (an.durante
            ? "Faz " + an.idade + " anos durante a estadia (" + an.dia + ")"
            : "Aniversário " + an.dia + (an.ate <= 30 ? " · daqui a " + an.ate + " dias" : "")) +
          "</span>",
      );
    return (
      '<div class="card pf' +
      (h.alerta_nivel ? " " + h.alerta_nivel : "") +
      '"><h3>Sobre o hóspede<span class="sp"></span>' +
      (pode("reservas") ? '<button class="btn sm ghost" id="r-perf">Editar</button>' : "") +
      "</h3>" +
      al +
      '<div class="pf-cs">' +
      ch.join("") +
      "</div>" +
      (h.preferencias
        ? '<p class="pf-p">' + esc(h.preferencias) + "</p>"
        : '<p class="tiny muted" style="margin:8px 0 0">Anote preferências (suíte, travesseiro, bebida, datas especiais) para a próxima visita.</p>') +
      (["pre", "confirmada", "hospedada"].indexOf(r.status) >= 0
        ? cuidadosHtml((S._cuid = cuidadosDe(r, h, ants)), pode("tarefas_gerir"))
        : "") +
      "</div>"
    );
  }
  function editaPerfil(h, depois) {
    modal(
      "<h3>Sobre " +
        esc(String(h.nome || "").split(" ")[0]) +
        '</h3><form id="pf-f" class="grid" style="gap:10px"><label class="f">Preferências e observações<textarea name="preferencias" rows="3" maxlength="500" placeholder="Ex.: gosta da Vista Mar, travesseiro baixo, toma vinho branco, comemora bodas em março">' +
        esc(h.preferencias || "") +
        "</textarea></label>" +
        '<label class="f">Alerta<select name="alerta_nivel"><option value="">Sem alerta</option><option value="atencao"' +
        (h.alerta_nivel === "atencao" ? " selected" : "") +
        '>Atenção</option><option value="nao_aceitar"' +
        (h.alerta_nivel === "nao_aceitar" ? " selected" : "") +
        ">Não aceitar novas reservas</option></select></label>" +
        '<label class="f" id="pf-am">Motivo do alerta<input name="alerta" maxlength="300" value="' +
        esc(h.alerta || "") +
        '" placeholder="Ex.: saiu sem pagar o consumo; danificou a suíte"></label><p class="tiny muted" style="margin:0">Só a equipe da pousada vê. O alerta aparece quando alguém busca este hóspede para fazer uma reserva.</p></form><div class="acts"><button class="btn sec" id="pf-n">Cancelar</button><button class="btn agua" id="pf-s">Salvar</button></div>',
    );
    var f = $("#pf-f"),
      sy = function () {
        $("#pf-am").hidden = !f.alerta_nivel.value;
      };
    sy();
    f.alerta_nivel.onchange = sy;
    $("#pf-n").onclick = fechaModal;
    $("#pf-s").onclick = function () {
      tenta(
        G("hospede_perfil", {
          id: h.id,
          preferencias: f.preferencias.value.trim(),
          alerta_nivel: f.alerta_nivel.value,
          alerta: f.alerta.value.trim(),
        }),
        "Salvo ✓",
      ).then(function () {
        fechaModal();
        (depois || function () {})();
      });
    };
  }
  function posCheckout(id) {
    G("reserva_get", { id: id })
      .then(function (d) {
        var r = d.reserva;
        if (!r.hospede || !r.hospede.telefone) return;
        r.link_checkin = "";
        modal(
          '<h3>Check-out feito ✓</h3><p class="tiny muted" style="margin:-6px 0 12px">Envie para ' +
            esc(r.hospede.nome) +
            ' pelo WhatsApp:</p><div class="wa-l"><button class="wa-i" id="pc-c"><b>Extrato e recibo</b><small>link da conta, com opção de salvar em PDF</small></button><button class="wa-i" id="pc-a"><b>Pedir avaliação no Google</b><small>agradecimento com o link</small></button></div><div class="acts"><button class="btn sec" id="pc-n">Agora não</button></div>',
        );
        $("#pc-n").onclick = fechaModal;
        $("#pc-c").onclick = function () {
          fechaModal();
          msgAbre("conta", r, d, function () {
            posCheckout(id);
          });
        };
        $("#pc-a").onclick = function () {
          fechaModal();
          msgAbre("avaliacao", r, d, function () {});
        };
      })
      .catch(function () {});
  }
  function mudaStatus(id, st, depois) {
    if (st === "hospedada" && !mudaStatus._ok) {
      G("reserva_get", { id: id })
        .then(function (d) {
          var pd = pendCheckin(d.reserva);
          if (pd.length) {
            toast("Antes do check-in, complete a ficha de hospedagem.", true);
            abreReserva(id);
            return;
          }
          var nl = (d.quartos || []).filter(function (q) {
            return q.limpeza && q.limpeza !== "limpa";
          });
          mudaStatus._lz = nl
            .map(function (q) {
              return q.quarto + ": " + (LZ[q.limpeza] || LZ.limpa)[0].toLowerCase() + (q.limpeza_obs ? " (" + q.limpeza_obs + ")" : "");
            })
            .join("; ");
          var rr = d.reserva,
            hh = rr.hospede || {},
            cc = cuidadosDe(rr, hh, d.anteriores || []);
          mudaStatus._bv =
            cc.alergia || cc.mimos.length
              ? '<div class="cd-ck"><small>Antes de entregar a chave</small>' + cuidadosHtml(cc, false) + "</div>"
              : "";
          mudaStatus._ok = 1;
          try {
            mudaStatus(id, st, depois);
          } finally {
            mudaStatus._ok = 0;
          }
        })
        .catch(function () {});
      return;
    }
    var lzA =
      st === "hospedada" && mudaStatus._lz ? "Atenção: " + mudaStatus._lz + ". Confira com a camareira antes de entregar a chave." : "";
    mudaStatus._lz = "";
    var bv = st === "hospedada" ? mudaStatus._bv || "" : "";
    mudaStatus._bv = "";
    var t = {
      confirmada: ["Confirmar reserva?", "A reserva passa para confirmada.", "Confirmar"],
      hospedada: [
        lzA ? "Suíte ainda não está limpa" : "Fazer check-in?",
        (lzA || "O hóspede passa a constar como hospedado.") + bv,
        lzA ? "Fazer check-in mesmo assim" : "Check-in",
      ],
      finalizada: [
        "Fazer check-out?",
        "Confira se o saldo foi pago. A suíte fica como “para limpar” e a camareira vê no link dela.",
        "Check-out",
      ],
    }[st] || ["Alterar status?", "", ""];
    confirma(t[0], t[1], t[2]).then(function (s) {
      if (!s) return;
      tenta(G("reserva_status", { id: id, status: st }), "Feito ✓").then(function (x) {
        if (x && x.email && x.email.enviado)
          setTimeout(function () {
            toast("Confirmação enviada por e-mail para " + x.email.para + " ✓");
          }, 900);
        if (st === "finalizada")
          setTimeout(function () {
            posCheckout(id);
          }, 700);
        var f = x && x.fnrh;
        if (f && f.erro)
          setTimeout(function () {
            toast("Feito, mas a FNRH não aceitou a ficha. Veja o motivo na reserva e toque em “Enviar de novo”.", true);
          }, 900);
        else if (f && f.enviada)
          setTimeout(function () {
            toast(st === "finalizada" ? "Saída registrada na FNRH ✓" : "Ficha enviada à FNRH ✓");
          }, 900);
        if (depois) depois();
        else VIEWS[S.tab]();
      });
    });
  }

  /* =================== RESERVA: formulário (criar / editar / grupo) =================== */
  /* ---------- Demais hóspedes: nome, documento, nascimento e parentesco ---------- */
  var DOC_OPC = [
    ["cpf", "CPF"],
    ["rg", "RG"],
    ["passaporte", "Passaporte"],
    ["certidao", "Certidão de nasc."],
    ["outro", "Outro"],
  ];
  var VINC = [
    ["", "— maior de idade"],
    ["filho_titular", "Filho(a) do titular"],
    ["filho_hospede", "Filho(a) de outro hóspede"],
    ["tutela", "Sob tutela do titular"],
    ["parente", "Outro parente"],
    ["sem", "Sem parentesco"],
  ];
  var VINC_AUT = ["parente", "sem"];
  // Lista estruturada a partir do que a reserva já tem (dados completos ou só os nomes antigos)
  function hpLista(dados, nomes) {
    var d = Array.isArray(dados)
      ? dados.filter(function (x) {
          return x && x.nome;
        })
      : [];
    if (d.length)
      return d.map(function (x) {
        return Object.assign({}, x);
      });
    return String(nomes || "")
      .split("\n")
      .map(function (n) {
        return n.trim();
      })
      .filter(Boolean)
      .map(function (n) {
        return { nome: n, doc_tipo: "cpf", doc: "", nascimento: "", parentesco: "" };
      });
  }
  function hpLinha(p) {
    p = p || {};
    var aut = VINC_AUT.indexOf(p.vinculo) >= 0;
    return (
      '<div class="hpe-r"><input data-h="nome" maxlength="120" placeholder="Nome completo" value="' +
      esc(p.nome || "") +
      '" autocomplete="off"><select data-h="doc_tipo" aria-label="Tipo de documento">' +
      DOC_OPC.map(function (o) {
        return '<option value="' + o[0] + '"' + ((p.doc_tipo || "cpf") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") +
      '</select><input data-h="doc" maxlength="30" placeholder="Número do documento" value="' +
      esc(p.doc || "") +
      '" autocomplete="off"><input data-h="nascimento" type="date" aria-label="Nascimento" title="Nascimento" value="' +
      esc(p.nascimento || "") +
      '"><select data-h="vinculo" aria-label="Vínculo (menores de 18)" title="Vínculo (menores de 18)">' +
      VINC.map(function (o) {
        return '<option value="' + o[0] + '"' + ((p.vinculo || "") === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") +
      '</select><input type="hidden" data-h="parentesco" value="' +
      esc(p.vinculo ? "" : p.parentesco || "") +
      '"><button type="button" class="btn ghost sm" data-hpx aria-label="Remover hóspede">×</button><label class="hpe-aut"' +
      (aut ? "" : " hidden") +
      '><input type="checkbox" data-h="autorizacao"' +
      (p.autorizacao ? " checked" : "") +
      '><span>Conferi a <b>autorização escrita dos pais</b>, com firma reconhecida (ECA, art. 82)</span><input data-h="autorizacao_por" maxlength="120" placeholder="Quem assinou (nome do pai, mãe ou responsável)" value="' +
      esc(p.autorizacao_por || "") +
      '"></label></div>'
    );
  }
  // Monta o editor dentro de "box"; devolve {get()} com a lista limpa (só quem tem nome)
  function hpEditor(box, lista, min) {
    var l = (lista || []).slice();
    while (l.length < (min || 0)) l.push({});
    if (!l.length) l.push({});
    box.innerHTML =
      '<div class="hpe-h"><span>Nome</span><span>Documento</span><span></span><span>Nascimento</span><span>Vínculo (menores)</span><span></span></div><div class="hpe-l">' +
      l.map(hpLinha).join("") +
      '</div><button type="button" class="btn sec sm" data-hpadd style="margin-top:8px">' +
      ic("plus", 14) +
      "Adicionar hóspede</button>";
    var L = $(".hpe-l", box);
    box.addEventListener("click", function (e) {
      if (e.target.closest("[data-hpadd]")) {
        if (L.children.length >= 12) return;
        L.insertAdjacentHTML("beforeend", hpLinha({}));
        $("input", L.lastElementChild).focus();
        return;
      }
      var x = e.target.closest("[data-hpx]");
      if (x) {
        x.parentNode.remove();
        if (!L.children.length) L.insertAdjacentHTML("beforeend", hpLinha({}));
      }
    });
    box.addEventListener("change", function (e) {
      if (e.target.dataset && e.target.dataset.h === "vinculo") {
        var r = e.target.closest(".hpe-r"),
          l = $(".hpe-aut", r);
        l.hidden = VINC_AUT.indexOf(e.target.value) < 0;
      }
    });
    return {
      get: function () {
        return $$(".hpe-r", L)
          .map(function (r) {
            var o = {};
            $$("[data-h]", r).forEach(function (i) {
              o[i.dataset.h] = i.type === "checkbox" ? i.checked : i.value.trim();
            });
            if (VINC_AUT.indexOf(o.vinculo) < 0) {
              delete o.autorizacao;
              delete o.autorizacao_por;
            }
            return o;
          })
          .filter(function (o) {
            return o.nome;
          });
      },
    };
  }
  function formReserva(p) {
    var ed = !!p.id,
      h = p.hospede || {},
      qs =
        p.quartos && p.quartos.length
          ? p.quartos
          : [{ quarto_id: "", checkin: hojeStr(), checkout: add(hojeStr(), 2), adultos: 2, criancas: 0 }];
    if (qs[0] && !qs[0].hosp) qs[0].hosp = hpLista(p.acompanhantes_dados, p.acompanhantes || qs[0].hospedes);
    var cfg = S.boot.config || {};
    var b =
      '<nav class="fr-nav" aria-label="Partes da reserva">' +
      [
        ["fr-h", "1", "Hóspedes"],
        ["fr-q", "2", "Quartos e datas"],
        ["fr-r", "3", "Reserva"],
        ["fr-p", "4", "Pagamento"],
        ["fr-o", "5", "Revisar e criar"],
      ]
        .map(function (x, i) {
          return '<button type="button" class="' + (i ? "" : "on") + '" data-frv="' + x[0] + '"><i>' + x[1] + "</i>" + x[2] + "</button>";
        })
        .join("") +
      '<div class="fr-nav-tot" id="fr-nt"></div></nav>' +
      '<form id="fr" class="grid" style="gap:14px" autocomplete="off">' +
      '<div class="fr-c1"><div class="card fr-h"><h3><i class="fr-n">1</i>Hóspedes</h3><p class="fr-sub">Titular (responsável pela reserva)</p><div class="grid" style="gap:10px"><div class="ac"><label class="f">Nome completo<input name="nome" required minlength="2" maxlength="120" value="' +
      esc(h.nome || "") +
      '" placeholder="Digite para buscar hóspedes anteriores"></label><div class="ac-list hide" id="ac"></div></div>' +
      '<input type="hidden" name="hid" value="' +
      (h.id || "") +
      '"><div class="row"><label class="f">WhatsApp<input name="telefone" inputmode="tel" maxlength="20" value="' +
      esc(h.telefone || "") +
      '" placeholder="(31) 99999-9999"></label><label class="f">Documento (CPF/RG)<input name="documento" maxlength="40" value="' +
      esc(h.documento || "") +
      '"></label></div>' +
      '<div class="row"><label class="f">Nascimento<input name="nascimento" type="date" min="1900-01-01" max="' +
      hojeStr() +
      '" value="' +
      esc(String(h.nascimento || "").slice(0, 10)) +
      '"></label><label class="f">E-mail<input name="email" type="email" maxlength="120" value="' +
      esc(h.email || "") +
      '"></label><label class="f">Cidade<input name="cidade" maxlength="80" value="' +
      esc(h.cidade || "") +
      '"></label></div><div id="hist" class="tiny muted"></div></div>' +
      '<div class="fr-dep"><p class="fr-sub">Acompanhantes e dependentes <span class="muted" style="font-weight:500;text-transform:none;letter-spacing:0">· documento e nascimento agilizam o check-in</span></p><div id="hps"></div></div></div>' +
      '<div class="card fr-q"><h3><i class="fr-n">2</i>Quartos e datas<span class="sp"></span><button type="button" class="btn sm sec" id="addq">+ Quarto</button></h3><div id="qs" class="grid" style="gap:8px"></div><p class="tiny muted" style="margin:8px 0 0">Deixe a diária em branco para usar a tabela de preços (com temporada). Para grupos, adicione um quarto por linha.</p><div class="fr-livres" id="fr-lv"></div></div></div>' +
      '<div class="fr-c2"><div class="card fr-r"><h3><i class="fr-n">3</i>Reserva</h3><div class="row"><label class="f">Origem<select name="origem">' +
      Object.keys(ORIG)
        .map(function (o) {
          return '<option value="' + o + '" ' + ((p.origem || "whatsapp") === o ? "selected" : "") + ">" + ORIG[o] + "</option>";
        })
        .join("") +
      '</select></label><label class="f">Situação<select name="status">' +
      ["pre", "confirmada", "hospedada"]
        .map(function (s) {
          return '<option value="' + s + '" ' + ((p.status || "pre") === s ? "selected" : "") + ">" + STAT[s] + "</option>";
        })
        .join("") +
      '</select></label><label class="f">Grupo (opcional)<input name="grupo_nome" maxlength="80" value="' +
      esc(p.grupo_nome || "") +
      '" placeholder="ex.: Família Lima"></label></div><label class="f">Motivo da estadia<select name="motivo"><option value="">Não informado</option>' +
      MOTIVOS.map(function (m) {
        return '<option value="' + m[0] + '" ' + (p.motivo === m[0] ? "selected" : "") + ">" + m[1] + "</option>";
      }).join("") +
      "</select></label></div>" +
      '<div class="card fr-p"><h3><i class="fr-n">4</i>Pagamento</h3><div class="row"><label class="f">Desconto (R$)<input name="desconto" type="number" min="0" step="0.01" value="' +
      (p.desconto || "") +
      '"></label><label class="f">Sinal combinado (R$)<input name="sinal_previsto" type="number" min="0" step="0.01" value="' +
      (p.sinal_previsto || "") +
      '" placeholder="auto: ' +
      ((cfg.sinal_pct && cfg.sinal_pct[0]) || 50) +
      '%"></label></div><label class="f" style="margin-top:10px">Condições de pagamento<textarea name="condicoes_pagamento" maxlength="500" rows="2">' +
      esc(p.condicoes_pagamento != null ? p.condicoes_pagamento : typeof cfg.condicoes === "string" ? cfg.condicoes : "") +
      '</textarea></label><div class="sum" id="tot" style="margin-top:12px"></div></div>' +
      '<div class="card fr-o"><h3><i class="fr-n">5</i>Revisar e ' +
      (ed ? "salvar" : "criar") +
      '</h3><div class="fr-rev" id="fr-rev"></div>' +
      '<label class="f fr-obs">Observações internas<div class="fr-chips">' +
      [
        "Aniversário",
        "Lua de mel",
        "Chega depois das 19h",
        "Precisa de berço",
        "Cama de casal",
        "Camas separadas",
        "Alergia / restrição",
        "Hóspede que voltou",
      ]
        .map(function (c) {
          return '<button type="button" data-obs="' + c + '">' + c + "</button>";
        })
        .join("") +
      '</div><textarea name="obs" maxlength="1000" rows="4" placeholder="Pedidos especiais, combinados com o hóspede, avisos para a recepção…">' +
      esc(p.obs || "") +
      "</textarea></label></div></div></form>";
    abre(
      ed ? "Editar reserva" : "Nova reserva",
      b,
      '<button class="btn sec" id="fr-x">Cancelar</button><button class="btn agua" id="fr-s">' +
        (ed ? "Salvar alterações" : "Criar reserva") +
        "</button>",
    );
    $("#drawer").classList.add("largo");
    // Menu lateral da reserva: cada parte aparece sozinha; clicar no menu troca a parte
    (function () {
      var db = $("#d-b"),
        bts = $$(".fr-nav [data-frv]", db),
        ORD = bts.map(function (b) {
          return b.dataset.frv;
        });
      var revisa = function () {
        var f = $("#fr"),
          box = $("#fr-rev");
        if (!f || !box) return;
        var sel = function (n) {
          var e = f.elements[n];
          return e && e.options ? (e.options[e.selectedIndex] || {}).text || "" : (e && e.value) || "";
        };
        var qsv = $$("#qs .qrow", f)
          .map(function (r) {
            var g = function (k) {
              var e = r.querySelector("[data-k=" + k + "]");
              return e ? (e.options ? (e.value ? e.options[e.selectedIndex].text : "") : e.value) : "";
            };
            var ci = g("checkin"),
              co = g("checkout");
            return (
              "<li><b>" +
              esc(g("quarto_id") || "Quarto não escolhido") +
              "</b><span>" +
              (ci ? fd(ci) : "?") +
              " → " +
              (co ? fd(co) : "?") +
              " · " +
              (+g("adultos") || 0) +
              " ad" +
              (+g("criancas") ? " + " + g("criancas") + " cr" : "") +
              "</span></li>"
            );
          })
          .join("");
        var nome = (f.nome.value || "").trim(),
          temQ = $$("#qs select[data-k=quarto_id]", f).some(function (x) {
            return x.value;
          }),
          tt = $("#tot .t:last-child"),
          linha = function (rot, val, alvo, falta) {
            return (
              '<div class="rv-l' +
              (falta ? " falta" : "") +
              '"><span class="rv-k">' +
              rot +
              '</span><span class="rv-v">' +
              val +
              '</span><button type="button" class="rv-a" data-frp="' +
              alvo +
              '">' +
              (falta ? "Preencher" : "Alterar") +
              "</button></div>"
            );
          };
        box.innerHTML =
          linha(
            "Hóspede",
            nome ? "<b>" + esc(nome) + "</b>" + (f.telefone.value ? " · " + esc(f.telefone.value) : "") : "Falta o nome do hóspede",
            "fr-h",
            !nome,
          ) +
          linha(
            "Quartos e datas",
            temQ ? qsv.replace(/<\/?li>/g, "").replace(/<span>/g, " · <span>") : "Falta escolher o quarto",
            "fr-q",
            !temQ,
          ) +
          linha(
            "Reserva",
            esc(sel("status")) + " · " + esc(sel("origem")) + (f.grupo_nome.value ? " · Grupo " + esc(f.grupo_nome.value) : ""),
            "fr-r",
          ) +
          linha("Total", '<b class="rv-tot">' + (tt ? tt.textContent : "R$ 0") + "</b>", "fr-p");
      };
      var DESC = {
        "fr-h": "Quem é o titular da reserva e quem vem junto.",
        "fr-q": "Escolha a suíte, as datas e quantas pessoas ficam em cada uma.",
        "fr-r": "Situação da reserva, de onde ela veio e o motivo da viagem.",
        "fr-p": "Desconto, sinal e as condições combinadas com o hóspede.",
        "fr-o": "Confira tudo antes de " + (ed ? "salvar." : "criar a reserva."),
      };
      // etapa atual, barra de progresso e botões Voltar / Próximo no rodapé
      var df = $("#d-f"),
        nav = $(".fr-nav", db);
      df.insertAdjacentHTML(
        "afterbegin",
        '<span class="sp"></span><button type="button" class="btn sec" id="fr-ant">‹ Voltar</button><button type="button" class="btn agua" id="fr-prx">Próximo ›</button>',
      );
      // título, progresso e fechar ficam no menu escuro (sem faixa em cima)
      nav.insertAdjacentHTML(
        "afterbegin",
        '<div class="fr-tit"><b>' +
          (ed ? "Editar reserva" : "Nova reserva") +
          '</b><div class="fr-etapa"><span id="fr-et"></span><i><b id="fr-pg"></b></i></div></div>',
      );
      db.insertAdjacentHTML("beforeend", '<button type="button" class="fr-fecha" aria-label="Fechar">×</button>');
      $(".fr-fecha", db).onclick = function () {
        $("#d-x").click();
      };
      ORD.forEach(function (k) {
        var sec = $("." + k, db),
          h = sec && sec.querySelector("h3");
        if (h && DESC[k]) h.insertAdjacentHTML("afterend", '<p class="fr-desc">' + DESC[k] + "</p>");
      });
      var atual = ORD[0];
      var mostra = function (k) {
        if (k === "fr-o") revisa();
        atual = k;
        var i = ORD.indexOf(k);
        ORD.forEach(function (x, j) {
          var sec = $("." + x, db);
          if (sec) sec.classList.toggle("fr-on", x === k);
          bts[j].classList.toggle("on", x === k);
        });
        $("#fr-et").textContent = "Etapa " + (i + 1) + " de " + ORD.length;
        $("#fr-pg").style.width = ((i + 1) / ORD.length) * 100 + "%";
        $("#fr-ant").style.visibility = i ? "visible" : "hidden";
        var ult = i === ORD.length - 1;
        $("#fr-prx").hidden = ult;
        if (innerWidth > 900) $("#fr-s").className = "btn " + (ult ? "agua" : "sec");
        db.scrollTop = 0;
        var sec = $("." + k, db),
          f = sec && sec.querySelector("input:not([type=hidden]):not([readonly]),select,textarea");
        if (f && innerWidth > 900)
          setTimeout(function () {
            f.focus({ preventScroll: true });
          }, 60);
      };
      db._frMostra = mostra;
      $("#fr-ant").onclick = function () {
        var i = ORD.indexOf(atual);
        if (i > 0) mostra(ORD[i - 1]);
      };
      // Teclado: Tab segue o campo seguinte e passa para a próxima etapa no fim; Enter avança;
      // Ctrl+Enter cria a reserva; Alt+→ / Alt+← trocam de etapa.
      var campos = function () {
        var sec = $("." + atual, db);
        return sec
          ? $$("input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea,button:not([disabled])", sec).filter(function (e) {
              return e.offsetParent !== null && !e.closest(".fr-prox") && !e.matches(".rv-a,[data-obs],[data-frp],.lnk");
            })
          : [];
      };
      db.addEventListener("keydown", function (e) {
        if (innerWidth <= 900 || !$("#fr")) return;
        var i = ORD.indexOf(atual),
          el = e.target,
          cs = campos(),
          pos = cs.indexOf(el);
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          $("#fr-s").click();
          return;
        }
        if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
          e.preventDefault();
          var j = i + (e.key === "ArrowRight" ? 1 : -1);
          if (j >= 0 && j < ORD.length) mostra(ORD[j]);
          return;
        }
        if (e.key === "Tab" && pos >= 0) {
          if (!e.shiftKey && pos === cs.length - 1 && i < ORD.length - 1) {
            e.preventDefault();
            mostra(ORD[i + 1]);
          } else if (e.shiftKey && pos === 0 && i > 0) {
            e.preventDefault();
            mostra(ORD[i - 1]);
            setTimeout(function () {
              var c2 = campos();
              if (c2.length) c2[c2.length - 1].focus();
            }, 80);
          }
          return;
        }
        // Enter num campo (sem ser texto longo, botão ou lista de sugestões aberta) vai para o próximo
        if (
          e.key === "Enter" &&
          !e.shiftKey &&
          el.tagName !== "TEXTAREA" &&
          el.tagName !== "BUTTON" &&
          pos >= 0 &&
          !($("#ac") && !$("#ac").classList.contains("hide"))
        ) {
          e.preventDefault();
          var prox = cs.slice(pos + 1).filter(function (c) {
            return c.tagName !== "BUTTON";
          })[0];
          if (prox) prox.focus();
          else if (i < ORD.length - 1) mostra(ORD[i + 1]);
          else $("#fr-s").focus();
        }
      });
      $("#fr-prx").onclick = function () {
        var i = ORD.indexOf(atual);
        if (i < ORD.length - 1) mostra(ORD[i + 1]);
      };
      bts.forEach(function (bt) {
        bt.onclick = function () {
          mostra(bt.dataset.frv);
        };
      });
      db.addEventListener("click", function (e) {
        var b = e.target.closest("[data-frp]");
        if (b) mostra(b.dataset.frp);
        var c = e.target.closest("[data-obs]");
        if (c) {
          var t = $("#fr").obs,
            v = t.value.trim();
          if (v.indexOf(c.dataset.obs) < 0) t.value = (v ? v + "\n" : "") + c.dataset.obs + ": ";
          c.classList.add("on");
          t.focus();
          t.setSelectionRange(t.value.length, t.value.length);
        }
      });
      // ✓ no menu quando a parte já tem o essencial
      var marca = function () {
        var f = $("#fr");
        if (!f) return;
        var ok = {
          "fr-h": (f.nome.value || "").trim().length >= 2,
          "fr-q": $$("#qs select[data-k=quarto_id]", f).some(function (s) {
            return s.value;
          }),
        };
        bts.forEach(function (b) {
          b.classList.toggle("feito", !!ok[b.dataset.frv]);
        });
      };
      db.addEventListener("input", marca);
      db.addEventListener("change", marca);
      setTimeout(marca, 50);
      mostra(ORD[0]);
      // total da reserva sempre à vista no menu
      var tot = $("#tot"),
        nt = $("#fr-nt");
      if (tot && nt && window.MutationObserver)
        new MutationObserver(function () {
          nt.innerHTML = tot.innerHTML;
        }).observe(tot, { childList: true, subtree: true, characterData: true });
    })();
    var lista = qs.map(function (x) {
      return Object.assign({}, x);
    });
    var precos = {};
    function linha(x, i) {
      var opts = S.boot.quartos
        .filter(function (q) {
          return q.ativo;
        })
        .map(function (q) {
          return (
            '<option value="' +
            q.id +
            '" ' +
            (+x.quarto_id === q.id ? "selected" : "") +
            ">" +
            esc(q.nome) +
            " (" +
            q.capacidade +
            "p)</option>"
          );
        })
        .join("");
      return (
        '<div class="qrow" data-i="' +
        i +
        '"><label class="f">Quarto<select data-k="quarto_id" required><option value="">Escolha…</option>' +
        opts +
        '</select></label><label class="f">Entrada<input type="date" data-k="checkin" required value="' +
        (x.checkin || "") +
        '"></label><label class="f"><span>Saída <small class="nt" data-nt="' +
        i +
        '">' +
        ntTxt(x) +
        '</small></span><input type="date" data-k="checkout" required value="' +
        (x.checkout || "") +
        '"></label><label class="f">Adultos<input type="number" min="0" max="12" data-k="adultos" value="' +
        (x.adultos != null ? x.adultos : 2) +
        '"></label><label class="f">Crianças<input type="number" min="0" max="12" data-k="criancas" value="' +
        (x.criancas || 0) +
        '"></label><label class="f">Diária R$<input type="number" min="0" step="0.01" data-k="valor_diaria" value="' +
        (x.valor_diaria != null && x.valor_diaria !== "" ? x.valor_diaria : "") +
        '" placeholder="tabela"></label>' +
        (lista.length > 1 ? '<button type="button" class="rm" data-rm="' + i + '" title="Remover">×</button>' : "<span></span>") +
        "</div>"
      );
    }
    function ntTxt(x) {
      var n = x.checkin && x.checkout && x.checkout > x.checkin ? dias(x.checkin, x.checkout) : 0;
      return n ? "· " + n + (n > 1 ? " noites" : " noite") : "";
    }
    function qNome(x) {
      var q = S.boot.quartos.filter(function (y) {
        return y.id === +x.quarto_id;
      })[0];
      return q ? q.nome : "quarto ainda não escolhido";
    }
    var eds = [];
    function guardaHosp() {
      eds.forEach(function (e, i) {
        if (e && lista[i]) lista[i].hosp = e.get();
      });
    }
    function desenha() {
      $("#qs").innerHTML = lista.map(linha).join("");
      $("#hps").innerHTML = lista
        .map(function (x, i) {
          return (
            (lista.length > 1 ? '<div class="fr-qt" data-qt="' + i + '">Quarto ' + (i + 1) + " · <b>" + esc(qNome(x)) + "</b></div>" : "") +
            '<div class="hpe" data-hpe="' +
            i +
            '"></div>'
          );
        })
        .join("");
      eds = lista.map(function (x, i) {
        var pes = (+x.adultos || 0) + (+x.criancas || 0);
        return hpEditor($('[data-hpe="' + i + '"]'), x.hosp || [], Math.min(3, Math.max(0, pes - (i === 0 ? 1 : 0))));
      });
      calcula();
      if (typeof livres === "function" && $("#fr-lv")) setTimeout(livres, 0);
    }
    function calcula() {
      var proms = lista.map(function (x, i) {
        var pes = (+x.adultos || 0) + (+x.criancas || 0);
        if (!x.quarto_id || !x.checkin || !x.checkout || x.checkout <= x.checkin) return Promise.resolve(0);
        if (x.valor_diaria !== "" && x.valor_diaria != null) return Promise.resolve(+x.valor_diaria * dias(x.checkin, x.checkout));
        var k = [x.quarto_id, pes, x.checkin, x.checkout].join("|");
        if (precos[k] != null) return Promise.resolve(precos[k]);
        return G("preco", {
          quarto_id: +x.quarto_id,
          pessoas: Math.max(pes, 1),
          checkin: x.checkin,
          checkout: x.checkout,
        })
          .then(function (r) {
            precos[k] = +r.total;
            return +r.total;
          })
          .catch(function () {
            return 0;
          });
      });
      Promise.all(proms).then(function (v) {
        var s = v.reduce(function (a, b) {
            return a + b;
          }, 0),
          dsc = +$("#fr").desconto.value || 0;
        $("#tot").innerHTML =
          "<span>Hospedagem (" +
          lista.length +
          " quarto" +
          (lista.length > 1 ? "s" : "") +
          ")</span><span>" +
          brl(s) +
          "</span>" +
          (dsc ? "<span>Desconto</span><span>− " + brl(dsc) + "</span>" : "") +
          '<span class="t">Total</span><span class="t">' +
          brl(s - dsc) +
          "</span>";
      });
    }
    // Suítes livres nas datas da linha em edição: um toque escolhe
    var alvoLv = function () {
      for (var i = 0; i < lista.length; i++) if (!lista[i].quarto_id) return i;
      return lista.length - 1;
    };
    function livres() {
      var box = $("#fr-lv");
      if (!box) return;
      var i = alvoLv(),
        x = lista[i];
      if (!x || !x.checkin || !x.checkout || x.checkout <= x.checkin) {
        box.innerHTML = "";
        return;
      }
      var tk = (livres._t = (livres._t || 0) + 1);
      G("disponiveis", { checkin: x.checkin, checkout: x.checkout, reserva_id: p.id || null })
        .then(function (r) {
          if (tk !== livres._t) return;
          var usados = lista
              .map(function (y, j) {
                return j === i ? null : +y.quarto_id;
              })
              .filter(Boolean),
            its = (r.itens || []).filter(function (q) {
              return usados.indexOf(q.id) < 0;
            }),
            pes = (+x.adultos || 0) + (+x.criancas || 0),
            grupos = {};
          its.forEach(function (q) {
            (grupos[q.categoria] = grupos[q.categoria] || []).push(q);
          });
          box.innerHTML =
            '<div class="fl-h"><b>Suítes livres</b><span>' +
            fd(x.checkin) +
            " → " +
            fd(x.checkout) +
            (lista.length > 1 ? " · quarto " + (i + 1) : "") +
            " · toque para escolher</span></div>" +
            (its.length
              ? Object.keys(grupos)
                  .map(function (c) {
                    return (
                      '<div class="fl-g"><small>' +
                      esc(c) +
                      '</small><div class="fl-l">' +
                      grupos[c]
                        .map(function (q) {
                          var cabe = !pes || pes <= q.capacidade;
                          return (
                            '<button type="button" class="fl-q' +
                            (+x.quarto_id === q.id ? " on" : "") +
                            (cabe ? "" : " apertado") +
                            '" data-lv="' +
                            q.id +
                            '" data-i="' +
                            i +
                            '"' +
                            (cabe ? "" : ' title="Cabem até ' + q.capacidade + ' pessoas"') +
                            "><b>" +
                            esc(q.nome) +
                            "</b><span>até " +
                            q.capacidade +
                            "</span></button>"
                          );
                        })
                        .join("") +
                      "</div></div>"
                    );
                  })
                  .join("")
              : '<p class="fl-v">Nenhuma suíte livre nessas datas. Mude as datas ou veja a lista de espera.</p>');
        })
        .catch(function () {
          box.innerHTML = "";
        });
    }
    $("#fr-lv").addEventListener("click", function (e) {
      var b = e.target.closest("[data-lv]");
      if (!b) return;
      var i = +b.dataset.i,
        sel = $('[data-i="' + i + '"] [data-k="quarto_id"]');
      if (!sel) return;
      sel.value = b.dataset.lv;
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
    desenha();
    livres();
    $("#qs").addEventListener("input", function (e) {
      clearTimeout(livres._d);
      livres._d = setTimeout(livres, 300);
      var k = e.target.dataset.k;
      if (!k) return;
      var i = +e.target.closest(".qrow").dataset.i;
      lista[i][k] = e.target.value;
      if (k === "checkin" && lista[i].checkout <= e.target.value) {
        lista[i].checkout = add(e.target.value, 1);
        $('[data-i="' + i + '"] [data-k="checkout"]').value = lista[i].checkout;
      }
      if (k === "checkin" || k === "checkout") $('[data-nt="' + i + '"]').textContent = ntTxt(lista[i]);
      if (k === "quarto_id") {
        var qt = $('[data-qt="' + i + '"] b');
        if (qt) qt.textContent = qNome(lista[i]);
      }
      clearTimeout(calcula._t);
      calcula._t = setTimeout(calcula, 250);
    });
    $("#qs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-rm]");
      if (b) {
        guardaHosp();
        lista.splice(+b.dataset.rm, 1);
        desenha();
      }
    });
    $("#addq").onclick = function () {
      guardaHosp();
      var u = lista[lista.length - 1] || {};
      lista.push({
        quarto_id: "",
        checkin: u.checkin || hojeStr(),
        checkout: u.checkout || add(hojeStr(), 2),
        adultos: 2,
        criancas: 0,
      });
      desenha();
    };
    $("#fr").desconto.oninput = calcula;
    // autocomplete de hóspedes (histórico)
    var nm = $("#fr").nome,
      acT;
    nm.addEventListener("input", function () {
      $("#fr").hid.value = "";
      $("#hist").textContent = "";
      clearTimeout(acT);
      var v = nm.value.trim();
      if (v.length < 3) {
        $("#ac").classList.add("hide");
        return;
      }
      acT = setTimeout(function () {
        G("hospede_busca", { q: v }).then(function (r) {
          if (!r.itens.length) {
            $("#ac").classList.add("hide");
            return;
          }
          $("#ac").innerHTML = r.itens
            .map(function (x, i) {
              return (
                '<div data-h="' +
                i +
                '"><b>' +
                (x.alerta_nivel === "nao_aceitar" ? "" : x.alerta_nivel ? "" : "") +
                esc(x.nome) +
                '</b> <span class="muted tiny">' +
                ftel(x.telefone || "") +
                (x.estadias
                  ? " · " + x.estadias + " estadia(s), última " + fd(x.ultima, { day: "2-digit", month: "2-digit", year: "2-digit" })
                  : "") +
                "</span></div>"
              );
            })
            .join("");
          $("#ac").classList.remove("hide");
          $("#ac").onclick = function (e) {
            var d = e.target.closest("[data-h]");
            if (!d) return;
            var x = r.itens[+d.dataset.h],
              f = $("#fr");
            f.nome.value = x.nome;
            f.hid.value = x.id;
            f.telefone.value = x.telefone || "";
            f.cidade.value = x.cidade || "";
            f.email.value = x.email || "";
            f.documento.value = x.documento || "";
            f.nascimento.value = String(x.nascimento || "").slice(0, 10);
            $("#ac").classList.add("hide");
            var hh = "";
            if (x.alerta_nivel)
              hh +=
                '<span style="display:block;color:' +
                (x.alerta_nivel === "nao_aceitar" ? "var(--err)" : "#8A6A00") +
                ';font-weight:700">' +
                (x.alerta_nivel === "nao_aceitar" ? "Marcado para não aceitar novas reservas" : "Atenção") +
                (x.alerta ? ": " + esc(x.alerta) : "") +
                "</span>";
            if (x.estadias)
              hh +=
                "↺ Hóspede recorrente: <b>" +
                x.estadias +
                " estadia(s)</b>. Última saída em " +
                fd(x.ultima, { day: "2-digit", month: "short", year: "numeric" }) +
                ".";
            if (x.preferencias) hh += '<span style="display:block">' + esc(x.preferencias) + "</span>";
            $("#hist").innerHTML = hh;
            $("#fr").dataset.bloq = x.alerta_nivel === "nao_aceitar" ? "1" : "";
          };
        });
      }, 280);
    });
    $("#fr-x").onclick = fecha;
    $("#fr-s").onclick = function () {
      var f = $("#fr");
      var inv = f.querySelector(":invalid");
      if (inv && $("#d-b")._frMostra) {
        var sec = inv.closest(".fr-h,.fr-q,.fr-r,.fr-p,.fr-o");
        if (sec)
          $("#d-b")._frMostra(
            ["fr-h", "fr-q", "fr-r", "fr-p", "fr-o"].filter(function (k) {
              return sec.classList.contains(k);
            })[0],
          );
      }
      if (!f.reportValidity()) return;
      if (f.dataset.bloq === "1" && !p.id) {
        var me = this;
        confirma(
          "Este hóspede está marcado para não aceitar",
          "Veja o motivo no aviso acima. Quer salvar a reserva mesmo assim?",
          "Salvar mesmo assim",
        ).then(function (v) {
          if (v) {
            f.dataset.bloq = "";
            me.click();
          }
        });
        return;
      }
      guardaHosp();
      var body = {
        id: p.id || null,
        lead_id: p.lead_id || null,
        hospede: {
          id: f.hid.value || null,
          nome: f.nome.value.trim(),
          telefone: f.telefone.value,
          email: f.email.value,
          documento: f.documento.value,
          nascimento: f.nascimento.value,
          cidade: f.cidade.value,
        },
        origem: f.origem.value,
        motivo: f.motivo.value,
        status: f.status.value,
        grupo_nome: f.grupo_nome.value,
        desconto: f.desconto.value || 0,
        condicoes_pagamento: f.condicoes_pagamento.value,
        obs: f.obs.value,
        quartos: lista.map(function (x) {
          return {
            quarto_id: +x.quarto_id,
            checkin: x.checkin,
            checkout: x.checkout,
            adultos: +x.adultos || 0,
            criancas: +x.criancas || 0,
            valor_diaria: x.valor_diaria === "" || x.valor_diaria == null ? undefined : +x.valor_diaria,
          };
        }),
      };
      var pct = (cfg.sinal_pct && cfg.sinal_pct[0]) || 50,
        sp = f.sinal_previsto.value;
      var vq = function (i) {
        var l = lista[i];
        var k = [l.quarto_id, (+l.adultos || 0) + (+l.criancas || 0), l.checkin, l.checkout].join("|");
        return l.valor_diaria !== "" && l.valor_diaria != null ? +l.valor_diaria * dias(l.checkin, l.checkout) : precos[k] || 0;
      };
      var nm = body.hospede.nome.split(" ").filter(Boolean),
        grupo = body.grupo_nome || (lista.length > 1 ? "Família " + (nm.length > 1 ? nm[nm.length - 1] : nm[0] || "") : "");
      var corpos = lista.map(function (x, i) {
        var c = Object.assign({}, body, {
          id: i === 0 ? p.id || null : null,
          lead_id: i === 0 ? p.lead_id || null : null,
          grupo_nome: grupo,
          desconto: i === 0 ? +body.desconto || 0 : 0,
          quartos: [body.quartos[i]],
          acompanhantes: (x.hosp || [])
            .map(function (h) {
              return h.nome;
            })
            .join("\n"),
          acompanhantes_dados: x.hosp || [],
        });
        c.sinal_previsto =
          sp !== "" ? (i === 0 ? +sp : 0) : Math.round(Math.max(vq(i) - (i === 0 ? +body.desconto || 0 : 0), 0) * pct) / 100;
        return c;
      });
      var fim = function (ids) {
        fecha();
        if (S.tab === "mapa") carregaMapa();
        else if (S.tab !== "leads") VIEWS[S.tab]();
        else VIEWS.leads();
        if (ids[0]) abreReserva(ids[0]);
      };
      if (corpos.length === 1) {
        $("#fr-s").disabled = true;
        tenta(G("reserva_salvar", corpos[0]), ed ? "Reserva atualizada ✓" : "Reserva criada ✓")
          .then(function (r) {
            fim([r.id]);
          })
          .catch(function () {
            $("#fr-s").disabled = false;
          });
        return;
      }
      confirma(
        corpos.length + " quartos = " + corpos.length + " reservas",
        "Cada quarto vira uma reserva própria, com seus hóspedes e sua conta, ligadas pelo grupo “" + esc(grupo) + "”.",
        "Salvar " + corpos.length + " reservas",
      ).then(function (v) {
        if (!v) return;
        $("#fr-s").disabled = true;
        var ids = [],
          k = 0;
        var prox = function () {
          if (k >= corpos.length) {
            toast(corpos.length + " reservas salvas ✓");
            fim(ids);
            return;
          }
          G0("reserva_salvar", corpos[k])
            .then(function (r) {
              ids.push(r.id);
              k++;
              prox();
            })
            .catch(function (e) {
              toast((k ? k + " de " + corpos.length + " salvas. " : "") + (e.message || "Erro"), true);
              $("#fr-s").disabled = false;
              if (k) fim(ids);
            });
        };
        prox();
      });
    };
  }

  /* =================== RESERVAS (lista e histórico) =================== */
  VIEWS.reservas = function () {
    V.innerHTML =
      topo("Reservas", '<button class="btn agua" data-nova="1">' + ic("plus", 16) + "Nova reserva</button>") +
      '<div class="rv-top"><label class="rv-q">' +
      ic("busca", 18) +
      '<input id="rb-q" type="search" placeholder="Buscar por nome, telefone, código ou grupo" autocomplete="off"></label><button type="button" class="btn sec rv-ft" id="rv-ft">' +
      ic("filtro", 16) +
      "<span>Filtros</span></button></div>" +
      '<div class="rb-qk rv-qk" id="rb-qk"><button data-qk="todas"><i class="dt"></i>Próximas</button><button data-qk="hosp"><i class="dt h"></i>Hospedados</button><button data-qk="pre"><i class="dt p"></i>Pré-reservas</button><button data-qk="conf"><i class="dt c"></i>Confirmadas</button><button data-qk="hist"><i class="dt f"></i>Histórico</button><button data-qk="canc"><i class="dt x"></i>Canceladas</button></div>' +
      '<div class="card rv-fl" id="rv-fl" hidden><div class="row"><label class="f">Situação<select id="rb-s"><option value="">Todas</option>' +
      Object.keys(STAT)
        .map(function (s) {
          return '<option value="' + s + '">' + STAT[s] + "</option>";
        })
        .join("") +
      '</select></label><label class="f">Origem<select id="rb-o"><option value="">Todas</option>' +
      Object.keys(ORIG)
        .map(function (s) {
          return '<option value="' + s + '">' + ORIG[s] + "</option>";
        })
        .join("") +
      '</select></label><label class="f">De<input type="date" id="rb-i"></label><label class="f">Até<input type="date" id="rb-f"></label></div><div class="acts" style="margin-top:10px"><button class="btn sm ghost" id="rv-lp">Limpar filtros</button></div></div>' +
      '<div id="rv-res"></div><div id="rb-l"><div class="empty">Carregando…</div></div>';
    var nrm = function (x) {
      return String(x || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase();
    };
    var MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    var card = function (x, H) {
      var cx = ["cancelada", "no_show"].indexOf(x.status) >= 0,
        tot = x.total_hospedagem + x.consumo,
        sd = Math.round((tot - x.pago) * 100) / 100,
        n = dias(x.checkin, x.checkout),
        pes = (x.adultos || 0) + (x.criancas || 0);
      var tag =
        x.checkin === H && !cx && x.status !== "hospedada"
          ? '<span class="rv-fl1 in">Chega hoje</span>'
          : x.checkout === H && x.status === "hospedada"
            ? '<span class="rv-fl1 out">Sai hoje</span>'
            : "";
      var pg = cx
        ? '<span class="rv-pg cx">' + STAT[x.status] + "</span>"
        : sd > 0.009
          ? '<span class="rv-pg falta">Falta ' + brl(sd) + "</span>"
          : tot > 0
            ? '<span class="rv-pg ok">Pago</span>'
            : "";
      var qs = String(x.quartos || "")
        .split(", ")
        .filter(Boolean);
      return (
        '<button type="button" class="rv-c st-' +
        x.status +
        (cx ? " cx" : "") +
        '" data-res="' +
        x.id +
        '"><span class="rv-d"><b>' +
        x.checkin.slice(8) +
        "</b><small>" +
        MES[+x.checkin.slice(5, 7) - 1].slice(0, 3) +
        '</small></span><span class="rv-m"><span class="rv-l1"><b class="rv-n">' +
        esc(x.nome) +
        "</b>" +
        tag +
        "</span>" +
        (x.grupo_nome || x.motivo
          ? '<span class="rv-g">' +
            (x.grupo_nome ? "" + esc(x.grupo_nome) : "") +
            (x.grupo_nome && x.motivo ? " · " : "") +
            (x.motivo ? esc(motivoTxt(x.motivo)) : "") +
            "</span>"
          : "") +
        '<span class="rv-l2">' +
        fd(x.checkin, { weekday: "short", day: "2-digit", month: "2-digit" }) +
        " → " +
        fd(x.checkout, { weekday: "short", day: "2-digit", month: "2-digit" }) +
        " · " +
        n +
        (n === 1 ? " noite" : " noites") +
        " · " +
        pes +
        (pes === 1 ? " pessoa" : " pessoas") +
        '</span><span class="rv-qs">' +
        qs
          .map(function (q) {
            return "<i>" + esc(q) + "</i>";
          })
          .join("") +
        '</span></span><span class="rv-r">' +
        stTag(x.status) +
        '<b class="rv-t">' +
        brl(tot) +
        "</b>" +
        pg +
        '<small class="rv-o">' +
        esc(ORIG[x.origem] || "") +
        " · #" +
        esc(x.codigo) +
        "</small></span></button>"
      );
    };
    var grupoDe = function (x, H, hist) {
      if (hist) return "3" + x.checkin.slice(0, 7);
      if (x.status === "hospedada") return "0agora";
      if (x.checkin < H && x.checkout > H && ["cancelada", "no_show", "finalizada"].indexOf(x.status) < 0) return "0bpend";
      if (x.checkin === H) return "1hoje";
      if (x.checkin <= add(H, 7)) return "2semana";
      return "3" + x.checkin.slice(0, 7);
    };
    var nomeG = function (g) {
      if (g === "0agora") return ["Hospedados agora", ""];
      if (g === "0bpend") return ["Check-in pendente", ""];
      if (g === "1hoje") return ["Chegam hoje", ""];
      if (g === "2semana") return ["Próximos 7 dias", ""];
      g = g.slice(1);
      var m = MES[+g.slice(5, 7) - 1];
      return [m.charAt(0).toUpperCase() + m.slice(1) + " " + g.slice(0, 4), ""];
    };
    var bus = function () {
      var q = $("#rb-q").value.trim(),
        H = hojeStr();
      G("reservas_busca", {
        q: q,
        status: q ? "" : $("#rb-s").value,
        origem: q ? "" : $("#rb-o").value,
        ini: q ? "" : $("#rb-i").value,
        fim: q ? "" : $("#rb-f").value,
      }).then(function (r) {
        var it = r.itens;
        if (q) {
          var nq = nrm(q),
            dq = q.replace(/\D/g, "");
          it = it.filter(function (x) {
            return (
              (" " + nrm(x.nome) + " " + nrm(x.grupo_nome)).indexOf(" " + nq) >= 0 || nrm(x.codigo).indexOf(nq) === 0 || dq.length >= 3
            );
          });
          var vis = {};
          it = it.filter(function (x) {
            if (vis[x.id]) return false;
            vis[x.id] = 1;
            return true;
          });
        }
        if (S._rbFiltro === "canc" && !q)
          it = it.filter(function (x) {
            return x.status === "cancelada" || x.status === "no_show";
          });
        if (S._rbQ === "todas" && !q && !$("#rb-s").value)
          it = it.filter(function (x) {
            return ["cancelada", "no_show"].indexOf(x.status) < 0;
          });
        var hist = S._rbQ === "hist" || S._rbQ === "canc" || !!q;
        it = it.slice().sort(function (a, b) {
          return hist ? (a.checkin < b.checkin ? 1 : -1) : a.checkin < b.checkin ? -1 : a.checkin > b.checkin ? 1 : 0;
        });
        var vivas = it.filter(function (x) {
          return ["cancelada", "no_show"].indexOf(x.status) < 0;
        });
        var tot = vivas.reduce(function (s, x) {
            return s + x.total_hospedagem + x.consumo;
          }, 0),
          fal = vivas.reduce(function (s, x) {
            var d = x.total_hospedagem + x.consumo - x.pago;
            return s + (d > 0 ? d : 0);
          }, 0);
        $("#rv-res").innerHTML = it.length
          ? '<div class="rv-sum"><span><b>' +
            it.length +
            "</b> " +
            (it.length === 1 ? "reserva" : "reservas") +
            "</span><span>Total <b>" +
            brl(tot) +
            '</b></span><span>A receber <b class="' +
            (fal > 0.009 ? "neg" : "") +
            '">' +
            brl(fal) +
            "</b></span></div>"
          : "";
        if (!it.length) {
          $("#rb-l").innerHTML = '<div class="empty">' + (q ? "Nenhuma reserva com “" + esc(q) + "”." : "Nenhuma reserva aqui.") + "</div>";
          return;
        }
        var gs = [],
          ix = {};
        it.forEach(function (x) {
          var g = grupoDe(x, H, hist);
          if (!ix[g]) {
            ix[g] = { g: g, l: [] };
            gs.push(ix[g]);
          }
          ix[g].l.push(x);
        });
        if (!hist)
          gs.sort(function (a, b) {
            return a.g < b.g ? -1 : 1;
          });
        $("#rb-l").innerHTML = gs
          .map(function (g) {
            var t = nomeG(g.g);
            return (
              '<section class="rv-sec"><h3 class="rv-h">' +
              t[0] +
              " <span>" +
              g.l.length +
              '</span></h3><div class="rv-grid">' +
              g.l
                .map(function (x) {
                  return card(x, H);
                })
                .join("") +
              "</div></section>"
            );
          })
          .join("");
      });
    };
    var t;
    $("#rb-q").oninput = function () {
      var v = this.value.trim();
      $("#rb-qk").classList.toggle("off", !!v);
      clearTimeout(t);
      t = setTimeout(bus, 300);
    };
    ["#rb-s", "#rb-o", "#rb-i", "#rb-f"].forEach(function (s) {
      $(s).onchange = function () {
        S._rbFiltro = "";
        S._rbQ = "";
        $$("#rb-qk button").forEach(function (b) {
          b.classList.remove("on");
        });
        bus();
      };
    });
    $("#rv-ft").onclick = function () {
      var f = $("#rv-fl");
      f.hidden = !f.hidden;
      this.classList.toggle("on", !f.hidden);
    };
    $("#rv-lp").onclick = function () {
      $("#rb-q").value = "";
      qk("todas");
    };
    var qk = function (k) {
      S._rbQ = k;
      $$("#rb-qk button").forEach(function (b) {
        b.classList.toggle("on", b.dataset.qk === k);
      });
      var H = hojeStr();
      S._rbFiltro = "";
      $("#rb-i").value = "";
      $("#rb-f").value = "";
      $("#rb-o").value = "";
      $("#rb-s").value = { hosp: "hospedada", pre: "pre", conf: "confirmada", hist: "finalizada" }[k] || "";
      if (k === "todas" || k === "conf") $("#rb-i").value = H;
      if (k === "hist") $("#rb-f").value = H;
      if (k === "canc") S._rbFiltro = "canc";
      bus();
    };
    $("#rb-qk").onclick = function (e) {
      var b = e.target.closest("[data-qk]");
      if (b) qk(b.dataset.qk);
    };
    qk(S._rbQ || "todas");
    if (S._busca) {
      S._busca = 0;
      setTimeout(function () {
        $("#rb-q").focus();
      }, 60);
    }
  };

  /* =================== PRÉ-RESERVAS DO SITE =================== */
  VIEWS.site = function () {
    var H = hojeStr();
    S._sp = S._sp || { de: add(H, -29), ate: H };
    var sp = S._sp;
    var PAIS = {
      BR: "Brasil",
      AR: "Argentina",
      UY: "Uruguai",
      PY: "Paraguai",
      CL: "Chile",
      US: "Estados Unidos",
      PT: "Portugal",
      ES: "Espanha",
      IT: "Itália",
      FR: "França",
      DE: "Alemanha",
      GB: "Reino Unido",
      CA: "Canadá",
      MX: "México",
      CO: "Colômbia",
      PE: "Peru",
      NL: "Holanda",
      CH: "Suíça",
      BE: "Bélgica",
      IL: "Israel",
    };
    var EV = {
      whatsapp: "Chamaram no WhatsApp",
      reserva: "Pediram hospedagem",
      mesa: "Reservaram mesa",
      cardapio: "Abriram o cardápio",
      casamento: "Perguntaram de casamento",
      rota: "Abriram a rota",
    };
    var FON = {
      direto: "Link direto ou digitado",
      instagram: "Instagram",
      facebook: "Facebook",
      google: "Google",
      whatsapp: "WhatsApp",
      booking: "Booking",
      tripadvisor: "Tripadvisor",
    };
    var SEM = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    V.innerHTML =
      topo("Visitas do site") +
      '<div class="sv-top"><div class="seg" id="sp-q"><button data-q="1">Hoje</button><button data-q="ontem">Ontem</button><button data-q="7">7 dias</button><button data-q="30">30 dias</button><button data-q="90">90 dias</button><button data-q="365">12 meses</button></div><div class="sv-per"><input type="date" id="sp-de" aria-label="De" value="' +
      sp.de +
      '"><span>até</span><input type="date" id="sp-ate" aria-label="Até" value="' +
      sp.ate +
      '"></div></div><p class="sv-nota">Só pessoas de verdade: robôs ficam de fora e nenhum IP é guardado. Para seu aparelho não contar, abra o site uma vez com <b>?naocontar</b> no fim do endereço.</p><div id="sp-o"><div class="empty">Carregando…</div></div>';
    var vai = function () {
      sp.de = $("#sp-de").value;
      sp.ate = $("#sp-ate").value;
      VIEWS.site();
    };
    $("#sp-de").onchange = vai;
    $("#sp-ate").onchange = vai;
    $$("#sp-q button").forEach(function (b) {
      var q = b.dataset.q;
      if (q === "ontem" ? sp.de === add(H, -1) && sp.ate === add(H, -1) : sp.ate === H && sp.de === add(H, -(+q - 1)))
        b.classList.add("on");
      b.onclick = function () {
        if (q === "ontem") sp.de = sp.ate = add(H, -1);
        else {
          sp.ate = H;
          sp.de = add(H, -(+q - 1));
        }
        VIEWS.site();
      };
    });
    var barras = function (l, rot, vazio) {
      if (!l || !l.length) return '<p class="muted tiny">' + (vazio || "Ainda sem dados no período.") + "</p>";
      var mx =
          Math.max.apply(
            null,
            l.map(function (x) {
              return x.n;
            }),
          ) || 1,
        tot =
          l.reduce(function (a, x) {
            return a + x.n;
          }, 0) || 1;
      return l
        .map(function (x) {
          return (
            '<div class="hbar"><span title="' +
            esc(rot(x.k)) +
            '" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
            esc(rot(x.k)) +
            '</span><span class="tr"><i style="width:' +
            Math.round((x.n / mx) * 100) +
            '%"></i></span><b style="text-align:right">' +
            x.n +
            ' <small class="muted">' +
            Math.round((x.n / tot) * 100) +
            "%</small></b></div>"
          );
        })
        .join("");
    };
    var col = function (arr, n, rot) {
      var m = {};
      (arr || []).forEach(function (x) {
        m[x.k] = x.n;
      });
      var v = [];
      for (var i = 0; i < n; i++) v.push(m[i] || 0);
      var mx = Math.max.apply(null, v) || 1;
      return (
        '<div class="sp-col">' +
        v
          .map(function (x, i) {
            return (
              '<div title="' +
              esc(rot(i)) +
              ": " +
              x +
              '"><i style="height:' +
              Math.max(2, Math.round((x / mx) * 100)) +
              '%"></i><small>' +
              rot(i, 1) +
              "</small></div>"
            );
          })
          .join("") +
        "</div>"
      );
    };
    var colunas = function (va, vb, n, rot, rotL) {
      var ma = {},
        mb = {};
      (va || []).forEach(function (x) {
        ma[x.k] = x.n;
      });
      (vb || []).forEach(function (x) {
        mb[x.k] = x.n;
      });
      var mx = 1;
      for (var i = 0; i < n; i++) mx = Math.max(mx, ma[i] || 0, mb[i] || 0);
      var h = '<div class="sv-ch sv-cc' + (n > 12 ? " fino" : "") + '">';
      for (i = 0; i < n; i++) {
        var a = ma[i] || 0,
          c = mb[i] || 0;
        h +=
          '<div class="sv-b' +
          (a === mx && a ? " max" : "") +
          '" title="' +
          esc(rotL(i) + " · " + a + " visitas · " + c + " pedidos/WhatsApp") +
          '"><span class="sv-v">' +
          (a && n <= 12 ? a : "") +
          '</span><i style="height:' +
          (a ? Math.max(3, Math.round((a / mx) * 100)) : 0) +
          '%"></i><u style="height:' +
          (c ? Math.max(3, Math.round((c / mx) * 100)) : 0) +
          '%"></u><small>' +
          rot(i) +
          "</small></div>";
      }
      return h + "</div>";
    };
    var cid = function (k) {
      var p = String(k).split("|");
      return p[0] + (p[1] ? " (" + p[1] + ")" : "") + (p[2] && p[2] !== "BR" ? " · " + (PAIS[p[2]] || p[2]) : "");
    };
    var est = function (k) {
      var p = String(k).split("|");
      return p[0] + (p[1] && p[1] !== "BR" ? " · " + (PAIS[p[1]] || p[1]) : "");
    };
    G("site_stats", { de: sp.de, ate: sp.ate })
      .then(function (r) {
        var ev = {};
        (r.eventos || []).forEach(function (x) {
          ev[x.k] = x.n;
        });
        var pedidos = (ev.reserva || 0) + (ev.mesa || 0);
        var conv = r.pessoas ? Math.round(((pedidos + (ev.whatsapp || 0)) / r.pessoas) * 1000) / 10 : 0;
        var melhorDia = (r.semana || []).slice().sort(function (a, b) {
            return b.n - a.n;
          })[0],
          melhorHora = (r.hora || []).slice().sort(function (a, b) {
            return b.n - a.n;
          })[0];
        var dmx = Math.max.apply(
          null,
          (r.dias || [])
            .map(function (d) {
              return d.pessoas;
            })
            .concat([1]),
        );
        // dias contínuos (dias sem visita aparecem com zero); períodos longos viram semanas ou meses
        var md = {};
        (r.dias || []).forEach(function (d) {
          md[String(d.dia).slice(0, 10)] = d;
        });
        var tot = Math.round((new Date(sp.ate + "T12:00:00") - new Date(sp.de + "T12:00:00")) / 864e5) + 1,
          passo = tot > 120 ? "mes" : tot > 45 ? "sem" : "dia",
          MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
          blocos = [],
          bm = {};
        for (var i = 0; i < tot; i++) {
          var dd = add(sp.de, i),
            dt = new Date(dd + "T12:00:00"),
            ch = passo === "dia" ? dd : passo === "mes" ? dd.slice(0, 7) : add(dd, -dt.getDay()),
            x = md[dd] || { pessoas: 0, whatsapp: 0, reserva: 0, mesa: 0 };
          if (!bm[ch]) {
            bm[ch] = { k: ch, ini: dd, fim: dd, p: 0, w: 0, ped: 0, fds: dt.getDay() === 0 || dt.getDay() === 6, dt: dt };
            blocos.push(bm[ch]);
          }
          var o = bm[ch];
          o.fim = dd;
          o.p += +x.pessoas || 0;
          o.w += +x.whatsapp || 0;
          o.ped += (+x.reserva || 0) + (+x.mesa || 0);
        }
        var bmx = Math.max.apply(
            null,
            blocos
              .map(function (o) {
                return o.p;
              })
              .concat([1]),
          ),
          cada = Math.ceil(blocos.length / 16),
          rotB = function (o, j) {
            if (passo === "mes") return MES[o.dt.getMonth()];
            if (j % cada && j !== blocos.length - 1) return "";
            return o.dt.getDate() + (passo === "sem" || j === 0 || o.dt.getDate() === 1 ? " " + MES[o.dt.getMonth()] : "");
          },
          dica = function (o) {
            var t =
              passo === "dia"
                ? fd(o.ini, { weekday: "long", day: "2-digit", month: "short" })
                : passo === "sem"
                  ? "Semana de " + fd(o.ini, { day: "2-digit", month: "short" })
                  : MES[o.dt.getMonth()] + " de " + o.dt.getFullYear();
            return (
              t +
              " · " +
              o.p +
              (o.p === 1 ? " pessoa" : " pessoas") +
              " · " +
              o.w +
              " WhatsApp · " +
              o.ped +
              (o.ped === 1 ? " pedido" : " pedidos")
            );
          };
        var grafDias =
          '<div class="sv-ch' +
          (blocos.length > 40 ? " fino" : "") +
          (blocos.length > 14 ? " muitos" : "") +
          '">' +
          blocos
            .map(function (o, j) {
              return (
                '<div class="sv-b' +
                (o.fds && passo === "dia" ? " fds" : "") +
                (o.p === bmx && o.p ? " max" : "") +
                '" title="' +
                esc(dica(o)) +
                '"><span class="sv-v">' +
                (o.p && blocos.length <= 40 ? o.p : "") +
                '</span><i style="height:' +
                (o.p ? Math.max(3, Math.round((o.p / bmx) * 100)) : 0) +
                '%">' +
                (o.ped ? '<em title="pedidos">' + o.ped + "</em>" : "") +
                "</i><small>" +
                rotB(o, j) +
                "</small></div>"
              );
            })
            .join("") +
          "</div>";
        var dpp = r.pessoas ? (r.visitas / r.pessoas).toFixed(1).replace(".", ",") : "0";
        $("#sp-o").innerHTML =
          '<div class="sv-band">' +
          "<div><small>Pessoas no site</small><b>" +
          r.pessoas +
          "</b><span>" +
          r.visitas +
          " visitas · " +
          (r.voltaram || 0) +
          " voltaram</span></div>" +
          "<div><small>Pedidos pelo site</small><b>" +
          pedidos +
          "</b><span>" +
          (ev.reserva || 0) +
          " hospedagem · " +
          (ev.mesa || 0) +
          " mesa</span></div>" +
          "<div><small>Chamaram no WhatsApp</small><b>" +
          (ev.whatsapp || 0) +
          "</b><span>" +
          String(conv).replace(".", ",") +
          "% das pessoas pediram ou chamaram</span></div>" +
          "<div><small>Contatos novos</small><b>" +
          ((r.contatos && r.contatos.novos) || 0) +
          "</b><span>" +
          (melhorDia ? "pico: " + SEM[melhorDia.k].toLowerCase() + (melhorHora ? ", ~" + melhorHora.k + "h" : "") : "—") +
          "</span></div></div>" +
          '<div class="card sv-card"><div class="sv-h"><h3>Pessoas por ' +
          (passo === "dia" ? "dia" : passo === "sem" ? "semana" : "mês") +
          '</h3><div class="sv-lg"><span><i class="a"></i>pessoas</span><span><i class="b"></i>pedidos</span>' +
          (passo === "dia" ? '<span><i class="c"></i>fim de semana</span>' : "") +
          "</div></div>" +
          grafDias +
          "</div>" +
          '<div class="grid g2 sv-g2"><div class="card sv-card"><div class="sv-h"><h3>Dia da semana</h3><div class="sv-lg"><span><i class="a"></i>visitas</span><span><i class="b"></i>pedidos e WhatsApp</span></div></div>' +
          colunas(
            r.semana,
            r.contatos && r.contatos.semana,
            7,
            function (i) {
              return SEM[i].slice(0, 3).toLowerCase();
            },
            function (i) {
              return SEM[i];
            },
          ) +
          '</div><div class="card sv-card"><div class="sv-h"><h3>Horário</h3><div class="sv-lg"><span><i class="a"></i>visitas</span><span><i class="b"></i>pedidos e WhatsApp</span></div></div>' +
          colunas(
            r.hora,
            r.contatos && r.contatos.hora,
            24,
            function (i) {
              return i % 3 ? "" : i + "h";
            },
            function (i) {
              return i + "h";
            },
          ) +
          "</div></div>" +
          '<div class="grid g2" style="margin-bottom:16px"><div class="card"><h3>Como chegaram ao site</h3>' +
          barras(r.src, function (k) {
            return FON[k] || k;
          }) +
          '</div><div class="card"><h3>O que as pessoas fizeram</h3>' +
          barras(
            Object.keys(EV)
              .filter(function (k) {
                return ev[k];
              })
              .map(function (k) {
                return { k: k, n: ev[k] };
              }),
            function (k) {
              return EV[k] || k;
            },
          ) +
          "</div></div>" +
          '<div class="grid g3" style="margin-bottom:16px"><div class="card"><h3>Países</h3>' +
          barras(r.pais, function (k) {
            return PAIS[k] || k;
          }) +
          '</div><div class="card"><h3>Estados</h3>' +
          barras(r.estado, est) +
          '</div><div class="card"><h3>Cidades</h3>' +
          barras(r.cidade, cid) +
          "</div></div>" +
          '<div class="grid g3" style="margin-bottom:16px"><div class="card"><h3>Aparelho</h3>' +
          barras(r.dev, function (k) {
            return k === "celular" ? "Celular" : "Computador";
          }) +
          '</div><div class="card"><h3>De onde vêm os pedidos</h3>' +
          barras(
            r.contatos && r.contatos.src,
            function (k) {
              return FON[k] || k;
            },
            "Nenhum pedido no período.",
          ) +
          '</div><div class="card"><h3>Cidades de quem pediu</h3>' +
          barras(r.contatos && r.contatos.cidade, cid, "Nenhum pedido no período.") +
          "</div></div>";
      })
      .catch(function (e) {
        $("#sp-o").innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
      });
  };
  VIEWS.contatos = function () {
    S._cf = S._cf || "todos";
    var ORI = { hospedagem: "Hospedagem", mesa: "Mesa no restaurante", casamento: "Casamento" },
      STC = { novo: "Novo", retornar: "Retornar", falei: "Já falei", nao_contatar: "Não chamar" };
    V.innerHTML =
      topo("Contatos de clientes", '<button class="btn sec" id="ct-csv">' + ic("dl", 16) + "Baixar planilha</button>") +
      '<p class="muted" style="margin:-8px 0 14px">Todo mundo que deixou nome e WhatsApp no site, ao pedir hospedagem ou mesa. Marque quando falar com a pessoa e quando retornar.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px"><div class="seg" id="cf"><button data-f="todos">Todos</button><button data-f="novo">Novos</button><button data-f="retornar">Retornar</button><button data-f="falei">Já falei</button><button data-f="nao_contatar">Não chamar</button></div><input id="ct-b" placeholder="Buscar nome ou telefone" style="flex:1;min-width:180px;max-width:320px"></div><div id="cl"><div class="empty">Carregando…</div></div>';
    $$("#cf button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.f === S._cf);
      b.onclick = function () {
        S._cf = b.dataset.f;
        VIEWS.contatos();
      };
    });
    G("contatos", { filtro: S._cf })
      .then(function (r) {
        var hj = hojeStr();
        var pinta = function () {
          var t = ($("#ct-b").value || "").toLowerCase().trim(),
            td = t.replace(/\D/g, "");
          var l = r.itens.filter(function (c) {
            return !t || (c.nome || "").toLowerCase().indexOf(t) >= 0 || (td && c.telefone.indexOf(td) >= 0);
          });
          $("#cl").innerHTML = l.length
            ? '<div class="ct-lista">' +
              l
                .map(function (c) {
                  var atrasado = c.status === "retornar" && c.retornar_em && c.retornar_em <= hj,
                    pn = (c.nome || "").split(" ")[0];
                  var msg =
                    c.idioma === "es"
                      ? "¡Hola, " + pn + "! Te escribimos de Pousada Maré 🌊"
                      : c.idioma === "en"
                        ? "Hi " + pn + "! This is Pousada Maré 🌊"
                        : "Olá, " + pn + "! Aqui é da Pousada Maré 🌊";
                  return (
                    '<div class="ct-it' +
                    (atrasado ? " atr" : "") +
                    '" data-t="' +
                    esc(c.telefone) +
                    '"><div class="ct-q"><b>' +
                    esc(c.nome || "(sem nome)") +
                    '</b><span class="muted tiny">' +
                    ftel(c.telefone) +
                    (c.idioma && c.idioma !== "pt" ? " · fala " + (c.idioma === "es" ? "espanhol" : "inglês") : "") +
                    " · " +
                    (c.vezes > 1 ? c.vezes + " pedidos" : "1 pedido") +
                    (c.cidade ? " · " + esc(c.cidade) + (c.pais && c.pais !== "BR" ? " (" + esc(c.pais) + ")" : "") : "") +
                    (c.fonte ? " · veio pelo " + esc(c.fonte) : "") +
                    '</span><div class="chips" style="margin-top:6px">' +
                    (c.interesses || [])
                      .map(function (o) {
                        return '<span class="tag">' + (ORI[o] || o) + "</span>";
                      })
                      .join("") +
                    "</div>" +
                    (c.ultimo
                      ? '<div class="tiny" style="margin-top:6px">Último pedido: ' +
                        esc(c.ultimo) +
                        ' <span class="muted">(' +
                        fdt(c.atualizado_em) +
                        ")</span></div>"
                      : "") +
                    "</div>" +
                    '<div class="ct-f"><label class="f">Situação<select data-k="status">' +
                    Object.keys(STC)
                      .map(function (k) {
                        return '<option value="' + k + '"' + (k === c.status ? " selected" : "") + ">" + STC[k] + "</option>";
                      })
                      .join("") +
                    '</select></label><label class="f">Retornar em<input type="date" data-k="retornar_em" value="' +
                    (c.retornar_em || "").slice(0, 10) +
                    '"></label><label class="f ct-o">Anotação<input data-k="obs" value="' +
                    esc(c.obs || "") +
                    '" placeholder="Ex.: chamar quando abrir janeiro"></label></div>' +
                    '<div class="ct-a">' +
                    (atrasado ? '<span class="tag st-pre">Retornar hoje</span>' : "") +
                    (c.status !== "nao_contatar"
                      ? '<a class="btn sm agua" target="_blank" rel="noopener" href="' +
                        wa(c.telefone, msg) +
                        '" data-ctwa>' +
                        ic("wa", 14) +
                        "Chamar</a>"
                      : "") +
                    "</div></div>"
                  );
                })
                .join("") +
              "</div>"
            : '<div class="empty">Nenhum contato' +
              (S._cf !== "todos" ? " nessa situação" : "") +
              ". Eles aparecem quando alguém pede hospedagem ou mesa pelo site.</div>";
          $$("#cl .ct-it").forEach(function (it) {
            var tel = it.dataset.t,
              c = r.itens.filter(function (x) {
                return x.telefone === tel;
              })[0];
            var salva = function () {
              var o = {
                telefone: tel,
                status: $("[data-k=status]", it).value,
                retornar_em: $("[data-k=retornar_em]", it).value,
                obs: $("[data-k=obs]", it).value,
              };
              if (o.retornar_em && o.status === "novo") {
                o.status = "retornar";
                $("[data-k=status]", it).value = "retornar";
              }
              Object.assign(c, o);
              G0("contato_salvar", o)
                .then(function () {
                  toast("Salvo ✓");
                })
                .catch(function (e) {
                  toast(e.message, 1);
                });
            };
            $$("[data-k]", it).forEach(function (i) {
              i.addEventListener("change", salva);
            });
            var w = $("[data-ctwa]", it);
            if (w)
              w.addEventListener("click", function () {
                if (c.status === "novo" || c.status === "retornar") {
                  $("[data-k=status]", it).value = "falei";
                  salva();
                }
              });
          });
        };
        $("#ct-b").oninput = pinta;
        pinta();
        $("#ct-csv").onclick = function () {
          var lin = [
            [
              "Nome",
              "WhatsApp",
              "Cidade",
              "País",
              "Veio pelo",
              "Interesses",
              "Situação",
              "Retornar em",
              "Último pedido",
              "Anotação",
              "Atualizado",
            ],
          ].concat(
            r.itens.map(function (c) {
              return [
                c.nome,
                ftel(c.telefone),
                c.cidade || "",
                c.pais || "",
                c.fonte || "",
                (c.interesses || [])
                  .map(function (o) {
                    return ORI[o] || o;
                  })
                  .join(" / "),
                STC[c.status] || c.status,
                c.retornar_em ? fd(c.retornar_em) : "",
                c.ultimo,
                c.obs,
                fdt(c.atualizado_em),
              ];
            }),
          );
          var csv =
              "﻿" +
              lin
                .map(function (x) {
                  return x
                    .map(function (v) {
                      return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
                    })
                    .join(";");
                })
                .join("\r\n"),
            a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
          a.download = "contatos-pousada-mare.csv";
          a.click();
        };
      })
      .catch(function (e) {
        $("#cl").innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
      });
  };
  /* =================== ESCALA E FOLGAS =================== */
  var TURNOS = [
    ["manha", "Manhã", "M", "#0A97B4"],
    ["tarde", "Tarde", "T", "#E8743B"],
    ["noite", "Noite", "N", "#4B3F9E"],
    ["integral", "Integral", "I", "#0B3B45"],
    ["folga", "Folga", "F", "#1E9E6A"],
    ["ferias", "Férias", "Fé", "#9C6ADE"],
    ["atestado", "Atestado", "At", "#B3261E"],
  ];
  var TURNO = {};
  TURNOS.forEach(function (t) {
    TURNO[t[0]] = t;
  });
  function segunda(d) {
    var w = new Date(d + "T12:00:00Z").getUTCDay();
    return add(d, -((w + 6) % 7));
  }
  function escalaPadrao() {
    var ps = [],
      id = 1;
    (S.boot.config.limpeza_equipes || [{ nome: "Marília" }, { nome: "Jeizy" }]).forEach(function (e) {
      if (e.nome && e.nome !== "Sem responsável") ps.push({ id: id++, nome: e.nome, funcao: "Camareira" });
    });
    (S.boot.usuarios || []).forEach(function (u) {
      if (u.papel !== "dono")
        ps.push({
          id: id++,
          nome: String(u.nome).split(" ")[0],
          funcao: u.papel === "recepcao" ? "Recepção" : "Equipe",
        });
    });
    return ps;
  }
  VIEWS.escala = function () {
    S._esc = S._esc || segunda(hojeStr());
    var ini = S._esc,
      fim = add(ini, 6),
      H = hojeStr(),
      ed = pode("reservas") || P() === "dono";
    V.innerHTML =
      topo("Escala e folgas", ed ? '<button class="btn sec" id="ec-p">Pessoas</button>' : "") +
      '<div class="ec-bar"><div class="nav-s"><button class="btn sec sm" id="ec-a" aria-label="Semana anterior">' +
      ic("l", 16) +
      "</button><b>" +
      fd(ini, { day: "2-digit", month: "short" }) +
      " – " +
      fd(fim, { day: "2-digit", month: "short" }) +
      '</b><button class="btn sec sm" id="ec-d" aria-label="Próxima semana">' +
      ic("r", 16) +
      "</button>" +
      (ini !== segunda(H) ? '<button class="btn ghost sm" id="ec-h">Esta semana</button>' : "") +
      "</div>" +
      (ed ? '<button class="btn ghost sm" id="ec-c">Copiar a semana anterior</button>' : "") +
      '</div><div id="ec-o"><div class="card empty">Carregando…</div></div>';
    $("#ec-a").onclick = function () {
      S._esc = add(ini, -7);
      VIEWS.escala();
    };
    $("#ec-d").onclick = function () {
      S._esc = add(ini, 7);
      VIEWS.escala();
    };
    if ($("#ec-h"))
      $("#ec-h").onclick = function () {
        S._esc = segunda(H);
        VIEWS.escala();
      };
    if ($("#ec-c"))
      $("#ec-c").onclick = function () {
        confirma(
          "Copiar a semana anterior?",
          "Os turnos de " +
            fd(add(ini, -7), { day: "2-digit", month: "2-digit" }) +
            " a " +
            fd(add(ini, -1), { day: "2-digit", month: "2-digit" }) +
            " são repetidos nesta semana. O que já estiver marcado aqui é substituído.",
          "Copiar",
        ).then(function (v) {
          if (v) tenta(G("escala_copiar", { de: add(ini, -7), para: ini }), "Semana copiada ✓").then(VIEWS.escala);
        });
      };
    G("escala_get", { ini: ini, fim: fim })
      .then(function (r) {
        var ps = r.pessoas && r.pessoas.length ? r.pessoas : escalaPadrao(),
          M = {};
        if (!(r.pessoas && r.pessoas.length) && ed) G("escala_pessoas_salvar", { pessoas: ps }).catch(function () {});
        r.itens.forEach(function (e) {
          M[e.pessoa + "|" + String(e.dia).slice(0, 10)] = e;
        });
        if ($("#ec-p"))
          $("#ec-p").onclick = function () {
            editaPessoas(ps);
          };
        var ds = [];
        for (var i = 0; i < 7; i++) ds.push(add(ini, i));
        var hj = ps
          .map(function (p) {
            var e = M[p.id + "|" + H];
            return e && ["manha", "tarde", "noite", "integral"].indexOf(e.turno) >= 0
              ? esc(p.nome) + " (" + TURNO[e.turno][1].toLowerCase() + ")"
              : null;
          })
          .filter(Boolean);
        var h =
          ini <= H && H <= fim
            ? '<div class="card ec-hj"><b>Trabalham hoje:</b> ' +
              (hj.length ? hj.join(", ") : '<span class="muted">ninguém escalado ainda</span>') +
              "</div>"
            : "";
        var avisos = [];
        h +=
          '<div class="card ec-c"><div class="scroll-x"><table class="ec-t"><thead><tr><th>Equipe</th>' +
          ds
            .map(function (d) {
              return (
                '<th class="' +
                (d === H ? "hj" : "") +
                '">' +
                ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(d + "T12:00:00Z").getUTCDay()] +
                "<small>" +
                d.slice(8) +
                "/" +
                d.slice(5, 7) +
                "</small></th>"
              );
            })
            .join("") +
          "</tr></thead><tbody>" +
          ps
            .map(function (p) {
              var fol = 0,
                trab = 0;
              var cel = ds
                .map(function (d) {
                  var e = M[p.id + "|" + d],
                    t = e && TURNO[e.turno];
                  if (e && e.turno === "folga") fol++;
                  if (e && ["manha", "tarde", "noite", "integral"].indexOf(e.turno) >= 0) trab++;
                  return (
                    '<td class="' +
                    (d === H ? "hj" : "") +
                    '"><button class="ec-b' +
                    (t ? " on" : "") +
                    '" ' +
                    (ed ? 'data-ep="' + p.id + '" data-ed="' + d + '"' : "disabled") +
                    (t ? ' style="--c:' + t[3] + '"' : "") +
                    ' title="' +
                    (e && e.obs ? esc(e.obs) : "") +
                    '">' +
                    (t ? '<span class="l">' + t[1] + '</span><span class="s">' + t[2] + "</span>" : '<span class="v">+</span>') +
                    (e && e.obs ? '<i class="ob"></i>' : "") +
                    "</button></td>"
                  );
                })
                .join("");
              if (trab >= 6 && fol === 0) avisos.push(p.nome);
              return (
                "<tr><th><b>" +
                esc(p.nome) +
                "</b><small>" +
                esc(p.funcao || "") +
                " · " +
                fol +
                (fol === 1 ? " folga" : " folgas") +
                "</small></th>" +
                cel +
                "</tr>"
              );
            })
            .join("") +
          '</tbody></table></div><div class="ec-leg">' +
          TURNOS.map(function (t) {
            return '<span><i style="background:' + t[3] + '"></i>' + t[1] + "</span>";
          }).join("") +
          "</div></div>";
        if (avisos.length)
          h =
            '<div class="card" style="border-left:4px solid #E0A100"><b>Sem folga nesta semana:</b> ' +
            avisos.map(esc).join(", ") +
            ". A lei pede um descanso semanal de 24 horas.</div>" +
            h;
        if (!ed) h += '<p class="tiny muted">Só a recepção e o dono alteram a escala.</p>';
        $("#ec-o").innerHTML = h;
        $$("[data-ep]").forEach(function (b) {
          b.onclick = function () {
            var pid = +b.dataset.ep,
              d = b.dataset.ed,
              e = M[pid + "|" + d] || {},
              p = ps.filter(function (x) {
                return x.id === pid;
              })[0];
            modal(
              "<h3>" +
                esc(p.nome) +
                " · " +
                fd(d, { weekday: "long", day: "2-digit", month: "2-digit" }) +
                '</h3><div class="ec-op">' +
                TURNOS.map(function (t) {
                  return (
                    '<button class="' +
                    (e.turno === t[0] ? "on" : "") +
                    '" data-t="' +
                    t[0] +
                    '" style="--c:' +
                    t[3] +
                    '">' +
                    t[1] +
                    "</button>"
                  );
                }).join("") +
                '<button data-t="" class="lp">Limpar</button></div><label class="f" style="margin-top:12px">Observação (opcional)<input id="ec-ob" maxlength="120" value="' +
                esc(e.obs || "") +
                '" placeholder="Ex.: troca com a Jeizy; entra às 10h"></label><label class="ck" style="margin-top:10px;display:flex;gap:8px;align-items:center"><input type="checkbox" id="ec-sm"> Aplicar de ' +
                fd(d, { weekday: "short" }) +
                ' até domingo</label><div class="acts"><button class="btn sec" id="ec-x">Fechar</button></div>',
            );
            $("#ec-x").onclick = fechaModal;
            $$(".ec-op button").forEach(function (o) {
              o.onclick = function () {
                var dias = [d];
                if ($("#ec-sm").checked) for (var x = add(d, 1); x <= fim; x = add(x, 1)) dias.push(x);
                tenta(
                  G("escala_set", { pessoa: pid, dias: dias, turno: o.dataset.t, obs: $("#ec-ob").value.trim() }),
                  "Escala salva ✓",
                ).then(function () {
                  fechaModal();
                  VIEWS.escala();
                });
              };
            });
          };
        });
      })
      .catch(function (e) {
        $("#ec-o").innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
      });
  };
  function editaPessoas(ps) {
    var l = ps.map(function (p) {
      return { id: p.id, nome: p.nome, funcao: p.funcao || "" };
    });
    var desenha = function () {
      $("#pp-l").innerHTML = l
        .map(function (p, i) {
          return (
            '<div class="row" style="gap:8px;align-items:end"><label class="f" style="flex:2">Nome<input data-i="' +
            i +
            '" data-k="nome" value="' +
            esc(p.nome) +
            '" maxlength="40"></label><label class="f" style="flex:2">Função<input data-i="' +
            i +
            '" data-k="funcao" value="' +
            esc(p.funcao) +
            '" maxlength="40" placeholder="Camareira, cozinha…"></label><button class="btn ghost sm" data-rm="' +
            i +
            '" aria-label="Remover">✕</button></div>'
          );
        })
        .join("");
      $$("#pp-l input").forEach(function (x) {
        x.oninput = function () {
          l[+x.dataset.i][x.dataset.k] = x.value;
        };
      });
      $$("[data-rm]").forEach(function (x) {
        x.onclick = function () {
          l.splice(+x.dataset.rm, 1);
          desenha();
        };
      });
    };
    modal(
      '<h3>Pessoas da escala</h3><p class="tiny muted" style="margin:-6px 0 10px">Inclua quem trabalha na pousada, mesmo sem acesso à gestão.</p><div id="pp-l" class="grid" style="gap:8px"></div><button class="btn ghost sm" id="pp-a" style="margin-top:8px">+ Pessoa</button><div class="acts"><button class="btn sec" id="pp-n">Cancelar</button><button class="btn agua" id="pp-s">Salvar</button></div>',
    );
    desenha();
    $("#pp-a").onclick = function () {
      l.push({
        id:
          l.reduce(function (m, x) {
            return Math.max(m, x.id);
          }, 0) + 1,
        nome: "",
        funcao: "",
      });
      desenha();
      var ii = $$("#pp-l input[data-k=nome]");
      ii[ii.length - 1].focus();
    };
    $("#pp-n").onclick = fechaModal;
    $("#pp-s").onclick = function () {
      tenta(
        G("escala_pessoas_salvar", {
          pessoas: l.filter(function (x) {
            return x.nome.trim();
          }),
        }),
        "Salvo ✓",
      ).then(function () {
        fechaModal();
        VIEWS.escala();
      });
    };
  }
  /* =================== LISTA DE ESPERA =================== */
  var ESP_ST = { aguardando: "Aguardando", avisado: "Avisado", reservou: "Reservou", desistiu: "Desistiu" };
  VIEWS.espera = function () {
    S._espT = S._espT || false;
    V.innerHTML =
      topo("Lista de espera", '<button class="btn agua" id="es-n">' + ic("plus", 16) + "Adicionar</button>") +
      '<p class="muted tiny" style="margin:-6px 0 14px">Quem pediu datas lotadas. Quando uma reserva é cancelada ou um bloqueio sai, o sistema mostra aqui e avisa na tela.</p><div class="seg" id="es-sg" style="margin-bottom:14px"><button data-t="0">Em espera</button><button data-t="1">Todos</button></div><div id="es-l"><div class="card empty">Carregando…</div></div>';
    $$("#es-sg button").forEach(function (b) {
      b.classList.toggle("on", (b.dataset.t === "1") === S._espT);
      b.onclick = function () {
        S._espT = b.dataset.t === "1";
        VIEWS.espera();
      };
    });
    $("#es-n").onclick = function () {
      formEspera({}, VIEWS.espera);
    };
    G("espera_lista", { todos: S._espT })
      .then(function (r) {
        var it = r.itens;
        S.nEsp = it.filter(function (e) {
          return e.vaga && e.status === "aguardando";
        }).length;
        if (!it.length) {
          $("#es-l").innerHTML =
            '<div class="card empty">Ninguém na lista de espera. Quando o site estiver lotado, o hóspede pode entrar na lista por lá, ou você adiciona aqui.</div>';
          return;
        }
        $("#es-l").innerHTML =
          '<div class="es-g">' +
          it
            .map(function (e) {
              var n = dias(e.checkin, e.checkout),
                ab = e.status === "aguardando" || e.status === "avisado";
              return (
                '<div class="card es' +
                (ab && e.vaga ? " vaga" : "") +
                '"><div class="es-h"><b>' +
                esc(e.nome) +
                '</b><span class="tag">' +
                ESP_ST[e.status] +
                "</span></div>" +
                '<div class="tiny muted">' +
                (e.telefone ? ftel(e.telefone) + " · " : "") +
                (e.origem === "site" ? "pelo site" : "pela recepção") +
                " · " +
                fdt(e.criado_em) +
                "</div>" +
                '<div style="margin:8px 0 4px;font-weight:700">' +
                fd(e.checkin, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                " → " +
                fd(e.checkout, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                " · " +
                n +
                (n > 1 ? " noites" : " noite") +
                "</div>" +
                '<div class="tiny">' +
                e.adultos +
                (e.adultos > 1 ? " adultos" : " adulto") +
                (e.criancas ? " + " + e.criancas + (e.criancas > 1 ? " crianças" : " criança") : "") +
                (e.categoria ? " · " + esc(e.categoria) : " · qualquer suíte") +
                "</div>" +
                (e.obs ? '<p class="tiny" style="margin:6px 0 0">“' + esc(e.obs) + "”</p>" : "") +
                (ab
                  ? '<div class="es-v">' +
                    (e.vaga
                      ? "Abriu vaga: " + e.livres + (e.livres > 1 ? " suítes livres" : " suíte livre")
                      : "⏳ Ainda lotado" +
                        (e.livres ? " (" + e.livres + (e.livres > 1 ? " livres" : " livre") + ", não cabe o grupo)" : "")) +
                    "</div>"
                  : "") +
                '<div class="msg-bt" style="margin-top:10px">' +
                (ab && e.vaga && e.telefone
                  ? '<button class="btn sm agua" data-ea="' + e.id + '">' + ic("wa", 14) + "Avisar</button>"
                  : "") +
                (ab && e.vaga
                  ? '<button class="btn sm ' + (e.telefone ? "sec" : "agua") + '" data-er="' + e.id + '">Fazer reserva</button>'
                  : "") +
                (ab
                  ? '<button class="btn sm ghost" data-es="' +
                    e.id +
                    '" data-v="reservou">Reservou</button><button class="btn sm ghost" data-es="' +
                    e.id +
                    '" data-v="desistiu">Desistiu</button>'
                  : '<button class="btn sm ghost" data-es="' + e.id + '" data-v="aguardando">Voltar para a espera</button>') +
                '<button class="btn sm ghost" data-ee="' +
                e.id +
                '">Editar</button></div></div>'
              );
            })
            .join("") +
          "</div>";
        var acha = function (id) {
          return it.filter(function (x) {
            return x.id === +id;
          })[0];
        };
        $$("[data-es]").forEach(function (b) {
          b.onclick = function () {
            tenta(G("espera_status", { id: +b.dataset.es, status: b.dataset.v }), "Feito ✓").then(VIEWS.espera);
          };
        });
        $$("[data-ee]").forEach(function (b) {
          b.onclick = function () {
            formEspera(acha(b.dataset.ee), VIEWS.espera);
          };
        });
        $$("[data-ea]").forEach(function (b) {
          b.onclick = function () {
            var e = acha(b.dataset.ea),
              t =
                "Olá, " +
                String(e.nome).split(" ")[0] +
                "! Aqui é da Pousada Maré 🌊\n\nVocê estava na nossa lista de espera para " +
                fd(e.checkin, { day: "2-digit", month: "2-digit" }) +
                " a " +
                fd(e.checkout, { day: "2-digit", month: "2-digit" }) +
                " e abriu uma vaga! Ainda tem interesse? Se sim, me responda por aqui que eu já separo a suíte para você.";
            window.open(wa(e.telefone, t), "_blank", "noopener");
            G("espera_status", { id: e.id, status: "avisado" }).then(VIEWS.espera);
          };
        });
        $$("[data-er]").forEach(function (b) {
          b.onclick = function () {
            var e = acha(b.dataset.er);
            G("disponiveis", { checkin: e.checkin, checkout: e.checkout }).then(function (d) {
              var lv = d.itens.filter(function (q) {
                  return !e.categoria_id || q.categoria_id === e.categoria_id;
                }),
                qs = [],
                a = e.adultos,
                c = e.criancas;
              while ((a > 0 || c > 0) && lv.length) {
                var q = lv.shift(),
                  pa = Math.min(a, q.capacidade),
                  pc = Math.min(c, q.capacidade - pa);
                if (pa === 0 && a === 0 && pc > 0 && qs.length) {
                  qs[qs.length - 1].criancas += pc;
                  c -= pc;
                  continue;
                }
                qs.push({
                  quarto_id: q.id,
                  checkin: e.checkin,
                  checkout: e.checkout,
                  adultos: Math.max(pa, 1),
                  criancas: pc,
                });
                a -= pa;
                c -= pc;
              }
              if (!qs.length)
                qs.push({
                  quarto_id: "",
                  checkin: e.checkin,
                  checkout: e.checkout,
                  adultos: e.adultos,
                  criancas: e.criancas,
                });
              formReserva({
                origem: e.origem === "site" ? "site" : "whatsapp",
                status: "pre",
                hospede: { nome: e.nome, telefone: e.telefone },
                obs: "Veio da lista de espera." + (e.obs ? " " + e.obs : ""),
                quartos: qs,
              });
              toast("Depois de salvar, marque como “Reservou” na lista.");
            });
          };
        });
      })
      .catch(function (e) {
        $("#es-l").innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
      });
  };
  function formEspera(e, depois) {
    var H = hojeStr();
    e = e || {};
    modal(
      "<h3>" +
        (e.id ? "Editar" : "Adicionar à lista de espera") +
        '</h3><form id="es-f" class="grid" style="gap:10px;grid-template-columns:1fr 1fr"><label class="f" style="grid-column:1/-1">Nome<input name="nome" required maxlength="120" value="' +
        esc(e.nome || "") +
        '"></label><label class="f" style="grid-column:1/-1">WhatsApp<input name="telefone" inputmode="tel" maxlength="20" value="' +
        esc(e.telefone || "") +
        '" placeholder="(73) 99999-0000"></label>' +
        '<label class="f">Chegada<input type="date" name="checkin" required min="' +
        H +
        '" value="' +
        esc(e.checkin || "") +
        '"></label><label class="f">Saída<input type="date" name="checkout" required min="' +
        H +
        '" value="' +
        esc(e.checkout || "") +
        '"></label>' +
        '<label class="f">Adultos<input type="number" name="adultos" min="1" max="40" value="' +
        (e.adultos || 2) +
        '"></label><label class="f">Crianças<input type="number" name="criancas" min="0" max="40" value="' +
        (e.criancas || 0) +
        '"></label>' +
        '<label class="f" style="grid-column:1/-1">Suíte desejada<select name="categoria_id"><option value="">Qualquer suíte</option>' +
        S.boot.categorias
          .map(function (c) {
            return '<option value="' + c.id + '"' + (e.categoria_id === c.id ? " selected" : "") + ">" + esc(c.nome) + "</option>";
          })
          .join("") +
        '</select></label><label class="f" style="grid-column:1/-1">Observação<input name="obs" maxlength="400" value="' +
        esc(e.obs || "") +
        '"></label></form><div class="acts"><button class="btn sec" id="es-x">Cancelar</button><button class="btn agua" id="es-s">Salvar</button></div>',
    );
    $("#es-x").onclick = fechaModal;
    $("#es-s").onclick = function () {
      var f = $("#es-f");
      if (!f.reportValidity()) return;
      var o = { id: e.id || null };
      ["nome", "telefone", "checkin", "checkout", "adultos", "criancas", "categoria_id", "obs"].forEach(function (k) {
        o[k] = f[k].value;
      });
      tenta(G("espera_salvar", o), "Salvo ✓").then(function () {
        fechaModal();
        depois();
      });
    };
  }
  VIEWS.leads = function () {
    S._lf = S._lf || "abertos";
    V.innerHTML =
      topo("Pedidos do site") +
      '<p class="muted lr-int">Reservas montadas no site. Quem não enviou pelo WhatsApp também aparece, para vocês chamarem.</p><div class="fpill" id="lf" role="tablist" aria-label="Filtrar pedidos"><button data-f="abertos">Em aberto<i></i></button><button data-f="enviados"><span class="fp-d ok"></span>Enviaram no WhatsApp<i></i></button><button data-f="abandonados"><span class="fp-d no"></span>Não enviaram<i></i></button><span class="fp-sep"></span><button data-f="todos">Todos<i></i></button><button data-f="arquivados">Arquivados<i></i></button></div><div id="ll" class="lr-l"><div class="empty">Carregando…</div></div>';
    $$("#lf button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.f === S._lf);
      b.onclick = function () {
        S._lf = b.dataset.f;
        VIEWS.leads();
      };
    });
    G("leads", { filtro: S._lf }).then(function (r) {
      var ct = r.contagem || {};
      $$("#lf button").forEach(function (b) {
        var n = ct[b.dataset.f];
        b.querySelector("i").textContent = n != null ? n : "";
      });
      $("#ll").innerHTML =
        r.itens
          .map(function (l) {
            var n = l.checkin && l.checkout ? dias(l.checkin, l.checkout) : 0;
            var msg =
              "Olá, " +
              (l.nome || "").split(" ")[0] +
              "! Aqui é da Pousada Maré 🌊 Vimos que você montou uma reserva no nosso site" +
              (l.checkin ? " para " + fd(l.checkin) + " a " + fd(l.checkout) : "") +
              ". Podemos te ajudar a finalizar?";
            var ci = l.checkin ? new Date(l.checkin + "T12:00:00") : null,
              MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
              nome = String(l.nome || "(sem nome)")
                .toLowerCase()
                .replace(/(^|\s)(\S)/g, function (m, e, c) {
                  return e + c.toUpperCase();
                })
                .replace(/\s(Da|De|Do|Das|Dos|E)(?=\s)/g, function (m) {
                  return m.toLowerCase();
                }),
              stx = { novo: "Novo", contatado: "Contatado", convertido: "Virou reserva", perdido: "Perdido", arquivado: "Arquivada" }[
                l.status
              ];
            return (
              '<div class="lr' +
              (l.status === "novo" ? " novo" : "") +
              '">' +
              '<div class="lr-dt">' +
              (ci
                ? "<b>" +
                  ci.getDate() +
                  "</b><span>" +
                  MES[ci.getMonth()] +
                  "</span><small>" +
                  n +
                  (n === 1 ? " noite" : " noites") +
                  "</small>"
                : "<b>—</b><small>sem datas</small>") +
              "</div>" +
              '<div class="lr-m"><div class="lr-n"><b>' +
              esc(nome) +
              "</b>" +
              (l.motivo ? '<span class="lr-mot">' + esc(motivoTxt(l.motivo)) + "</span>" : "") +
              '</div><div class="lr-c">' +
              (l.telefone ? ftel(l.telefone) : "sem WhatsApp") +
              (l.cidade ? " · " + esc(l.cidade) : l.origem_aprox ? " · aprox. " + esc(l.origem_aprox) : "") +
              '</div><div class="lr-d">' +
              (l.checkin
                ? fd(l.checkin, { weekday: "short", day: "2-digit", month: "short" }) +
                  " → " +
                  fd(l.checkout, { weekday: "short", day: "2-digit", month: "short" })
                : "Datas não escolhidas") +
              ' <i>·</i> <span class="lr-p">' +
              l.adultos +
              (l.adultos === 1 ? " adulto" : " adultos") +
              (l.criancas ? " + " + l.criancas + (l.criancas === 1 ? " criança" : " crianças") : "") +
              "</span>" +
              (l.itens || [])
                .map(function (i) {
                  return ' <span class="lr-q">' + i.quartos + "× " + esc(i.categoria) + "</span>";
                })
                .join("") +
              "</div>" +
              (l.obs ? '<div class="lr-o">“' + esc(l.obs) + "”</div>" : "") +
              "</div>" +
              '<div class="lr-s">' +
              (l.enviado ? '<span class="lr-e ok">Enviou no WhatsApp</span>' : '<span class="lr-e no">Não enviou</span>') +
              "<small>" +
              (l.status !== "novo" ? stx + " · " : "") +
              "pedido " +
              fdt(l.atualizado_em) +
              "</small></div>" +
              '<div class="lr-a">' +
              (l.telefone
                ? '<a class="btn sm sec" target="_blank" rel="noopener" href="' +
                  wa(l.telefone, msg) +
                  '" data-contato="' +
                  esc(l.id) +
                  '" title="Abrir conversa no WhatsApp">' +
                  ic("wa", 15) +
                  "Chamar</a>"
                : "") +
              (l.status !== "convertido"
                ? '<button class="btn sm agua" data-conv="' + esc(l.id) + '">Criar reserva</button>'
                : l.reserva_id
                  ? '<button class="btn sm sec" data-res="' + l.reserva_id + '">Ver reserva</button>'
                  : "") +
              '<div class="lr-mx"><button class="lr-mb" type="button" aria-label="Mais opções" title="Mais opções">⋯</button><div class="lr-mn">' +
              (l.status === "novo" || l.status === "contatado"
                ? '<button data-lst="perdido" data-l="' + esc(l.id) + '">Marcar como perdido</button>'
                : "") +
              (l.status === "arquivado"
                ? '<button data-lst="novo" data-l="' + esc(l.id) + '">Desarquivar</button>'
                : '<button data-lst="arquivado" data-l="' + esc(l.id) + '">Arquivar</button>') +
              (P() === "dono" ? '<button data-ldel="' + esc(l.id) + '" class="dg">Apagar</button>' : "") +
              "</div></div></div></div>"
            );
          })
          .join("") || '<div class="card empty">Nenhum pedido aqui.</div>';
      $$(".lr-mb").forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation();
          var m = b.parentNode,
            ab = !m.classList.contains("on");
          $$(".lr-mx.on").forEach(function (x) {
            x.classList.remove("on");
          });
          m.classList.toggle("on", ab);
        };
      });
      if (!S._lrDoc) {
        S._lrDoc = 1;
        document.addEventListener("click", function () {
          $$(".lr-mx.on").forEach(function (x) {
            x.classList.remove("on");
          });
        });
      }
      $$("[data-contato]").forEach(function (a) {
        a.addEventListener("click", function () {
          G("lead_status", { id: a.dataset.contato, status: "contatado" }).catch(function () {});
        });
      });
      $$("[data-lst]").forEach(function (b) {
        b.onclick = function () {
          var st = b.dataset.lst,
            tx = {
              arquivado: ["Arquivar pré-reserva?", "Ela sai da lista e fica guardada em Arquivadas.", "Arquivar"],
              novo: ["Desarquivar pré-reserva?", "Ela volta para a lista Em aberto.", "Desarquivar"],
              perdido: ["Marcar como perdida?", "Ela sai da lista Em aberto.", "Marcar perdida"],
            }[st] || ["Atualizar pré-reserva?", "", "Confirmar"];
          confirma(tx[0], tx[1], tx[2]).then(function (v) {
            if (v)
              tenta(
                G("lead_status", { id: b.dataset.l, status: st }),
                st === "arquivado" ? "Arquivada ✓" : st === "novo" ? "Voltou para Em aberto ✓" : "Atualizado ✓",
              )
                .then(function () {
                  VIEWS.leads();
                  contaLeads();
                })
                .catch(function () {});
          });
        };
      });
      $$("[data-ldel]").forEach(function (b) {
        b.onclick = function () {
          confirma("Apagar pré-reserva?", "Os dados dessa pessoa serão removidos.", "Apagar", "danger").then(function (s) {
            if (s) tenta(G("lead_del", { id: b.dataset.ldel }), "Apagado").then(VIEWS.leads);
          });
        };
      });
      $$("[data-conv]").forEach(function (b) {
        b.onclick = function () {
          var l = r.itens.filter(function (x) {
            return x.id === b.dataset.conv;
          })[0];
          converteLead(l);
        };
      });
    });
  };
  function converteLead(l) {
    var ci = l.checkin || hojeStr(),
      co = l.checkout || add(ci, 2);
    G("disponiveis", { checkin: ci, checkout: co }).then(function (r) {
      var livres = r.itens.slice(),
        qs = [];
      (l.itens || []).forEach(function (it) {
        for (var k = 0; k < (it.quartos || 1); k++) {
          var idx = -1;
          for (var j = 0; j < livres.length; j++) {
            if (livres[j].categoria === it.categoria || (it.categoria && it.categoria.indexOf(livres[j].categoria.split(" ·")[0]) >= 0)) {
              idx = j;
              break;
            }
          }
          var q = idx >= 0 ? livres.splice(idx, 1)[0] : null;
          qs.push({
            quarto_id: q ? q.id : "",
            checkin: ci,
            checkout: co,
            adultos: k === 0 ? it.adultos || 2 : 2,
            criancas: k === 0 ? it.criancas || 0 : 0,
          });
        }
      });
      if (!qs.length) qs.push({ quarto_id: "", checkin: ci, checkout: co, adultos: l.adultos || 2, criancas: l.criancas || 0 });
      formReserva({
        lead_id: l.id,
        motivo: l.motivo || "",
        origem: "site",
        status: "pre",
        hospede: { nome: l.nome, telefone: l.telefone, cidade: l.cidade },
        obs: l.obs ? "Pedido do site: " + l.obs : "",
        quartos: qs,
      });
      if (
        qs.some(function (q) {
          return !q.quarto_id;
        })
      )
        toast("Não achei quarto livre da categoria pedida para alguma linha — escolha manualmente.", true);
    });
  }

  /* =================== CALENDÁRIO DE PREÇOS =================== */
  function calPrecos(box, cats) {
    S._cp = S._cp || { cat: (cats[0] || {}).id, mes: hojeStr().slice(0, 8) + "01", sel: {}, todas: false };
    var C = S._cp;
    if (
      !cats.some(function (c) {
        return c.id === C.cat;
      })
    )
      C.cat = (cats[0] || {}).id;
    var mesNome = function (m) {
      var s = new Date(m + "T12:00:00Z").toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
      return s.charAt(0).toUpperCase() + s.slice(1);
    };
    var ini = function () {
      var d = new Date(C.mes + "T12:00:00Z");
      return add(C.mes, -d.getUTCDay());
    };
    box.innerHTML =
      '<div class="card"><h3>Calendário de preços<span class="sp"></span><div class="cp-nav"><button class="btn sm ghost" id="cp-a" aria-label="Mês anterior">' +
      ic("l", 16) +
      '</button><b id="cp-m"></b><button class="btn sm ghost" id="cp-p" aria-label="Próximo mês">' +
      ic("r", 16) +
      "</button></div></h3>" +
      '<p class="muted tiny" style="margin:-4px 0 12px">Toque nos dias para escolher e defina o valor. O valor é a <b>diária para 2 pessoas</b>; para mais pessoas, o sistema mantém a proporção da tabela de preços. Vale na hora para o site e para as reservas novas.</p>' +
      '<div class="cp-cats">' +
      cats
        .map(function (c) {
          return '<button data-cc="' + c.id + '" class="' + (c.id === C.cat ? "on" : "") + '">' + esc(c.nome) + "</button>";
        })
        .join("") +
      "</div>" +
      '<div class="cp-atal"><span class="tiny muted">Escolher:</span><button class="btn sm sec" data-at="fds">Fins de semana</button><button class="btn sm sec" data-at="mes">Mês todo</button><button class="btn sm ghost" data-at="limpa">Limpar</button></div>' +
      '<div class="cp-g" id="cp-g"><div class="empty">Carregando…</div></div><div class="cp-leg tiny muted"><span><i class="lg-m"></i>definido à mão</span><span><i class="lg-t"></i>temporada</span><span><i class="lg-c"></i>lotado</span></div>' +
      '<div class="cp-bar" id="cp-bar" hidden><b id="cp-n"></b><div class="cp-f"><label>Novo valor <input type="number" id="cp-v" min="1" step="1" placeholder="R$"></label><button class="btn sm agua" id="cp-ok">Aplicar</button></div>' +
      '<div class="cp-f"><label>ou ajustar <input type="number" id="cp-pc" step="1" placeholder="%"> %</label><button class="btn sm sec" id="cp-pok">Aplicar %</button></div><button class="btn sm ghost" id="cp-pd">Voltar ao padrão</button>' +
      '<label class="cp-todas"><input type="checkbox" id="cp-t" ' +
      (C.todas ? "checked" : "") +
      "> aplicar em todas as suítes</label></div></div>";
    var dados = null;
    var desenha = function () {
      $("#cp-m", box).textContent = mesNome(C.mes);
      if (!dados) {
        $("#cp-g", box).innerHTML = '<div class="empty">Carregando…</div>';
        return;
      }
      var h = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
          .map(function (x, i) {
            return '<button class="cp-sem" data-sem="' + i + '" title="Escolher todas as ' + x + ' do mês">' + x + "</button>";
          })
          .join(""),
        hj = hojeStr();
      var vals = dados.itens
          .filter(function (x) {
            return String(x.dia).slice(0, 7) === C.mes.slice(0, 7);
          })
          .map(function (x) {
            return +x.valor;
          }),
        mn = Math.min.apply(null, vals),
        mx = Math.max.apply(null, vals);
      dados.itens.forEach(function (x) {
        var d = String(x.dia).slice(0, 10),
          fora = d.slice(0, 7) !== C.mes.slice(0, 7),
          pass = d < hj,
          v = +x.valor,
          p = +x.padrao,
          niv = mx > mn ? (v - mn) / (mx - mn) : 0;
        h +=
          '<button class="cp-d' +
          (fora ? " fora" : "") +
          (pass ? " pass" : "") +
          (C.sel[d] ? " sel" : "") +
          (x.manual ? " man" : "") +
          (x.temporada ? " tmp" : "") +
          (x.livres === 0 && dados.total ? " cheio" : "") +
          '" data-d="' +
          d +
          '" ' +
          (pass || fora ? "disabled" : "") +
          ' style="--n:' +
          niv.toFixed(2) +
          '" title="' +
          esc(
            fd(d, { weekday: "long", day: "numeric", month: "long" }) +
              (x.temporada ? " · " + x.temporada : "") +
              (x.manual ? " · definido à mão (padrão " + brl(p) + ")" : "") +
              " · " +
              x.livres +
              " de " +
              dados.total +
              " livres",
          ) +
          '"><span class="n">' +
          +d.slice(8) +
          '</span><span class="v">' +
          (v ? brl(v).replace("R$", "").replace(/,00$/, "").trim() : "–") +
          "</span>" +
          (x.manual && v !== p
            ? '<span class="dif ' +
              (v > p ? "up" : "dn") +
              '">' +
              (v > p ? "+" : "−") +
              Math.round((Math.abs(v - p) / p) * 100) +
              "%</span>"
            : "") +
          '<span class="lv">' +
          (dados.total ? (x.livres === 0 ? "lotado" : x.livres + " livre" + (x.livres > 1 ? "s" : "")) : "") +
          "</span></button>";
      });
      $("#cp-g", box).innerHTML = h;
      var n = Object.keys(C.sel).length;
      $("#cp-bar", box).hidden = !n;
      if (n) $("#cp-n", box).textContent = n + (n > 1 ? " dias escolhidos" : " dia escolhido");
    };
    var carrega = function () {
      dados = null;
      desenha();
      var i = ini();
      G0("precos_mes", { categoria_id: C.cat, ini: i, dias: 42 })
        .then(function (r) {
          dados = r;
          desenha();
        })
        .catch(function (e) {
          $("#cp-g", box).innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
        });
    };
    var ultimo = null;
    box.onclick = function (e) {
      var c = e.target.closest("[data-cc]");
      if (c) {
        C.cat = +c.dataset.cc;
        $$("[data-cc]", box).forEach(function (b) {
          b.classList.toggle("on", b === c);
        });
        carrega();
        return;
      }
      var dd = e.target.closest(".cp-d");
      if (dd && !dd.disabled) {
        var d = dd.dataset.d;
        if (e.shiftKey && ultimo) {
          var a = ultimo < d ? ultimo : d,
            z = ultimo < d ? d : ultimo;
          for (var x = a; x <= z; x = add(x, 1)) if (x >= hojeStr() && x.slice(0, 7) === C.mes.slice(0, 7)) C.sel[x] = 1;
        } else {
          if (C.sel[d]) delete C.sel[d];
          else C.sel[d] = 1;
        }
        ultimo = d;
        desenha();
        return;
      }
      var sm = e.target.closest("[data-sem]");
      if (sm && dados) {
        var w = +sm.dataset.sem,
          ds = dados.itens
            .map(function (x) {
              return String(x.dia).slice(0, 10);
            })
            .filter(function (d) {
              return d.slice(0, 7) === C.mes.slice(0, 7) && d >= hojeStr() && new Date(d + "T12:00:00Z").getUTCDay() === w;
            }),
          todos = ds.every(function (d) {
            return C.sel[d];
          });
        ds.forEach(function (d) {
          if (todos) delete C.sel[d];
          else C.sel[d] = 1;
        });
        desenha();
        return;
      }
      var at = e.target.closest("[data-at]");
      if (at && dados) {
        var k = at.dataset.at;
        if (k === "limpa") C.sel = {};
        else
          dados.itens.forEach(function (x) {
            var d = String(x.dia).slice(0, 10),
              w = new Date(d + "T12:00:00Z").getUTCDay();
            if (d.slice(0, 7) === C.mes.slice(0, 7) && d >= hojeStr() && (k === "mes" || w === 5 || w === 6)) C.sel[d] = 1;
          });
        desenha();
        return;
      }
    };
    $("#cp-a", box).onclick = function (e) {
      e.stopPropagation();
      C.mes = add(C.mes, -1).slice(0, 8) + "01";
      carrega();
    };
    $("#cp-p", box).onclick = function (e) {
      e.stopPropagation();
      C.mes = add(C.mes, 32).slice(0, 8) + "01";
      carrega();
    };
    $("#cp-t", box).onchange = function () {
      C.todas = this.checked;
    };
    var aplica = function (modo, valor, msg) {
      var ds = Object.keys(C.sel).sort();
      if (!ds.length) return;
      var cs = C.todas
        ? cats.map(function (c) {
            return c.id;
          })
        : [C.cat];
      var qual = C.todas
        ? "todas as suítes"
        : esc(
            (
              cats.filter(function (c) {
                return c.id === C.cat;
              })[0] || {}
            ).nome || "",
          );
      confirma(msg, ds.length + (ds.length > 1 ? " dias" : " dia") + " · " + qual, "Aplicar").then(function (ok) {
        if (!ok) return;
        tenta(
          G0("precos_salvar", { categorias: cs, dias: ds, modo: modo, valor: valor }),
          "Preços atualizados ✓ — o site já mostra os novos valores",
        ).then(function () {
          C.sel = {};
          carrega();
        });
      });
    };
    $("#cp-ok", box).onclick = function () {
      var v = +$("#cp-v", box).value;
      if (!(v > 0)) {
        toast("Digite o novo valor da diária.", true);
        return;
      }
      if (C.todas && cats.length > 1) {
        toast("Valor em reais vale para uma suíte por vez. Para todas, use o ajuste em %.", true);
        return;
      }
      aplica("valor", v, "Mudar a diária para " + brl(v) + "?");
    };
    $("#cp-pok", box).onclick = function () {
      var v = +$("#cp-pc", box).value;
      if (!v) {
        toast("Digite o % (ex.: 20 para subir, −10 para baixar).", true);
        return;
      }
      aplica("pct", v, (v > 0 ? "Subir " : "Baixar ") + Math.abs(v) + "% os preços?");
    };
    $("#cp-pd", box).onclick = function () {
      aplica("padrao", 0, "Voltar ao preço padrão?");
    };
    carrega();
  }
  /* =================== DÚVIDAS DO SITE (Central de dúvidas) =================== */
  var TEMA_PADRAO = ["Reserva e pagamento", "Chegada e horários", "Suítes", "Família e pets", "Estrutura", "Restaurante"];
  function faqPreenche(s) {
    var c = (S.boot && S.boot.config) || {},
      v = function (k, d) {
        var x = c[k];
        if (Array.isArray(x)) x = x[0];
        return x == null || x === "" ? d : String(x);
      };
    return String(s || "").replace(/\{(condicoes|pets|checkin|checkout)\}/g, function (_, k) {
      return k === "condicoes"
        ? v("condicoes", "(condições em Ajustes)")
        : k === "pets"
          ? v("politica_pets", "(regra de pets em Ajustes)")
          : k === "checkin"
            ? v("checkin_hora", "14h")
            : v("checkout_hora", "12h");
    });
  }
  function carregaBuscaSite() {
    return new Promise(function (ok) {
      if (window.MareDuvidas) return ok();
      var s = document.createElement("script");
      s.src = "/js/duvidas.js";
      s.onload = ok;
      s.onerror = ok;
      document.head.appendChild(s);
    });
  }
  VIEWS.duvidas = function () {
    S._fd = S._fd || 30;
    V.innerHTML =
      topo(
        "Dúvidas do site",
        '<div class="seg" id="fdp">' +
          [
            [7, "7 dias"],
            [30, "30 dias"],
            [90, "90 dias"],
          ]
            .map(function (x) {
              return '<button data-d="' + x[0] + '" class="' + (S._fd === x[0] ? "on" : "") + '">' + x[1] + "</button>";
            })
            .join("") +
          '</div><button class="btn agua" id="fq-n">' +
          ic("plus", 16) +
          "Nova pergunta</button>",
      ) +
      '<p class="muted" style="margin:-8px 0 14px">O que as pessoas procuraram na <b>Central de dúvidas</b> do site. Responda o que ficou sem resposta e a próxima pessoa já encontra sozinha, sem precisar chamar no WhatsApp.</p><div id="fq"><div class="empty">Carregando…</div></div>';
    $$("#fdp button").forEach(function (b) {
      b.onclick = function () {
        S._fd = +b.dataset.d;
        VIEWS.duvidas();
      };
    });
    $("#fq-n").onclick = function () {
      formFaq({}, null);
    };
    G("faq_painel", { dias: S._fd })
      .then(function (d) {
        S._faq = d;
        var r = d.resumo || {},
          pc = function (a) {
            return r.buscas ? Math.round((a / r.buscas) * 100) + "%" : "–";
          };
        var sem = (r.buscas || 0) - (r.acharam || 0);
        var h =
          '<div class="grid g4" style="margin-bottom:16px">' +
          '<div class="card kpi"><small>Buscas no site</small><b>' +
          (r.buscas || 0) +
          "</b><span>nos últimos " +
          d.dias +
          " dias</span></div>" +
          '<div class="card kpi"><small>Acharam resposta</small><b>' +
          pc(r.acharam || 0) +
          "</b><span>" +
          (r.acharam || 0) +
          " buscas · " +
          (r.abriram || 0) +
          " abriram a resposta</span></div>" +
          '<div class="card kpi"><small>Sem resposta</small><b style="color:' +
          (sem ? "var(--err)" : "var(--mar)") +
          '">' +
          sem +
          "</b><span>buscas que não acharam nada</span></div>" +
          '<div class="card kpi"><small>Foram ao WhatsApp</small><b>' +
          (r.perguntaram || 0) +
          "</b><span>tocaram em “Perguntar no WhatsApp”</span></div></div>";
        h +=
          '<div class="card" style="margin-bottom:16px"><h3>Procuraram e não acharam' +
          (d.falta.length ? ' <span class="tag" style="background:#FDECEA;color:var(--err)">' + d.falta.length + "</span>" : "") +
          '</h3><p class="muted tiny" style="margin:-4px 0 10px">Do mais procurado para o menos. Toque em <b>Responder</b> para criar a resposta: o que a pessoa digitou já entra como palavra de busca.</p>' +
          (d.falta.length
            ? d.falta
                .map(function (x, i) {
                  return (
                    '<div class="li"><div class="m"><b>“' +
                    esc(x.termo) +
                    "”</b><small>" +
                    x.n +
                    (x.n > 1 ? " buscas" : " busca") +
                    (x.sem_resposta ? ' · <span style="color:var(--err)">' + x.sem_resposta + " sem resposta</span>" : "") +
                    (x.perguntaram
                      ? " · " +
                        x.perguntaram +
                        " " +
                        (x.sem_resposta < x.n
                          ? x.perguntaram > 1
                            ? "viram a resposta e ainda perguntaram"
                            : "viu a resposta e ainda perguntou"
                          : x.perguntaram > 1
                            ? "perguntaram"
                            : "perguntou") +
                        " no WhatsApp"
                      : "") +
                    (x.idiomas && x.idiomas !== "pt" ? " · " + esc(x.idiomas.toUpperCase().replace(/,/g, "/")) : "") +
                    " · última " +
                    fdt(x.ultima) +
                    '</small></div><button class="btn sm agua" data-fr="' +
                    i +
                    '">Responder</button><button class="btn sm ghost" data-fi="' +
                    i +
                    '">Ignorar</button></div>'
                  );
                })
                .join("")
            : '<div class="empty" style="padding:14px 4px">Nada pendente. Tudo o que procuraram teve resposta.</div>') +
          "</div>";
        var temas = [];
        d.itens.forEach(function (f) {
          if (temas.indexOf(f.tema) < 0) temas.push(f.tema);
        });
        h +=
          '<div class="card" style="margin-bottom:16px"><h3>Perguntas e respostas no site <span class="tag">' +
          d.itens.filter(function (f) {
            return f.ativo;
          }).length +
          "</span></h3>" +
          '<div style="display:flex;gap:8px;align-items:center;margin:0 0 12px"><input id="fq-t" type="search" placeholder="Teste como o site responde: digite uma dúvida" style="flex:1"></div><div id="fq-tr" class="tiny" style="margin:-4px 0 10px"></div>' +
          (d.itens.length
            ? temas
                .map(function (t) {
                  return (
                    '<div class="tiny muted" style="font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin:14px 0 2px">' +
                    esc(t) +
                    "</div>" +
                    d.itens
                      .filter(function (f) {
                        return f.tema === t;
                      })
                      .map(function (f) {
                        var v = d.vistas[f.id] || 0,
                          tr = Object.keys(f.traducoes || {});
                        return (
                          '<div class="li"><div class="m"><b>' +
                          esc(f.pergunta) +
                          (f.ativo ? "" : ' <span class="tag" style="background:#F1F4F4;color:var(--txt3)">oculta</span>') +
                          "</b><small>" +
                          esc(
                            (function (r) {
                              return r.length > 140 ? r.slice(0, 140) + "…" : r;
                            })(faqPreenche(f.resposta)),
                          ) +
                          '</small><div class="tiny muted" style="margin-top:3px">' +
                          (v ? "aberta " + v + (v > 1 ? " vezes" : " vez") : "ainda não aberta") +
                          (tr.length
                            ? " · tradução " +
                              tr
                                .map(function (x) {
                                  return x.toUpperCase();
                                })
                                .join(" e ")
                            : ' · <span style="color:var(--txt3)">sem tradução</span>') +
                          '</div></div><button class="btn sm sec" data-fe="' +
                          f.id +
                          '">Editar</button></div>'
                        );
                      })
                      .join("")
                  );
                })
                .join("")
            : '<div class="empty">Nenhuma pergunta cadastrada ainda.</div>') +
          "</div>";
        h +=
          '<p class="tiny muted">Nas respostas, <b>{condicoes}</b>, <b>{pets}</b>, <b>{checkin}</b> e <b>{checkout}</b> viram os textos de condições, pets e horários da pousada.</p>';
        $("#fq").innerHTML = h;
        $$("[data-fr]").forEach(function (b) {
          b.onclick = function () {
            var x = d.falta[+b.dataset.fr],
              p = x.termo.trim();
            p = p.charAt(0).toUpperCase() + p.slice(1);
            if (!/[?？]$/.test(p)) p += "?";
            formFaq({ pergunta: p, palavras: x.termo_norm, tema: "" }, x);
          };
        });
        $$("[data-fi]").forEach(function (b) {
          b.onclick = function () {
            var x = d.falta[+b.dataset.fi];
            tenta(G("faq_termo", { termo: x.termo }), "Ignorado. Se voltarem a procurar, aparece de novo.")
              .then(VIEWS.duvidas)
              .catch(function () {});
          };
        });
        $$("[data-fe]").forEach(function (b) {
          b.onclick = function () {
            formFaq(
              d.itens.filter(function (f) {
                return f.id === +b.dataset.fe;
              })[0],
              null,
            );
          };
        });
        var ti = $("#fq-t");
        ti.oninput = function () {
          var v = ti.value.trim();
          if (!v) {
            $("#fq-tr").innerHTML = "";
            return;
          }
          carregaBuscaSite().then(function () {
            if (!window.MareDuvidas) {
              $("#fq-tr").textContent = "";
              return;
            }
            var r = MareDuvidas.busca(
              v,
              d.itens
                .filter(function (f) {
                  return f.ativo;
                })
                .map(function (f) {
                  return Object.assign({}, f);
                }),
            );
            $("#fq-tr").innerHTML = r.length
              ? "O site mostraria: " +
                r
                  .map(function (f, i) {
                    return "<b>" + (i + 1) + ".</b> " + esc(f.pergunta);
                  })
                  .join(" &nbsp; ")
              : '<span style="color:var(--err)">O site não acharia resposta</span> e mostraria o botão do WhatsApp.';
          });
        };
      })
      .catch(function (e) {
        $("#fq").innerHTML = '<div class="empty">' + esc(e.message || "Não foi possível carregar.") + "</div>";
      });
  };
  function formFaq(f, falta) {
    var tr = f.traducoes || {},
      es = tr.es || {},
      en = tr.en || {},
      temas = TEMA_PADRAO.slice();
    ((S._faq && S._faq.itens) || []).forEach(function (x) {
      if (temas.indexOf(x.tema) < 0) temas.push(x.tema);
    });
    var maxOrd = ((S._faq && S._faq.itens) || []).reduce(function (m, x) {
      return Math.max(m, x.ordem || 0);
    }, 0);
    var campos =
      (falta
        ? '<div class="tiny" style="background:var(--espuma);border-radius:10px;padding:10px 12px">Procuraram <b>“' +
          esc(falta.termo) +
          "”</b> " +
          falta.n +
          (falta.n > 1 ? " vezes" : " vez") +
          ". Escreva a pergunta do jeito que um hóspede faria e a resposta da pousada.</div>"
        : "") +
      '<label class="f">Tema<input name="tema" list="fq-temas" required maxlength="60" value="' +
      esc(f.tema || "") +
      '" placeholder="Ex.: Chegada e horários"><datalist id="fq-temas">' +
      temas
        .map(function (t) {
          return '<option value="' + esc(t) + '">';
        })
        .join("") +
      "</datalist></label>" +
      '<label class="f">Pergunta<input name="pergunta" required maxlength="200" value="' +
      esc(f.pergunta || "") +
      '"></label>' +
      '<label class="f">Resposta<textarea name="resposta" required maxlength="1500" rows="5">' +
      esc(f.resposta || "") +
      "</textarea></label>" +
      '<label class="f">Outras palavras que as pessoas usam<input name="palavras" maxlength="400" value="' +
      esc(f.palavras || "") +
      '" placeholder="Ex.: garagem, vaga, carro"><small class="muted" style="font-weight:400">Ajuda a busca a achar esta resposta. Não precisa de acento nem vírgula.</small></label>' +
      '<details style="border:1px solid var(--linha);border-radius:12px;padding:10px 12px"><summary style="font-size:15px">Tradução para espanhol e inglês (opcional)</summary><div class="grid" style="gap:10px;margin-top:10px">' +
      '<label class="f">Pergunta em espanhol<input name="es_p" maxlength="200" value="' +
      esc(es.p || "") +
      '"></label><label class="f">Resposta em espanhol<textarea name="es_r" maxlength="1500" rows="3">' +
      esc(es.r || "") +
      "</textarea></label>" +
      '<label class="f">Pergunta em inglês<input name="en_p" maxlength="200" value="' +
      esc(en.p || "") +
      '"></label><label class="f">Resposta em inglês<textarea name="en_r" maxlength="1500" rows="3">' +
      esc(en.r || "") +
      "</textarea></label>" +
      '<p class="tiny muted" style="margin:0">Sem tradução, quem está com o site em outro idioma vê a resposta em português.</p></div></details>' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><label class="f" style="flex:0 0 110px">Ordem<input name="ordem" type="number" min="0" max="9999" value="' +
      (f.id ? f.ordem || 0 : maxOrd + 10) +
      '"></label><label style="display:flex;gap:8px;align-items:center;margin-top:16px"><input type="checkbox" name="ativo" ' +
      (f.ativo !== false ? "checked" : "") +
      ">Mostrar no site</label></div>" +
      (f.id
        ? '<button type="button" class="btn sm ghost" id="fq-del" style="color:var(--err);justify-self:start">Apagar esta pergunta</button>'
        : "");
    var p = pergunta(f.id ? "Editar pergunta" : "Nova pergunta", null, campos, f.id ? "Salvar" : "Publicar no site");
    var del = $("#fq-del");
    if (del)
      del.onclick = function () {
        fechaModal();
        confirma("Apagar pergunta?", "Ela sai da Central de dúvidas do site.", "Apagar", "danger").then(function (ok) {
          if (ok) tenta(G0("faq_del", { id: f.id }), "Pergunta apagada").then(VIEWS.duvidas);
        });
      };
    p.then(function (o) {
      if (!o) return;
      var trd = { es: { t: es.t || "", p: o.es_p, r: o.es_r }, en: { t: en.t || "", p: o.en_p, r: o.en_r } };
      tenta(
        G("faq_salvar", {
          id: f.id || null,
          tema: o.tema,
          pergunta: o.pergunta,
          resposta: o.resposta,
          palavras: o.palavras,
          ordem: +o.ordem || 0,
          ativo: o.ativo,
          traducoes: trd,
          termos: falta ? [falta.termo] : [],
        }),
        f.id ? "Pergunta salva ✓" : "Publicada no site ✓",
      )
        .then(VIEWS.duvidas)
        .catch(function () {});
    });
  }

  /* =================== BAR, RESTAURANTE E CONSUMO =================== */
  /* Links dos garçons: cada um abre direto no Bar, sem senha, e lança na conta do hóspede */
  function linksGarcom() {
    G("garcom_lista", {})
      .then(function (r) {
        var base = location.origin + (/\.html$/.test(location.pathname) ? "/gestao.html" : "/gestao") + "?g=";
        modal(
          '<h3>Links dos garçons</h3><p class="tiny muted" style="margin:-6px 0 12px">Cada garçom recebe um link que abre só a tela do Bar. Ele escolhe a suíte, toca nos itens e o pedido entra na conta do hóspede. Não vê valores de outras áreas nem dados das reservas.</p>' +
            (r.itens.length
              ? '<div class="list">' +
                r.itens
                  .map(function (g) {
                    var l = base + g.link_token;
                    return (
                      '<div class="li" style="flex-wrap:wrap;gap:8px"><div class="m"><b>' +
                      esc(g.nome) +
                      '</b><small class="tiny muted" style="word-break:break-all">' +
                      esc(l) +
                      '</small></div><div class="msg-bt"><button class="btn sm agua" data-gw="' +
                      esc(l) +
                      '" data-gn="' +
                      esc(g.nome) +
                      '">' +
                      ic("wa", 14) +
                      'Enviar</button><button class="btn sm sec" data-gc="' +
                      esc(l) +
                      '">Copiar</button><button class="btn sm ghost" data-gt="' +
                      g.id +
                      '">Trocar link</button><button class="btn sm ghost" data-gx="' +
                      g.id +
                      '" style="color:var(--err)">Remover</button></div></div>'
                    );
                  })
                  .join("") +
                "</div>"
              : '<div class="empty" style="padding:14px 0">Nenhum garçom ainda.</div>') +
            '<form id="gc-f" class="row" style="margin-top:12px;gap:8px;align-items:end"><label class="f" style="flex:1">Novo garçom<input name="nome" required minlength="2" maxlength="80" placeholder="Nome"></label><button class="btn agua" style="flex:0 0 auto">+ Criar link</button></form><div class="acts"><button class="btn sec" id="gc-x">Fechar</button></div>',
        );
        $("#gc-x").onclick = fechaModal;
        $("#gc-f").onsubmit = function (e) {
          e.preventDefault();
          tenta(G("garcom_salvar", { nome: this.nome.value.trim() }), "Link criado ✓").then(linksGarcom);
        };
        $$("[data-gc]").forEach(function (b) {
          b.onclick = function () {
            var u = b.dataset.gc;
            (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(
              function () {
                toast("Link copiado ✓");
              },
              function () {
                prompt("Copie o link:", u);
              },
            );
          };
        });
        $$("[data-gw]").forEach(function (b) {
          b.onclick = function () {
            window.open(
              "https://wa.me/?text=" +
                encodeURIComponent(
                  "Oi, " +
                    b.dataset.gn.split(" ")[0] +
                    "! Este é o seu link do Bar da Pousada Maré. Abra no celular e salve na tela de início. Ele abre direto na tela de pedidos, e tudo o que você lançar vai para a conta do hóspede:\n" +
                    b.dataset.gw,
                ),
              "_blank",
              "noopener",
            );
          };
        });
        $$("[data-gt]").forEach(function (b) {
          b.onclick = function () {
            confirma("Trocar o link?", "O link antigo para de funcionar na hora. Depois mande o novo para o garçom.", "Trocar").then(
              function (v) {
                if (v) tenta(G("garcom_salvar", { id: +b.dataset.gt, novo_link: true }), "Link novo criado ✓").then(linksGarcom);
              },
            );
          };
        });
        $$("[data-gx]").forEach(function (b) {
          b.onclick = function () {
            confirma(
              "Remover este garçom?",
              "O link dele para de funcionar. Os lançamentos que ele fez continuam nas contas.",
              "Remover",
              "danger",
            ).then(function (v) {
              if (v) tenta(G("garcom_salvar", { id: +b.dataset.gx, remover: true }), "Removido").then(linksGarcom);
            });
          };
        });
      })
      .catch(function (e) {
        toast(e.message, true);
      });
  }
  VIEWS.consumo = function () {
    var tipos = [
      ["bar", "Bar"],
      ["restaurante", "Restaurante"],
      ["produto", "Produtos"],
      ["servico", "Serviços"],
    ];
    S._pt = S._pt || "bar";
    S.cart = S.cart || [];
    S.posH = S.posH || "";
    S._pvAb = false;
    V.innerHTML =
      (modoGarcom()
        ? '<div class="gc-top"><div><b>Olá, ' +
          esc(primeiroNome(S.u.nome)) +
          '!</b><small>Lance o pedido e ele vai direto para a conta do hóspede.</small></div><button data-ac2="sair">Sair</button></div>'
        : topo(
            "Bar",
            (pode("pagamentos")
              ? '<button class="btn sec" id="pv-gar">Links dos garçons</button><button class="btn agua" id="pv-contas">' +
                ic("reservas", 16) +
                "Contas e pagamentos</button>"
              : "") + (P() === "dono" ? '<button class="btn sec" id="ed-prod">Editar cardápio</button>' : ""),
          )) +
      '<section class="pv-p"><h4><span>1</span>Para quem é o pedido?</h4><div class="pv-q" id="pos-h"><div class="empty">Carregando quartos…</div></div><div id="pv-quem"></div><div id="pv-conta"></div></section>' +
      '<section class="pv-p"><h4><span>2</span>Toque no que foi pedido</h4><div class="pv-bar"><div class="seg" id="pos-t">' +
      tipos
        .map(function (t) {
          return '<button data-t="' + t[0] + '">' + t[1] + "</button>";
        })
        .join("") +
      '</div><input id="pos-q" type="search" placeholder="Buscar item"></div><div class="prods" id="pos-p"></div><button class="btn ghost sm" id="pos-av" style="margin-top:10px">+ Item fora do cardápio</button></section>' +
      '<div class="pv-res" id="pv-res"><div class="pv-l" id="pos-c"></div><div class="pv-f"><button type="button" class="pv-i" id="pv-ver"><b id="pv-n">Nenhum item</b><span id="pv-t">Escolha o quarto e os itens</span></button><button class="btn sec" id="pos-x">Limpar</button><button class="btn agua" id="pos-ok">Lançar</button></div></div>' +
      (pode("pagamentos")
        ? '<details class="card pv-hj"><summary>Lançamentos do dia</summary><div style="margin:12px 0"><input type="date" id="cs-d" value="' +
          hojeStr() +
          '" style="max-width:190px"></div><div id="cs-l"></div></details>'
        : "");
    if ($("#pv-gar")) $("#pv-gar").onclick = linksGarcom;
    var prods = S.boot.produtos.filter(function (p) {
        return p.ativo;
      }),
      hosp = [];
    var nomeH = function () {
      var h = hosp.filter(function (x) {
        return x.k === S.posH;
      })[0];
      return h ? h.q : "";
    };
    var dct = function () {
      var c = $("#pv-conta");
      if (!c) return;
      c.innerHTML =
        S.posH && pode("pagamentos") && S.posH.split(":")[0]
          ? '<button type="button" class="btn sec pv-vc" id="pv-vc">' +
            ic("reservas", 16) +
            "Ver consumo e pagar · " +
            esc(nomeH()) +
            "</button>"
          : "";
      if ($("#pv-vc")) $("#pv-vc").onclick = verConta;
    };
    var verConta = function () {
      contaHospede(+S.posH.split(":")[0], nomeH());
    };
    var dq = function () {
      var c = $("#pv-quem");
      if (!c) return;
      var h = hosp.filter(function (x) {
        return x.k === S.posH;
      })[0];
      if (!h || !h.n) {
        c.innerHTML = "";
        return;
      }
      var ns = [h.n].concat(
        h.a.filter(function (x) {
          return x !== h.n;
        }),
      );
      if (S.posP && ns.indexOf(S.posP) < 0) S.posP = "";
      c.innerHTML =
        '<div class="pv-qm"><b>Quem pediu?</b>' +
        ns
          .map(function (n) {
            return (
              '<button type="button" class="pv-pp' +
              (S.posP === n ? " on" : "") +
              '" data-pp="' +
              esc(n) +
              '">' +
              esc(n.split(" ")[0]) +
              "</button>"
            );
          })
          .join("") +
        '<span class="tiny muted">opcional</span></div>';
      c.onclick = function (e) {
        var b = e.target.closest("[data-pp]");
        if (!b) return;
        S.posP = S.posP === b.dataset.pp ? "" : b.dataset.pp;
        dq();
        dc();
      };
    };
    var dh = function () {
      dct();
      dq();
      $("#pos-h").innerHTML = hosp.length
        ? hosp
            .map(function (h) {
              return (
                '<button type="button" class="pv-h' +
                (S.posH === h.k ? " on" : "") +
                '" data-h="' +
                esc(h.k) +
                '"><b>' +
                esc(h.q) +
                "</b><small>" +
                esc(h.n) +
                "</small></button>"
              );
            })
            .join("")
        : '<div class="empty">Nenhum hóspede na casa agora.</div>';
    };
    var qtd = function (id) {
      var c = S.cart.filter(function (x) {
        return x.produto_id === id;
      })[0];
      return c ? c.qtd : 0;
    };
    var dp = function () {
      var q = ($("#pos-q").value || "").toLowerCase();
      $$("#pos-t button").forEach(function (b) {
        b.classList.toggle("on", !q && b.dataset.t === S._pt);
      });
      $("#pos-p").innerHTML =
        prods
          .filter(function (p) {
            return q ? p.nome.toLowerCase().indexOf(q) >= 0 : p.tipo === S._pt;
          })
          .map(function (p) {
            var n = qtd(p.id);
            return (
              '<button type="button" class="prod' +
              (n ? " tem" : "") +
              '" data-p="' +
              p.id +
              '"><b>' +
              esc(p.nome) +
              "</b><span>" +
              brl(p.preco) +
              "</span>" +
              (n ? '<i class="pq">' + n + '</i><i class="pm" data-m="' + p.id + '" role="button" aria-label="Tirar um">−</i>' : "") +
              "</button>"
            );
          })
          .join("") || '<div class="empty">Nenhum item.</div>';
    };
    var dc = function () {
      var t = 0,
        n = 0;
      S.cart.forEach(function (c) {
        t += c.qtd * c.valor_unit;
        n += c.qtd;
      });
      $("#pos-c").innerHTML = S.cart
        .map(function (c, i) {
          return (
            '<div class="pv-it"><span class="qty"><button data-cm="' +
            i +
            '" aria-label="Menos">−</button><b>' +
            c.qtd +
            '</b><button data-cp="' +
            i +
            '" aria-label="Mais">+</button></span><span class="pv-nm">' +
            esc(c.descricao) +
            "</span><b>" +
            brl(c.qtd * c.valor_unit) +
            "</b></div>"
          );
        })
        .join("");
      $("#pv-n").textContent = n ? n + (n === 1 ? " item" : " itens") + " · " + brl(t) : "Nenhum item";
      $("#pv-t").textContent = !S.posH
        ? "Escolha o quarto no passo 1"
        : n
          ? "Para " + nomeH() + (S.posP ? " · " + S.posP.split(" ")[0] : "") + (S._pvAb ? " · esconder lista" : " · ver lista")
          : "Para " + nomeH() + " · toque nos itens";
      $("#pv-res").classList.toggle("ab", S._pvAb && n > 0);
      $("#pv-res").classList.toggle("vazio", !n);
      $("#pos-ok").disabled = !(n && S.posH);
      $("#pos-ok").textContent = S.posH ? "Lançar para " + nomeH() : "Lançar";
      dp();
    };
    var add = function (p, s) {
      var c = S.cart.filter(function (x) {
        return x.produto_id === p.id;
      })[0];
      if (c) {
        c.qtd += s;
        if (c.qtd <= 0) S.cart.splice(S.cart.indexOf(c), 1);
      } else if (s > 0) S.cart.push({ produto_id: p.id, descricao: p.nome, valor_unit: +p.preco, qtd: 1 });
      dc();
    };
    $("#pos-h").onclick = function (e) {
      var b = e.target.closest("[data-h]");
      if (!b) return;
      S.posH = S.posH === b.dataset.h ? "" : b.dataset.h;
      S.posP = "";
      dh();
      dc();
    };
    $("#pos-t").onclick = function (e) {
      var b = e.target.closest("[data-t]");
      if (b) {
        S._pt = b.dataset.t;
        $("#pos-q").value = "";
        dp();
      }
    };
    $("#pos-q").oninput = dp;
    $("#pos-p").onclick = function (e) {
      var m = e.target.closest("[data-m]"),
        b = e.target.closest("[data-p]");
      if (!b) return;
      var p = prods.filter(function (x) {
        return x.id === +b.dataset.p;
      })[0];
      if (p) add(p, m ? -1 : 1);
    };
    $("#pos-c").onclick = function (e) {
      var b = e.target.closest("[data-cm],[data-cp]");
      if (!b) return;
      var i = +(b.dataset.cm != null ? b.dataset.cm : b.dataset.cp),
        c = S.cart[i];
      c.qtd += b.dataset.cp != null ? 1 : -1;
      if (c.qtd <= 0) S.cart.splice(i, 1);
      dc();
    };
    $("#pv-ver").onclick = function () {
      S._pvAb = !S._pvAb;
      dc();
    };
    $("#pos-x").onclick = function () {
      if (!S.cart.length) return;
      confirma("Limpar o pedido?", "Os itens escolhidos saem do pedido.", "Limpar", "danger").then(function (v) {
        if (v) {
          S.cart = [];
          S._pvAb = false;
          dc();
        }
      });
    };
    $("#pos-av").onclick = function () {
      pergunta(
        "Item fora do cardápio",
        null,
        '<label class="f">Descrição<input name="d" required maxlength="120" placeholder="ex.: Bolo de aniversário"></label><div class="row"><label class="f">Valor R$<input name="v" type="number" min="0" step="0.01" required></label><label class="f">Quantidade<input name="q" type="number" min="1" value="1"></label></div>',
        "Adicionar",
      ).then(function (o) {
        if (o) {
          S.cart.push({ descricao: o.d, valor_unit: +o.v, qtd: +o.q || 1, tipo: "extra" });
          dc();
        }
      });
    };
    $("#pos-ok").onclick = function () {
      if (!S.posH) {
        toast("Escolha o quarto no passo 1", true);
        return;
      }
      if (!S.cart.length) {
        toast("Toque nos itens pedidos", true);
        return;
      }
      var t = 0,
        n = 0;
      S.cart.forEach(function (c) {
        t += c.qtd * c.valor_unit;
        n += c.qtd;
      });
      var h = hosp.filter(function (x) {
        return x.k === S.posH;
      })[0] || { q: "", n: "" };
      confirma(
        "Lançar na conta de " + esc(h.q) + "?",
        n +
          (n === 1 ? " item" : " itens") +
          " · " +
          brl(t) +
          (S.posP ? " · pedido por " + esc(S.posP) : h.n ? " · conta de " + esc(h.n) : "") +
          ".",
        "Lançar",
      ).then(function (v) {
        if (!v) return;
        var x = S.posH.split(":");
        tenta(
          G("lancar", {
            reserva_id: +x[0],
            itens: S.cart.map(function (c) {
              return Object.assign({ quarto_id: +x[1] || null, pessoa: S.posP || "" }, c);
            }),
          }),
          "Lançado na conta de " + h.q + " ✓",
        )
          .then(function () {
            S.cart = [];
            S.posH = "";
            S.posP = "";
            S._pvAb = false;
            dh();
            dc();
            if (podeDR()) carregaCs();
          })
          .catch(function () {});
      });
    };
    G("hospedados")
      .then(function (r) {
        hosp = r.itens.map(function (h) {
          return {
            k: h.reserva_id + ":" + h.quarto_id,
            q: h.quarto,
            n: h.nome,
            a: String(h.acompanhantes || "")
              .split("\n")
              .map(function (x) {
                return x.trim();
              })
              .filter(Boolean),
          };
        });
        if (S.posReserva) {
          var k = hosp.filter(function (h) {
            return +h.k.split(":")[0] === S.posReserva;
          })[0];
          if (k) S.posH = k.k;
          else {
            hosp.push({ k: S.posReserva + ":", q: "Reserva selecionada", n: "" });
            S.posH = S.posReserva + ":";
          }
          S.posReserva = null;
        }
        if (
          S.posH &&
          !hosp.some(function (h) {
            return h.k === S.posH;
          })
        )
          S.posH = "";
        dh();
        dc();
      })
      .catch(function (e) {
        $("#pos-h").innerHTML = '<div class="empty">' + esc(e.message) + "</div>";
      });
    var carregaCs = function () {
      var d = $("#cs-d").value || hojeStr();
      G("consumo", { ini: d, fim: d }).then(function (r) {
        var t = 0;
        $("#cs-l").innerHTML = r.itens.length
          ? r.itens
              .map(function (l) {
                if (!l.cancelado) t += +l.total;
                return (
                  '<div class="pv-lc' +
                  (l.cancelado ? " cx" : "") +
                  '"><span class="tiny muted">' +
                  fdt(l.criado_em).slice(-5) +
                  '</span><div class="m"><b>' +
                  +l.qtd +
                  "× " +
                  esc(l.descricao) +
                  "</b><small>" +
                  esc(l.quarto || "") +
                  " · " +
                  esc(l.pessoa || l.hospede || "") +
                  (l.por ? " · lançado por " + esc(l.por) : "") +
                  "</small></div><b>" +
                  brl(l.total) +
                  "</b>" +
                  (!l.cancelado
                    ? '<button class="btn ghost sm" data-lc="' + l.id + '" aria-label="Cancelar item">×</button>'
                    : '<span style="width:34px"></span>') +
                  "</div>"
                );
              })
              .join("") +
            '<div class="pv-lc tot"><span></span><div class="m"><b>Total do dia</b></div><b>' +
            brl(t) +
            '</b><span style="width:34px"></span></div>'
          : '<div class="empty">Nada lançado neste dia.</div>';
        $$("[data-lc]", $("#cs-l")).forEach(function (b) {
          b.onclick = function () {
            confirma("Cancelar este item?", "Ele sai da conta do hóspede.", "Cancelar item", "danger").then(function (s) {
              if (s)
                tenta(G("lancamento_cancelar", { id: +b.dataset.lc }), "Item cancelado")
                  .then(carregaCs)
                  .catch(function () {});
            });
          };
        });
      });
    };
    if (pode("pagamentos")) {
      $("#cs-d").onchange = carregaCs;
      carregaCs();
    }
    if ($("#ed-prod")) $("#ed-prod").onclick = editaProdutos;
    if ($("#pv-contas"))
      $("#pv-contas").onclick = function () {
        listaContas(hosp);
      };
    dh();
    dc();
  };
  function listaContas(hosp) {
    var rs = {};
    hosp.forEach(function (h) {
      var id = h.k.split(":")[0];
      if (!id) return;
      (rs[id] = rs[id] || { id: +id, q: [], n: h.n }).q.push(h.q);
    });
    var l = Object.keys(rs).map(function (k) {
      return rs[k];
    });
    modal(
      '<h3>Contas dos hóspedes</h3><p class="muted tiny" style="margin:0 0 10px">Toque para ver o consumo e registrar um pagamento.</p><div class="pv-cl">' +
        (l.length
          ? l
              .map(function (r) {
                return (
                  '<button type="button" class="pv-lc pv-ct" data-ct="' +
                  r.id +
                  '"><span></span><div class="m"><b>' +
                  esc(r.q.join(", ")) +
                  "</b><small>" +
                  esc(r.n) +
                  '</small></div><span class="pv-ab">' +
                  ic("r", 16) +
                  "</span></button>"
                );
              })
              .join("")
          : '<div class="empty">Nenhum hóspede na casa agora.</div>') +
        '</div><div class="acts"><button class="btn sec" id="m-n">Fechar</button></div>',
    );
    $("#m-n").onclick = fechaModal;
    $$("[data-ct]", $("#modal")).forEach(function (b) {
      b.onclick = function () {
        var r = rs[b.dataset.ct];
        contaHospede(r.id, r.q.join(", "));
      };
    });
  }
  function contaHospede(id, nm) {
    modal("<h3>Conta · " + esc(nm) + '</h3><div class="empty">Carregando…</div>');
    G("reserva_get", { id: id })
      .then(function (d) {
        var r = d.reserva,
          ls = d.lancamentos || [],
          cons = 0;
        ls.forEach(function (l) {
          if (!l.cancelado) cons += +l.total;
        });
        var tot = r.total_hospedagem + r.consumo,
          saldo = Math.round((tot - r.pago) * 100) / 100;
        var pgs = (d.pagamentos || []).filter(function (p) {
          return p.tipo === "extra";
        });
        $("#modal").innerHTML =
          "<h3>Conta · " +
          esc(nm) +
          '</h3><p class="muted" style="margin:0 0 10px">' +
          esc((r.hospede && r.hospede.nome) || "") +
          " · #" +
          esc(r.codigo) +
          "</p>" +
          '<div class="pv-cl">' +
          (ls.length
            ? ls
                .map(function (l) {
                  return (
                    '<div class="pv-lc' +
                    (l.cancelado ? " cx" : "") +
                    '"><span class="tiny muted">' +
                    fdt(l.criado_em) +
                    '</span><div class="m"><b>' +
                    +l.qtd +
                    "× " +
                    esc(l.descricao) +
                    "</b><small>" +
                    esc([l.quarto, l.pessoa ? "pedido por " + l.pessoa : ""].filter(Boolean).join(" · ")) +
                    "</small></div><b>" +
                    brl(l.total) +
                    "</b></div>"
                  );
                })
                .join("")
            : '<div class="empty">Nada lançado nesta conta ainda.</div>') +
          "</div>" +
          '<div class="sum pv-sum"><span>Consumo</span><span>' +
          brl(cons) +
          "</span><span>Hospedagem</span><span>" +
          brl(r.total_hospedagem) +
          '</span><span>Já pago</span><span style="color:var(--ok);font-weight:700">' +
          brl(r.pago) +
          '</span><span class="t">' +
          (saldo < -0.009 ? "A devolver" : "Falta pagar") +
          '</span><span class="t" style="color:' +
          (saldo > 0.009 ? "var(--err)" : "var(--ok)") +
          '">' +
          brl(Math.abs(saldo)) +
          "</span></div>" +
          (pgs.length
            ? '<p class="tiny muted" style="margin:8px 0 0">Pagamentos de consumo: ' +
              pgs
                .map(function (p) {
                  return fd(p.data) + " " + brl(p.valor) + " (" + esc(p.forma) + ")";
                })
                .join(" · ") +
              "</p>"
            : "") +
          '<div class="acts"><button class="btn sec" id="m-n">Fechar</button><button class="btn sec" id="pv-abr">Abrir reserva</button>' +
          (saldo > 0.009 ? '<button class="btn agua" id="pv-pg">Registrar pagamento</button>' : "") +
          "</div>";
        $("#m-n").onclick = fechaModal;
        $("#pv-abr").onclick = function () {
          fechaModal();
          abreReserva(id);
        };
        if ($("#pv-pg"))
          $("#pv-pg").onclick = function () {
            var sug = Math.min(saldo, Math.round(cons * 100) / 100) || saldo;
            modal(
              "<h3>Registrar pagamento · " +
                esc(nm) +
                '</h3><p class="muted tiny" style="margin:0 0 10px">Consumo ' +
                brl(cons) +
                " · falta pagar " +
                brl(saldo) +
                ' no total da conta.</p><form id="pg-f" class="grid" style="gap:10px"><div class="seg" id="pg-o"><button type="button" class="on" data-v="' +
                sug +
                '">Só o consumo</button><button type="button" data-v="' +
                saldo +
                '">Conta toda</button></div><div class="row"><label class="f">Valor (R$)<input name="valor" type="number" step="0.01" min="0.01" required value="' +
                sug +
                '"></label><label class="f">Forma<select name="forma"><option value="pix">PIX</option><option value="cartao">Cartão</option><option value="dinheiro">Dinheiro</option><option value="transferencia">Transferência</option><option value="outro">Outro</option></select></label></div><label class="f">Observação<input name="obs" maxlength="300" placeholder="opcional"></label><div class="acts"><button type="button" class="btn sec" id="pg-x">Voltar</button><button class="btn agua">Registrar</button></div></form>',
            );
            $$("#pg-o button").forEach(function (b) {
              b.onclick = function () {
                $$("#pg-o button").forEach(function (x) {
                  x.classList.toggle("on", x === b);
                });
                $("#pg-f").valor.value = b.dataset.v;
              };
            });
            $("#pg-x").onclick = function () {
              contaHospede(id, nm);
            };
            $("#pg-f").onsubmit = function (e) {
              e.preventDefault();
              var f = this,
                v = +f.valor.value;
              if (!(v > 0)) return;
              var tipo = v >= saldo - 0.009 ? "saldo" : "extra";
              tenta(
                G("pagamento_add", {
                  reserva_id: id,
                  tipo: tipo,
                  valor: v,
                  forma: f.forma.value,
                  data: hojeStr(),
                  obs: f.obs.value || "Pagamento no bar",
                }),
                "Pagamento registrado ✓",
              )
                .then(function () {
                  contaHospede(id, nm);
                })
                .catch(function () {});
            };
          };
      })
      .catch(function (e) {
        $("#modal").innerHTML =
          "<h3>Conta</h3><p>" + esc(e.message) + '</p><div class="acts"><button class="btn sec" id="m-n">Fechar</button></div>';
        $("#m-n").onclick = fechaModal;
      });
  }
  function editaProdutos() {
    var ps = S.boot.produtos.slice();
    var tipos = { bar: "Bar", restaurante: "Restaurante", produto: "Produto", servico: "Serviço" };
    var linhas = function () {
      return (
        '<p class="muted tiny" style="margin:0">Itens marcados com “No cardápio do site” aparecem no cardápio digital (bar e restaurante).</p>' +
        ps
          .map(function (p, i) {
            return (
              '<div class="card" style="padding:12px" data-pi="' +
              i +
              '"><div class="row"><label class="f" style="flex:2 1 180px">Nome<input data-k="nome" value="' +
              esc(p.nome) +
              '"></label><label class="f">Preço R$<input type="number" step="0.01" min="0" data-k="preco" value="' +
              p.preco +
              '"></label></div><div class="row" style="margin-top:8px"><label class="f">Tipo<select data-k="tipo">' +
              Object.keys(tipos)
                .map(function (t) {
                  return '<option value="' + t + '" ' + (p.tipo === t ? "selected" : "") + ">" + tipos[t] + "</option>";
                })
                .join("") +
              '</select></label><label class="f">Seção do cardápio<input data-k="grupo" value="' +
              esc(p.grupo || "") +
              '"></label></div><label class="f" style="margin-top:8px">Descrição<input data-k="descricao" value="' +
              esc(p.descricao || "") +
              '"></label><div style="display:flex;gap:16px;margin-top:8px;align-items:center"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-k="no_cardapio" ' +
              (p.no_cardapio ? "checked" : "") +
              '>No cardápio do site</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-k="ativo" ' +
              (p.ativo !== false ? "checked" : "") +
              '>Ativo</label><span style="flex:1"></span><button class="btn sm" data-sv="' +
              i +
              '">Salvar</button></div></div>'
            );
          })
          .join("")
      );
    };
    abre(
      "Cardápio e preços",
      '<button class="btn agua" id="np">+ Novo item</button><div id="pl" class="grid" style="gap:10px">' + linhas() + "</div>",
    );
    var pl = $("#pl");
    pl.addEventListener("input", function (e) {
      var k = e.target.dataset.k;
      if (!k) return;
      var i = +e.target.closest("[data-pi]").dataset.pi;
      ps[i][k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    });
    pl.addEventListener("change", function (e) {
      var k = e.target.dataset.k;
      if (!k) return;
      var i = +e.target.closest("[data-pi]").dataset.pi;
      ps[i][k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    });
    pl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sv]");
      if (!b) return;
      var p = ps[+b.dataset.sv];
      tenta(G("produto_salvar", p), "Salvo ✓")
        .then(function () {
          return G("boot");
        })
        .then(function (x) {
          S.boot = x;
          ps = S.boot.produtos.slice();
        });
    });
    $("#np").onclick = function () {
      ps.unshift({
        tipo: "bar",
        grupo: "",
        nome: "",
        descricao: "",
        preco: 0,
        no_cardapio: true,
        ativo: true,
        ordem: 0,
      });
      pl.innerHTML = linhas();
    };
  }

  /* =================== TAREFAS =================== */
  function tarefaHtml(t) {
    return (
      '<div class="task ' +
      (t.status === "feita" ? "done " : "") +
      (t.prioridade === "alta" ? "alta" : "") +
      '"><button class="ck" data-tk="' +
      t.id +
      '" data-s="' +
      (t.status === "feita" ? "aberta" : "feita") +
      '" aria-label="Marcar como feita">' +
      (t.status === "feita" ? ic("check", 16) : "") +
      '</button><div class="m"><b>' +
      esc(t.titulo) +
      (t.status === "andamento" ? ' <span class="tag st-hospedada">em andamento</span>' : "") +
      '</b><div class="tiny muted">' +
      (t.quarto ? esc(t.quarto) + " · " : "") +
      (t.prazo < hojeStr() && t.status !== "feita"
        ? '<span style="color:var(--err);font-weight:700">atrasada (' + fd(t.prazo) + ")</span>"
        : t.prazo === hojeStr()
          ? "hoje"
          : fd(t.prazo, { weekday: "short", day: "2-digit", month: "2-digit" })) +
      (t.responsavel ? " · " + esc(t.responsavel) : " · qualquer pessoa") +
      (t.feita_em ? " · feita " + fdt(t.feita_em) + (t.feita_por_nome ? " por " + esc(t.feita_por_nome) : "") : "") +
      "</div>" +
      (t.descricao ? '<div class="tiny" style="margin-top:4px">' + esc(t.descricao) + "</div>" : "") +
      "</div>" +
      (pode("tarefas_gerir") && t.status !== "feita" ? '<button class="btn ghost sm" data-te="' + t.id + '">Editar</button>' : "") +
      "</div>"
    );
  }
  function ligaTarefas(depois, lista) {
    $$("[data-tk]").forEach(function (b) {
      b.onclick = function () {
        tenta(G("tarefa_status", { id: +b.dataset.tk, status: b.dataset.s }), b.dataset.s === "feita" ? "Feito! ✓" : "Reaberta").then(
          function () {
            depois();
          },
        );
      };
    });
    $$("[data-te]").forEach(function (b) {
      b.onclick = function () {
        formTarefa(
          (lista || []).filter(function (t) {
            return t.id === +b.dataset.te;
          })[0] || { id: +b.dataset.te },
          depois,
        );
      };
    });
  }
  /* Limpeza e café: links para a equipe (sem login), sempre com as diárias do sistema */
  var CAMAS = ["Casal", "Solteiro", "Casal + solteiro", "Casal + 2 solteiros", "2 solteiros", "3 solteiros", "Casal + berço"];
  /* =================== SUÍTES (governança ao vivo) =================== */
  // mapa das suítes (fica na tela Limpeza e café); box = onde desenhar
  function mapaSuites(box) {
    S._stF = S._stF || "todas";
    box.innerHTML = '<div id="st-g"><div class="card empty">Carregando…</div></div>';
    var hhmm = function (iso) {
      if (!iso) return "";
      var d = new Date(iso);
      return isNaN(d) ? "" : d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    };
    var ORD = { manutencao: 2, suja: 1, limpando: 0, limpa: 3 };
    var urg = function (q) {
      // o que precisa de atenção primeiro: chega hoje e não está limpa, depois em limpeza, para limpar, manutenção, prontas
      return (q.chega && q.limpeza !== "limpa" ? -10 : 0) + ORD[q.limpeza] * 2 + (q.agora ? 1 : 0);
    };
    var ini = function (n) {
      var p = String(n || "")
        .trim()
        .split(/\s+/);
      return ((p[0] || "")[0] || "") + ((p[1] || "")[0] || "");
    };
    function pinta(r) {
      if (!document.body.contains(box)) return;
      var qs = r.quartos,
        tot = qs.length,
        n = { limpa: 0, limpando: 0, suja: 0, manutencao: 0 };
      qs.forEach(function (q) {
        n[q.limpeza] = (n[q.limpeza] || 0) + 1;
      });
      var pct = tot ? Math.round((n.limpa / tot) * 100) : 0;
      // faixa do topo: quanto da pousada está pronta, em uma barra só
      var seg = [
        ["limpa", "Limpas"],
        ["limpando", "Em limpeza"],
        ["suja", "Para limpar"],
        ["manutencao", "Manutenção"],
      ];
      var h =
        '<section class="gv-top"><div class="gv-k"><b>' +
        n.limpa +
        "<em> de " +
        tot +
        "</em></b><span>suítes prontas</span></div>" +
        '<div class="gv-bar">' +
        seg
          .map(function (x) {
            return n[x[0]] ? '<i class="gv-' + x[0] + '" style="flex:' + n[x[0]] + '" data-tip="' + x[1] + ": " + n[x[0]] + '"></i>' : "";
          })
          .join("") +
        '</div><div class="gv-lg">' +
        seg
          .map(function (x) {
            return (
              '<button data-sf="' +
              x[0] +
              '" class="' +
              (S._stF === x[0] ? "on" : "") +
              '"><i class="gv-' +
              x[0] +
              '"></i>' +
              x[1] +
              " <b>" +
              n[x[0]] +
              "</b></button>"
            );
          })
          .join("") +
        (S._stF !== "todas" ? '<button data-sf="todas" class="gv-tds">Ver todas</button>' : "") +
        "</div></section>";
      // uma raia por camareira, com as suítes dela na ordem de urgência
      var raias = {},
        nomes = [];
      qs.forEach(function (q) {
        var k = (q.responsavel = q.responsavel || (S._eqResp || {})[q.id] || "");
        if (!raias[k]) {
          raias[k] = [];
          nomes.push(k);
        }
        raias[k].push(q);
      });
      nomes.sort(function (a, b) {
        return (a === "") - (b === "") || a.localeCompare(b);
      });
      // cada suíte vira uma "plaquinha de chave" pendurada no quadro da camareira
      var curta = function (q) {
        var oc = q.agora;
        if (q.bloq) return ["bl", "Bloqueada"];
        if (q.chega) return ["ch", "Chega hoje · " + (q.chega.adultos + q.chega.criancas) + "p"];
        if (oc && q.sai && q.sai.reserva_id === oc.reserva_id) return ["sa", "Sai hoje"];
        if (oc) return ["oc", "Hospedado"];
        if (q.sai) return ["sa", "Saiu hoje"];
        return ["vg", "Livre"];
      };
      var chave = function (q, peq) {
        var c = curta(q),
          alerta = q.chega && q.limpeza !== "limpa";
        var dica =
          q.nome +
          " · " +
          (LZ[q.limpeza] || LZ.limpa)[0] +
          (q.chega ? " · chega " + q.chega.hospede : q.agora ? " · " + q.agora.hospede + " até " + fd(q.agora.checkout) : "") +
          (q.limpeza_obs ? " · recado: " + q.limpeza_obs : "") +
          (q.limpeza_em ? " · " + (q.limpeza_por ? q.limpeza_por + " " : "") + hhmm(q.limpeza_em) : "");
        return (
          '<button class="gq gq-' +
          q.limpeza +
          (peq ? " peq" : "") +
          (alerta ? " alerta" : "") +
          '" data-sq="' +
          q.id +
          '" data-tip="' +
          esc(dica) +
          '"><span class="gq-s"><i></i>' +
          (peq ? "" : (LZ[q.limpeza] || LZ.limpa)[0]) +
          '</span><b class="gq-n">' +
          esc(qCurto(q.nome)) +
          "</b>" +
          (peq
            ? ""
            : '<span class="gq-o' +
              (alerta ? " urg" : "") +
              '">' +
              esc(c[1]) +
              "</span>" +
              (q.limpeza_obs ? '<span class="gq-r">' + esc(q.limpeza_obs) + "</span>" : "")) +
          "</button>"
        );
      };
      // ===== as camareiras lado a lado: cada coluna com as suítes dela =====
      var cel = function (q) {
        var c = curta(q),
          alerta = q.chega && q.limpeza !== "limpa",
          dim = S._stF !== "todas" && q.limpeza !== S._stF;
        var dica =
          q.nome +
          " · " +
          q.categoria +
          (q.agora ? " · " + q.agora.hospede + " até " + fd(q.agora.checkout) : "") +
          (q.limpeza_em ? " · " + (q.limpeza_por ? q.limpeza_por + " " : "") + hhmm(q.limpeza_em) : "");
        return (
          '<button class="cx cx-' +
          q.limpeza +
          (alerta ? " alerta" : "") +
          (dim ? " dim" : "") +
          '" data-sq="' +
          q.id +
          '" data-tip="' +
          esc(dica) +
          '"><b class="cx-n">' +
          esc(qCurto(q.nome)) +
          '</b><span class="cx-s"><i></i>' +
          (LZ[q.limpeza] || LZ.limpa)[0] +
          '</span><span class="cx-o' +
          (alerta ? " urg" : "") +
          '">' +
          esc(c[1]) +
          "</span>" +
          (q.limpeza_obs ? '<span class="cx-r">' + esc(q.limpeza_obs) + "</span>" : "") +
          "</button>"
        );
      };
      // tarefa de cada suíte, como a camareira entende
      var tarefa = function (q) {
        var oc = q.agora;
        if (q.limpeza === "manutencao") return "Manutenção";
        if (q.chega && q.sai) return "Saída e entrada · chega " + (q.chega.adultos + q.chega.criancas) + "p";
        if (q.chega) return "Entrada hoje · " + (q.chega.adultos + q.chega.criancas) + "p";
        if (q.sai && !(oc && oc.reserva_id !== q.sai.reserva_id)) return "Saída · limpeza completa";
        if (oc) return "Arrumação · hóspede na suíte";
        if (q.bloq) return "Bloqueada";
        return "Revisar suíte vazia";
      };
      var ocup = function (q) {
        if (q.bloq) return "bl";
        if (q.chega) return "ch";
        if (q.agora) return "oc";
        return "vg";
      };
      var linha = function (q) {
        var alerta = q.chega && q.limpeza !== "limpa",
          dim = S._stF !== "todas" && q.limpeza !== S._stF,
          quando = q.limpeza === "limpando" && q.limpeza_em ? " desde " + hhmm(q.limpeza_em) : "";
        return (
          '<button class="tb-r tb-' +
          q.limpeza +
          (alerta ? " alerta" : "") +
          (dim ? " dim" : "") +
          '" data-sq="' +
          q.id +
          '"><b class="tb-n">' +
          esc(qCurto(q.nome)) +
          '</b><span class="tb-m"><span class="tb-t">' +
          esc(tarefa(q)) +
          "</span>" +
          (q.limpeza_obs ? '<span class="tb-rec">' + esc(q.limpeza_obs) + "</span>" : "") +
          '</span><span class="tb-st"><i></i>' +
          (LZ[q.limpeza] || LZ.limpa)[0] +
          quando +
          "</span></button>"
        );
      };
      var chip = function (q) {
        var dim = S._stF !== "todas" && q.limpeza !== S._stF;
        return (
          '<button class="tb-c' +
          (dim ? " dim" : "") +
          '" data-sq="' +
          q.id +
          '" data-tip="' +
          esc(q.nome + " · " + curta(q)[1] + (q.limpeza_em ? " · limpa " + hhmm(q.limpeza_em) : "")) +
          '"><i class="oc-' +
          ocup(q) +
          '"></i>' +
          esc(qCurto(q.nome)) +
          "</button>"
        );
      };
      h +=
        '<div class="tb-cols">' +
        nomes
          .map(function (k) {
            var todos = raias[k].slice(),
              fazer = todos
                .filter(function (q) {
                  return q.limpeza !== "limpa";
                })
                .sort(function (a, b) {
                  return urg(a) - urg(b) || a.ordem - b.ordem;
                }),
              prontas = todos
                .filter(function (q) {
                  return q.limpeza === "limpa";
                })
                .sort(function (a, b) {
                  return a.ordem - b.ordem;
                }),
              p = todos.length ? Math.round((prontas.length / todos.length) * 100) : 0;
            return (
              '<section class="tb-col' +
              (k ? "" : " sem") +
              '"><header><span class="tb-av">' +
              (k ? esc(ini(k).toUpperCase()) : "?") +
              '</span><div class="tb-hn"><b>' +
              (k ? esc(k) : "Sem responsável") +
              "</b><small>" +
              (fazer.length ? fazer.length + (fazer.length === 1 ? " suíte a fazer" : " suítes a fazer") : "tudo pronto") +
              " · " +
              prontas.length +
              " de " +
              todos.length +
              ' prontas</small></div><span class="tb-pc">' +
              p +
              '<em>%</em></span><span class="tb-pb"><i style="width:' +
              p +
              '%"></i></span></header>' +
              '<div class="tb-sec"><h4>A fazer</h4>' +
              (fazer.length ? fazer.map(linha).join("") : '<p class="tb-ok">Nenhuma suíte pendente.</p>') +
              "</div>" +
              (prontas.length
                ? '<div class="tb-sec"><h4>Prontas</h4><div class="tb-cs">' + prontas.map(chip).join("") + "</div></div>"
                : "") +
              "</section>"
            );
          })
          .join("") +
        '</div><div class="tb-lg"><span><i class="oc-oc"></i>hospedado</span><span><i class="oc-ch"></i>chega hoje</span><span><i class="oc-vg"></i>livre</span><span><i class="oc-bl"></i>bloqueada</span></div>';
      $("#st-g", box).innerHTML = h;
      if ($("#st-at")) $("#st-at").textContent = "Atualiza sozinho · " + hhmm(new Date().toISOString());
      $$("[data-sf]", box).forEach(function (b) {
        b.onclick = function () {
          S._stF = S._stF === b.dataset.sf ? "todas" : b.dataset.sf;
          pinta(r);
        };
      });
      $$("[data-gvp]", box).forEach(function (b) {
        b.onclick = function () {
          S._gvP = S._gvP === b.dataset.gvp ? "" : b.dataset.gvp;
          pinta(r);
        };
      });
      $$("[data-sq]", box).forEach(function (b) {
        b.onclick = function () {
          var q = qs.filter(function (x) {
            return x.id === +b.dataset.sq;
          })[0];
          if (q) acoes(q);
        };
      });
      void pct;
    }
    function acoes(q) {
      var res = q.agora || q.chega || q.sai;
      modal(
        "<h3>" +
          esc(q.nome) +
          '</h3><p class="muted" style="margin:-6px 0 12px">' +
          esc(q.categoria) +
          (q.responsavel ? " · limpeza: " + esc(q.responsavel) : "") +
          '</p><div class="st-ac">' +
          ["suja", "limpando", "limpa", "manutencao"]
            .map(function (k) {
              return (
                '<button class="st-b lz-' + k + (q.limpeza === k ? " on" : "") + '" data-lzk="' + k + '"><i></i>' + LZ[k][0] + "</button>"
              );
            })
            .join("") +
          "</div>" +
          '<p class="st-dica">Escreva o recado (se tiver) e toque na situação para salvar.</p><label class="f st-rec">Recado para a camareira <small>aparece no link dela · some quando a suíte fica limpa</small><textarea id="st-mi" rows="2" maxlength="200" placeholder="Ex.: hóspede derramou vinho no tapete, trocar a capa do sofá">' +
          esc(q.limpeza !== "limpa" ? q.limpeza_obs || "" : "") +
          "</textarea></label>" +
          '<div class="acts" style="margin-top:14px">' +
          (res && res.reserva_id ? '<button class="btn sec" id="st-rs">Abrir reserva de ' + esc(res.hospede) + "</button>" : "") +
          '<span class="sp"></span><button class="btn ghost" id="st-x">Fechar</button></div>',
      );
      var salva = function (k, obs) {
        tenta(G0("quarto_limpeza", { id: q.id, status: k, obs: obs || "" }), LZ[k][0] + " ✓").then(function () {
          fechaModal();
          carrega();
        });
      };
      $$("#modal [data-lzk]").forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.lzk,
            ob = $("#st-mi").value.trim();
          if (k === "manutencao" && ob.length < 3) {
            toast("Conte no recado o que precisa de manutenção.", true);
            $("#st-mi").focus();
            return;
          }
          salva(k, k === "limpa" ? "" : ob);
        };
      });
      $("#st-x").onclick = fechaModal;
      if ($("#st-rs"))
        $("#st-rs").onclick = function () {
          fechaModal();
          abreReserva(res.reserva_id);
        };
    }
    function carrega() {
      return G0("suites_painel", {})
        .then(pinta)
        .catch(function (e) {
          if ($("#st-g")) $("#st-g").innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
        });
    }
    mapaSuites._carrega = carrega;
    carrega();
    // atualiza sozinho enquanto a tela estiver aberta (as camareiras marcam pelo link delas)
    clearInterval(mapaSuites._t);
    mapaSuites._t = setInterval(function () {
      if (!document.body.contains(box)) return clearInterval(mapaSuites._t);
      if (!document.hidden && !$("#modal").classList.contains("on")) carrega();
    }, 20000);
  }
  VIEWS.equipe = function () {
    V.innerHTML =
      topo(
        "Limpeza e café",
        '<span class="st-at" id="st-at"></span><span class="eq-acs"><button class="btn sec" id="eq-lkb" aria-expanded="false">' +
          ic("wa", 15) +
          'Links da equipe</button><div class="eq-lk-pop" id="eq-lk" hidden></div></span><button class="btn sec" id="eq-ajb">' +
          ic("ajustes", 15) +
          "Ajustar equipe</button>",
      ) +
      '<div id="st-box"></div>' +
      '<div class="eq-aj' +
      (S._eqAj ? " on" : "") +
      '" id="eq-aj"><div class="eq-aj-p" role="dialog" aria-label="Ajustar equipe"><header><div><h3>Ajustar equipe</h3><p>Transferências, quem limpa cada suíte e camas das próximas chegadas.</p></div><button class="btn sec sm" id="eq-ajx">Fechar</button></header><div id="eq"><div class="empty">Carregando…</div></div></div></div>';
    mapaSuites($("#st-box"));
    var abreAj = function (v) {
      S._eqAj = v;
      $("#eq-aj").classList.toggle("on", v);
    };
    $("#eq-ajb").onclick = function () {
      abreAj(true);
    };
    $("#eq-ajx").onclick = function () {
      abreAj(false);
    };
    $("#eq-aj").onclick = function (ev) {
      if (ev.target === this) abreAj(false);
    };
    $("#eq-lkb").onclick = function (ev) {
      ev.stopPropagation();
      var p = $("#eq-lk");
      p.hidden = !p.hidden;
      this.setAttribute("aria-expanded", String(!p.hidden));
    };
    document.addEventListener("click", function fx(ev) {
      var p = $("#eq-lk");
      if (!p) return document.removeEventListener("click", fx);
      if (!p.hidden && !ev.target.closest(".eq-acs")) p.hidden = true;
    });
    var ini = hojeStr();
    G("equipe_info", { ini: add(ini, -1), fim: add(ini, 45) })
      .then(function (r) {
        var qs = S.boot.quartos.filter(function (q) {
            return q.ativo !== false;
          }),
          num = function (q) {
            var m = String(q.nome).match(/\d+/);
            return m ? +m[0] : null;
          },
          chale = function (q) {
            return /chal/i.test(q.nome);
          };
        var eq =
          r.equipes && r.equipes.length
            ? r.equipes
            : [
                { nome: "Marília", n: [5, 6, 7, 8, 9, 11] },
                { nome: "Jeizy", n: [1, 2, 3, 4, 10, 12] },
              ].map(function (e) {
                return {
                  nome: e.nome,
                  quartos: qs
                    .filter(function (q) {
                      return e.n.indexOf(num(q)) >= 0 || chale(q);
                    })
                    .map(function (q) {
                      return q.id;
                    }),
                };
              });
        var base = location.origin + "/equipe.html?t=" + encodeURIComponent(r.token);
        var link = function (v, p) {
          // link pessoal (só as suítes daquela pessoa); sem token próprio ainda, cai no link geral
          if (p != null && eq[p] && eq[p].token) return location.origin + "/equipe.html?t=" + encodeURIComponent(eq[p].token) + "&v=" + v;
          return base + "&v=" + v + (p != null ? "&p=" + p : "");
        };
        var tr = r.transf || [];
        // quem limpa cada suíte hoje (para o mapa)
        var hjr = hojeStr(),
          rp = {};
        eq.forEach(function (e) {
          e.quartos.forEach(function (id) {
            rp[id] = e.nome;
          });
        });
        tr.forEach(function (t) {
          if (t.ini <= hjr && t.fim >= hjr) rp[t.quarto_id] = t.para;
        });
        S._eqResp = rp;
        if (mapaSuites._carrega) mapaSuites._carrega();
        var tem = {};
        eq.forEach(function (e) {
          e.quartos.forEach(function (id) {
            tem[id] = 1;
          });
        });
        var sem = qs.filter(function (q) {
          return !tem[q.id];
        });
        var lk = function (rot, sub, u, n) {
          return (
            '<span class="eq-k"><b>' +
            esc(rot) +
            "</b>" +
            (sub ? "<small>" + sub + "</small>" : "") +
            '<button class="eq-kb" title="Enviar pelo WhatsApp" data-wa="' +
            esc(u) +
            '" data-n="' +
            esc(n) +
            '">' +
            ic("wa", 13) +
            '</button><button class="eq-kb" title="Copiar link" data-cp="' +
            esc(u) +
            '">Copiar</button><a class="eq-kb" title="Abrir" target="_blank" rel="noopener" href="' +
            esc(u) +
            '">Abrir</a></span>'
          );
        };
        $("#eq-lk").innerHTML =
          '<p class="eq-kt">Cada camareira vê só as suítes dela, já com as transferências do dia. A cozinha vê quem toma café.</p>' +
          eq
            .map(function (e, i) {
              return lk(e.nome, e.quartos.length + " suítes", link("suites", i), e.nome);
            })
            .join("") +
          lk("Cozinha", "café", link("cafe"), "cozinha");
        var h = "";
        if (sem.length)
          $("#st-box").insertAdjacentHTML(
            "beforebegin",
            '<div class="eq-sem">' +
              sem.length +
              (sem.length > 1 ? " suítes estão" : " suíte está") +
              ' sem camareira. <button class="btn sm sec" onclick="document.getElementById(\'eq-ajb\').click()">Definir</button></div>',
          );
        if (sem.length)
          h +=
            '<div class="card" style="border-left:4px solid var(--warn,#E0A100)"><b>Suítes sem responsável pela limpeza:</b> ' +
            sem
              .map(function (q) {
                return esc(q.nome);
              })
              .join(", ") +
            ". Defina abaixo quem cuida delas.</div>";
        var nomesEq = eq.map(function (e) {
          return e.nome;
        });
        h +=
          '<div class="card eq-tr"><h3>Transferir limpeza</h3><p class="tiny muted" style="margin:-4px 0 10px">Folga, atestado ou troca: passe uma ou mais suítes para outra pessoa por alguns dias. O link de cada uma já mostra a mudança.</p>' +
          '<form id="eq-tf" class="eq-tf"><label class="f">Suíte<select name="quarto" required><option value="">Escolha…</option>' +
          qs
            .map(function (q) {
              var dona = eq.filter(function (e) {
                return e.quartos.indexOf(q.id) >= 0;
              })[0];
              return '<option value="' + q.id + '">' + esc(q.nome) + (dona ? " · " + esc(dona.nome) : "") + "</option>";
            })
            .join("") +
          '</select></label><label class="f">Passar para<select name="para" required>' +
          nomesEq
            .map(function (n) {
              return "<option>" + esc(n) + "</option>";
            })
            .join("") +
          '</select></label><label class="f">De<input type="date" name="ini" required value="' +
          ini +
          '"></label><label class="f">Até<input type="date" name="fim" required value="' +
          ini +
          '"></label><button class="btn agua">Transferir</button></form>' +
          (tr.length
            ? '<div class="list" style="margin-top:12px">' +
              tr
                .map(function (t) {
                  return (
                    '<div class="li"><div><b>' +
                    esc(nomeQuarto(t.quarto_id)) +
                    " → " +
                    esc(t.para) +
                    '</b><div class="tiny muted">' +
                    (t.ini === t.fim ? fd(t.ini) : fd(t.ini) + " a " + fd(t.fim)) +
                    '</div></div><button class="btn sm ghost" data-trd="' +
                    esc(JSON.stringify(t)) +
                    '">Desfazer</button></div>'
                  );
                })
                .join("") +
              "</div>"
            : "") +
          "</div>";
        h +=
          '<div class="card"><h3>Quem limpa cada suíte</h3><div class="eq-tab"><table><thead><tr><th>Suíte</th>' +
          eq
            .map(function (e, i) {
              return (
                '<th><input class="eq-n" data-i="' + i + '" value="' + esc(e.nome) + '" maxlength="40" aria-label="Nome da camareira"></th>'
              );
            })
            .join("") +
          "</tr></thead><tbody>" +
          qs
            .map(function (q) {
              return (
                "<tr><td>" +
                esc(q.nome) +
                "</td>" +
                eq
                  .map(function (e, i) {
                    return (
                      '<td><input type="checkbox" data-q="' +
                      q.id +
                      '" data-i="' +
                      i +
                      '"' +
                      (e.quartos.indexOf(q.id) >= 0 ? " checked" : "") +
                      ' aria-label="' +
                      esc(e.nome + " · " + q.nome) +
                      '"></td>'
                    );
                  })
                  .join("") +
                "</tr>"
              );
            })
            .join("") +
          '</tbody></table></div><div class="acts" style="justify-content:space-between;flex-wrap:wrap"><span><button class="btn sm ghost" id="eq-add">+ Pessoa</button> <button class="btn sm ghost" id="eq-tk">Trocar os links</button></span><button class="btn agua" id="eq-s">Salvar divisão</button></div></div>';
        var its = r.itens.filter(function (o) {
          return o.checkout > ini;
        });
        h +=
          '<div class="card"><h3>Configuração das camas</h3><p class="tiny muted" style="margin:-4px 0 10px">Aparece no cronograma da limpeza. Próximas chegadas e quem está hospedado.</p>' +
          (its.length
            ? '<div class="list">' +
              its
                .map(function (o) {
                  return (
                    '<div class="li eq-c"><div><b>' +
                    esc(o.hospede) +
                    '</b><div class="tiny muted">' +
                    esc(nomeQuarto(o.quarto_id)) +
                    " · " +
                    fd(o.checkin) +
                    " a " +
                    fd(o.checkout) +
                    " · " +
                    (o.adultos + o.criancas) +
                    " pessoa" +
                    (o.adultos + o.criancas > 1 ? "s" : "") +
                    '</div></div><select data-cm="' +
                    o.id +
                    '"><option value="">' +
                    (o.adultos + o.criancas <= 2 ? "Casal (padrão)" : "Escolha") +
                    "</option>" +
                    CAMAS.map(function (c) {
                      return "<option" + (o.camas === c ? " selected" : "") + ">" + c + "</option>";
                    }).join("") +
                    "</select></div>"
                  );
                })
                .join("") +
              "</div>"
            : '<div class="empty">Nenhuma hospedagem nos próximos dias.</div>') +
          "</div>";
        $("#eq").innerHTML = h;
        if ($("#eq-tf"))
          $("#eq-tf").onsubmit = function (ev) {
            ev.preventDefault();
            var f = this;
            if (f.fim.value < f.ini.value) {
              toast("A data final é antes da inicial.", true);
              return;
            }
            tenta(
              G("equipe_transferir", {
                quarto_id: +f.quarto.value,
                para: f.para.value,
                ini: f.ini.value,
                fim: f.fim.value,
              }),
              "Limpeza transferida ✓",
            ).then(VIEWS.equipe);
          };
        $$("[data-trd]").forEach(function (b) {
          b.onclick = function () {
            var t = JSON.parse(b.dataset.trd);
            tenta(G("equipe_transf_del", t), "Transferência desfeita ✓").then(VIEWS.equipe);
          };
        });
        var copia = function (u) {
          var ok = function () {
            toast("Link copiado ✓");
          };
          if (navigator.clipboard)
            navigator.clipboard.writeText(u).then(ok, function () {
              prompt("Copie o link:", u);
            });
          else prompt("Copie o link:", u);
        };
        $$("[data-cp]").forEach(function (b) {
          b.onclick = function () {
            copia(b.dataset.cp);
          };
        });
        $$("[data-wa]").forEach(function (b) {
          b.onclick = function () {
            var n = b.dataset.n,
              txt =
                n === "cozinha"
                  ? "Bom dia! Esta é a lista do café da manhã da Pousada Maré, sempre atualizada com os hóspedes do dia:\n" + b.dataset.wa
                  : "Oi, " +
                    n +
                    "! Este é o seu cronograma de limpeza da Pousada Maré, sempre atualizado com as reservas:\n" +
                    b.dataset.wa;
            window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
          };
        });
        $$("[data-cm]").forEach(function (sl) {
          sl.onchange = function () {
            tenta(G("camas_salvar", { id: +sl.dataset.cm, camas: sl.value }), "Camas salvas ✓");
          };
        });
        var junta = function () {
          return eq.map(function (e, i) {
            var n = $('.eq-n[data-i="' + i + '"]');
            return {
              nome: n ? n.value.trim() : e.nome,
              quartos: $$('input[type=checkbox][data-i="' + i + '"]')
                .filter(function (c) {
                  return c.checked;
                })
                .map(function (c) {
                  return +c.dataset.q;
                }),
            };
          });
        };
        $("#eq-s").onclick = function () {
          tenta(G("equipe_salvar", { equipes: junta() }), "Divisão salva ✓").then(VIEWS.equipe);
        };
        $("#eq-add").onclick = function () {
          eq = junta().concat([{ nome: "Nova pessoa", quartos: [] }]);
          r.equipes = eq;
          G("equipe_salvar", { equipes: eq }).then(VIEWS.equipe);
        };
        $("#eq-tk").onclick = function () {
          confirma("Trocar os links?", "Os links antigos param de funcionar. Depois é só mandar os novos para a equipe.", "Trocar").then(
            function (v) {
              if (!v) return;
              tenta(G("equipe_salvar", { equipes: junta(), novo_link: true }), "Links novos criados ✓").then(VIEWS.equipe);
            },
          );
        };
      })
      .catch(function (e) {
        $("#eq").innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
      });
  };
  VIEWS.tarefas = function () {
    S._tq = S._tq || "quadro";
    S._tcol = S._tcol || "aberta";
    var COLS = [
      ["aberta", "Pendentes"],
      ["andamento", "Em andamento"],
      ["feita", "Concluídas"],
    ];
    V.innerHTML =
      topo(
        "Tarefas da equipe",
        pode("tarefas_gerir") ? '<button class="btn agua" id="nt">' + ic("plus", 16) + "Nova tarefa</button>" : "",
      ) +
      '<div class="seg" id="tsg" style="margin-bottom:14px"><button data-s="quadro">Quadro</button><button data-s="arquivada">Arquivadas</button></div><div id="tl"><div class="empty">Carregando…</div></div>';
    $$("#tsg button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.s === S._tq);
      b.onclick = function () {
        S._tq = b.dataset.s;
        VIEWS.tarefas();
      };
    });
    if ($("#nt"))
      $("#nt").onclick = function () {
        formTarefa({}, VIEWS.tarefas);
      };
    var meta = function (t) {
      var H = hojeStr();
      return (
        (t.quarto ? esc(t.quarto) + " · " : "") +
        (t.status !== "feita" && t.status !== "arquivada" && t.prazo < H
          ? '<span style="color:var(--err);font-weight:700">atrasada (' + fd(t.prazo) + ")</span>"
          : t.prazo === H
            ? "hoje"
            : fd(t.prazo, { weekday: "short", day: "2-digit", month: "2-digit" })) +
        (t.responsavel ? " · " + esc(t.responsavel) : " · qualquer pessoa") +
        (t.feita_em && (t.status === "feita" || t.status === "arquivada")
          ? " · concluída " + fdt(t.feita_em) + (t.feita_por_nome ? " por " + esc(t.feita_por_nome) : "")
          : "")
      );
    };
    var acoes = {
      aberta: [["andamento", "Começar", "agua"]],
      andamento: [
        ["feita", "Concluir", "agua"],
        ["aberta", "Voltar", "ghost"],
      ],
      feita: [
        ["arquivada", "Arquivar", "sec"],
        ["andamento", "Reabrir", "ghost"],
      ],
      arquivada: [["feita", "Desarquivar", "ghost"]],
    };
    var card = function (t) {
      return (
        '<div class="kb-c' +
        (t.prioridade === "alta" ? " alta" : "") +
        '"><b>' +
        esc(t.titulo) +
        '</b><div class="tiny muted">' +
        meta(t) +
        "</div>" +
        (t.descricao ? '<div class="tiny" style="margin-top:4px">' + esc(t.descricao) + "</div>" : "") +
        '<div class="kb-a">' +
        (acoes[t.status] || [])
          .map(function (a) {
            return '<button class="btn sm ' + a[2] + '" data-kb="' + t.id + '" data-to="' + a[0] + '">' + a[1] + "</button>";
          })
          .join("") +
        (pode("tarefas_gerir") && t.status !== "arquivada" ? '<button class="btn sm ghost" data-te="' + t.id + '">Editar</button>' : "") +
        "</div></div>"
      );
    };
    G("tarefas", { status: S._tq }).then(function (r) {
      var it = r.itens;
      if (S._tq === "arquivada") {
        $("#tl").innerHTML = it.length
          ? '<div class="kb-l">' + it.map(card).join("") + "</div>"
          : '<div class="card empty">Nenhuma tarefa arquivada.</div>';
      } else {
        var g = { aberta: [], andamento: [], feita: [] };
        it.forEach(function (t) {
          (g[t.status] || g.aberta).push(t);
        });
        $("#tl").innerHTML =
          '<div class="seg kb-tabs" id="kbt">' +
          COLS.map(function (c) {
            return (
              '<button data-c="' +
              c[0] +
              '" class="' +
              (S._tcol === c[0] ? "on" : "") +
              '">' +
              c[1] +
              ' <span class="tag">' +
              g[c[0]].length +
              "</span></button>"
            );
          }).join("") +
          '</div><div class="kb">' +
          COLS.map(function (c) {
            return (
              '<section class="kb-col' +
              (S._tcol === c[0] ? " on" : "") +
              '" data-col="' +
              c[0] +
              '"><h4>' +
              c[1] +
              ' <span class="tag">' +
              g[c[0]].length +
              "</span>" +
              (c[0] === "feita" && g.feita.length > 1 ? '<button class="btn sm ghost" id="kb-arqall">Arquivar todas</button>' : "") +
              "</h4>" +
              (g[c[0]].map(card).join("") ||
                '<div class="kb-v">' +
                  {
                    aberta: "Nada pendente ",
                    andamento: "Ninguém fazendo nada agora.",
                    feita: "Nada concluído ainda.",
                  }[c[0]] +
                  "</div>") +
              "</section>"
            );
          }).join("") +
          "</div>";
        $("#kbt").onclick = function (e) {
          var b = e.target.closest("[data-c]");
          if (!b) return;
          S._tcol = b.dataset.c;
          $$("#kbt button").forEach(function (x) {
            x.classList.toggle("on", x === b);
          });
          $$(".kb-col").forEach(function (x) {
            x.classList.toggle("on", x.dataset.col === S._tcol);
          });
        };
        if ($("#kb-arqall"))
          $("#kb-arqall").onclick = function () {
            confirma(
              "Arquivar " + g.feita.length + " tarefas concluídas?",
              "Elas saem do quadro e ficam em Arquivadas.",
              "Arquivar todas",
            ).then(function (v) {
              if (!v) return;
              var k = 0,
                prox = function () {
                  if (k >= g.feita.length) {
                    toast("Tarefas arquivadas ✓");
                    VIEWS.tarefas();
                    return;
                  }
                  G0("tarefa_status", { id: g.feita[k].id, status: "arquivada" })
                    .then(function () {
                      k++;
                      prox();
                    })
                    .catch(function (e) {
                      toast(e.message, true);
                      VIEWS.tarefas();
                    });
                };
              prox();
            });
          };
      }
      $$("[data-kb]").forEach(function (b) {
        b.onclick = function () {
          var to = b.dataset.to,
            txt = {
              andamento: ["Começar a tarefa?", "Ela vai para Em andamento.", "Começar"],
              feita: ["Concluir a tarefa?", "Ela vai para Concluídas.", "Concluir"],
              aberta: ["Voltar para pendentes?", "", "Voltar"],
              arquivada: ["Arquivar a tarefa?", "Ela sai do quadro e fica em Arquivadas.", "Arquivar"],
            }[to];
          if (S._tq === "arquivada" && to === "feita") txt = ["Desarquivar?", "Ela volta para Concluídas.", "Desarquivar"];
          if (b.textContent === "Reabrir") txt = ["Reabrir a tarefa?", "Ela volta para Em andamento.", "Reabrir"];
          confirma(txt[0], txt[1], txt[2]).then(function (v) {
            if (!v) return;
            if (to !== "aberta") S._tcol = to === "arquivada" ? "feita" : to;
            tenta(
              G("tarefa_status", { id: +b.dataset.kb, status: to }),
              {
                andamento: "Em andamento ✓",
                feita: "Concluída ✓",
                aberta: "Voltou para pendentes",
                arquivada: "Arquivada ✓",
              }[to],
            )
              .then(function () {
                VIEWS.tarefas();
              })
              .catch(function () {});
          });
        };
      });
      $$("[data-te]").forEach(function (b) {
        b.onclick = function () {
          formTarefa(
            it.filter(function (t) {
              return t.id === +b.dataset.te;
            })[0] || { id: +b.dataset.te },
            VIEWS.tarefas,
          );
        };
      });
    });
  };
  function formTarefa(t, depois) {
    var us = S.boot.usuarios
      .map(function (u) {
        return '<option value="' + u.id + '" ' + (t.responsavel_id === u.id ? "selected" : "") + ">" + esc(u.nome) + "</option>";
      })
      .join("");
    var qs = S.boot.quartos
      .map(function (q) {
        return '<option value="' + q.id + '" ' + (t.quarto_id === q.id ? "selected" : "") + ">" + esc(q.nome) + "</option>";
      })
      .join("");
    modal(
      "<h3>" +
        (t.id ? "Editar tarefa" : "Nova tarefa") +
        '</h3><form id="m-f" class="grid" style="gap:10px"><label class="f">O que fazer<input name="titulo" required maxlength="140" value="' +
        esc(t.titulo || "") +
        '"></label><label class="f">Detalhes<textarea name="descricao" maxlength="600" rows="2">' +
        esc(t.descricao || "") +
        '</textarea></label><div class="row"><label class="f">Quarto<select name="quarto_id"><option value="">—</option>' +
        qs +
        '</select></label><label class="f">Para quem<select name="responsavel_id"><option value="">Qualquer pessoa</option>' +
        us +
        '</select></label></div><div class="row"><label class="f">Prazo<input type="date" name="prazo" value="' +
        (t.prazo || hojeStr()) +
        '"></label><label class="f">Prioridade<select name="prioridade"><option value="normal">Normal</option><option value="alta" ' +
        (t.prioridade === "alta" ? "selected" : "") +
        '>Alta</option><option value="baixa" ' +
        (t.prioridade === "baixa" ? "selected" : "") +
        '>Baixa</option></select></label></div><div class="acts">' +
        (t.id ? '<button type="button" class="btn danger" id="m-d" style="margin-right:auto">Apagar</button>' : "") +
        '<button type="button" class="btn sec" id="m-n">Voltar</button><button class="btn">Salvar</button></div></form>',
    );
    $("#m-n").onclick = fechaModal;
    if ($("#m-d"))
      $("#m-d").onclick = function () {
        fechaModal();
        tenta(G("tarefa_del", { id: t.id }), "Apagada").then(depois);
      };
    $("#m-f").onsubmit = function (e) {
      e.preventDefault();
      var f = this;
      fechaModal();
      tenta(
        G("tarefa_salvar", {
          id: t.id || null,
          titulo: f.titulo.value,
          descricao: f.descricao.value,
          quarto_id: f.quarto_id.value || null,
          responsavel_id: f.responsavel_id.value || null,
          prazo: f.prazo.value,
          prioridade: f.prioridade.value,
        }),
        "Tarefa salva ✓",
      ).then(depois);
    };
  }

  /* =================== RELATÓRIOS =================== */
  /* =================== CAIXA (dono): entradas, saídas, saldo e o que falta receber =================== */
  var CX_FORMA = {
    pix: "PIX",
    cartao: "Cartão",
    dinheiro: "Dinheiro",
    transferencia: "Transferência",
    booking: "Booking",
    boleto: "Boleto",
    outro: "Outro",
  };
  var CX_TIPO = { sinal: "Sinal", saldo: "Saldo", extra: "Consumo", reembolso: "Reembolso" };
  var CX_CAT = [
    ["compras", "Compras (mercado, peixaria, bebidas)"],
    ["funcionarios", "Funcionários"],
    ["contas", "Contas (luz, água, internet, gás)"],
    ["manutencao", "Manutenção e limpeza"],
    ["impostos", "Impostos e taxas"],
    ["outros", "Outros"],
  ];
  VIEWS.caixa = function () {
    var H = hojeStr(),
      m0 = H.slice(0, 8) + "01";
    S._cx = S._cx || { ini: H, fim: H, q: "hoje" };
    var cx = S._cx;
    var Q = { hoje: [H, H], sem: [add(H, -6), H], mes: [m0, H], mesant: [add(m0, -1).slice(0, 8) + "01", add(m0, -1)] };
    V.innerHTML =
      topo(
        "Caixa",
        '<button class="btn sec" id="cx-csv">Baixar planilha</button><button class="btn agua" id="cx-sai">' +
          ic("plus", 16) +
          "Lançar saída</button>",
      ) +
      '<div class="card" style="margin-bottom:14px"><div class="chips cx-q">' +
      [
        ["hoje", "Hoje"],
        ["sem", "Últimos 7 dias"],
        ["mes", "Este mês"],
        ["mesant", "Mês passado"],
      ]
        .map(function (x) {
          return '<button class="btn sm ' + (cx.q === x[0] ? "agua" : "sec") + '" data-cq="' + x[0] + '">' + x[1] + "</button>";
        })
        .join("") +
      '</div><div class="row" style="margin-top:10px"><label class="f">De<input type="date" id="cx-i" value="' +
      cx.ini +
      '"></label><label class="f">Até<input type="date" id="cx-f" value="' +
      cx.fim +
      '"></label></div></div><div id="cx-o"><div class="empty">Calculando…</div></div>';
    $$("[data-cq]").forEach(function (b) {
      b.onclick = function () {
        cx.q = b.dataset.cq;
        cx.ini = Q[cx.q][0];
        cx.fim = Q[cx.q][1];
        VIEWS.caixa();
      };
    });
    ["#cx-i", "#cx-f"].forEach(function (s) {
      $(s).onchange = function () {
        cx.ini = $("#cx-i").value;
        cx.fim = $("#cx-f").value;
        cx.q = "";
        if (cx.ini && cx.fim && cx.fim >= cx.ini) VIEWS.caixa();
      };
    });
    $("#cx-sai").onclick = function () {
      cxSaida(VIEWS.caixa);
    };
    var D0 = null;
    $("#cx-csv").onclick = function () {
      if (!D0) return;
      var lin = [["Data", "Tipo", "Descrição", "Forma", "Valor", "Registrado por"]];
      cxMov(D0).forEach(function (m) {
        lin.push([
          m.data,
          m.ent ? "Entrada" : "Saída",
          m.desc,
          CX_FORMA[m.forma] || m.forma,
          (m.ent ? "" : "-") + m.valor.toFixed(2).replace(".", ","),
          m.por || "",
        ]);
      });
      var csv =
        "﻿" +
        lin
          .map(function (l) {
            return l
              .map(function (c) {
                c = String(c == null ? "" : c);
                return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
              })
              .join(";");
          })
          .join("\r\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "caixa-pousada-mare_" + cx.ini + "_a_" + cx.fim + ".csv";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 500);
    };
    G("caixa", { ini: cx.ini, fim: cx.fim })
      .then(function (d) {
        D0 = d;
        var mov = cxMov(d),
          ent = 0,
          sai = 0,
          porF = {},
          porDia = {};
        mov.forEach(function (m) {
          var v = m.ent ? m.valor : -m.valor;
          if (m.ent) ent += m.valor;
          else sai += m.valor;
          porF[m.forma] = (porF[m.forma] || 0) + v;
          var x = (porDia[m.data] = porDia[m.data] || { e: 0, s: 0 });
          if (m.ent) x.e += m.valor;
          else x.s += m.valor;
        });
        var saldo = ent - sai,
          rec = d.receber.reduce(function (s, x) {
            return s + x.saldo;
          }, 0),
          divida = d.receber.filter(function (x) {
            return x.status === "finalizada";
          });
        var per =
          cx.ini === cx.fim
            ? cx.ini === H
              ? "hoje"
              : fd(cx.ini, { day: "2-digit", month: "2-digit" })
            : fd(cx.ini, { day: "2-digit", month: "2-digit" }) + " a " + fd(cx.fim, { day: "2-digit", month: "2-digit" });
        var k = function (t, v, sub, cls) {
          return (
            '<div class="card kpi' + (cls ? " " + cls : "") + '"><small>' + t + "</small><b>" + v + "</b><span>" + sub + "</span></div>"
          );
        };
        var nEnt = mov.filter(function (m) {
          return m.ent;
        }).length;
        var h =
          '<div class="grid g4">' +
          k("Entrou", brl(ent), nEnt + (nEnt === 1 ? " recebimento" : " recebimentos") + " · " + per, "cx-e") +
          k("Saiu", brl(sai), "despesas e reembolsos · " + per, "cx-s") +
          k(
            "Saldo do período",
            (saldo < 0 ? "− " : "") + brl(Math.abs(saldo)),
            saldo >= 0 ? "entrou mais do que saiu" : "saiu mais do que entrou",
            saldo >= 0 ? "cx-e" : "cx-s",
          ) +
          k(
            "A receber",
            brl(rec),
            d.receber.length +
              (d.receber.length === 1 ? " reserva" : " reservas") +
              " com saldo" +
              (divida.length ? " · " + divida.length + " já " + (divida.length === 1 ? "saiu" : "saíram") : ""),
            "",
          ) +
          "</div>";
        var fs = Object.keys(porF).sort(function (a, b) {
          return Math.abs(porF[b]) - Math.abs(porF[a]);
        });
        h +=
          '<div class="grid g2" style="margin-top:14px"><div class="card"><h3>Por forma de pagamento</h3>' +
          (fs.length
            ? '<div class="list">' +
              fs
                .map(function (f) {
                  return (
                    '<div class="li"><div class="m"><b>' +
                    (CX_FORMA[f] || esc(f)) +
                    "</b>" +
                    (f === "dinheiro" ? "<small>confira com o dinheiro da gaveta</small>" : "") +
                    '</div><span class="num" style="font-weight:700;color:' +
                    (porF[f] < 0 ? "var(--err)" : "inherit") +
                    '">' +
                    (porF[f] < 0 ? "− " : "") +
                    brl(Math.abs(porF[f])) +
                    "</span></div>"
                  );
                })
                .join("") +
              "</div>"
            : '<div class="empty">Nada no período.</div>') +
          "</div>";
        var ds = Object.keys(porDia).sort(),
          mx =
            ds.reduce(function (m, x) {
              return Math.max(m, porDia[x].e, porDia[x].s);
            }, 0) || 1;
        h +=
          '<div class="card"><h3>Dia a dia</h3>' +
          (ds.length
            ? '<div class="cx-dias">' +
              ds
                .slice(-31)
                .map(function (x) {
                  var v = porDia[x];
                  return (
                    '<div class="cx-d" title="' +
                    fd(x, { day: "2-digit", month: "2-digit" }) +
                    ": entrou " +
                    brl(v.e) +
                    ", saiu " +
                    brl(v.s) +
                    '"><div class="cx-bs"><i class="e" style="height:' +
                    (v.e / mx) * 100 +
                    '%"></i><i class="s" style="height:' +
                    (v.s / mx) * 100 +
                    '%"></i></div><small>' +
                    x.slice(8) +
                    "</small></div>"
                  );
                })
                .join("") +
              '</div><p class="tiny muted" style="margin:8px 0 0"><span class="cx-lg e"></span>entrou <span class="cx-lg s"></span>saiu</p>'
            : '<div class="empty">Nada no período.</div>') +
          "</div></div>";
        h +=
          '<div class="card" style="margin-top:14px"><h3>A receber <small class="muted tiny" style="font-family:inherit;font-weight:500">hospedados, chegadas dos próximos 7 dias e quem já saiu devendo</small></h3>' +
          (d.receber.length
            ? '<div class="list">' +
              d.receber
                .map(function (x) {
                  var st =
                    x.status === "finalizada"
                      ? '<span class="tag" style="background:#FDECEA;color:var(--err)">já saiu</span>'
                      : x.status === "hospedada"
                        ? '<span class="tag st-hospedada">hospedado</span>'
                        : '<span class="tag st-confirmada">chega ' + fd(x.checkin, { day: "2-digit", month: "2-digit" }) + "</span>";
                  return (
                    '<button type="button" class="li cx-r" data-res="' +
                    x.id +
                    '"><div class="m"><b>' +
                    esc(x.nome) +
                    " " +
                    st +
                    "</b><small>#" +
                    esc(x.codigo) +
                    " · " +
                    fd(x.checkin, { day: "2-digit", month: "2-digit" }) +
                    " → " +
                    fd(x.checkout, { day: "2-digit", month: "2-digit" }) +
                    " · total " +
                    brl(x.total_hospedagem + x.consumo) +
                    " · pago " +
                    brl(x.pago) +
                    '</small></div><span class="num" style="font-weight:700;color:var(--err)">' +
                    brl(x.saldo) +
                    "</span></button>"
                  );
                })
                .join("") +
              "</div>"
            : '<div class="empty">Ninguém devendo. </div>') +
          "</div>";
        h +=
          '<div class="card" style="margin-top:14px"><h3>Movimentos <small class="muted tiny" style="font-family:inherit;font-weight:500">' +
          mov.length +
          " no período</small></h3>" +
          (mov.length
            ? '<div class="list">' +
              mov
                .map(function (m) {
                  return (
                    '<div class="li cx-m"><div class="m"><b>' +
                    esc(m.desc) +
                    "</b><small>" +
                    fd(m.data, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                    " · " +
                    (CX_FORMA[m.forma] || esc(m.forma)) +
                    (m.por ? " · por " + esc(m.por) : "") +
                    '</small></div><span class="num" style="font-weight:700;color:' +
                    (m.ent ? "var(--ok)" : "var(--err)") +
                    '">' +
                    (m.ent ? "+ " : "− ") +
                    brl(m.valor) +
                    "</span>" +
                    (m.saida
                      ? '<button class="btn ghost sm" data-cxdel="' + m.id + '" title="Apagar saída">×</button>'
                      : m.res
                        ? '<button class="btn ghost sm" data-res="' + m.res + '" title="Abrir reserva">›</button>'
                        : "") +
                    "</div>"
                  );
                })
                .join("") +
              "</div>"
            : '<div class="empty">Nenhum recebimento ou saída no período.</div>') +
          "</div>";
        $("#cx-o").innerHTML = h;
        $$("#cx-o [data-cxdel]").forEach(function (b) {
          b.onclick = function () {
            confirma("Apagar esta saída?", "Ela sai do caixa. Fica registrado no histórico de alterações.", "Apagar", "danger").then(
              function (s) {
                if (s) tenta(G("caixa_saida_del", { id: +b.dataset.cxdel }), "Saída apagada").then(VIEWS.caixa);
              },
            );
          };
        });
      })
      .catch(function (e) {
        $("#cx-o").innerHTML = '<div class="empty">' + esc((e && e.message) || "Não foi possível carregar o caixa.") + "</div>";
      });
  };
  function cxMov(d) {
    return d.entradas
      .map(function (p) {
        var re = p.tipo === "reembolso";
        return {
          data: String(p.data).slice(0, 10),
          ent: !re,
          valor: +p.valor,
          forma: p.forma,
          por: p.por,
          res: p.reserva_id,
          desc: (CX_TIPO[p.tipo] || p.tipo) + " · " + (p.nome || "") + (p.codigo ? " #" + p.codigo : ""),
          ord: String(p.criado_em || ""),
        };
      })
      .concat(
        d.saidas.map(function (s) {
          var c = CX_CAT.filter(function (x) {
            return x[0] === s.categoria;
          })[0];
          return {
            data: String(s.data).slice(0, 10),
            ent: false,
            saida: true,
            id: s.id,
            valor: +s.valor,
            forma: s.forma,
            por: s.por,
            desc: s.descricao + (c ? " · " + c[1].split(" (")[0] : ""),
            ord: String(s.criado_em || ""),
          };
        }),
      )
      .sort(function (a, b) {
        return a.data < b.data ? 1 : a.data > b.data ? -1 : a.ord < b.ord ? 1 : -1;
      });
  }
  function cxSaida(depois) {
    modal(
      '<h3>Lançar saída do caixa</h3><p class="muted tiny" style="margin:-4px 0 12px">Compras, contas, pagamento de funcionários… tudo o que saiu do dinheiro da pousada.</p><form id="cs-f" class="grid" style="gap:10px"><label class="f">O que foi pago<input name="descricao" required minlength="2" maxlength="120" placeholder="ex.: peixe para o restaurante"></label><div class="row"><label class="f">Valor (R$)<input name="valor" type="number" step="0.01" min="0.01" required></label><label class="f">Data<input name="data" type="date" value="' +
        hojeStr() +
        '" max="' +
        hojeStr() +
        '"></label></div><div class="row"><label class="f">Tipo<select name="categoria">' +
        CX_CAT.map(function (c) {
          return '<option value="' + c[0] + '">' + c[1] + "</option>";
        }).join("") +
        '</select></label><label class="f">Pago com<select name="forma"><option value="dinheiro">Dinheiro</option><option value="pix">PIX</option><option value="cartao">Cartão</option><option value="transferencia">Transferência</option><option value="boleto">Boleto</option><option value="outro">Outro</option></select></label></div><div class="acts"><button type="button" class="btn sec" id="cs-x">Cancelar</button><button class="btn agua">Lançar saída</button></div></form>',
    );
    $("#cs-x").onclick = fechaModal;
    setTimeout(function () {
      var i = $("#cs-f [name=descricao]");
      if (i) i.focus();
    }, 80);
    $("#cs-f").onsubmit = function (e) {
      e.preventDefault();
      var f = e.target;
      tenta(
        G("caixa_saida_salvar", {
          descricao: f.descricao.value,
          valor: f.valor.value,
          data: f.data.value,
          categoria: f.categoria.value,
          forma: f.forma.value,
        }),
        "Saída lançada ✓",
      ).then(function () {
        fechaModal();
        if (depois) depois();
      });
    };
  }
  VIEWS.relatorios = function () {
    var H = hojeStr(),
      m0 = H.slice(0, 8) + "01";
    S._rp = S._rp || { ini: m0, fim: add(add(m0, 32).slice(0, 8) + "01", -1), comp: "ant" };
    var rp = S._rp;
    V.innerHTML =
      topo("Relatórios", '<button class="btn agua" id="rp-x">' + ic("check", 16) + "Exportar para Excel</button>") +
      '<div class="card" style="margin-bottom:14px"><div class="row"><label class="f">De<input type="date" id="rp-i" value="' +
      rp.ini +
      '"></label><label class="f">Até<input type="date" id="rp-f" value="' +
      rp.fim +
      '"></label><label class="f">Comparar com<select id="rp-c"><option value="ant">Período anterior</option><option value="ano">Mesmo período do ano passado</option><option value="">Não comparar</option></select></label></div><div class="chips" style="margin-top:10px"><button class="btn sm sec" data-rq="mes">Este mês</button><button class="btn sm sec" data-rq="mesant">Mês passado</button><button class="btn sm sec" data-rq="p30">Próximos 30 dias</button><button class="btn sm sec" data-rq="ano">Este ano</button></div></div><div id="rp-o"><div class="empty">Calculando…</div></div>';
    $("#rp-c").value = rp.comp;
    $("#rp-x").onclick = function () {
      exportaExcel(rp);
    };
    var mudou = function () {
      rp.ini = $("#rp-i").value;
      rp.fim = $("#rp-f").value;
      rp.comp = $("#rp-c").value;
      roda();
    };
    ["#rp-i", "#rp-f", "#rp-c"].forEach(function (s) {
      $(s).onchange = mudou;
    });
    $$("[data-rq]").forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.rq;
        if (k === "mes") {
          rp.ini = m0;
          rp.fim = add(add(m0, 32).slice(0, 8) + "01", -1);
        }
        if (k === "mesant") {
          var a = add(m0, -1).slice(0, 8) + "01";
          rp.ini = a;
          rp.fim = add(m0, -1);
        }
        if (k === "p30") {
          rp.ini = H;
          rp.fim = add(H, 29);
        }
        if (k === "ano") {
          rp.ini = H.slice(0, 4) + "-01-01";
          rp.fim = H.slice(0, 4) + "-12-31";
        }
        $("#rp-i").value = rp.ini;
        $("#rp-f").value = rp.fim;
        roda();
      };
    });
    function roda() {
      if (!rp.ini || !rp.fim || rp.fim < rp.ini) {
        $("#rp-o").innerHTML = '<div class="card empty">Escolha um período válido.</div>';
        return;
      }
      var n = dias(rp.ini, rp.fim) + 1,
        i2 = null,
        f2 = null;
      if (rp.comp === "ant") {
        f2 = add(rp.ini, -1);
        i2 = add(f2, -(n - 1));
      }
      if (rp.comp === "ano") {
        i2 = +rp.ini.slice(0, 4) - 1 + rp.ini.slice(4);
        f2 = +rp.fim.slice(0, 4) - 1 + rp.fim.slice(4);
        if (f2.slice(5) === "02-29") f2 = f2.slice(0, 8) + "28";
      }
      $("#rp-o").innerHTML = '<div class="empty">Calculando…</div>';
      G("relatorios", { ini: rp.ini, fim: rp.fim, ini2: i2, fim2: f2 })
        .then(function (d) {
          var a = d.resumo,
            b = d.comparativo;
          var tx = function (x) {
              return x.capacidade ? (x.diarias_vendidas / x.capacidade) * 100 : 0;
            },
            adr = function (x) {
              return x.diarias_vendidas ? x.receita_hospedagem / x.diarias_vendidas : 0;
            },
            rev = function (x) {
              return x.capacidade ? x.receita_hospedagem / x.capacidade : 0;
            };
          var delta = function (va, vb, inv) {
            if (!b) return "";
            if (!vb) {
              return va ? '<span class="d up">novo</span>' : "";
            }
            var p = ((va - vb) / vb) * 100;
            var bom = inv ? p < 0 : p > 0;
            return (
              '<span class="d ' +
              (Math.abs(p) < 0.5 ? "" : bom ? "up" : "dn") +
              '">' +
              (p > 0 ? "▲ " : p < 0 ? "▼ " : "") +
              Math.abs(p).toFixed(0) +
              "%</span> <span>vs " +
              (rp.comp === "ano" ? "ano passado" : "anterior") +
              "</span>"
            );
          };
          var k = function (t, v, sub, dl) {
            return (
              '<div class="card kpi"><small>' +
              t +
              "</small><b" +
              (String(v).length > 9 ? ' style="font-size:21px"' : "") +
              ">" +
              v +
              "</b><span>" +
              (sub || "") +
              "</span><div>" +
              (dl || "") +
              "</div></div>"
            );
          };
          var h =
            '<div class="grid g4">' +
            k(
              "Taxa de ocupação",
              tx(a).toFixed(0) + "%",
              a.diarias_vendidas + " de " + a.capacidade + " diárias",
              delta(tx(a), b && tx(b)),
            ) +
            k("Receita de hospedagem", brl(a.receita_hospedagem), "no período", delta(a.receita_hospedagem, b && b.receita_hospedagem)) +
            k("Diária média", brl(adr(a)), "RevPAR " + brl(rev(a)), delta(adr(a), b && adr(b))) +
            k(
              "Permanência média",
              String(a.permanencia_media).replace(".", ",") + " noites",
              a.reservas + " reservas · " + a.hospedes + " hóspedes",
              delta(a.permanencia_media, b && b.permanencia_media),
            ) +
            k("Consumo (bar/rest.)", brl(a.consumo), "lançado no período", delta(a.consumo, b && b.consumo)) +
            k("Reservas", a.reservas, "com estadia no período", delta(a.reservas, b && b.reservas)) +
            k(
              "Cancelamentos",
              a.cancelamentos,
              "no-show: " + a.no_shows,
              delta(a.cancelamentos + a.no_shows, b && b.cancelamentos + b.no_shows, true),
            ) +
            k("Hóspedes", a.hospedes, "adultos + crianças", delta(a.hospedes, b && b.hospedes)) +
            "</div>";
          h +=
            '<div class="card" style="margin-top:16px"><h3>Ocupação dia a dia</h3>' +
            chartBarras(
              d.diario.map(function (x) {
                var p = x.total_quartos ? Math.round((x.quartos_ocupados / x.total_quartos) * 100) : 0;
                return {
                  l: fd(x.dia),
                  v: p,
                  t:
                    fd(x.dia, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                    ": " +
                    x.quartos_ocupados +
                    "/" +
                    x.total_quartos +
                    " quartos (" +
                    p +
                    "%) · " +
                    x.pessoas +
                    " pessoas · " +
                    x.chegadas +
                    " chegadas",
                };
              }),
              220,
              { full: true, max: 100, pct: true, aria: "Ocupação diária em %" },
            ) +
            "</div>";
          var ag = agregaRel(d, rp),
            to = ag.receita || 1;
          h +=
            '<div class="grid g4" style="margin-top:16px">' +
            k(
              "Antecedência média",
              ag.antecedencia == null ? "–" : ag.antecedencia + (ag.antecedencia === 1 ? " dia" : " dias"),
              "entre a reserva e a chegada",
            ) +
            k(
              "Hóspedes que voltaram",
              ag.nres ? Math.round((ag.recorrentes / ag.nres) * 100) + "%" : "–",
              ag.recorrentes + " de " + ag.nres + " reservas",
            ) +
            k("Ticket médio", brl(ag.nres ? ag.receitaTotal / ag.nres : 0), "hospedagem + consumo por reserva") +
            k("A receber", brl(ag.saldo), "saldo das reservas do período") +
            "</div>";
          h +=
            '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>De onde vêm as reservas</h3><div class="scroll-x"><table class="t"><thead><tr><th>Origem</th><th class="num">Reservas</th><th class="num">Diárias</th><th class="num">Receita</th><th class="num">%</th></tr></thead><tbody>' +
            ag.origens
              .map(function (o) {
                return (
                  '<tr><td><span class="hb-dot" style="background:' +
                  o.cor +
                  '"></span>' +
                  esc(ORIG[o.k] || o.k) +
                  '</td><td class="num">' +
                  o.reservas +
                  '</td><td class="num">' +
                  o.noites +
                  '</td><td class="num">' +
                  brl(o.receita) +
                  '</td><td class="num">' +
                  Math.round((o.receita / to) * 100) +
                  "%</td></tr>"
                );
              })
              .join("") +
            '</tbody></table></div><div class="stk">' +
            ag.origens
              .map(function (o) {
                return (
                  '<i style="width:' + (o.receita / to) * 100 + "%;background:" + o.cor + '" title="' + esc(ORIG[o.k] || o.k) + '"></i>'
                );
              })
              .join("") +
            "</div></div>";
          h +=
            '<div class="card"><h3>Por tipo de suíte</h3><div class="scroll-x"><table class="t"><thead><tr><th>Suíte</th><th class="num">Ocupação</th><th class="num">Diárias</th><th class="num">Diária média</th><th class="num">Receita</th></tr></thead><tbody>' +
            ag.cats
              .map(function (c) {
                return (
                  "<tr><td>" +
                  esc(c.k) +
                  '</td><td class="num">' +
                  c.ocup +
                  '%</td><td class="num">' +
                  c.noites +
                  '</td><td class="num">' +
                  brl(c.noites ? c.receita / c.noites : 0) +
                  '</td><td class="num">' +
                  brl(c.receita) +
                  "</td></tr>"
                );
              })
              .join("") +
            "</tbody></table></div></div></div>";
          h += '<div class="grid g2" style="margin-top:16px">';
          h +=
            '<div class="card"><h3>Mais vendidos no bar e restaurante</h3>' +
            (d.top_consumo.length
              ? '<table class="t"><tbody>' +
                d.top_consumo
                  .map(function (t) {
                    return (
                      "<tr><td>" +
                      esc(t.descricao) +
                      '</td><td class="num">' +
                      +t.qtd +
                      '×</td><td class="num">' +
                      brl(t.total) +
                      "</td></tr>"
                    );
                  })
                  .join("") +
                "</tbody></table>"
              : '<div class="empty">Nada lançado no período.</div>') +
            "</div>";
          h +=
            '<div class="card"><h3>Previsão do café · 14 dias</h3>' +
            chartBarras(
              d.cafe.map(function (c) {
                return {
                  l: fd(c.dia),
                  v: c.adultos + c.criancas,
                  t:
                    fd(c.dia, { weekday: "short", day: "2-digit", month: "2-digit" }) +
                    ": " +
                    c.adultos +
                    " adultos + " +
                    c.criancas +
                    " crianças",
                };
              }),
              170,
              { valores: true },
            ) +
            "</div></div>";
          if (b)
            h +=
              '<p class="tiny muted" style="margin-top:12px">Comparando com ' +
              fd(i2, { day: "2-digit", month: "2-digit", year: "numeric" }) +
              " a " +
              fd(f2, { day: "2-digit", month: "2-digit", year: "numeric" }) +
              ".</p>";
          S._rpd = { d: d, ag: ag, i2: i2, f2: f2 };
          $("#rp-o").innerHTML = h;
        })
        .catch(function (e) {
          $("#rp-o").innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
        });
    }
    roda();
  };

  /* Indicadores calculados a partir das reservas e diárias do período */
  function agregaRel(d, rp) {
    var CORES = ["#0A97B4", "#E8743B", "#3FA59A", "#9C6ADE", "#D49A00", "#6E7F83"];
    var org = {},
      cats = {},
      rec = 0;
    (d.ocup || []).forEach(function (o) {
      var v = (+o.valor_diaria || 0) * o.noites;
      rec += v;
      var g = (org[o.origem] = org[o.origem] || { k: o.origem, noites: 0, receita: 0, res: {} });
      g.noites += o.noites;
      g.receita += v;
      g.res[o.reserva_id] = 1;
      var c = (cats[o.categoria] = cats[o.categoria] || { k: o.categoria, noites: 0, receita: 0 });
      c.noites += o.noites;
      c.receita += v;
    });
    var nd = dias(rp.ini, rp.fim) + 1,
      porCat = {};
    S.boot.quartos
      .filter(function (q) {
        return q.ativo !== false;
      })
      .forEach(function (q) {
        var n = (catDe(q.categoria_id) || {}).nome;
        porCat[n] = (porCat[n] || 0) + 1;
      });
    var origens = Object.keys(org)
      .map(function (k) {
        var g = org[k];
        return { k: k, noites: g.noites, receita: g.receita, reservas: Object.keys(g.res).length };
      })
      .sort(function (a, b) {
        return b.receita - a.receita;
      });
    origens.forEach(function (o, i) {
      o.cor = CORES[i % CORES.length];
    });
    var cs = Object.keys(cats)
      .map(function (k) {
        var c = cats[k];
        c.ocup = porCat[k] ? Math.round((c.noites / (porCat[k] * nd)) * 100) : 0;
        return c;
      })
      .sort(function (a, b) {
        return b.receita - a.receita;
      });
    var at = (d.reservas || []).filter(function (r) {
        return r.status !== "cancelada" && r.status !== "no_show";
      }),
      ant = at
        .filter(function (r) {
          return r.criado_em;
        })
        .map(function (r) {
          return Math.max(0, dias(String(r.criado_em).slice(0, 10), String(r.checkin).slice(0, 10)));
        });
    var tot = at.reduce(function (s, r) {
        return s + (+r.total_hospedagem || 0) + (+r.consumo || 0);
      }, 0),
      sal = at.reduce(function (s, r) {
        return s + Math.max(0, (+r.total_hospedagem || 0) + (+r.consumo || 0) - (+r.pago || 0));
      }, 0);
    return {
      receita: rec,
      origens: origens,
      cats: cs,
      nres: at.length,
      recorrentes: at.filter(function (r) {
        return r.recorrente;
      }).length,
      antecedencia: ant.length
        ? Math.round(
            ant.reduce(function (s, x) {
              return s + x;
            }, 0) / ant.length,
          )
        : null,
      receitaTotal: tot,
      saldo: sal,
    };
  }
  function exportaExcel(rp) {
    var x = S._rpd;
    if (!x) {
      toast("Espere o relatório carregar.", true);
      return;
    }
    var go = function () {
      var X = window.XLSX,
        d = x.d,
        a = d.resumo,
        ag = x.ag,
        wb = X.utils.book_new(),
        ST = {
          pre: "Pré-reserva",
          confirmada: "Confirmada",
          hospedada: "Hospedada",
          finalizada: "Finalizada",
          cancelada: "Cancelada",
          no_show: "No-show",
        };
      var aba = function (nome, linhas, larg, fmt) {
        var ws = X.utils.aoa_to_sheet(linhas, { dateNF: "dd/mm/yyyy" });
        if (larg)
          ws["!cols"] = larg.map(function (w) {
            return { wch: w };
          });
        if (fmt)
          Object.keys(fmt).forEach(function (c) {
            for (var r = 1; r < linhas.length; r++) {
              var cel = ws[X.utils.encode_cell({ r: r, c: +c })];
              if (cel && cel.t === "n") cel.z = fmt[c];
            }
          });
        X.utils.book_append_sheet(wb, ws, nome);
      };
      var R$ = "#,##0.00";
      var dt = function (s) {
          return s ? new Date(String(s).slice(0, 10) + "T12:00:00") : "";
        },
        n2 = function (v) {
          return Math.round((+v || 0) * 100) / 100;
        };
      var tx = a.capacidade ? a.diarias_vendidas / a.capacidade : 0,
        adr = a.diarias_vendidas ? a.receita_hospedagem / a.diarias_vendidas : 0;
      aba(
        "Resumo",
        [
          ["Pousada Maré · Relatório"],
          ["Período", dt(rp.ini), dt(rp.fim)],
          [],
          ["Indicador", "Valor"],
          ["Taxa de ocupação", tx],
          ["Diárias vendidas", +a.diarias_vendidas],
          ["Diárias disponíveis", +a.capacidade],
          ["Receita de hospedagem", n2(a.receita_hospedagem)],
          ["Diária média (ADR)", n2(adr)],
          ["RevPAR", n2(a.capacidade ? a.receita_hospedagem / a.capacidade : 0)],
          ["Consumo bar/restaurante", n2(a.consumo)],
          ["Reservas", +a.reservas],
          ["Hóspedes", +a.hospedes],
          ["Permanência média (noites)", +a.permanencia_media],
          ["Cancelamentos", +a.cancelamentos],
          ["No-shows", +a.no_shows],
          ["Antecedência média (dias)", ag.antecedencia == null ? "" : ag.antecedencia],
          ["Hóspedes que voltaram", ag.nres ? ag.recorrentes / ag.nres : 0],
          ["Ticket médio", n2(ag.nres ? ag.receitaTotal / ag.nres : 0)],
          ["A receber", n2(ag.saldo)],
        ],
        [30, 16, 14],
      );
      (function () {
        var ws = wb.Sheets.Resumo;
        ["B5", "B19"].forEach(function (k) {
          if (ws[k]) ws[k].z = "0.0%";
        });
        ["B8", "B9", "B10", "B11", "B20", "B21"].forEach(function (k) {
          if (ws[k]) ws[k].z = R$;
        });
      })();
      aba(
        "Reservas",
        [
          [
            "Código",
            "Hóspede",
            "Telefone",
            "Cidade",
            "Origem",
            "Situação",
            "Chegada",
            "Saída",
            "Noites",
            "Adultos",
            "Crianças",
            "Suítes",
            "Hospedagem",
            "Consumo",
            "Pago",
            "Saldo",
            "Reservado em",
            "Voltou",
          ],
        ].concat(
          (d.reservas || []).map(function (r) {
            var t = (+r.total_hospedagem || 0) + (+r.consumo || 0);
            return [
              r.codigo,
              r.nome,
              r.telefone || "",
              r.cidade || "",
              ORIG[r.origem] || r.origem,
              ST[r.status] || r.status,
              dt(r.checkin),
              dt(r.checkout),
              dias(String(r.checkin).slice(0, 10), String(r.checkout).slice(0, 10)),
              r.adultos,
              r.criancas,
              r.quartos || "",
              n2(r.total_hospedagem),
              n2(r.consumo),
              n2(r.pago),
              n2(t - (+r.pago || 0)),
              r.criado_em ? new Date(r.criado_em) : "",
              r.recorrente ? "sim" : "",
            ];
          }),
        ),
        [10, 26, 15, 16, 10, 12, 11, 11, 7, 7, 8, 24, 12, 11, 11, 11, 16, 7],
        { 12: R$, 13: R$, 14: R$, 15: R$, 16: "dd/mm/yyyy hh:mm" },
      );
      aba(
        "Ocupação por dia",
        [["Dia", "Quartos ocupados", "Total de quartos", "Ocupação", "Pessoas"]].concat(
          (d.diario || []).map(function (r) {
            return [
              dt(r.dia),
              +r.quartos_ocupados,
              +r.total_quartos,
              r.total_quartos ? r.quartos_ocupados / r.total_quartos : 0,
              +(r.pessoas || 0),
            ];
          }),
        ),
        [12, 16, 15, 11, 9],
        { 3: "0%" },
      );
      aba(
        "Por origem",
        [["Origem", "Reservas", "Diárias", "Receita", "% da receita"]].concat(
          ag.origens.map(function (o) {
            return [ORIG[o.k] || o.k, o.reservas, o.noites, n2(o.receita), ag.receita ? o.receita / ag.receita : 0];
          }),
        ),
        [14, 10, 10, 14, 12],
        { 3: R$, 4: "0%" },
      );
      aba(
        "Por suíte",
        [["Tipo de suíte", "Ocupação", "Diárias", "Diária média", "Receita"]].concat(
          ag.cats.map(function (c) {
            return [c.k, c.ocup / 100, c.noites, n2(c.noites ? c.receita / c.noites : 0), n2(c.receita)];
          }),
        ),
        [34, 10, 9, 13, 14],
        { 1: "0%", 3: R$, 4: R$ },
      );
      aba(
        "Mais vendidos",
        [["Item", "Quantidade", "Total"]].concat(
          (d.top_consumo || []).map(function (t) {
            return [t.descricao, +t.qtd, n2(t.total)];
          }),
        ),
        [34, 11, 12],
        { 2: R$ },
      );
      var fim = function () {
        X.writeFile(wb, "pousada-mare-" + rp.ini + "-a-" + rp.fim + ".xlsx");
        toast("Planilha baixada ✓");
      };
      if (P() === "dono")
        G("caixa", { ini: rp.ini, fim: rp.fim })
          .then(function (c) {
            aba(
              "Entradas",
              [["Data", "Hóspede", "Reserva", "Tipo", "Forma", "Valor", "Obs."]].concat(
                c.entradas.map(function (e) {
                  return [dt(e.data), e.nome, e.codigo, e.tipo, e.forma, n2(e.valor), e.obs || ""];
                }),
              ),
              [11, 26, 10, 10, 12, 12, 30],
              { 5: R$ },
            );
            aba(
              "Saídas",
              [["Data", "Descrição", "Categoria", "Forma", "Valor"]].concat(
                c.saidas.map(function (e) {
                  return [dt(e.data), e.descricao, e.categoria, e.forma, n2(e.valor)];
                }),
              ),
              [11, 34, 14, 12, 12],
              { 4: R$ },
            );
            fim();
          })
          .catch(fim);
      else fim();
    };
    if (window.XLSX) return go();
    toast("Preparando a planilha…");
    var s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = go;
    s.onerror = function () {
      toast("Não foi possível carregar o gerador de planilhas. Confira a internet.", true);
    };
    document.head.appendChild(s);
  }
  /* =================== AJUSTES =================== */
  VIEWS.ajustes = function () {
    // os ajustes do site (textos, fotos, vídeos, vendas) saíram da gestão
    if (!S._aj || S._aj === "site" || S._aj === "videos") S._aj = "precos";
    var abas = [
      ["precos", "Preços e temporadas"],
      ["mensagens", "Mensagens"],
      ["channex", "Booking (Channex)"],
      ["quartos", "Quartos e suítes"],
      ["usuarios", "Acessos da equipe"],
      ["hist", "Histórico"],
    ];
    if (P() !== "dono") {
      abas = abas.filter(function (a) {
        return a[0] !== "usuarios" && a[0] !== "hist";
      });
      if (
        !abas.some(function (a) {
          return a[0] === S._aj;
        })
      )
        S._aj = "precos";
    }
    V.innerHTML =
      topo("Ajustes") +
      '<div class="seg" id="ajs" style="margin-bottom:16px;flex-wrap:wrap">' +
      abas
        .map(function (a) {
          return '<button data-a="' + a[0] + '">' + a[1] + "</button>";
        })
        .join("") +
      '</div><div id="ajo"><div class="empty">Carregando…</div></div>';
    $$("#ajs button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.a === S._aj);
      b.onclick = function () {
        S._aj = b.dataset.a;
        VIEWS.ajustes();
      };
    });
    var O = $("#ajo"),
      re = function () {
        VIEWS.ajustes();
      };
    if (S._aj === "hist") {
      G("auditoria", { limite: 200 }).then(function (r) {
        if (!r.itens.length) {
          O.innerHTML =
            '<div class="card empty">Ainda não há alterações registradas. Tudo o que a equipe criar ou mudar aparece aqui.</div>';
          return;
        }
        O.innerHTML =
          '<div class="card scroll-x"><table class="t"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Detalhe</th></tr></thead><tbody>' +
          r.itens
            .map(function (a) {
              var d = a.depois || a.antes || {};
              return (
                '<tr><td class="tiny">' +
                fdt(a.em) +
                "</td><td>" +
                esc(a.por || "sistema / site") +
                "</td><td><b>" +
                esc(a.tabela) +
                "</b> · " +
                esc({ insert: "criou", update: "alterou", delete: "apagou" }[a.acao] || a.acao) +
                '</td><td class="tiny muted">' +
                esc(d.codigo || d.nome || d.descricao || d.titulo || (d.valor != null ? brl(d.valor) : "") || a.registro_id || "") +
                "</td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div>";
      });
      return;
    }
    G("ajustes")
      .then(function (d) {
        var cfg = S.boot.config;
        if (S._aj === "precos") {
          var h =
            '<div id="cal-precos" style="margin-bottom:16px"></div><div class="card"><h3>Diária por número de pessoas (preço base)</h3><p class="muted tiny" style="margin:-4px 0 12px">É o preço que aparece no site e que o sistema usa ao criar reservas. As temporadas aplicam um ajuste em % por cima destes valores.</p><div class="scroll-x"><table class="t"><thead><tr><th>Suíte</th>' +
            [1, 2, 3, 4, 5, 6]
              .map(function (p) {
                return '<th class="num">' + p + (p === 1 ? " pessoa" : " pessoas") + "</th>";
              })
              .join("") +
            "</tr></thead><tbody>" +
            d.categorias
              .map(function (c) {
                return (
                  "<tr><td><b>" +
                  esc(c.nome) +
                  '</b><br><span class="tiny muted">até ' +
                  c.capacidade +
                  " pessoas</span></td>" +
                  [1, 2, 3, 4, 5, 6]
                    .map(function (p) {
                      var t = d.tarifas.filter(function (x) {
                        return x.categoria_id === c.id && x.pessoas === p;
                      })[0];
                      return (
                        "<td>" +
                        (p <= c.capacidade
                          ? '<input type="number" min="0" step="1" style="width:96px;text-align:right" data-tc="' +
                            c.id +
                            '" data-tp="' +
                            p +
                            '" value="' +
                            (t ? +t.valor : "") +
                            '" placeholder="—">'
                          : "") +
                        "</td>"
                      );
                    })
                    .join("") +
                  "</tr>"
                );
              })
              .join("") +
            '</tbody></table></div><div style="text-align:right;margin-top:12px"><button class="btn agua" id="sv-t">Salvar preços</button></div></div>';
          h +=
            '<div class="card" style="margin-top:16px"><h3>Temporadas<span class="sp"></span><button class="btn sm agua" id="nt">+ Temporada</button></h3><p class="muted tiny" style="margin:-4px 0 10px">Ex.: Réveillon +30% com mínimo de 5 noites; baixa temporada −15%.</p>' +
            (d.temporadas
              .map(function (t) {
                return (
                  '<div class="li"><div class="m"><b>' +
                  esc(t.nome) +
                  "</b><small>" +
                  fd(t.ini, { day: "2-digit", month: "2-digit", year: "numeric" }) +
                  " a " +
                  fd(t.fim, { day: "2-digit", month: "2-digit", year: "numeric" }) +
                  " · mínimo " +
                  t.min_noites +
                  ' noite(s)</small></div><span class="tag" style="font-size:13px">' +
                  (t.ajuste_pct > 0 ? "+" : "") +
                  +t.ajuste_pct +
                  '%</span><button class="btn sm sec" data-tde="' +
                  t.id +
                  '">Editar</button><button class="btn sm ghost" data-tdd="' +
                  t.id +
                  '" style="color:var(--err)">×</button></div>'
                );
              })
              .join("") || '<div class="empty">Nenhuma temporada.</div>') +
            "</div>";
          O.innerHTML = h;
          calPrecos($("#cal-precos"), d.categorias);
          $("#sv-t").onclick = function () {
            var l = $$("[data-tc]", O)
              .filter(function (i) {
                return i.value !== "";
              })
              .map(function (i) {
                return { categoria_id: +i.dataset.tc, pessoas: +i.dataset.tp, valor: +i.value };
              });
            tenta(G("tarifas_salvar", { tarifas: l }), "Preços salvos ✓ — o site já mostra os novos valores");
          };
          var ft = function (t) {
            pergunta(
              t.id ? "Editar temporada" : "Nova temporada",
              null,
              '<label class="f">Nome<input name="nome" required value="' +
                esc(t.nome || "") +
                '" placeholder="ex.: Carnaval 2027"></label><div class="row"><label class="f">Início<input type="date" name="ini" required value="' +
                (t.ini || "") +
                '"></label><label class="f">Fim (última noite)<input type="date" name="fim" required value="' +
                (t.fim || "") +
                '"></label></div><div class="row"><label class="f">Ajuste no preço (%)<input type="number" name="ajuste_pct" step="1" value="' +
                (t.ajuste_pct != null ? +t.ajuste_pct : 20) +
                '"></label><label class="f">Mínimo de noites<input type="number" name="min_noites" min="1" max="30" value="' +
                (t.min_noites || 1) +
                '"></label></div>',
            ).then(function (o) {
              if (o) tenta(G("temporada_salvar", Object.assign({ id: t.id || null }, o)), "Temporada salva ✓").then(re);
            });
          };
          $("#nt").onclick = function () {
            ft({});
          };
          $$("[data-tde]", O).forEach(function (b) {
            b.onclick = function () {
              ft(
                d.temporadas.filter(function (t) {
                  return t.id === +b.dataset.tde;
                })[0],
              );
            };
          });
          $$("[data-tdd]", O).forEach(function (b) {
            b.onclick = function () {
              confirma("Apagar temporada?", "", "Apagar", "danger").then(function (s) {
                if (s) tenta(G("temporada_del", { id: +b.dataset.tdd }), "Apagada").then(re);
              });
            };
          });
        }
        if (S._aj === "site") {
          var pausado = !!(cfg.site_pausado && cfg.site_pausado[0]);
          O.innerHTML =
            '<div class="grid g2"><div class="card"><h3>Liberar reservas no site</h3><label style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:10px;background:' +
            (pausado ? "#FBE5E3" : "var(--espuma)") +
            '"><input type="checkbox" id="cf-p" ' +
            (pausado ? "" : "checked") +
            ' style="width:20px;height:20px"><b>' +
            (pausado ? "Pré-reservas pelo site PAUSADAS" : "Site aceitando pré-reservas") +
            '</b></label><label class="f" style="margin-top:12px">Vender no site até<input type="date" id="cf-v" value="' +
            ((cfg.vendas_ate && cfg.vendas_ate[0]) || "") +
            '"></label><p class="tiny muted">Depois dessa data o site mostra “consulte pelo WhatsApp”.</p><label class="f">Sinal padrão (%)<input type="number" id="cf-s" min="0" max="100" value="' +
            ((cfg.sinal_pct && cfg.sinal_pct[0]) || 50) +
            '"></label><div class="row" style="margin-top:10px"><label class="f">Check-in a partir de<input id="cf-ci" value="' +
            esc(cfg.checkin_hora || "14h") +
            '"></label><label class="f">Check-out até<input id="cf-co" value="' +
            esc(cfg.checkout_hora || "12h") +
            '"></label></div></div>' +
            '<div class="card"><h3>WhatsApp e condições</h3><label class="f">WhatsApp da recepção (recebe as pré-reservas)<input id="cf-w" value="' +
            esc(cfg.whatsapp || "") +
            '"></label><label class="f" style="margin-top:10px">Condições de reserva: sinal e cancelamento (aparecem no site e nas reservas)<textarea id="cf-c" rows="5">' +
            esc(typeof cfg.condicoes === "string" ? cfg.condicoes : "") +
            '</textarea></label><label class="f" style="margin-top:10px">Política de pets (aparece no site)<textarea id="cf-pets" rows="3">' +
            esc(typeof cfg.politica_pets === "string" ? cfg.politica_pets : "") +
            '</textarea></label></div></div><div style="text-align:right;margin-top:12px"><button class="btn agua" id="sv-c">Salvar ajustes do site</button></div>' +
            (function () {
              var v = function (k) {
                  return typeof cfg[k] === "string" ? cfg[k] : "";
                },
                falta = !v("empresa_razao") || !v("empresa_cnpj");
              return (
                '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Dados da empresa ' +
                (falta ? '<span class="tag st-pre">obrigatório</span>' : '<span class="tag st-confirmada">✓ no rodapé do site</span>') +
                '</h3><p class="muted tiny" style="margin:-4px 0 10px">A lei do comércio eletrônico (Decreto 7.962/2013) pede razão social, CNPJ e endereço em destaque no site. Aparecem no rodapé e na Política de Privacidade.</p><label class="f">Razão social<input id="ce-r" maxlength="120" value="' +
                esc(v("empresa_razao")) +
                '" placeholder="Nome da empresa como está no CNPJ"></label><div class="row" style="margin-top:10px"><label class="f">CNPJ<input id="ce-c" maxlength="18" inputmode="numeric" value="' +
                esc(v("empresa_cnpj")) +
                '" placeholder="00.000.000/0000-00"></label><label class="f">Cadastur<input id="ce-t" maxlength="40" value="' +
                esc(v("empresa_cadastur")) +
                '" placeholder="nº do certificado"></label></div><label class="f" style="margin-top:10px">Endereço completo<input id="ce-e" maxlength="200" value="' +
                esc(v("empresa_endereco")) +
                '" placeholder="Rua, número, bairro, cidade – UF, CEP"></label></div>' +
                '<div class="card"><h3>FNRH Digital ' +
                (FNRH_ON()
                  ? '<span class="tag st-confirmada">✓ envio automático ligado' +
                    (S.boot.fnrh.ambiente === "producao" ? "" : " · teste") +
                    "</span>"
                  : '<span class="tag">envio automático desligado</span>') +
                '</h3><p class="muted tiny" style="margin:-4px 0 10px">' +
                (FNRH_ON()
                  ? "No check-in, a ficha de todos os hóspedes vai sozinha para o Ministério do Turismo; no check-out, a saída. " +
                    (S.boot.fnrh.ambiente === "producao"
                      ? ""
                      : "Está no ambiente de teste do governo: para valer, coloque FNRH_AMBIENTE = producao na Vercel. ")
                  : "Para enviar as fichas sozinho, gere a chave de API na FNRH Digital (menu API, com o gov.br do administrador) e cadastre na Vercel: FNRH_USUARIO, FNRH_SENHA, FNRH_CPF e FNRH_AMBIENTE = producao. ") +
                '</p><p class="muted tiny" style="margin:0 0 10px">A Ficha Nacional de Registro de Hóspedes é obrigatória desde 20/04/2026. Na FNRH Digital, copie o link do QR Code de pré-check-in da pousada e cole aqui: ele vai no botão de enviar ao hóspede.</p><label class="f">Link de pré-check-in da FNRH<input id="ce-f" maxlength="300" value="' +
                esc(v("fnrh_link")) +
                '" placeholder="https://fnrh.turismo.serpro.gov.br/..."></label><p class="tiny" style="margin:10px 0 0"><a href="' +
                FNRH_URL +
                '" target="_blank" rel="noopener">Abrir a FNRH Digital</a> · entre com a conta gov.br do responsável indicado no Cadastur.</p></div></div><div style="text-align:right;margin-top:12px"><button class="btn agua" id="sv-e">Salvar dados da empresa e FNRH</button></div>'
              );
            })() +
            '<div class="card" style="margin-top:16px"><h3>Datas fechadas no site<span class="sp"></span><button class="btn sm agua" id="nf">+ Fechar datas</button></h3><p class="muted tiny" style="margin:-4px 0 10px">Ex.: casa fechada para evento, férias da equipe. O mapa continua livre para vocês reservarem manualmente.</p>' +
            (d.fechamentos
              .map(function (f) {
                return (
                  '<div class="li"><div class="m"><b>' +
                  fd(f.ini, { day: "2-digit", month: "2-digit", year: "numeric" }) +
                  " a " +
                  fd(f.fim, { day: "2-digit", month: "2-digit", year: "numeric" }) +
                  "</b><small>" +
                  esc(f.motivo || "") +
                  '</small></div><button class="btn sm ghost" data-fd="' +
                  f.id +
                  '" style="color:var(--err)">Reabrir</button></div>'
                );
              })
              .join("") || '<div class="empty">Nenhuma data fechada.</div>') +
            "</div>";
          $("#sv-c").onclick = function () {
            tenta(
              G("config_salvar", {
                site_pausado: !$("#cf-p").checked,
                vendas_ate: $("#cf-v").value,
                sinal_pct: +$("#cf-s").value,
                checkin_hora: $("#cf-ci").value,
                checkout_hora: $("#cf-co").value,
                whatsapp: $("#cf-w").value,
                condicoes: $("#cf-c").value,
                politica_pets: $("#cf-pets").value,
              }),
              "Ajustes salvos ✓",
            )
              .then(function () {
                return G("boot");
              })
              .then(function (x) {
                S.boot = x;
                re();
              });
          };
          $("#sv-e").onclick = function () {
            tenta(
              G("config_salvar", {
                empresa_razao: $("#ce-r").value,
                empresa_cnpj: $("#ce-c").value,
                empresa_cadastur: $("#ce-t").value,
                empresa_endereco: $("#ce-e").value,
                fnrh_link: $("#ce-f").value,
              }),
              "Dados da empresa salvos ✓ — o rodapé do site já mostra",
            )
              .then(function () {
                return G("boot");
              })
              .then(function (x) {
                S.boot = x;
                re();
              });
          };
          $("#nf").onclick = function () {
            pergunta(
              "Fechar datas no site",
              null,
              '<div class="row"><label class="f">De<input type="date" name="ini" required></label><label class="f">Até<input type="date" name="fim" required></label></div><label class="f">Motivo (interno)<input name="motivo" maxlength="120"></label>',
              "Fechar",
            ).then(function (o) {
              if (o) tenta(G("fechamento_salvar", o), "Datas fechadas ✓").then(re);
            });
          };
          $$("[data-fd]", O).forEach(function (b) {
            b.onclick = function () {
              tenta(G("fechamento_del", { id: +b.dataset.fd }), "Datas reabertas ✓").then(re);
            };
          });
        }
        if (S._aj === "channex") {
          O.innerHTML = '<div class="empty">Carregando…</div>';
          G0("channex_info")
            .then(function (x) {
              var st = x.configurado
                ? '<span class="tag st-confirmada">✓ conectado' + (x.teste ? " (ambiente de teste)" : "") + "</span>"
                : '<span class="tag st-pre">ainda não conectado</span>';
              var passos =
                '<ol class="tiny" style="margin:6px 0 0;padding-left:18px;line-height:1.7">' +
                '<li>No Channex, crie uma chave de API em Perfil do usuário › API Keys, e pode limitar só à Pousada Maré (<a href="https://help.channex.io/en/articles/8275313-channex-api-key" target="_blank" rel="noopener">passo a passo</a>).</li>' +
                "<li>Copie o código (ID) da propriedade em Properties: ele aparece no endereço da página da pousada no Channex.</li>" +
                '<li>Na Vercel, em <a href="https://vercel.com/dashboard" target="_blank" rel="noopener">projeto › Settings › Environment Variables</a>, crie <b>CHANNEX_API_KEY</b>, <b>CHANNEX_PROPERTY_ID</b> e <b>CHANNEX_WEBHOOK_SECRET</b> (um texto aleatório de 32+ letras e números). Depois, faça um novo deploy.</li>' +
                '<li>No Channex, em Webhooks (<a href="https://docs.channex.io/api-v.1-documentation/webhook-collection" target="_blank" rel="noopener">como funciona</a>), crie um aviso para <b>' +
                esc(location.origin) +
                "/api/channex</b>, evento <b>booking</b>, com o cabeçalho <b>X-Channex-Webhook-Secret</b> igual ao CHANNEX_WEBHOOK_SECRET.</li>" +
                "<li>Volte aqui, ligue cada suíte ao tipo de quarto do Channex e toque em <b>Salvar ligação</b>.</li></ol>";
              var h =
                '<div class="grid g2"><div class="card"><h3>Booking pelo Channex ' +
                st +
                '</h3><p class="muted tiny" style="margin:-4px 0 8px">Quando uma reserva entra, muda ou é cancelada aqui, o Channex recebe na hora quantos quartos de cada suíte ficam livres, e o Booking para de vender o que já está ocupado. Reservas do Booking entram sozinhas no mapa, com origem Booking.</p>' +
                (x.configurado
                  ? (x.webhook
                      ? ""
                      : '<p class="tiny" style="color:var(--err)">Falta o CHANNEX_WEBHOOK_SECRET: sem ele, as reservas do Booking só entram na rotina diária ou pelo botão Buscar reservas.</p>') +
                    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm agua" id="cx-env">Enviar disponibilidade agora</button><button class="btn sm sec" id="cx-pux">Buscar reservas agora</button></div>'
                  : '<p class="tiny"><b>Como conectar:</b></p>' + passos) +
                "</div>" +
                '<div class="card"><h3>Preços no Booking</h3><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="cx-pr" ' +
                (x.precos ? "checked" : "") +
                ' style="width:20px;height:20px"><b>Enviar também os preços</b></label><p class="muted tiny" style="margin:6px 0 10px">Usa os valores do Calendário de preços (diária para 2 pessoas). Deixe desligado se vocês preferem cuidar dos preços direto no Booking.</p><label class="f">Acréscimo para o Booking (%)<input type="number" id="cx-mk" min="-50" max="200" step="1" value="' +
                (x.markup || 0) +
                '"><small class="muted" style="font-weight:400">Ex.: 15 para cobrir a comissão. R$ 680 no site vira R$ 782 no Booking.</small></label><div style="text-align:right;margin-top:10px"><button class="btn sm" id="cx-svp">Salvar</button></div></div></div>';
              h +=
                '<div class="card" style="margin-top:16px"><h3>Ligação das suítes<span class="sp"></span>' +
                (x.configurado ? '<button class="btn sm sec" id="cx-ld">Carregar do Channex</button>' : "") +
                '</h3><p class="muted tiny" style="margin:-4px 0 10px">Cada suíte daqui corresponde a um tipo de quarto (e um plano de tarifa) no Channex. Suíte sem ligação não é enviada.</p><div class="scroll-x"><table class="t"><thead><tr><th>Suíte</th><th>Tipo de quarto no Channex</th><th>Plano de tarifa</th></tr></thead><tbody>' +
                x.categorias
                  .map(function (c) {
                    return (
                      '<tr data-cxc="' +
                      c.id +
                      '"><td><b>' +
                      esc(c.nome) +
                      '</b></td><td><input data-k="rt" placeholder="código do tipo de quarto" value="' +
                      esc(c.channex_room_type || "") +
                      '" style="min-width:220px"></td><td><input data-k="rp" placeholder="código do plano (opcional)" value="' +
                      esc(c.channex_rate_plan || "") +
                      '" style="min-width:220px"></td></tr>'
                    );
                  })
                  .join("") +
                '</tbody></table></div><div style="text-align:right;margin-top:10px"><button class="btn agua" id="cx-sv">Salvar ligação</button></div></div>';
              h +=
                '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Reservas vindas do Channex</h3>' +
                (x.reservas.length
                  ? x.reservas
                      .map(function (r) {
                        return (
                          '<div class="li"><div class="m"><b>' +
                          esc(r.nome || "") +
                          ' <span class="muted">· ' +
                          esc(r.ota || "") +
                          " #" +
                          esc(r.codigo_ota || "") +
                          "</span></b><small>" +
                          esc({ new: "nova", modified: "alterada", cancelled: "cancelada" }[r.status] || r.status || "") +
                          " · " +
                          fdt(r.atualizado_em) +
                          (r.erro ? ' · <span style="color:var(--err)">' + esc(r.erro) + "</span>" : "") +
                          "</small></div>" +
                          (r.reserva_id
                            ? '<button class="btn sm sec" data-res="' + r.reserva_id + '">#' + esc(r.codigo || "") + "</button>"
                            : "") +
                          "</div>"
                        );
                      })
                      .join("")
                  : '<div class="empty">Nenhuma ainda.</div>') +
                "</div>" +
                '<div class="card"><h3>Últimos envios e avisos</h3>' +
                (x.log.length
                  ? x.log
                      .map(function (l) {
                        return (
                          '<div class="li tiny"><div class="m"><b style="color:' +
                          (l.ok ? "inherit" : "var(--err)") +
                          '">' +
                          (l.ok ? "✓ " : "") +
                          esc(
                            {
                              envio: "Envio de disponibilidade",
                              reservas: "Reservas",
                              aviso: "Aviso do Channex",
                              erro: "Erro",
                            }[l.tipo] || l.tipo,
                          ) +
                          "</b><small>" +
                          fdt(l.em) +
                          " · " +
                          esc(l.detalhe) +
                          "</small></div></div>"
                        );
                      })
                      .join("")
                  : '<div class="empty">Nada ainda.</div>') +
                "</div></div>";
              O.innerHTML = h;
              $$("[data-res]", O).forEach(function (b) {
                b.onclick = function () {
                  abreReserva(+b.dataset.res);
                };
              });
              if ($("#cx-env"))
                $("#cx-env").onclick = function () {
                  tenta(G0("channex_enviar"), "Disponibilidade enviada ao Channex ✓").then(re);
                };
              if ($("#cx-pux"))
                $("#cx-pux").onclick = function () {
                  tenta(G0("channex_puxar")).then(function (r) {
                    toast(
                      r.novas + r.alteradas + r.canceladas + r.erros
                        ? "Reservas: " +
                            r.novas +
                            " novas, " +
                            r.alteradas +
                            " alteradas, " +
                            r.canceladas +
                            " canceladas" +
                            (r.erros ? ", " + r.erros + " com erro" : "")
                        : "Nenhuma reserva nova no Channex",
                    );
                    re();
                  });
                };
              $("#cx-svp").onclick = function () {
                tenta(G0("config_salvar", { channex_precos: $("#cx-pr").checked, channex_markup: +$("#cx-mk").value || 0 }), "Salvo ✓")
                  .then(function () {
                    return x.configurado ? G0("channex_enviar") : null;
                  })
                  .then(re);
              };
              $("#cx-sv").onclick = function () {
                var l = $$("[data-cxc]", O).map(function (tr) {
                  return {
                    id: +tr.dataset.cxc,
                    room_type: $('[data-k="rt"]', tr).value.trim(),
                    rate_plan: $('[data-k="rp"]', tr).value.trim(),
                  };
                });
                tenta(G0("channex_mapa_salvar", { categorias: l }), "Ligação salva ✓").then(re);
              };
              if ($("#cx-ld"))
                $("#cx-ld").onclick = function () {
                  tenta(G0("channex_listas")).then(function (ls) {
                    $$("[data-cxc]", O).forEach(function (tr) {
                      var rt = $('[data-k="rt"]', tr),
                        rp = $('[data-k="rp"]', tr),
                        v1 = rt.value,
                        v2 = rp.value;
                      var s1 = document.createElement("select");
                      s1.dataset.k = "rt";
                      s1.innerHTML =
                        '<option value="">— não enviar —</option>' +
                        ls.room_types
                          .map(function (r) {
                            return (
                              '<option value="' +
                              esc(r.id) +
                              '"' +
                              (r.id === v1 ? " selected" : "") +
                              ">" +
                              esc(r.nome) +
                              (r.quartos ? " (" + r.quartos + " quartos)" : "") +
                              "</option>"
                            );
                          })
                          .join("");
                      rt.replaceWith(s1);
                      var s2 = document.createElement("select");
                      s2.dataset.k = "rp";
                      var opt = function () {
                        s2.innerHTML =
                          '<option value="">— sem preço —</option>' +
                          ls.rate_plans
                            .filter(function (p) {
                              return !p.room_type_id || p.room_type_id === s1.value;
                            })
                            .map(function (p) {
                              return (
                                '<option value="' + esc(p.id) + '"' + (p.id === v2 ? " selected" : "") + ">" + esc(p.nome) + "</option>"
                              );
                            })
                            .join("");
                      };
                      opt();
                      s1.onchange = opt;
                      rp.replaceWith(s2);
                    });
                    toast("Escolha o tipo de quarto de cada suíte e salve.");
                  });
                };
            })
            .catch(function (e) {
              O.innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
            });
        }
        if (S._aj === "mensagens") {
          var mm = cfg.msg_modelos && typeof cfg.msg_modelos === "object" ? cfg.msg_modelos : {};
          O.innerHTML =
            '<div class="grid g2"><div class="card"><h3>Pix para o sinal</h3><p class="muted tiny" style="margin:-4px 0 10px">Vai na mensagem “Dados do Pix”.</p><label class="f">Chave Pix<input id="mp-k" maxlength="140" value="' +
            esc(cfgTxt("pix_chave")) +
            '" placeholder="CNPJ, e-mail, telefone ou chave aleatória"></label><label class="f" style="margin-top:10px">Nome que aparece no Pix<input id="mp-n" maxlength="80" value="' +
            esc(cfgTxt("pix_nome")) +
            '"></label><label class="f" style="margin-top:10px">Banco (opcional)<input id="mp-b" maxlength="60" value="' +
            esc(cfgTxt("pix_banco")) +
            '"></label></div>' +
            '<div class="card"><h3>Avaliação</h3><p class="muted tiny" style="margin:-4px 0 10px">Link que vai na mensagem “Pedir avaliação”. No Google: abra o perfil da pousada › Pedir avaliações › copiar link.</p><label class="f">Link para avaliar a pousada<input id="mp-a" maxlength="300" value="' +
            esc(cfgTxt("link_avaliacao")) +
            '" placeholder="https://g.page/r/..."></label></div></div>' +
            '<div class="card" style="margin-top:16px"><h3>Textos das mensagens</h3><p class="muted tiny" style="margin:-4px 0 6px">As palavras entre chaves são trocadas pelos dados da reserva. Se uma delas estiver vazia (ex.: sem banco cadastrado), a linha inteira some.</p><details style="margin-bottom:12px"><summary style="font-size:15px">Ver as palavras que dá para usar</summary><div class="chips" style="margin-top:8px">' +
            MSG_VARS.map(function (x) {
              return '<span class="tag" title="' + esc(x[1]) + '">{' + x[0] + '} <span style="opacity:.7">' + esc(x[1]) + "</span></span>";
            }).join("") +
            "</div></details>" +
            MSG_TIPOS.map(function (x) {
              return (
                '<label class="f" style="margin-top:12px">' +
                esc(x[1]) +
                ' <span class="muted" style="font-weight:400">· ' +
                esc(x[2]) +
                '</span><textarea data-mm="' +
                x[0] +
                '" rows="7">' +
                esc(mm[x[0]] || MSG_PADRAO[x[0]]) +
                '</textarea></label><div style="text-align:right"><button type="button" class="btn sm ghost" data-mr="' +
                x[0] +
                '">Voltar ao texto padrão</button></div>'
              );
            }).join("") +
            "</div>" +
            '<div style="text-align:right;margin-top:12px"><button class="btn agua" id="sv-m">Salvar mensagens</button></div>';
          $$("[data-mr]", O).forEach(function (b) {
            b.onclick = function () {
              $('[data-mm="' + b.dataset.mr + '"]', O).value = MSG_PADRAO[b.dataset.mr];
            };
          });
          $("#sv-m").onclick = function () {
            var m = {};
            $$("[data-mm]", O).forEach(function (a) {
              if (a.value.trim() && a.value.trim() !== MSG_PADRAO[a.dataset.mm]) m[a.dataset.mm] = a.value.trim();
            });
            tenta(
              G("config_salvar", {
                pix_chave: $("#mp-k").value,
                pix_nome: $("#mp-n").value,
                pix_banco: $("#mp-b").value,
                link_avaliacao: $("#mp-a").value.trim(),
                msg_modelos: m,
              }),
              "Mensagens salvas ✓",
            )
              .then(function () {
                return G("boot");
              })
              .then(function (x) {
                S.boot = x;
                re();
              });
          };
        }
        if (S._aj === "quartos") {
          O.innerHTML =
            '<div class="card"><h3>Quartos (aparecem no mapa)<span class="sp"></span><button class="btn sm agua" id="nq">+ Quarto</button></h3><div class="scroll-x"><table class="t"><thead><tr><th>Ordem</th><th>Nome</th><th>Legenda</th><th>Suíte (categoria)</th><th>Ativo</th><th></th></tr></thead><tbody>' +
            S.boot.quartos
              .map(function (q) {
                return (
                  '<tr data-qr="' +
                  q.id +
                  '"><td><input type="number" data-k="ordem" value="' +
                  q.ordem +
                  '" style="width:64px"></td><td><input data-k="nome" value="' +
                  esc(q.nome) +
                  '" maxlength="60"></td><td><input data-k="codigo" value="' +
                  esc(q.codigo || "") +
                  '" maxlength="12" style="width:90px;text-transform:uppercase"></td><td><select data-k="categoria_id">' +
                  d.categorias
                    .map(function (c) {
                      return (
                        '<option value="' + c.id + '" ' + (c.id === q.categoria_id ? "selected" : "") + ">" + esc(c.nome) + "</option>"
                      );
                    })
                    .join("") +
                  '</select></td><td><input type="checkbox" data-k="ativo" ' +
                  (q.ativo ? "checked" : "") +
                  '></td><td><button class="btn sm" data-qs="' +
                  q.id +
                  '">Salvar</button></td></tr>'
                );
              })
              .join("") +
            "</tbody></table></div></div>";
          $$("[data-qs]", O).forEach(function (b) {
            b.onclick = function () {
              var tr = b.closest("tr"),
                g = function (k) {
                  return $('[data-k="' + k + '"]', tr);
                };
              tenta(
                G("quarto_salvar", {
                  id: +b.dataset.qs,
                  nome: g("nome").value,
                  codigo: g("codigo").value,
                  categoria_id: +g("categoria_id").value,
                  ordem: +g("ordem").value,
                  ativo: g("ativo").checked,
                }),
                "Quarto salvo ✓",
              )
                .then(function () {
                  return G("boot");
                })
                .then(function (x) {
                  S.boot = x;
                });
            };
          });
          $("#nq").onclick = function () {
            pergunta(
              "Novo quarto",
              null,
              '<label class="f">Nome<input name="nome" required></label><label class="f">Suíte<select name="categoria_id">' +
                d.categorias
                  .map(function (c) {
                    return '<option value="' + c.id + '">' + esc(c.nome) + "</option>";
                  })
                  .join("") +
                '</select></label><label class="f">Ordem no mapa<input type="number" name="ordem" value="' +
                (S.boot.quartos.length + 1) +
                '"></label>',
            ).then(function (o) {
              if (o)
                tenta(G("quarto_salvar", o), "Quarto criado ✓")
                  .then(function () {
                    return G("boot");
                  })
                  .then(function (x) {
                    S.boot = x;
                    re();
                  });
            });
          };
          $$("[data-cs]", O).forEach(function (b) {
            b.onclick = function () {
              var c = b.closest("[data-cat]"),
                g = function (k) {
                  return $('[data-k="' + k + '"]', c);
                };
              tenta(
                G("categoria_salvar", {
                  id: +b.dataset.cs,
                  nome: g("nome").value,
                  resumo: g("resumo").value,
                  descricao: g("descricao").value,
                  capacidade: +g("capacidade").value,
                  no_site: g("no_site").checked,
                  caracteristicas: g("caracteristicas")
                    .value.split(",")
                    .map(function (s) {
                      return s.trim();
                    })
                    .filter(Boolean),
                  fotos: g("fotos")
                    .value.split(/\s+/)
                    .filter(function (s) {
                      return /^https:\/\//.test(s);
                    }),
                }),
                "Suíte salva ✓",
              );
            };
          });
        }
        if (S._aj === "videos") {
          O.innerHTML =
            '<div class="card"><h3>Vídeos curtos do site<span class="sp"></span><label class="btn sm agua" style="cursor:pointer"><input type="file" accept="video/mp4,video/quicktime,video/webm" id="vf" hidden>Enviar vídeo do celular</label><button class="btn sm sec" id="vl">+ Colar link</button></h3><p class="muted tiny" style="margin:-4px 0 10px">Vídeos em pé (formato reels), até 200 MB. Aparecem no site em um carrossel que toca sozinho, sem som. Também aceita link de Reels do Instagram ou YouTube Shorts.</p><div id="vprog" class="hide tiny" style="margin-bottom:10px"></div>' +
            (d.videos
              .map(function (v) {
                return (
                  '<div class="li"><div style="width:54px;height:80px;border-radius:8px;background:#0B3B47 center/cover;flex:none;' +
                  (v.capa ? "background-image:url(" + esc(v.capa) + ")" : "") +
                  '"></div><div class="m"><b>' +
                  esc(v.titulo || "(sem título)") +
                  '</b><small style="word-break:break-all">' +
                  esc(v.url) +
                  '</small></div><button class="btn sm sec" data-ve="' +
                  v.id +
                  '">Editar</button><button class="btn sm ghost" data-vd="' +
                  v.id +
                  '" style="color:var(--err)">×</button></div>'
                );
              })
              .join("") || '<div class="empty">Nenhum vídeo ainda.</div>') +
            "</div>";
          var fv = function (v) {
            pergunta(
              v.id ? "Editar vídeo" : "Novo vídeo",
              null,
              '<label class="f">Título<input name="titulo" maxlength="80" value="' +
                esc(v.titulo || "") +
                '" placeholder="ex.: Pôr do sol na varanda"></label><label class="f">Link do vídeo (https)<input name="url" required value="' +
                esc(v.url || "") +
                '"></label><label class="f">Capa (link de imagem, opcional)<input name="capa" value="' +
                esc(v.capa || "") +
                '"></label><label class="f">Ordem<input type="number" name="ordem" value="' +
                (v.ordem || 0) +
                '"></label>',
            ).then(function (o) {
              if (o) tenta(G("video_salvar", Object.assign({ id: v.id || null }, o)), "Vídeo salvo ✓").then(re);
            });
          };
          $("#vl").onclick = function () {
            fv({});
          };
          $$("[data-ve]", O).forEach(function (b) {
            b.onclick = function () {
              fv(
                d.videos.filter(function (v) {
                  return v.id === +b.dataset.ve;
                })[0],
              );
            };
          });
          $$("[data-vd]", O).forEach(function (b) {
            b.onclick = function () {
              var v = d.videos.filter(function (x) {
                return x.id === +b.dataset.vd;
              })[0];
              confirma("Apagar vídeo?", "Ele sai do site.", "Apagar", "danger").then(function (s) {
                if (!s) return;
                tenta(G("video_del", { id: v.id }), "Apagado").then(function () {
                  if (!DEMO && /blob\.vercel-storage\.com/.test(v.url))
                    api("/api/video", { acao: "apagar", url: v.url }).catch(function () {});
                  re();
                });
              });
            };
          });
          $("#vf").onchange = function () {
            var f = this.files[0];
            if (!f) return;
            if (f.size > 200 * 1024 * 1024) {
              toast("Vídeo maior que 200 MB. Diminua no celular antes.", true);
              return;
            }
            if (DEMO) {
              toast("No modo demonstração o envio de arquivo fica desligado. Use “Colar link”.", true);
              return;
            }
            var pr = $("#vprog");
            pr.classList.remove("hide");
            pr.textContent = "Enviando… 0%";
            import("/js/vendor/blob-upload.js")
              .then(function (m) {
                var nome =
                  "videos/" + Date.now().toString(36) + "." + (f.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
                return m.upload(nome, f, {
                  access: "public",
                  handleUploadUrl: "/api/video",
                  contentType: f.type || "video/mp4",
                  multipart: f.size > 8 * 1024 * 1024,
                  onUploadProgress: function (p) {
                    pr.textContent = "Enviando… " + Math.round(p.percentage) + "%";
                  },
                });
              })
              .then(function (b) {
                pr.textContent = "Gerando capa…";
                return capaDoVideo(f).then(function (cap) {
                  return cap
                    ? import("/js/vendor/blob-upload.js")
                        .then(function (m) {
                          return m.upload("capas/" + Date.now().toString(36) + ".jpg", cap, {
                            access: "public",
                            handleUploadUrl: "/api/video",
                            contentType: "image/jpeg",
                          });
                        })
                        .then(function (c) {
                          return { url: b.url, capa: c.url };
                        })
                    : { url: b.url, capa: "" };
                });
              })
              .then(function (x) {
                return G("video_salvar", {
                  url: x.url,
                  capa: x.capa,
                  titulo: f.name.replace(/\.[^.]+$/, "").slice(0, 60),
                });
              })
              .then(function () {
                toast("Vídeo publicado no site ✓");
                re();
              })
              .catch(function (e) {
                pr.textContent = "";
                toast(e.message || "Falha no envio", true);
              });
          };
        }
        if (S._aj === "usuarios") {
          O.innerHTML =
            '<div class="card"><h3>Quem acessa a gestão<span class="sp"></span><button class="btn sm agua" id="nu">+ Criar acesso</button></h3><p class="muted tiny" style="margin:-4px 0 10px">Cadastre cada pessoa da equipe e marque o que ela pode acessar. O <b>dono</b> sempre vê tudo, inclusive esta tela.</p>' +
            d.usuarios
              .map(function (u) {
                var ar = u.papel === "dono" ? null : u.areas && u.areas.length ? u.areas : AREAS_PADRAO[u.papel] || [];
                return (
                  '<div class="li"><div class="m"><b>' +
                  esc(u.nome) +
                  "</b><small>" +
                  esc(u.login) +
                  " · " +
                  PAPEL[u.papel] +
                  (u.ativo ? "" : " · <b style='color:var(--err)'>desativado</b>") +
                  '</small><div class="us-ar">' +
                  (ar
                    ? ar
                        .map(function (k) {
                          var x = AREAS.filter(function (a) {
                            return a[0] === k;
                          })[0];
                          return x ? '<span class="tag">' + esc(x[1]) + "</span>" : "";
                        })
                        .join("") || '<span class="tiny muted">Só a tela Hoje</span>'
                    : '<span class="tag" style="background:var(--mar);color:#fff">Acesso total</span>') +
                  '</div></div><button class="btn sm sec" data-ue="' +
                  u.id +
                  '">Editar</button></div>'
                );
              })
              .join("") +
            "</div>" +
            '<div class="card" style="margin-top:16px"><h3>Minha senha</h3><div class="row"><label class="f">Senha atual<input type="password" id="ps-a" autocomplete="current-password"></label><label class="f">Nova senha (8+ letras e números)<input type="password" id="ps-n" autocomplete="new-password"></label><button class="btn" id="ps-s" style="flex:0 0 auto">Trocar</button></div></div>';
          var fu = function (u) {
            pergunta(
              u.id ? "Editar usuário" : "Novo acesso",
              u.id
                ? "Deixe a senha em branco para manter a atual. Trocar a senha ou desativar desconecta a pessoa de todos os aparelhos."
                : null,
              '<label class="f">Nome<input name="nome" required value="' +
                esc(u.nome || "") +
                '"></label><label class="f">Login<input name="login" required pattern="[a-z0-9._-]{3,40}" value="' +
                esc(u.login || "") +
                '" autocapitalize="none"></label><label class="f">Função<select name="papel" id="us-p"><option value="equipe">Equipe</option><option value="recepcao" ' +
                (u.papel === "recepcao" ? "selected" : "") +
                '>Recepção</option><option value="dono" ' +
                (u.papel === "dono" ? "selected" : "") +
                '>Dono (acesso total)</option></select></label><fieldset class="us-fs" id="us-fs"><legend>O que essa pessoa pode acessar</legend>' +
                AREAS.map(function (a) {
                  var on = (u.areas && u.areas.length ? u.areas : AREAS_PADRAO[u.papel || "equipe"] || []).indexOf(a[0]) >= 0;
                  return (
                    '<label class="us-ck"><input type="checkbox" data-area="' +
                    a[0] +
                    '" ' +
                    (on ? "checked" : "") +
                    "><span><b>" +
                    esc(a[1]) +
                    "</b><small>" +
                    esc(a[2]) +
                    "</small></span></label>"
                  );
                }).join("") +
                '</fieldset><label class="f">' +
                (u.id ? "Nova senha (opcional)" : "Senha inicial") +
                '<input name="senha" type="password" ' +
                (u.id ? "" : "required") +
                ' minlength="8" autocomplete="new-password"></label>' +
                (u.id
                  ? '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" ' +
                    (u.ativo !== false ? "checked" : "") +
                    ">Acesso ativo</label>"
                  : ""),
            ).then(function (o) {
              if (o)
                tenta(
                  G("usuario_salvar", Object.assign({ id: u.id || null, ativo: u.id ? o.ativo : true }, o, { areas: S._usAr || [] })),
                  "Usuário salvo ✓",
                ).then(re);
            });
            var fs = $("#us-fs"),
              sp = $("#us-p"),
              le = function () {
                S._usAr = $$("[data-area]", fs)
                  .filter(function (c) {
                    return c.checked;
                  })
                  .map(function (c) {
                    return c.dataset.area;
                  });
              };
            var tr = function (prefill) {
              var dn = sp.value === "dono";
              fs.classList.toggle("off", dn);
              $$("[data-area]", fs).forEach(function (c) {
                c.disabled = dn;
                if (dn) c.checked = true;
                else if (prefill) c.checked = (AREAS_PADRAO[sp.value] || []).indexOf(c.dataset.area) >= 0;
              });
              le();
            };
            sp.onchange = function () {
              tr(true);
            };
            fs.onchange = le;
            tr(false);
          };
          $("#nu").onclick = function () {
            fu({});
          };
          $$("[data-ue]", O).forEach(function (b) {
            b.onclick = function () {
              fu(
                d.usuarios.filter(function (u) {
                  return u.id === +b.dataset.ue;
                })[0],
              );
            };
          });
          $("#ps-s").onclick = function () {
            tenta(api("/api/auth", { acao: "senha", atual: $("#ps-a").value, nova: $("#ps-n").value }), "Senha trocada ✓").then(
              function () {
                $("#ps-a").value = "";
                $("#ps-n").value = "";
              },
            );
          };
        }
      })
      .catch(function (e) {
        O.innerHTML = '<div class="card empty">' + esc(e.message) + "</div>";
      });
  };
  function capaDoVideo(file) {
    return new Promise(function (ok) {
      try {
        var v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.preload = "metadata";
        v.src = URL.createObjectURL(file);
        v.onloadeddata = function () {
          v.currentTime = Math.min(1, (v.duration || 2) / 3);
        };
        v.onseeked = function () {
          var c = document.createElement("canvas"),
            w = 480;
          c.width = w;
          c.height = Math.round((w * v.videoHeight) / v.videoWidth) || 853;
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          c.toBlob(
            function (b) {
              URL.revokeObjectURL(v.src);
              ok(b);
            },
            "image/jpeg",
            0.78,
          );
        };
        v.onerror = function () {
          ok(null);
        };
        setTimeout(function () {
          ok(null);
        }, 8000);
      } catch (e) {
        ok(null);
      }
    });
  }

  /* =================== Busca rápida (Ctrl+K) =================== */
  function abreBusca() {
    if (!pode("reservas")) return;
    S._busca = 1;
    ir("reservas");
  }
  function fechaBusca() {
    $("#cmd").classList.remove("on");
    if (!$("#modal").classList.contains("on")) $("#mov").classList.remove("on");
  }
  $("#bt-busca").onclick = abreBusca;
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      abreBusca();
    }
    if (e.key === "Escape") fechaBusca();
  });
  $("#mov").addEventListener("click", fechaBusca);
  var cmdT;
  $("#cmd-i").addEventListener("input", function () {
    var v = this.value.trim();
    clearTimeout(cmdT);
    if (v.length < 2) return;
    cmdT = setTimeout(function () {
      G("reservas_busca", { q: v }).then(function (r) {
        $("#cmd-r").innerHTML =
          r.itens
            .slice(0, 12)
            .map(function (x, i) {
              return (
                '<button data-cr="' +
                x.id +
                '" class="' +
                (i === 0 ? "on" : "") +
                '"><div style="flex:1;min-width:0"><b style="font-weight:500">' +
                esc(x.nome) +
                "</b> <small>#" +
                esc(x.codigo) +
                "</small><br><small>" +
                fd(x.checkin) +
                " → " +
                fd(x.checkout, { day: "2-digit", month: "2-digit", year: "2-digit" }) +
                (x.quartos ? " · " + esc(x.quartos) : "") +
                "</small></div>" +
                stTag(x.status) +
                "</button>"
              );
            })
            .join("") || '<div class="empty" style="font-size:15px">Nada encontrado.</div>';
      });
    }, 250);
  });
  $("#cmd-i").addEventListener("keydown", function (e) {
    var l = $$("#cmd-r button"),
      i = l.findIndex(function (b) {
        return b.classList.contains("on");
      });
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!l.length) return;
      l[i] && l[i].classList.remove("on");
      i = (i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length;
      l[i].classList.add("on");
      l[i].scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && l[i]) {
      l[i].click();
    }
  });
  $("#cmd-r").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cr]");
    if (b) {
      fechaBusca();
      abreReserva(+b.dataset.cr);
    }
  });
  /* números que contam ao aparecer */
  function contaNumeros() {
    $$(".kpi b").forEach(function (el) {
      if (el.dataset.c) return;
      el.dataset.c = 1;
      var t = el.innerHTML,
        m = t.match(/^(\D*?)(\d[\d.]*)(.*)$/s);
      if (!m || /R\$/.test(t)) return;
      var alvo = +m[2].replace(/\./g, "");
      if (!(alvo > 1)) return;
      var t0 = performance.now();
      (function q(n) {
        var k = Math.min(1, (n - t0) / 700),
          v = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
        el.innerHTML = m[1] + v + m[3];
        if (k < 1) requestAnimationFrame(q);
      })(t0);
    });
  }
  new MutationObserver(function () {
    contaNumeros();
  }).observe(document.getElementById("view"), { childList: true, subtree: true });

  boot();
})();

(function () {
  var mq = matchMedia("(max-width:900px)");
  function rot() {
    if (!mq.matches) return;
    document.querySelectorAll("table.t").forEach(function (t) {
      if (t.dataset.rot === String(t.rows.length)) return;
      var hs = [].map.call(t.querySelectorAll("thead th"), function (h) {
        return h.textContent.trim();
      });
      t.querySelectorAll("tbody tr").forEach(function (r) {
        [].forEach.call(r.cells, function (c, i) {
          if (i && hs[i] && !c.dataset.l) c.dataset.l = hs[i];
        });
      });
      t.dataset.rot = String(t.rows.length);
    });
  }
  var tm;
  new MutationObserver(function () {
    clearTimeout(tm);
    tm = setTimeout(rot, 30);
  }).observe(document.body, { childList: true, subtree: true });
  rot();
})();

try {
  if (sessionStorage.mareDemoX) document.body.classList.add("demo-x-on");
} catch (e) {}

(function () {
  var S =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  function liga() {
    var w = document.getElementById("mw");
    if (!w || w.parentNode.classList.contains("mw-cx")) return;
    var cx = document.createElement("div");
    cx.className = "mw-cx";
    w.parentNode.insertBefore(cx, w);
    cx.appendChild(w);
    cx.insertAdjacentHTML(
      "beforeend",
      '<button type="button" class="mw-s e" aria-label="Ver dias anteriores">' +
        S +
        '</button><button type="button" class="mw-s d" aria-label="Ver próximos dias">' +
        S +
        "</button>",
    );
    var vai = function (s) {
      var c = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cell")) || 44,
        m = w.scrollWidth - w.clientWidth;
      var p = innerWidth < 900 ? 2 : 3;
      if ((s < 0 && w.scrollLeft > 4) || (s > 0 && w.scrollLeft < m - 4)) w.scrollBy({ left: s * c * p, behavior: "smooth" });
      else if (window.__mareShift) window.__mareShift(s * 7, c);
      else {
        var b = document.getElementById(s < 0 ? "mp-p" : "mp-n");
        if (b) b.click();
      }
    };
    cx.querySelector(".mw-s.e").onclick = function () {
      vai(-1);
    };
    cx.querySelector(".mw-s.d").onclick = function () {
      vai(1);
    };
    cx.insertAdjacentHTML(
      "beforebegin",
      '<div class="mw-nav"><button type="button" class="btn sec" data-mwn="-1">' +
        S +
        'Dias anteriores</button><button type="button" class="btn sec" data-mwn="1">Próximos dias' +
        S +
        "</button></div>",
    );
    var nv = cx.previousElementSibling;
    nv.querySelectorAll("[data-mwn]").forEach(function (b) {
      b.onclick = function () {
        vai(+b.dataset.mwn);
      };
    });
  }
  new MutationObserver(liga).observe(document.body, { childList: true, subtree: true });
  liga();
})();

/* Barra lateral que recolhe: lembra a escolha; sem escolha, recolhe sozinha em telas médias.
   Recolhida, mostra só os ícones e abre por cima do conteúdo ao passar o mouse. Atalho: tecla [ */
(function () {
  var b = document.body,
    tg = document.getElementById("nav-tg"),
    nav = document.getElementById("nav");
  if (!tg || !nav) return;
  var pref = function () {
    try {
      return localStorage.mareNav2 || "";
    } catch (e) {
      return "";
    }
  };
  var aplica = function () {
    var p = pref(),
      min = p !== "max"; // fecha sozinha; só fica aberta se a pessoa fixar
    b.classList.toggle("nav-min", min);
    tg.setAttribute("aria-label", min ? "Deixar o menu sempre aberto" : "Menu fecha sozinho");
    tg.title = (min ? "Deixar o menu sempre aberto" : "Fazer o menu fechar sozinho") + " ( [ )";
  };
  var alterna = function () {
    var min = !b.classList.contains("nav-min");
    try {
      localStorage.mareNav2 = min ? "min" : "max";
    } catch (e) {}
    nav.classList.remove("peek");
    aplica();
  };
  tg.addEventListener("click", alterna);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "[" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    alterna();
  });
  // Recolhida: abre por cima ao passar o mouse (com uma pequena espera, para não abrir sem querer)
  var tm;
  nav.addEventListener("mouseenter", function () {
    if (!b.classList.contains("nav-min")) return;
    clearTimeout(tm);
    tm = setTimeout(function () {
      nav.classList.add("peek");
    }, 250);
  });
  nav.addEventListener("mouseleave", function () {
    clearTimeout(tm);
    nav.classList.remove("peek");
  });
  nav.addEventListener("click", function (e) {
    // escolheu uma tela: a barra fecha sozinha (menos ao abrir/fechar a lista de uma seção)
    if (e.target.closest(".nv-sv")) return;
    if (e.target.closest(".nv, .nvs")) {
      clearTimeout(tm);
      nav.classList.remove("peek");
    }
  });
  // seta da seção: abre/fecha a lista sem trocar de tela
  nav.addEventListener(
    "click",
    function (e) {
      var sv = e.target.closest(".nv-sv");
      if (!sv || (b.classList.contains("nav-min") && !nav.classList.contains("peek"))) return;
      var g = sv.closest(".nv-g");
      if (!g || g.classList.contains("on")) return;
      e.stopPropagation();
      e.preventDefault();
      var ab = !g.classList.contains("ab");
      nav.querySelectorAll(".nv-g.ab:not(.on)").forEach(function (x) {
        x.classList.remove("ab");
      });
      g.classList.toggle("ab", ab);
    },
    true,
  );
  // passar o mouse sobre uma seção abre a lista dela (e fecha as outras que não são a atual)
  var ht;
  nav.addEventListener("mouseover", function (e) {
    var g = e.target.closest(".nv-g");
    if (!g || g.classList.contains("ab")) return;
    if (b.classList.contains("nav-min") && !nav.classList.contains("peek")) return;
    clearTimeout(ht);
    ht = setTimeout(function () {
      nav.querySelectorAll(".nv-g.ab:not(.on)").forEach(function (x) {
        if (x !== g) x.classList.remove("ab");
      });
      g.classList.add("ab");
    }, 120);
  });
  nav.addEventListener("mouseleave", function () {
    clearTimeout(ht);
    nav.querySelectorAll(".nv-g.ab:not(.on)").forEach(function (x) {
      x.classList.remove("ab");
    });
  });
  // recolhida: ao passar o mouse no ícone de uma seção, mostra as telas dela ao lado
  var fly = document.createElement("div");
  fly.id = "nv-fly";
  fly.setAttribute("role", "menu");
  document.body.appendChild(fly);
  var ft,
    abreFly = function (g) {
      var h = g.querySelector(".nv-h"),
        r = h.getBoundingClientRect();
      fly.innerHTML =
        '<div class="nf-t">' +
        (h.getAttribute("title") || "") +
        "</div>" +
        Array.prototype.map
          .call(g.querySelectorAll(".nvs"), function (x) {
            return x.outerHTML;
          })
          .join("");
      fly.classList.add("on");
      fly.style.top = Math.max(8, Math.min(r.top - 6, innerHeight - fly.offsetHeight - 8)) + "px";
      fly.style.left = r.right + 10 + "px";
    },
    fechaFly = function () {
      fly.classList.remove("on");
    };
  nav.addEventListener("mouseover", function (e) {
    if (!b.classList.contains("nav-min") || true) return; // a barra inteira abre ao passar o mouse
    var g = e.target.closest(".nv-g");
    clearTimeout(ft);
    if (g) abreFly(g);
    else if (e.target.closest(".nv")) fechaFly();
  });
  nav.addEventListener("mouseleave", function () {
    ft = setTimeout(fechaFly, 220);
  });
  fly.addEventListener("mouseenter", function () {
    clearTimeout(ft);
  });
  fly.addEventListener("mouseleave", function () {
    ft = setTimeout(fechaFly, 220);
  });
  fly.addEventListener("click", function (e) {
    if (e.target.closest("[data-tab]")) setTimeout(fechaFly, 0);
  });
  var rt;
  addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(aplica, 120);
  });
  aplica();
})();

/* Mapa: arraste a faixa das datas para andar pelos dias (mouse ou dedo); perto do fim, carrega mais dias */
(function () {
  var ini = null;
  document.addEventListener("pointerdown", function (e) {
    var hd = e.target.closest && e.target.closest("#mw .map-head");
    if (!hd || e.button > 0) return;
    var w = document.getElementById("mw");
    ini = { x: e.clientX, sl: w.scrollLeft, w: w, mov: false, id: e.pointerId };
  });
  document.addEventListener("pointermove", function (e) {
    if (!ini || e.pointerId !== ini.id) return;
    var dx = e.clientX - ini.x;
    if (!ini.mov && Math.abs(dx) < 6) return;
    if (!ini.mov) {
      ini.mov = true;
      document.body.classList.add("mw-arrasta");
    }
    ini.w.scrollLeft = ini.sl - dx;
    e.preventDefault();
  });
  var solta = function (e) {
    if (!ini) return;
    var w = ini.w,
      mov = ini.mov,
      dx = e.clientX - ini.x,
      m = w.scrollWidth - w.clientWidth;
    ini = null;
    document.body.classList.remove("mw-arrasta");
    if (!mov) return;
    // impede que o "soltar" vire clique no dia
    var trava = function (ev) {
      ev.stopPropagation();
      ev.preventDefault();
    };
    document.addEventListener("click", trava, true);
    setTimeout(function () {
      document.removeEventListener("click", trava, true);
    }, 50);
    var c = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cell")) || 44;
    if (window.__mareShift) {
      if (dx > c * 2 && w.scrollLeft <= 2) window.__mareShift(-7, c);
      else if (dx < -c * 2 && w.scrollLeft >= m - 2) window.__mareShift(7, c);
    }
  };
  document.addEventListener("pointerup", solta);
  document.addEventListener("pointercancel", solta);
})();
