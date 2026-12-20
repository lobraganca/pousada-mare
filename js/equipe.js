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
        return (
          (o.checkin < dia && o.checkout >= dia && o.status !== "pre") ||
          (o.checkin < dia && o.checkout >= dia && o.status === "pre")
        );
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
  function suites() {
    var d = S.dados,
      eq = equipes(d),
      k = Math.min(+S.pes || 0, eq.length - 1),
      e = eq[k],
      hj = hoje(),
      L = {};
    (d.limpeza || []).forEach(function (x) {
      L[x.id] = x;
    });
    var info = function (id) {
      var sai = null,
        chega = null,
        ocup = null;
      d.itens.forEach(function (o) {
        if (o.quarto_id !== id || (o.status === "finalizada" && o.checkout !== hj)) return;
        if (o.checkout === hj) sai = o;
        if (o.checkin === hj) chega = o;
        if (o.checkin < hj && o.checkout > hj) ocup = o;
      });
      return { sai: sai, chega: chega, ocup: ocup };
    };
    var lista = e.quartos
      .map(function (id) {
        var i = info(id),
          l = L[id] || { limpeza: "limpa" };
        var pr = i.sai ? 0 : i.chega ? 1 : l.limpeza !== "limpa" ? 2 : i.ocup ? 3 : 4;
        return { id: id, i: i, l: l, pr: pr };
      })
      .sort(function (a, b) {
        return a.pr - b.pr || a.id - b.id;
      });
    var cont = {};
    lista.forEach(function (x) {
      cont[x.l.limpeza] = (cont[x.l.limpeza] || 0) + 1;
    });
    var h =
      '<div class="ctrl"><div class="chips">' +
      eq
        .map(function (x, i) {
          return '<button data-p="' + i + '"' + (i === k ? ' class="on"' : "") + ">" + esc(x.nome) + "</button>";
        })
        .join("") +
      '</div><span class="atual">' +
      Object.keys(SIT)
        .filter(function (s) {
          return cont[s];
        })
        .map(function (s) {
          return cont[s] + " " + SIT[s][0].toLowerCase();
        })
        .join(" · ") +
      '</span></div><div class="sts">';
    h +=
      lista
        .map(function (x) {
          var i = x.i,
            s = SIT[x.l.limpeza] || SIT.limpa,
            tag = [];
          if (i.sai) tag.push('<span class="tg sai">Sai hoje · ' + esc(i.sai.hospede) + "</span>");
          if (i.chega)
            tag.push(
              '<span class="tg chega">Chega hoje · ' +
                esc(i.chega.hospede) +
                " · " +
                (i.chega.adultos + i.chega.criancas) +
                " pess." +
                (i.chega.camas ? " · " + esc(i.chega.camas) : "") +
                "</span>",
            );
          if (i.ocup && !i.sai)
            tag.push(
              '<span class="tg">Ocupada · ' + esc(i.ocup.hospede) + " até " + dCurto(i.ocup.checkout) + "</span>",
            );
          if (!i.sai && !i.chega && !i.ocup) tag.push('<span class="tg">Vaga hoje</span>');
          return (
            '<div class="st" style="--c:' +
            s[1] +
            '"><div class="st-h"><b>' +
            esc(nomeQ(x.id)) +
            '</b><span class="pl">' +
            s[0] +
            "</span></div>" +
            tag.join("") +
            (x.l.limpeza_obs ? '<p class="ob">' + esc(x.l.limpeza_obs) + "</p>" : "") +
            (x.l.limpeza_em
              ? '<small class="qd">' +
                esc(x.l.limpeza_por || "") +
                " · " +
                new Date(x.l.limpeza_em).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                }) +
                "</small>"
              : "") +
            '<div class="bt"><button data-s="limpando" data-q="' +
            x.id +
            '"' +
            (x.l.limpeza === "limpando" ? ' class="on"' : "") +
            '>Em limpeza</button><button data-s="limpa" data-q="' +
            x.id +
            '"' +
            (x.l.limpeza === "limpa" ? ' class="on"' : "") +
            '>Limpa</button><button data-s="manutencao" data-q="' +
            x.id +
            '"' +
            (x.l.limpeza === "manutencao" ? ' class="on"' : "") +
            ">Manutenção</button></div></div>"
          );
        })
        .join("") + "</div>";
    h +=
      '<p class="dica">Toque em “Em limpeza” ao começar e em “Limpa” ao terminar. A recepção vê na hora. Em “Manutenção”, escreva o problema: vira uma tarefa urgente.</p>';
    $("#app").innerHTML = h;
    document.querySelectorAll(".chips button").forEach(function (b) {
      b.onclick = function () {
        S.pes = b.dataset.p;
        url();
        suites();
      };
    });
    document.querySelectorAll("[data-s]").forEach(function (b) {
      b.onclick = function () {
        var st = b.dataset.s,
          obs = "";
        if (st === "manutencao") {
          obs = prompt("O que precisa de manutenção em " + nomeQ(+b.dataset.q) + "?");
          if (obs === null) return;
          if (obs.trim().length < 3) {
            alert("Escreva o problema, por favor.");
            return;
          }
        }
        b.disabled = true;
        envStatus({ t: TK, quarto_id: +b.dataset.q, status: st, obs: obs, nome: e.nome })
          .then(recarrega)
          .catch(function (x) {
            b.disabled = false;
            alert(x.message);
          });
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
                    ? '<span style="background:' +
                      t[1] +
                      '" title="' +
                      esc(x.obs || "") +
                      '">' +
                      t[0] +
                      (x.obs ? " *" : "") +
                      "</span>"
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
    var ini =
        V === "limpeza"
          ? add(S.mes + "-01", -40)
          : V === "suites" || V === "escala"
            ? add(hoje(), -40)
            : add(S.dia, -40),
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
    setInterval(function () {
      if (!document.hidden) recarrega();
    }, 5 * 60e3);
  }
})();
