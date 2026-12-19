(function () {
  "use strict";
  var TK = new URLSearchParams(location.search).get("t") || "";
  var $ = function (s) {
    return document.querySelector(s);
  };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var brl = function (v) {
    return (+v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };
  var dia = function (d, o) {
    return new Date(String(d).slice(0, 10) + "T12:00:00Z").toLocaleDateString(
      "pt-BR",
      Object.assign({ timeZone: "UTC", day: "2-digit", month: "2-digit" }, o || {}),
    );
  };
  var dias = function (a, b) {
    return Math.round(
      (Date.parse(String(b).slice(0, 10) + "T12:00:00Z") - Date.parse(String(a).slice(0, 10) + "T12:00:00Z")) / 864e5,
    );
  };
  var cfg = function (c, k) {
    var v = c[k];
    if (Array.isArray(v)) v = v[0];
    return v == null ? "" : String(v);
  };
  var FORMA = {
      pix: "Pix",
      cartao: "Cartão",
      dinheiro: "Dinheiro",
      transferencia: "Transferência",
      booking: "Booking",
      outro: "Outro",
    },
    TIPO = { sinal: "Sinal", saldo: "Saldo", extra: "Pagamento", reembolso: "Reembolso" };
  function busca() {
    return fetch("/api/public?a=conta&t=" + encodeURIComponent(TK), { cache: "no-store" })
      .then(function (r) {
        if (r.status === 404 && (r.headers.get("content-type") || "").indexOf("json") >= 0)
          throw Object.assign(new Error("link"), { fim: 1 });
        if (!r.ok || (r.headers.get("content-type") || "").indexOf("json") < 0) throw new Error("offline");
        return r.json();
      })
      .catch(function (e) {
        if (e.fim) throw e;
        return new Promise(function (ok, no) {
          if (window.MareDemo) return ok();
          var s = document.createElement("script");
          s.src = "/js/demo.js";
          s.onload = ok;
          s.onerror = no;
          document.head.appendChild(s);
        }).then(function () {
          return window.MareDemo.conta(TK);
        });
      });
  }
  function desenha(d) {
    var r = d.reserva,
      c = d.config || {},
      hosp = (+r.valor_hospedagem || 0) - (+r.desconto || 0),
      total = hosp + (+r.consumo || 0),
      pago = +r.pago || 0,
      saldo = Math.round((total - pago) * 100) / 100,
      fim = r.status === "finalizada";
    var n = dias(r.checkin, r.checkout),
      nome = String(r.nome || "").split(" ")[0];
    $("#h1").textContent = fim ? "Obrigado, " + nome + "!" : "Olá, " + nome + "!";
    $("#hp").textContent = fim
      ? "Aqui está o extrato da sua estadia. Volte sempre!"
      : "Acompanhe o consumo e o saldo da sua estadia.";
    var h =
      '<div class="card recibo"><h1>' +
      (fim ? "Recibo de hospedagem" : "Extrato da conta") +
      '</h1><div class="emp">' +
      esc(cfg(c, "empresa_razao") || "Pousada Maré") +
      (cfg(c, "empresa_cnpj") ? " · CNPJ " + esc(cfg(c, "empresa_cnpj")) : "") +
      (cfg(c, "empresa_endereco") ? "<br>" + esc(cfg(c, "empresa_endereco")) : "") +
      (cfg(c, "empresa_cadastur") ? " · Cadastur " + esc(cfg(c, "empresa_cadastur")) : "") +
      "</div>" +
      "<div>Hóspede: <b>" +
      esc(r.nome) +
      "</b>" +
      (r.documento ? " · " + esc(r.documento) : "") +
      "<br>Reserva #" +
      esc(r.codigo) +
      " · " +
      dia(r.checkin, { year: "numeric" }) +
      " a " +
      dia(r.checkout, { year: "numeric" }) +
      " · " +
      n +
      (n === 1 ? " noite" : " noites") +
      "</div></div>";
    h +=
      '<div class="card"><h2>Resumo</h2><div class="saldo"><div><small>Total</small><b>' +
      brl(total) +
      "</b></div><div><small>Pago</small><b>" +
      brl(pago) +
      '</b></div><div class="' +
      (saldo > 0.009 ? "dev" : "ok") +
      '"><small>' +
      (saldo > 0.009 ? "A pagar" : saldo < -0.009 ? "Crédito" : "Saldo") +
      "</small><b>" +
      (saldo > 0.009 ? brl(saldo) : saldo < -0.009 ? brl(-saldo) : "Quitado ✓") +
      "</b></div></div>" +
      '<p class="nota nao-imp">Reserva #' +
      esc(r.codigo) +
      " · " +
      dia(r.checkin) +
      " a " +
      dia(r.checkout) +
      " · " +
      (d.quartos || [])
        .map(function (q) {
          return esc(q.nome);
        })
        .join(", ") +
      "</p></div>";
    h +=
      '<div class="card"><h2>Hospedagem</h2>' +
      (d.quartos || [])
        .map(function (q) {
          var nn = dias(q.checkin, q.checkout);
          return (
            '<div class="ln"><span>' +
            esc(q.nome) +
            "</span><small>" +
            dia(q.checkin) +
            " a " +
            dia(q.checkout) +
            " · " +
            nn +
            (nn === 1 ? " diária" : " diárias") +
            (q.valor_diaria ? " de " + brl(q.valor_diaria) : "") +
            "</small><b>" +
            brl((+q.valor_diaria || 0) * nn) +
            "</b></div>"
          );
        })
        .join("") +
      (+r.desconto
        ? '<div class="ln"><span>Desconto</span><small></small><b>− ' + brl(r.desconto) + "</b></div>"
        : "") +
      '<div class="tot"><span>Subtotal</span><span>' +
      brl(hosp) +
      "</span></div></div>";
    var ls = d.lancamentos || [];
    h +=
      '<div class="card"><h2>Consumo</h2>' +
      (ls.length
        ? ls
            .map(function (l) {
              return (
                '<div class="ln"><span>' +
                esc((+l.qtd !== 1 ? (+l.qtd).toLocaleString("pt-BR") + "× " : "") + l.descricao) +
                "</span><small>" +
                new Date(l.criado_em).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                }) +
                (l.quarto ? " · " + esc(l.quarto) : "") +
                "</small><b>" +
                brl(l.total) +
                "</b></div>"
              );
            })
            .join("") +
          '<div class="tot"><span>Subtotal</span><span>' +
          brl(r.consumo) +
          "</span></div>"
        : '<p class="vazio">Nenhum consumo lançado até agora.</p>') +
      "</div>";
    var ps = d.pagamentos || [];
    h +=
      '<div class="card"><h2>Pagamentos</h2>' +
      (ps.length
        ? ps
            .map(function (p) {
              return (
                '<div class="ln"><span>' +
                esc(TIPO[p.tipo] || "Pagamento") +
                "</span><small>" +
                dia(p.data, { year: "numeric" }) +
                " · " +
                esc(FORMA[p.forma] || p.forma) +
                "</small><b>" +
                (p.tipo === "reembolso" ? "− " : "") +
                brl(p.valor) +
                "</b></div>"
              );
            })
            .join("")
        : '<p class="vazio">Nenhum pagamento registrado ainda.</p>') +
      "</div>";
    if (saldo > 0.009 && cfg(c, "pix_chave"))
      h +=
        '<div class="card nao-imp"><h2>Pagar com Pix</h2><div class="pix"><div><small>Chave Pix' +
        (cfg(c, "pix_nome") ? " · " + esc(cfg(c, "pix_nome")) : "") +
        '</small><br><code id="pk">' +
        esc(cfg(c, "pix_chave")) +
        '</code></div><button class="btn sec" id="cp">Copiar chave</button></div><p class="nota">Depois de pagar, envie o comprovante para a recepção.</p></div>';
    if (fim)
      h +=
        '<div class="card recibo"><p class="decl">Declaramos ter recebido de ' +
        esc(r.nome) +
        " o valor de <b>" +
        brl(pago) +
        '</b> referente à hospedagem e ao consumo acima.</p><p class="decl">' +
        new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }) +
        "</p></div>";
    var zap =
      "https://wa.me/" +
      String(cfg(c, "whatsapp") || "5573998456129").replace(/\D/g, "") +
      "?text=" +
      encodeURIComponent("Olá! Sobre a minha conta da reserva #" + r.codigo + ":");
    h +=
      '<div class="acoes"><button class="btn" id="imp">' +
      (fim ? "Baixar recibo (PDF)" : "Imprimir ou salvar extrato") +
      '</button><a class="btn zap" href="' +
      esc(zap) +
      '" target="_blank" rel="noopener">Falar com a recepção</a>' +
      (fim && cfg(c, "link_avaliacao")
        ? '<a class="btn sec" href="' +
          esc(cfg(c, "link_avaliacao")) +
          '" target="_blank" rel="noopener">Avaliar no Google ⭐</a>'
        : "") +
      '</div><p class="nota">Valores atualizados na hora em que você abre esta página.</p>';
    $("#app").innerHTML = h;
    $("#imp").onclick = function () {
      window.print();
    };
    if ($("#cp"))
      $("#cp").onclick = function () {
        var v = $("#pk").textContent,
          b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(
          function () {
            b.textContent = "Copiada ✓";
          },
          function () {
            prompt("Copie a chave:", v);
          },
        );
      };
  }
  if (!TK)
    $("#app").innerHTML =
      '<div class="card"><h2>Link incompleto</h2><p class="vazio">Peça o link da sua conta à recepção.</p></div>';
  else
    busca()
      .then(desenha)
      .catch(function () {
        $("#app").innerHTML =
          '<div class="card"><h2>Este link não é válido</h2><p class="vazio">Fale com a recepção pelo WhatsApp que enviamos um novo link.</p></div>';
      });
})();
