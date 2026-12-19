fetch("/api/public?a=site")
  .then(function (r) {
    return r.ok ? r.json() : null;
  })
  .then(function (d) {
    var c = (d && d.config) || {},
      v = function (k) {
        var x = c[k];
        return typeof x === "string" ? x : "";
      };
    var t = [v("empresa_razao"), v("empresa_cnpj") ? "CNPJ " + v("empresa_cnpj") : ""].filter(Boolean).join(", ");
    if (t)
      document.querySelectorAll("[data-emp]").forEach(function (e) {
        e.textContent = ", " + t;
      });
  })
  .catch(function () {});

(function () {
  var LS = ["pt", "es", "en"],
    L = (function () {
      try {
        var q = new URLSearchParams(location.search).get("lang");
        if (LS.indexOf(q) >= 0) return q;
        var s = localStorage.mareLang;
        if (LS.indexOf(s) >= 0) return s;
      } catch (e) {}
      var n = String(navigator.language || "pt").toLowerCase();
      return n.indexOf("pt") === 0 ? "pt" : n.indexOf("es") === 0 ? "es" : "en";
    })();
  var T = {
    pt: ["Política de Privacidade", "Como cuidamos dos seus dados, de acordo com a LGPD."],
    es: ["Política de Privacidad", "Cómo cuidamos tus datos, según la ley brasileña (LGPD)."],
    en: ["Privacy Policy", "How we look after your data under Brazil's LGPD."],
  };
  function vai(l) {
    L = l;
    document.documentElement.lang = l === "pt" ? "pt-BR" : l;
    document.querySelectorAll("article").forEach(function (a) {
      a.hidden = a.dataset.l !== l;
    });
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.l === l);
    });
    document.getElementById("h1").textContent = T[l][0];
    document.getElementById("hp").textContent = T[l][1];
    document.title = T[l][0] + " · Pousada Maré";
  }
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.onclick = function () {
      try {
        localStorage.mareLang = b.dataset.l;
      } catch (e) {}
      vai(b.dataset.l);
    };
  });
  if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1)
    document.getElementById("volta").onclick = function (e) {
      e.preventDefault();
      history.back();
    };
  vai(L);
})();
