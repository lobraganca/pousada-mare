(function () {
  "use strict";
  var P = new URLSearchParams(location.search),
    TK = P.get("t") || "",
    V = ["cafe", "suites", "escala"].indexOf(P.get("v")) >= 0 ? P.get("v") : "suites";
  var hoje = function () {
    var d = new Date(Date.now() - 3 * 3600e3);
    return d.toISOString().slice(0, 10);
  };
  var add = function (s, n) {
    var d = new Date(s + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  var dias = function (a, b) {
    return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
  };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var dCurto = function (d) {
    return +d.slice(8) + "-" + MES[+d.slice(5, 7) - 1] + ".";
  };
  var dLongo = function (d, o) {
    return new Date(d + "T12:00:00Z").toLocaleDateString("pt-BR", Object.assign({ timeZone: "UTC" }, o));
  };
  var S = { mes: P.get("m") || hoje().slice(0, 7), pes: P.get("p") || "0", dia: P.get("d") || hoje(), dados: null };
  var $ = function (s) {
    return document.querySelector(s);
  };

  function busca(ini, fim) {
    var u = "/api/public?a=equipe&t=" + encodeURIComponent(TK) + "&ini=" + ini + "&fim=" + fim;
    return fetch(u, { cache: "no-store" })
      .then(function (r) {
        if (r.status === 403)
          return r.json().then(function (j) {
            var e = new Error(j.erro || "Link inválido.");
            e.fim = 1;
            throw e;
          });
        if (!r.ok || (r.headers.get("content-type") || "").indexOf("json") < 0) throw new Error("offline");
        return r.json();
      })
      .catch(function (e) {
        if (e.fim) throw e;
        return demo().then(function () {
          return window.MareDemo.equipe({ t: TK, ini: ini, fim: fim });
        });
      });
  }
  function demo() {
    return new Promise(function (ok, no) {
      if (window.MareDemo) return ok();
      var s = document.createElement("script");
      s.src = "/js/demo.js";
      s.onload = ok;
      s.onerror = function () {
        no(new Error("Sem conexão com o sistema."));
      };
      document.head.appendChild(s);
    });
  }

  /* quem limpa o quê: vem da gestão; se ainda não foi definido, usa a divisão combinada */
  function equipes(d) {
    if (d.pessoal) return d.equipes || [];
    var qs = d.quartos,
      num = function (q) {
        var m = String(q.nome).match(/\d+/);
        return m ? +m[0] : null;
      },
      chale = function (q) {
        return /chal/i.test(q.nome);
      };
    var eq =
      d.equipes && d.equipes.length
        ? d.equipes
        : [
            { nome: "Marília", n: [5, 6, 7, 8, 9, 11], c: 1 },
            { nome: "Jeizy", n: [1, 2, 3, 4, 10, 12], c: 1 },
          ].map(function (e) {
            return {
              nome: e.nome,
              quartos: qs
                .filter(function (q) {
                  return e.n.indexOf(num(q)) >= 0 || (e.c && chale(q));
                })
                .map(function (q) {
                  return q.id;
                }),
            };
          });
    var tem = {};
    eq.forEach(function (e) {
      e.quartos.forEach(function (id) {
        tem[id] = 1;
      });
    });
    var sem = qs.filter(function (q) {
      return !tem[q.id];
    });
    if (sem.length)
      eq = eq.concat([
        {
          nome: "Sem responsável",
          quartos: sem.map(function (q) {
            return q.id;
          }),
        },
      ]);
    return eq;
  }
  var nomeQ = function (id) {
    var q = S.dados.quartos.filter(function (x) {
      return x.id === id;
    })[0];
    return q ? q.nome : "?";
  };
  var curtoQ = function (id) {
    var n = nomeQ(id),
      m = n.match(/\d+/);
    var c = n.match(/conjugad\w*\s*(\d+\s*\/\s*\d+)/i);
    if (c) return "C " + c[1].replace(/\s/g, "");
    return /chal/i.test(n) ? "Chalé" : m ? String(+m[0]) : n;
  };

  function limpeza() {
    var d = S.dados,
      eq = equipes(d),
      k = Math.min(+S.pes || 0, eq.length - 1),
      e = eq[k],
      ini = S.mes + "-01",
      fim = add(add(ini, 32).slice(0, 8) + "01", -1),
      hj = hoje();
    var its = d.itens.filter(function (o) {
      return e.quartos.indexOf(o.quarto_id) >= 0 && o.checkout >= ini && o.checkin <= fim;
    });
    var nomeMes = dLongo(ini, { month: "long" });
    var h =
      '<div class="ctrl"><div class="nav"><button id="ant" aria-label="Mês anterior">‹</button><b>' +
      dLongo(ini, { month: "long", year: "numeric" }) +
      '</b><button id="prox" aria-label="Próximo mês">›</button></div>' +
      '<div class="chips">' +
      eq
        .map(function (x, i) {
          return '<button data-p="' + i + '"' + (i === k ? ' class="on"' : "") + ">" + esc(x.nome) + "</button>";
        })
        .join("") +
      '</div><span class="atual">Atualizado agora com as reservas do sistema</span></div>';
    h +=
      '<div class="cab"><img src="/img/logo-mare.svg" alt=""><span>Cronograma limpeza hotelaria / ' +
      esc(nomeMes) +
      '</span><span class="q">' +
      esc(e.nome) +
      '</span><span class="q">' +
      e.quartos.map(curtoQ).join("/") +
      "</span></div>";
    if (!its.length) h += '<div class="vazio">Nenhuma hospedagem nestas suítes em ' + esc(nomeMes) + ".</div>";
    else {
      h +=
        '<div class="grade">' +
        its
          .map(function (o) {
            var n = dias(o.checkin, o.checkout),
              pes = o.adultos + o.criancas,
              ls = "";
            for (var i = 0; i <= n; i++) {
              var dd = add(o.checkin, i),
                cls = (i === 0 ? " e" : "") + (i === n ? " s" : "") + (dd === hj ? " h" : "");
              ls +=
                '<div class="dia' +
                cls +
                '"><span>' +
                dCurto(dd) +
                "</span>" +
                (i === 0 ? "<span>Entrada</span>" : i === n ? "<span>Saída</span>" : "<span></span><span></span>") +
                "</div>";
            }
            return (
              '<div class="cart"><div class="r info"><span>Hóspede:</span><b>' +
              esc(o.hospede) +
              '</b></div><div class="r info"><span>Suíte:</span><b>' +
              esc(curtoQ(o.quarto_id)) +
              '</b></div><div class="r info"><span>Configuração:</span><b>' +
              esc(o.camas || (pes <= 2 ? "Casal" : "—")) +
              '</b></div><div class="r info"><span>Pessoas:</span><b>' +
              o.adultos +
              (o.criancas ? " + " + o.criancas + " crian." : "") +
              '</b></div><div class="r info"><span>Quant. diária:</span><b>' +
              n +
              "</b></div>" +
              ls +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    }
    h +=
      '<p class="dica">Amarelo: dia da entrada · Vermelho: dia da saída · Contorno azul: hoje. As colunas em branco são para marcar a arrumação.</p>';
    $("#app").innerHTML = h;
    $("#ant").onclick = function () {
      S.mes = add(ini, -1).slice(0, 7);
      recarrega();
    };
    $("#prox").onclick = function () {
      S.mes = add(ini, 32).slice(0, 7);
      recarrega();
    };
    document.querySelectorAll(".chips button").forEach(function (b) {
      b.onclick = function () {
        S.pes = b.dataset.p;
        url();
        limpeza();
      };
    });
  }

  function cafe() {
    var d = S.dados,
      dia = S.dia;
    /* café da manhã do dia = quem dormiu na noite anterior */
    var its = d.itens
      .filter(function (o) {
        return (o.checkin < dia && o.checkout >= dia && o.status !== "pre") || (o.checkin < dia && o.checkout >= dia && o.status === "pre");
      })
      .sort(function (a, b) {
        return a.quarto_id - b.quarto_id;
      });
    var tot = its.reduce(function (a, o) {
        return a + o.adultos + o.criancas;
      }, 0),
      cr = its.reduce(function (a, o) {
        return a + o.criancas;
      }, 0);
    var nr = its.filter(function (o) {
      return o.restricoes;
    }).length;
    var lista = its.length
      ? '<div class="cf-lista">' +
        its
          .map(function (o) {
            return (
              '<div class="cf-l' +
              (o.restricoes ? " tem" : "") +
              '"><span class="cf-q">' +
              esc(curtoQ(o.quarto_id)) +
              '</span><div class="cf-n"><b>' +
              esc(o.hospede) +
              "</b>" +
              (o.restricoes ? '<span class="cf-r">⚠ ' + esc(o.restricoes) + "</span>" : "") +
              '</div><span class="cf-p">' +
              (o.adultos + o.criancas) +
              "<small>" +
              (o.criancas ? o.adultos + " ad · " + o.criancas + " cr" : "pessoas") +
              "</small></span></div>"
            );
          })
          .join("") +
        "</div>"
      : '<div class="vazio">Ninguém dormiu na pousada nesta noite.</div>';
    $("#app").innerHTML =
      '<div class="ctrl"><div class="nav"><button id="ant" aria-label="Dia anterior">‹</button><b>' +
      esc(dLongo(dia, { weekday: "short", day: "2-digit", month: "2-digit" })) +
      '</b><button id="prox" aria-label="Próximo dia">›</button></div><div class="chips"><button data-d="' +
      hoje() +
      '"' +
      (dia === hoje() ? ' class="on"' : "") +
      '>Hoje</button><button data-d="' +
      add(hoje(), 1) +
      '"' +
      (dia === add(hoje(), 1) ? ' class="on"' : "") +
      ">Amanhã</button></div></div>" +
      '<div class="cf-tot"><div><b>' +
      tot +
      "</b><span>pessoas no café" +
      (cr ? " (" + cr + " crianças)" : "") +
      "</span></div><div><b>" +
      its.length +
      "</b><span>suítes</span></div>" +
      (nr ? '<div class="al"><b>' + nr + "</b><span>com restrição alimentar</span></div>" : "") +
      "</div>" +
      lista +
      '<p class="dica">Hóspedes que dormiram na pousada na noite anterior e tomam café nesta manhã. Atualiza sozinho.</p>';
    $("#ant").onclick = function () {
      S.dia = add(dia, -1);
      recarrega();
    };
    $("#prox").onclick = function () {
      S.dia = add(dia, 1);
      recarrega();
    };
    document.querySelectorAll(".chips button").forEach(function (b) {
      b.onclick = function () {
        S.dia = b.dataset.d;
        recarrega();
      };
    });
  }

  var SIT = {
    suja: ["Para limpar", "#E8432E"],
    limpando: ["Em limpeza", "#E0A100"],
    limpa: ["Limpa", "#1E9E6A"],
    manutencao: ["Manutenção", "#6B4FBB"],
  };
  function envStatus(b) {
    return fetch("/api/public?a=equipe_status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    })
      .then(function (r) {
        if (!r.ok && (r.headers.get("content-type") || "").indexOf("json") >= 0)
          return r.json().then(function (j) {
            var e = new Error(j.erro || "Não foi possível salvar.");
            e.fim = 1;
            throw e;
          });
        if (!r.ok) throw new Error("offline");
        return r.json();
      })
      .catch(function (e) {
        if (e.fim) throw e;
        return demo().then(function () {
          return window.MareDemo.equipeStatus(b);
        });
      });
  }
  /* ============ SUÍTES: tela da camareira (feita para o celular) ============ */
  var ymdLocal = function (iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10);
  };
  var hm = function (iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };
  var numQ = function (id) {
    var n = nomeQ(id),
      c = n.match(/conjugad\w*\s*(\d+\s*\/\s*\d+)/i),
      m = n.match(/\d+/);
    if (c) return "C " + c[1].replace(/\s/g, "");
    if (/chal/i.test(n)) return "Chalé";
    return m ? m[0] : n.slice(0, 3);
  };
  var pess = function (o) {
    var n = (+o.adultos || 0) + (+o.criancas || 0);
    return n + (n === 1 ? " pessoa" : " pessoas");
  };
  function avisa(t, erro) {
    var el = document.getElementById("cm-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "cm-toast";
      document.body.appendChild(el);
    }
    el.textContent = t;
    el.className = "on" + (erro ? " err" : "");
    clearTimeout(avisa._t);
    avisa._t = setTimeout(function () {
      el.className = "";
    }, 2600);
  }
  function folha(html, liga) {
    var f = document.createElement("div");
    f.className = "cm-sheet";
    f.innerHTML = '<div class="cm-sh"><span class="cm-grab"></span>' + html + "</div>";
    document.body.appendChild(f);
    requestAnimationFrame(function () {
      f.classList.add("on");
    });
    var fecha = function () {
      f.classList.remove("on");
      setTimeout(function () {
        f.remove();
      }, 220);
    };
    f.onclick = function (ev) {
      if (ev.target === f) fecha();
    };
    liga(f, fecha);
  }
  function suites() {
    var d = S.dados,
      eq = equipes(d),
      k = Math.min(+S.pes || 0, eq.length - 1),
      e = eq[k] || { nome: "", quartos: [] },
      hj = hoje(),
      L = {};
    (d.limpeza || []).forEach(function (x) {
      L[x.id] = x;
    });
    var veio = {};
    (d.transf || []).forEach(function (t) {
      if (t.para === e.nome && t.ini <= hj && t.fim >= hj) veio[t.quarto_id] = 1;
    });
    // o que precisa ser feito em cada suíte hoje
    var lista = e.quartos.map(function (id) {
      var sai = null,
        chega = null,
        fica = null;
      d.itens.forEach(function (o) {
        if (o.quarto_id !== id) return;
        if (o.checkout === hj) sai = o;
        else if (o.checkin === hj && o.status !== "finalizada") chega = o;
        else if (o.checkin < hj && o.checkout > hj && o.status !== "finalizada") fica = o;
      });
      var l = L[id] || { limpeza: "limpa" },
        st = l.limpeza || "limpa",
        hojeFeita = l.limpeza_em && ymdLocal(l.limpeza_em) === hj;
      var t;
      if (sai && chega)
        t = {
          tipo: "Saída e entrada",
          ic: "⇄",
          txt: "Limpeza completa. " + chega.hospede + " chega hoje com " + pess(chega) + (chega.camas ? " · " + chega.camas : ""),
          pr: 0,
        };
      else if (chega)
        t = {
          tipo: "Entrada hoje",
          ic: "↘",
          txt: "Deixar pronta para " + chega.hospede + " · " + pess(chega) + (chega.camas ? " · " + chega.camas : ""),
          pr: 1,
        };
      else if (sai) t = { tipo: "Saída", ic: "↗", txt: "Limpeza completa, com troca de roupa de cama e toalhas", pr: 2 };
      else if (fica)
        t = {
          tipo: "Arrumação",
          ic: "✦",
          txt: fica.hospede + " continua até " + dCurto(fica.checkout) + " · arrumar e repor toalhas",
          pr: 4,
        };
      else t = { tipo: "Suíte vaga", ic: "○", txt: "Sem hóspede hoje", pr: 3 };
      var pronta = st === "limpa" && (!fica || hojeFeita || sai);
      if (st === "limpa" && sai && !hojeFeita) pronta = false;
      var rec = st !== "manutencao" && st !== "limpa" && l.limpeza_obs ? l.limpeza_obs : "";
      return { id: id, rec: rec, l: l, st: st, t: t, pronta: pronta, hojeFeita: hojeFeita, chega: chega, veio: !!veio[id], fica: fica };
    });
    var fazer = lista
        .filter(function (x) {
          return !x.pronta && x.st !== "manutencao";
        })
        .sort(function (a, b) {
          return (b.st === "limpando") - (a.st === "limpando") || a.t.pr - b.t.pr || a.id - b.id;
        }),
      prob = lista.filter(function (x) {
        return x.st === "manutencao";
      }),
      prontas = lista.filter(function (x) {
        return x.pronta && x.st !== "manutencao";
      });
    var tot = lista.length,
      ok = prontas.length,
      pct = tot ? Math.round((ok / tot) * 100) : 0;
    var hr = new Date().getHours(),
      oi = hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite",
      nome = String(e.nome || "").split(/\s+/)[0];

    var h = "";
    if (!d.pessoal && eq.length > 1)
      h +=
        '<div class="cm-quem">' +
        eq
          .map(function (x, i) {
            return '<button data-p="' + i + '"' + (i === k ? ' class="on"' : "") + ">" + esc(x.nome) + "</button>";
          })
          .join("") +
        "</div>";
    h +=
      '<section class="cm-hero"><div class="cm-oi"><small>' +
      esc(
        (function (t) {
          return t.charAt(0).toUpperCase() + t.slice(1);
        })(dLongo(hj, { weekday: "long", day: "numeric", month: "long" })),
      ) +
      "</small><h1>" +
      oi +
      (nome ? ", " + esc(nome) : "") +
      "</h1><p>" +
      (!tot
        ? "Nenhuma suíte com você hoje."
        : fazer.length
          ? "Você tem <b>" + fazer.length + (fazer.length === 1 ? " suíte" : " suítes") + "</b> para arrumar hoje."
          : "Tudo pronto. Bom trabalho! ✨") +
      '</p></div><div class="cm-anel" style="--p:' +
      pct +
      '"><b>' +
      ok +
      "<small>/" +
      tot +
      "</small></b><span>prontas</span></div></section>";

    var fazendo = fazer[0];
    if (fazendo) {
      var x = fazendo,
        em = x.st === "limpando";
      h +=
        '<p class="cm-sec">' +
        (em ? "Você está limpando" : "Comece por esta") +
        '</p><article class="cm-agora' +
        (em ? " em" : "") +
        (x.t.pr <= 1 ? " urg" : "") +
        '"><div class="cm-ag-top"><div class="cm-num' +
        (numQ(x.id).length > 2 ? " lg" : "") +
        '"><small>' +
        (/chal/i.test(nomeQ(x.id)) ? "" : /^(q\.|quarto)/i.test(nomeQ(x.id)) ? "Quarto" : "Suíte") +
        "</small>" +
        esc(numQ(x.id)) +
        '</div><div class="cm-ag-info"><span class="cm-tipo">' +
        x.t.ic +
        " " +
        x.t.tipo +
        "</span>" +
        (x.t.pr <= 1 ? '<span class="cm-urg">Prioridade · hóspede chega hoje</span>' : "") +
        (x.veio ? '<span class="cm-veio">Passada para você hoje</span>' : "") +
        "<p>" +
        esc(x.t.txt) +
        "</p>" +
        (x.rec
          ? '<div class="cm-rec"><b>📝 Recado' +
            (x.l.limpeza_por && x.l.limpeza_por !== e.nome ? " de " + esc(String(x.l.limpeza_por).split(/\s+/)[0]) : "") +
            "</b>" +
            esc(x.rec) +
            "</div>"
          : "") +
        (em && x.l.limpeza_em ? '<small class="cm-desde">Começou às ' + hm(x.l.limpeza_em) + "</small>" : "") +
        "</div></div>" +
        (em
          ? '<button class="cm-go fim" data-s="limpa" data-q="' + x.id + '">✓ Terminei, está limpa</button>'
          : '<button class="cm-go" data-s="limpando" data-q="' + x.id + '">Começar a limpeza</button>') +
        '<button class="cm-prob" data-mn="' +
        x.id +
        '">Encontrou algum problema? Avise a manutenção</button></article>';
    }
    var resto = fazer.slice(1);
    if (resto.length)
      h +=
        '<p class="cm-sec">Depois <b>' +
        resto.length +
        '</b></p><div class="cm-lista">' +
        resto
          .map(function (x) {
            var em = x.st === "limpando";
            return (
              '<div class="cm-row' +
              (x.t.pr <= 1 ? " urg" : "") +
              (em ? " em" : "") +
              '" data-mais="' +
              x.id +
              '"><div class="cm-n' +
              (numQ(x.id).length > 2 ? " lg" : "") +
              '">' +
              esc(numQ(x.id)) +
              '</div><div class="cm-ri"><b>' +
              x.t.tipo +
              (x.t.pr === 0 ? ' <i class="cm-pt">chega hoje</i>' : "") +
              (x.veio ? ' <i class="cm-pv">passada p/ você</i>' : "") +
              "</b><small>" +
              esc(x.t.txt) +
              "</small>" +
              (x.rec ? '<em class="cm-rr">📝 ' + esc(x.rec) + "</em>" : "") +
              "</div>" +
              (em
                ? '<button class="cm-mini fim" data-s="limpa" data-q="' + x.id + '">Terminei</button>'
                : '<button class="cm-mini" data-s="limpando" data-q="' + x.id + '">Começar</button>') +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    if (prob.length)
      h +=
        '<p class="cm-sec">Com problema <b>' +
        prob.length +
        '</b></p><div class="cm-lista">' +
        prob
          .map(function (x) {
            return (
              '<div class="cm-row mn" data-mais="' +
              x.id +
              '"><div class="cm-n' +
              (numQ(x.id).length > 2 ? " lg" : "") +
              '">' +
              esc(numQ(x.id)) +
              '</div><div class="cm-ri"><b>Manutenção avisada</b><small>' +
              esc(x.l.limpeza_obs || "") +
              "</small></div></div>"
            );
          })
          .join("") +
        "</div>";
    if (prontas.length)
      h +=
        '<p class="cm-sec">Prontas <b>' +
        prontas.length +
        '</b></p><div class="cm-lista ok">' +
        prontas
          .map(function (x) {
            return (
              '<div class="cm-row ok" data-mais="' +
              x.id +
              '"><div class="cm-n' +
              (numQ(x.id).length > 2 ? " lg" : "") +
              '">' +
              esc(numQ(x.id)) +
              '</div><div class="cm-ri"><b>' +
              (x.chega ? "Pronta para " + esc(x.chega.hospede) : x.fica ? "Arrumada" : "Limpa") +
              "</b><small>" +
              (x.hojeFeita ? "Hoje às " + hm(x.l.limpeza_em) + (x.l.limpeza_por ? " · " + esc(x.l.limpeza_por) : "") : x.t.tipo) +
              '</small></div><span class="cm-ck">✓</span></div>'
            );
          })
          .join("") +
        "</div>";
    if (!tot) h += '<div class="msg">Quando a recepção passar suítes para você, elas aparecem aqui.</div>';
    h += '<p class="cm-pe">A recepção vê na hora o que você marcar. Toque numa suíte para mais opções.</p>';
    $("#app").innerHTML = '<div class="cm">' + h + "</div>";

    document.querySelectorAll(".cm-quem button").forEach(function (b) {
      b.onclick = function () {
        S.pes = b.dataset.p;
        url();
        suites();
      };
    });
    var marca = function (id, st, obs, btn) {
      if (btn) btn.disabled = true;
      // ao começar, mantém o recado da recepção na suíte
      if (st === "limpando" && !obs && L[id] && L[id].limpeza !== "manutencao") obs = L[id].limpeza_obs || "";
      return envStatus({ t: TK, quarto_id: +id, status: st, obs: obs || "", nome: e.nome })
        .then(function () {
          if (navigator.vibrate) navigator.vibrate(30);
          avisa(
            nomeQ(+id) +
              " · " +
              (st === "limpa"
                ? "marcada como limpa ✓"
                : st === "limpando"
                  ? "limpeza começou"
                  : st === "manutencao"
                    ? "manutenção avisada"
                    : "voltou para limpar"),
          );
          return recarrega();
        })
        .catch(function (x) {
          if (btn) btn.disabled = false;
          avisa(x.message, 1);
        });
    };
    document.querySelectorAll(".cm [data-s]").forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        marca(b.dataset.q, b.dataset.s, "", b);
      };
    });
    var problema = function (id) {
      folha(
        "<h3>Problema: " +
          esc(nomeQ(id)) +
          '</h3><p class="cm-sub">A recepção recebe na hora como tarefa urgente.</p><div class="cm-tags">' +
          ["Lâmpada queimada", "Chuveiro", "Ar-condicionado", "Vazamento", "Fechadura", "TV / controle", "Frigobar", "Cortina"]
            .map(function (t) {
              return "<button>" + t + "</button>";
            })
            .join("") +
          '</div><textarea id="cm-ob" rows="3" maxlength="200" placeholder="Conte o que aconteceu"></textarea><button class="cm-go mn" id="cm-env">Avisar a manutenção</button><button class="cm-cancel">Cancelar</button>',
        function (f, fecha) {
          var ta = f.querySelector("#cm-ob");
          f.querySelectorAll(".cm-tags button").forEach(function (b) {
            b.onclick = function () {
              b.classList.toggle("on");
              var on = [].map.call(f.querySelectorAll(".cm-tags .on"), function (x) {
                return x.textContent;
              });
              var livre = ta.value.split(" · ").filter(function (p) {
                return p && !/^(Lâmpada queimada|Chuveiro|Ar-condicionado|Vazamento|Fechadura|TV \/ controle|Frigobar|Cortina)$/.test(p);
              });
              ta.value = on.concat(livre).join(" · ");
            };
          });
          f.querySelector(".cm-cancel").onclick = fecha;
          f.querySelector("#cm-env").onclick = function () {
            if (ta.value.trim().length < 3) {
              ta.focus();
              avisa("Escolha ou escreva o problema.", 1);
              return;
            }
            fecha();
            marca(id, "manutencao", ta.value.trim());
          };
        },
      );
    };
    document.querySelectorAll(".cm [data-mn]").forEach(function (b) {
      b.onclick = function () {
        problema(+b.dataset.mn);
      };
    });
    document.querySelectorAll(".cm [data-mais]").forEach(function (r) {
      r.onclick = function () {
        var id = +r.dataset.mais,
          x = lista.filter(function (y) {
            return y.id === id;
          })[0];
        if (!x) return;
        var op = [];
        if (x.st !== "limpando") op.push(["limpando", "Começar a limpeza", ""]);
        if (x.st !== "limpa" || !x.pronta) op.push(["limpa", "Marcar como limpa", "fim"]);
        if (x.st !== "suja" && (x.pronta || x.st === "manutencao" || x.st === "limpando"))
          op.push(["suja", "Voltar para “para limpar”", "sec"]);
        folha(
          "<h3>" +
            esc(nomeQ(id)) +
            '</h3><p class="cm-sub">' +
            x.t.tipo +
            " · " +
            esc(x.t.txt) +
            "</p>" +
            op
              .map(function (o) {
                return '<button class="cm-go ' + o[2] + '" data-op="' + o[0] + '">' + o[1] + "</button>";
              })
              .join("") +
            '<button class="cm-go mn" data-op="mn">Avisar um problema</button><button class="cm-cancel">Fechar</button>',
          function (f, fecha) {
            f.querySelector(".cm-cancel").onclick = fecha;
            f.querySelectorAll("[data-op]").forEach(function (b) {
              b.onclick = function () {
                fecha();
                if (b.dataset.op === "mn")
                  setTimeout(function () {
                    problema(id);
                  }, 230);
                else marca(id, b.dataset.op, "");
              };
            });
          },
        );
      };
    });
  }
  var TURNO = {
    manha: ["Manhã", "#0A97B4"],
    tarde: ["Tarde", "#E8743B"],
    noite: ["Noite", "#4B3F9E"],
    integral: ["Integral", "#0B3B45"],
    folga: ["Folga", "#1E9E6A"],
    ferias: ["Férias", "#9C6ADE"],
    atestado: ["Atestado", "#B3261E"],
  };
  function escala() {
    var e = S.dados.escala || { pessoas: [], itens: [] },
      hj = hoje(),
      M = {};
    e.itens.forEach(function (x) {
      M[x.pessoa + "|" + String(x.dia).slice(0, 10)] = x;
    });
    if (!e.pessoas || !e.pessoas.length) {
      $("#app").innerHTML = '<div class="msg">A escala ainda não foi montada na gestão.</div>';
      return;
    }
    var ds = [];
    for (var i = 0; i < 14; i++) ds.push(add(hj, i));
    $("#app").innerHTML =
      '<div class="ctrl"><span class="atual" style="margin-left:0">Próximos 14 dias · atualizado agora</span></div><div class="esc"><table><thead><tr><th></th>' +
      ds
        .map(function (d) {
          return (
            "<th" +
            (d === hj ? ' class="hj"' : "") +
            ">" +
            ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(d + "T12:00:00Z").getUTCDay()] +
            "<small>" +
            dCurto(d) +
            "</small></th>"
          );
        })
        .join("") +
      "</tr></thead><tbody>" +
      e.pessoas
        .map(function (p) {
          return (
            "<tr><th>" +
            esc(p.nome) +
            "<small>" +
            esc(p.funcao || "") +
            "</small></th>" +
            ds
              .map(function (d) {
                var x = M[p.id + "|" + d],
                  t = x && TURNO[x.turno];
                return (
                  "<td" +
                  (d === hj ? ' class="hj"' : "") +
                  ">" +
                  (t
                    ? '<span style="background:' + t[1] + '" title="' + esc(x.obs || "") + '">' + t[0] + (x.obs ? " *" : "") + "</span>"
                    : "") +
                  "</td>"
                );
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      '</tbody></table></div><p class="dica">* tem observação: toque para ver. Dúvidas sobre a escala, fale com a recepção.</p>';
    document.querySelectorAll(".esc span[title]").forEach(function (s) {
      if (s.title)
        s.onclick = function () {
          alert(s.title);
        };
    });
  }
  function url() {
    var q = new URLSearchParams({ t: TK, v: V });
    // "p" só fica no endereço se veio no link (link antigo de uma camareira); assim o link geral não vira pessoal
    if (V !== "cafe") {
      if (P.has("p")) q.set("p", P.get("p"));
      q.set("m", S.mes);
    } else q.set("d", S.dia);
    try {
      history.replaceState(null, "", "?" + q);
    } catch (e) {}
  }
  function recarrega() {
    url();
    document.querySelectorAll("#abas button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.v === V);
    });
    document.body.className = "v-" + V;
    var ini = V === "limpeza" ? add(S.mes + "-01", -40) : V === "suites" || V === "escala" ? add(hoje(), -40) : add(S.dia, -40),
      fim =
        V === "limpeza"
          ? add(add(S.mes + "-01", 32).slice(0, 8) + "01", -1)
          : V === "suites"
            ? add(hoje(), 1)
            : V === "escala"
              ? add(hoje(), 14)
              : add(S.dia, 1);
    return busca(ini, fim)
      .then(function (d) {
        S.dados = d;
        // link pessoal da camareira: só as suítes dela (sem café e sem a lista de toda a equipe)
        // link de uma camareira (pessoal, ou o link antigo com o nome dela): só as suítes dela
        if (d.pessoal || P.has("p")) {
          document.body.classList.add("pessoal");
          var ab = document.getElementById("abas");
          if (ab) ab.remove();
          if (V !== "suites") V = "suites";
          if (!d.pessoal) {
            var eqs = equipes(d),
              ki = Math.min(+P.get("p") || 0, eqs.length - 1),
              meu = eqs[ki] || { quartos: [] };
            d.equipes = [meu];
            d.pessoal = true;
            d.quartos = d.quartos.filter(function (x) {
              return meu.quartos.indexOf(x.id) >= 0;
            });
            d.itens = d.itens.filter(function (x) {
              return meu.quartos.indexOf(x.quarto_id) >= 0;
            });
            if (d.limpeza)
              d.limpeza = d.limpeza.filter(function (x) {
                return meu.quartos.indexOf(x.id) >= 0;
              });
            S.pes = "0";
          }
        }
        (V === "limpeza" ? limpeza : V === "suites" ? suites : V === "escala" ? escala : cafe)();
      })
      .catch(function (e) {
        $("#app").innerHTML = '<div class="msg">' + esc(e.message) + "</div>";
      });
  }
  document.querySelectorAll("#abas button").forEach(function (b) {
    b.onclick = function () {
      V = b.dataset.v;
      recarrega();
    };
  });
  if (!TK) {
    $("#app").innerHTML = '<div class="msg">Abra pelo link enviado pela recepção.</div>';
  } else {
    recarrega();
    setInterval(
      function () {
        if (!document.hidden && !document.querySelector(".cm-sheet")) recarrega();
      },
      (V === "suites" ? 1 : 5) * 60e3,
    );
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && V === "suites" && !document.querySelector(".cm-sheet")) recarrega();
    });
  }
})();
