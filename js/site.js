(function () {
  "use strict";
  var $ = function (s, e) {
      return (e || document).querySelector(s);
    },
    $$ = function (s, e) {
      return Array.prototype.slice.call((e || document).querySelectorAll(s));
    };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var brl = function (v) {
    return (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  };
  var hoje = function () {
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
    return new Date(s + "T12:00:00Z")
      .toLocaleDateString("pt-BR", Object.assign({ day: "numeric", month: "short", timeZone: "UTC" }, o || {}))
      .replace(/\./g, "");
  };
  var REDUZ = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var CDN = "https://cdn.checkinweb.com.br/img/173/";
  var MODO_FOTO = /claude|claudeusercontent|localhost|vercel\.app/.test(location.hostname) ? "cdn" : "local";
  var local = function (p) {
    return (
      "fotos/" +
      decodeURIComponent(p)
        .replace(/[\/\s]+/g, "_")
        .replace(/[^\w.-]/g, "")
    );
  };
  window.__FOTOS = {};
  var foto = function (p) {
    if (/^https?:|^\//.test(p)) return p;
    if (MODO_FOTO === "cdn") return CDN + p;
    var l = local(p);
    window.__FOTOS[l.slice(6)] = p;
    return l;
  };
  function ph(p, alt, extra) {
    return (
      '<div class="ph' + (extra ? " " + extra : "") + '"><img loading="lazy" alt="' + esc(alt || "") + '" src="' + esc(foto(p)) + '"></div>'
    );
  }
  document.addEventListener(
    "load",
    function (e) {
      if (e.target.tagName === "IMG") e.target.classList.add("ok");
    },
    true,
  );
  document.addEventListener(
    "error",
    function (e) {
      var t = e.target;
      if (!t || t.tagName !== "IMG") return;
      var m = (t.getAttribute("src") || "").match(/(?:^|\/)fotos\/(.+)$/);
      if (m && !t.dataset.cdn && window.__FOTOS[m[1]]) {
        t.dataset.cdn = 1;
        t.src = CDN + window.__FOTOS[m[1]];
      }
    },
    true,
  );
  var PEQ = innerWidth < 760;
  function NV(n, pq) {
    return "/img/nova/" + n + (pq || PEQ ? "-p" : "") + ".jpg";
  }
  /* fotos só baixam quando chegam perto da tela */
  /* as fotos do resto da página só começam a baixar depois que o vídeo da abertura começou (ou em 2,5 s), para ele abrir rápido */
  var _imgsFeitas = false;
  function carregaImgs() {
    if (_imgsFeitas) return;
    _imgsFeitas = true;
    $$("img[data-src]").forEach(function (i) {
      var d = i.dataset.src;
      if (PEQ && /^\/img\/nova\/[\w-]+\.jpg$/.test(d) && !/-p\.jpg$/.test(d)) d = d.replace(/\.jpg$/, "-p.jpg");
      i.loading = "lazy";
      i.decoding = "async";
      i.src = foto(d);
    });
    $$("video[data-poster]").forEach(function (v) {
      v.poster = v.dataset.poster;
      v.removeAttribute("data-poster");
    });
    $$("[data-bg]").forEach(function (e) {
      e.style.backgroundImage = "url(" + e.dataset.bg + ")";
      e.removeAttribute("data-bg");
    });
  }
  (function () {
    var vh = document.querySelector("#fundo video");
    if (vh && !REDUZ) {
      var cg = function () {
        setTimeout(carregaImgs, 400);
      };
      vh.addEventListener("canplaythrough", cg, { once: true });
      if (vh.readyState >= 4) cg();
      setTimeout(carregaImgs, 7000);
    } else carregaImgs();
  })();
  setInterval(function () {
    $$(".ph img:not(.ok)").forEach(function (i) {
      if (i.complete && i.naturalWidth) i.classList.add("ok");
    });
  }, 700);
  var F = {
    sol: "book/xl_1642194874-pousada-em-cumuruxatiba-prado-bahia-2.jpg",
    cadeiras: "book/xl_1642194881-pousada-em-cumuruxatiba-prado-bahia-3.jpg",
    noite: "book/xl_1556299232-45b93d48-f8e4-47f3-a0bf-49c99c5e8eab.jpg",
    piscinaMar: "book/xl_1642194922-pousada-em-cumuruxatiba-prado-bahia-9.jpg",
    piscinaAlto: "book/xl_1642194945-pousada-em-cumuruxatiba-prado-bahia-16.jpg",
    praia: "book/xl_1642195073-pousada-em-cumuruxatiba-prado-bahia-15.jpg",
    jardim: "book/xl_1642195033-pousada-em-cumuruxatiba-prado-bahia-10.jpg",
    restInt: "book/xl_1642194905-pousada-em-cumuruxatiba-prado-bahia-8.jpg",
    piscinaNoite: "book/xl_1579972575-7805df8a-2d18-45b0-9b4f-82592f7ed3be.jpg",
    coqueiros: "book/xl_1579972602-c3434fc0-8abe-40e6-bfb1-61ee0c1d984b.jpg",
    arvoresMar: "book/xl_1579972614-bcda6405-57a2-4277-8689-a5a6ebc77d31.jpg",
    caminho: "book/xl_1579972469-8a5746f8-d2fd-42f2-866e-1751cb0ca142.jpg",
    praiaGrama: "book/xl_1579972555-50b0514d-7e82-43e6-bee8-e4dd40836d2b.jpg",
    praiaArv: "book/xl_1579972507-0c15c171-9389-4c7a-86de-f803982e152d.jpg",
    piscinaPessoa: "book/xl_1579972588-19589f35-c167-437f-b52b-2935b5832ff7.jpg",
    quarto: "book/xl_1556299837-eca30598-62b3-4a42-8c58-d0b5eb2a8f4e.jpg",
    cafe: "book/xl_1556299019-329f021f-e15f-45b3-8124-b53f0da8e0a6.jpg",
    fachada: "book/xl_1556298863-d444bb5a-6fca-4cb2-bbfd-71fc20ef10ab.jpg",
    cama: "book/xl_1556298791-195b9b0c-8d96-446b-83c2-5384b804dd07.jpg",
    lazer: "book/lg_1542722639-lazer-pousada-mare-em-cumuruxatiba2.png",
    outra: "book/xl_1642194851-pousada-em-cumuruxatiba-prado-bahia-4.jpg",
    amanhecer: "slides/original_1642195005-pousada-em-cumuruxatiba-prado-bahia-2.jpg",
    mesaMar: "slides/xl_1592339103-37000625-dbb1-405a-b11c-668f0a9b0f36-1.jpg",
    piscinaPredio: "slides/original_1592342231-a1b84ca7-1854-40b5-9333-c8418cd09f17.jpg",
    cafe2: "slides/original_1592342264-7ee67f9b-1037-43f1-9ec6-bc435184451d.jpg",
    slide3: "slides/xl_1592342210-6e16c44a-4b4d-468d-a381-df688297c784.jpg",
    paella: "upload/images/WhatsApp%20Image%202022-06-08%20at%2012.47.53.jpeg",
    carne: "upload/images/E5938AE7-BCB9-486F-8AB2-12DF8BCD6D53.jpeg",
    bolo: "upload/images/WhatsApp%20Image%202023-03-17%20at%2018.01.00.jpeg",
    frutas: "upload/images/WhatsApp%20Image%202023-05-31%20at%2015.12.39.jpeg",
    mamao: "upload/images/WhatsApp%20Image%202023-03-17%20at%2018.00.59.jpeg",
  };
  var MODO = "api",
    SITE = { categorias: [], cardapio: [], videos: [], temporadas: [], config: {} };
  function demo() {
    return new Promise(function (ok) {
      if (window.MareDemo) return ok();
      var s = document.createElement("script");
      s.src = "/js/demo.js";
      s.onload = ok;
      s.onerror = ok;
      document.head.appendChild(s);
    });
  }
  function carregaSite() {
    return fetch("/api/public?a=site")
      .then(function (r) {
        if (!r.ok || (r.headers.get("content-type") || "").indexOf("json") < 0) throw 0;
        return r.json();
      })
      .catch(function () {
        return demo().then(function () {
          MODO = window.MareDemo ? "demo" : "offline";
          return window.MareDemo ? MareDemo.site() : SITE;
        });
      });
  }
  function disp(i, o) {
    if (MODO === "demo") return Promise.resolve(MareDemo.disp(i, o));
    if (MODO === "offline") return Promise.reject(0);
    return fetch("/api/public?a=disp&in=" + i + "&out=" + o).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw 0;
        return j;
      });
    });
  }
  function salvaContato(b) {
    b.idioma = window.mareLang || "pt";
    if (window.CONTA) {
      b.r = CONTA.ref;
      b.tz = CONTA.tz;
    }
    if (MODO === "demo") {
      try {
        MareDemo.contato && MareDemo.contato(b);
      } catch (e) {}
      return;
    }
    if (MODO === "offline") return;
    var body = JSON.stringify(b);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/public?a=contato", new Blob([body], { type: "application/json" }))) return;
    } catch (e) {}
    fetch("/api/public?a=contato", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body,
      keepalive: true,
    }).catch(function () {});
  }
  function salvaLead(b) {
    b.idioma = window.mareLang || "pt";
    if (window.CONTA) {
      b.r = CONTA.ref;
      b.tz = CONTA.tz;
      if (b.enviado) CONTA.envia("reserva");
    }
    if (MODO === "demo") {
      try {
        MareDemo.lead(b);
      } catch (e) {}
      return;
    }
    if (MODO === "offline") return;
    var body = JSON.stringify(b);
    if (b.enviado && navigator.sendBeacon) {
      try {
        if (navigator.sendBeacon("/api/public?a=lead", new Blob([body], { type: "application/json" }))) return;
      } catch (e) {}
    }
    fetch("/api/public?a=lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body,
      keepalive: true,
    }).catch(function () {});
  }
  var cfg = function (k, d) {
    var v = SITE.config ? SITE.config[k] : undefined;
    if (Array.isArray(v)) v = v[0];
    return v == null || v === "" ? d : v;
  };
  var zap = function (n, m) {
    if (window.mareZap) m = window.mareZap(m);
    return "https://wa.me/" + String(n).replace(/\D/g, "") + (m ? "?text=" + encodeURIComponent(m) : "");
  };
  $("#ano").textContent = new Date().getFullYear();
  var LINHO = "#FAF8F3",
    OCEANO = "#0B3B45";

  /* cabeçalho e menu */
  var topo = $("#topo");
  function rol() {
    var y = scrollY;
    topo.classList.toggle("solido", y > 40);
    document.body.classList.toggle("rolou", y > innerHeight * 0.7);
  }
  addEventListener("scroll", rol, { passive: true });
  rol();
  $("#abre").onclick = function (e) {
    e.stopPropagation();
    $("#menu-tela").classList.toggle("on");
  };
  document.addEventListener("click", function (e) {
    var m = $("#menu-tela");
    if (m.classList.contains("on") && !e.target.closest("#menu-tela")) m.classList.remove("on");
  });
  $("#fecha-m").onclick = function () {
    $("#menu-tela").classList.remove("on");
  };
  $$("#menu-tela a,#menu-tela .btn").forEach(function (a) {
    a.addEventListener("click", function () {
      $("#menu-tela").classList.remove("on");
    });
  });

  /* lua e maré */
  var SIN = 29.530588853,
    N0 = Date.UTC(2000, 0, 6, 18, 14),
    fa = ((Date.now() - N0) / 864e5 / SIN) % 1;
  if (fa < 0) fa += 1;
  var viva = Math.abs(Math.cos(2 * Math.PI * (fa - 1.5 / SIN))) > 0.75,
    AMP = viva ? 1.3 : 1;
  $("#selo-mare span").textContent = "Agora em Cumuru: " + (viva ? "maré viva" : "maré calma");

  /* abertura: fotos em fusão */
  var HERO = [NV("hero-drone"), NV("hero-casa"), NV("hero-praia"), NV("hero-piscina"), NV("hero-sol")];
  /* o primeiro quadro é o vídeo do drone (12 s); depois as fotos passam e o vídeo volta do início */
  var VIDH = true; /* o vídeo da abertura sempre toca sozinho, sem som */
  /* o vídeo já vem no HTML para começar a baixar na hora; aqui só entram as fotos */
  if (!VIDH) {
    var _vh = $("#fundo .vd-h");
    if (_vh) _vh.remove();
  }
  $("#fundo").insertAdjacentHTML(
    "beforeend",
    HERO.map(function (h, i) {
      var ime = i === 0 && !VIDH;
      return (
        '<div class="ph' +
        (ime ? " on" : "") +
        '"><img alt="" draggable="false" ' +
        (ime ? "src" : "data-hsrc") +
        '="' +
        esc(foto(h)) +
        '"></div>'
      );
    }).join(""),
  );
  /* as fotos da abertura só baixam depois que o vídeo começou, para ele carregar primeiro */
  setTimeout(
    function () {
      $$("#fundo img[data-hsrc]").forEach(function (i) {
        i.src = i.dataset.hsrc;
        i.removeAttribute("data-hsrc");
      });
    },
    VIDH ? 5000 : 1500,
  );
  var hi = 0;
  (function () {
    var vh = $("#fundo video"),
      esp = 0;
    /* o vídeo roda inteiro, sem corte: as fotos só entram quando ele termina */
    function agenda() {
      clearTimeout(esp);
      esp = setTimeout(passa, vh && hi === 0 ? (vh._img ? 12000 : 30000) : 6500);
    }
    function passa() {
      $("#fundo").classList.add("ciclou");
      var a = $$("#fundo .ph"),
        sai = hi;
      a[hi].classList.remove("on");
      hi = (hi + 1) % a.length;
      a[hi].classList.add("on");
      if (vh && sai === 0 && !vh._img)
        setTimeout(function () {
          try {
            vh.pause();
            vh.currentTime = 0;
          } catch (e) {}
        }, 1900);
      if (vh && hi === 0 && !vh._img) {
        try {
          vh.play().catch(function () {});
        } catch (e) {}
      }
      agenda();
    }
    agenda();
    if (vh) {
      vh.addEventListener("ended", function () {
        if (hi === 0) passa();
      });
      vh.addEventListener("heroimg", function () {
        vh._img = 1;
        if (hi === 0) {
          clearTimeout(esp);
          esp = setTimeout(passa, 12000);
        }
      });
      try {
        vh.muted = true;
        vh.defaultMuted = true;
        vh.playsInline = true;
        vh.setAttribute("webkit-playsinline", "");
      } catch (e) {}
      var pr = vh.play();
      if (pr && pr.catch)
        pr.catch(function () {
          var ev = ["touchstart", "pointerdown", "keydown"],
            vai = function () {
              ev.forEach(function (n) {
                removeEventListener(n, vai, true);
              });
              if (!vh._img) vh.play().catch(function () {});
            };
          ev.forEach(function (n) {
            addEventListener(n, vai, { capture: true, passive: true });
          });
        });
    }
    if (vh) {
      var tenta = function () {
        if (vh.paused && !vh._img && !vh.ended && !document.hidden && $("#fundo .vd-h.on")) {
          var p2 = vh.play();
          if (p2 && p2.catch) p2.catch(function () {});
        }
      };
      vh.addEventListener("canplay", tenta);
      vh.addEventListener("loadeddata", tenta);
      document.addEventListener("visibilitychange", tenta);
      addEventListener("pageshow", tenta);
      addEventListener("scroll", tenta, { passive: true, once: true });
    }
  })();

  /* mar animado em canvas (abertura, maré, final) */
  var TOQUE = matchMedia("(hover:none),(pointer:coarse)").matches;
  function mar(cv, camadas, opt) {
    if (!cv) return;
    var c = cv.getContext("2d"),
      W = 0,
      H = 0,
      t = Math.random() * 10,
      lw = 0,
      on = true,
      mx = -1;
    var tam = function () {
      var r = cv.getBoundingClientRect();
      if (Math.abs(r.width - lw) < 2 && W) return;
      lw = r.width;
      var d = TOQUE ? 1 : Math.min(devicePixelRatio || 1, 2);
      W = cv.width = Math.round(r.width * d);
      H = cv.height = Math.round(r.height * d);
    };
    var des = function () {
      if (!W || !H) return;
      c.clearRect(0, 0, W, H);
      var resp = Math.sin(t * 0.5) * H * 0.05;
      camadas.forEach(function (L) {
        c.beginPath();
        c.moveTo(0, H);
        for (var x = 0; x <= W; x += W / 110) {
          var u = x / W,
            b = mx >= 0 ? Math.exp(-Math.pow((u - mx) * 6, 2)) * H * L.a * 0.5 : 0;
          c.lineTo(
            x,
            H * L.y +
              resp +
              Math.sin(u * Math.PI * 2 * L.k + t * L.v) * H * L.a * 0.6 * AMP +
              Math.sin(u * Math.PI * 2 * L.k * 2.4 - t * L.v * 1.4) * H * L.a * 0.2 -
              b,
          );
        }
        c.lineTo(W, H);
        c.closePath();
        c.fillStyle = L.cor;
        c.fill();
      });
    };
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
    }).observe(cv);
    tam();
    addEventListener("resize", tam);
    if (opt && opt.mouse) {
      var pa = cv.parentNode;
      pa.addEventListener(
        "pointermove",
        function (e) {
          var r = pa.getBoundingClientRect();
          mx = (e.clientX - r.left) / r.width;
        },
        { passive: true },
      );
      pa.addEventListener("pointerleave", function () {
        mx = -1;
      });
    }
    if (REDUZ || (TOQUE && cv.id === "mar-c")) {
      des();
      setTimeout(function () {
        tam();
        des();
      }, 600);
      return;
    }
    var pula = 0;
    (function lp() {
      if (on && !document.hidden && (!TOQUE || (pula = !pula))) {
        t += TOQUE ? 0.032 : 0.016;
        des();
      }
      requestAnimationFrame(lp);
    })();
  }
  mar($("#mar-c"), [
    { a: 0.3, k: 1.3, v: 0.55, y: 0.35, cor: "rgba(10,151,180,.5)" },
    { a: 0.24, k: 2, v: -0.8, y: 0.52, cor: "rgba(22,180,138,.45)" },
    { a: 0.18, k: 1.6, v: 1.1, y: 0.68, cor: "rgba(10,151,180,.7)" },
    { a: 0.12, k: 2.5, v: -0.6, y: 0.84, cor: LINHO },
  ]);
  mar($("#cd-mar"), [
    { a: 0.34, k: 1.3, v: 0.55, y: 0.34, cor: "rgba(10,151,180,.45)" },
    { a: 0.26, k: 2, v: -0.8, y: 0.52, cor: "rgba(75,227,180,.35)" },
    { a: 0.18, k: 1.6, v: 1.1, y: 0.7, cor: "rgba(10,151,180,.55)" },
    { a: 0.12, k: 2.5, v: -0.6, y: 0.78, cor: "#274851" },
  ]);
  mar($("#mare-ondas"), [
    { a: 0.32, k: 1.2, v: 0.5, y: 0.38, cor: "rgba(10,151,180,.4)" },
    { a: 0.24, k: 1.9, v: -0.7, y: 0.56, cor: "rgba(22,180,138,.35)" },
    { a: 0.14, k: 2.4, v: 0.9, y: 0.8, cor: LINHO },
  ]);
  mar($("#fim-c"), [
    { a: 0.34, k: 1.4, v: 0.6, y: 0.42, cor: "rgba(10,151,180,.5)" },
    { a: 0.26, k: 2.1, v: -0.8, y: 0.6, cor: "rgba(22,180,138,.45)" },
    { a: 0.16, k: 2.6, v: 0.9, y: 0.82, cor: OCEANO },
  ]);

  /* ondas SVG entre seções */
  function onda(id, fundo, cor) {
    var el = $("#" + id);
    if (!el) return;
    var p = function (a, y) {
      var s = "M0 " + y;
      for (var x = 0; x < 2880; x += 720) s += " Q" + (x + 180) + " " + (y - a) + " " + (x + 360) + " " + y + " T" + (x + 720) + " " + y;
      return s + " V100 H0Z";
    };
    el.className = "onda";
    el.setAttribute("aria-hidden", "true");
    el.style.background = fundo;
    el.innerHTML =
      '<svg viewBox="0 0 2880 100" preserveAspectRatio="none"><path d="' +
      p(30, 56) +
      '" fill="' +
      cor +
      '"/></svg><svg viewBox="0 0 2880 100" preserveAspectRatio="none"><path d="' +
      p(20, 66) +
      '" fill="' +
      cor +
      '"/></svg>';
  }
  onda("o3", "#077A92", OCEANO);

  /* deslizadores horizontais com setas e progresso */
  var SETA =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  function desliza(id) {
    var t = $("#" + id);
    if (!t) return;
    var s = $('.setas[data-para="' + id + '"]'),
      pr = $('.progresso[data-de="' + id + '"] i');
    if (s && !s.children.length)
      s.innerHTML =
        '<button class="seta" data-d="-1" aria-label="Anterior">' +
        SETA +
        '</button><button class="seta" data-d="1" aria-label="Próximo" style="transform:scaleX(-1)">' +
        SETA +
        "</button>";
    var at = function () {
      var m = t.scrollWidth - t.clientWidth;
      if (pr) {
        var w = Math.max(12, (t.clientWidth / t.scrollWidth) * 100);
        pr.style.width = w + "%";
        pr.style.transform = "translateX(" + (m > 0 ? (t.scrollLeft / m) * ((100 / w) * 100 - 100) : 0) + "%)";
      }
      if (s) {
        s.children[0].disabled = t.scrollLeft < 8;
        s.children[1].disabled = t.scrollLeft > m - 8;
      }
    };
    if (s)
      s.onclick = function (e) {
        var b = e.target.closest("[data-d]");
        if (!b) return;
        var it = t.children[0];
        t.scrollBy({
          left: +b.dataset.d * ((it ? it.getBoundingClientRect().width : 300) + 16) * (innerWidth > 1000 ? 2 : 1),
          behavior: REDUZ ? "auto" : "smooth",
        });
      };
    t.addEventListener("scroll", at, { passive: true });
    addEventListener("resize", at);
    at();
    /* arrastar com o mouse */
    var dn = false,
      x0 = 0,
      l0 = 0,
      mv = false;
    t.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      dn = true;
      mv = false;
      x0 = e.clientX;
      l0 = t.scrollLeft;
      t.style.scrollSnapType = "none";
    });
    addEventListener("pointermove", function (e) {
      if (!dn) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 4) mv = true;
      t.scrollLeft = l0 - dx;
    });
    addEventListener("pointerup", function () {
      if (!dn) return;
      dn = false;
      t.style.scrollSnapType = "";
    });
    t.addEventListener(
      "click",
      function (e) {
        if (mv) {
          e.preventDefault();
          e.stopPropagation();
          mv = false;
        }
      },
      true,
    );
  }

  /* surgimento */
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("vis");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 },
  );
  function observa() {
    $$(".surge:not(.vis)").forEach(function (el) {
      io.observe(el);
    });
  }

  /* suítes */
  var FS = {
    "dupla-vista-mar": [
      "/img/nova/suite.jpg",
      F.cama,
      "fotos_acomodacao/xl_1769085283-imagem-do-whatsapp-de-2025-08-28-a-s-12-37-48-938825a7.jpg",
      "fotos_acomodacao/xl_1542727784-quarto-pousada-mare-em-cumuruxatiba-vista-para-o-mar3.png",
    ],
    "quadrupla-conjugada": [
      "fotos_acomodacao/xl_1764618315-imagem-do-whatsapp-de-2025-08-28-a-s-12-37-50-69db9ec3.jpg",
      "fotos_acomodacao/xl_1769085333-imagem-do-whatsapp-de-2025-08-28-a-s-12-38-02-129b31ed.jpg",
      "fotos_acomodacao/xl_1764166372-quarto-anexo.jpg",
    ],
    "varanda-acessivel": [
      "fotos_acomodacao/xl_1680780803-20220708-131137.jpg",
      "fotos_acomodacao/xl_1762791534-imagem-do-whatsapp-de-2025-08-28-a-s-11-27-49-27519c31.jpg",
      "fotos_acomodacao/xl_1680781143-20220708-131307.jpg",
    ],
    economica: [
      "fotos_acomodacao/xl_1693659411-imagem-do-whatsapp-de-2023-08-25-a-s-10-08-46.jpg",
      "fotos_acomodacao/xl_1769085475-imagem-do-whatsapp-de-2025-08-28-a-s-12-14-22-8c49310f.jpg",
    ],
  };
  function fotosCat(c) {
    var l = (c.fotos || []).filter(function (u) {
      return /^https:/.test(u) && u.indexOf(CDN) !== 0;
    });
    return l.length ? l : FS[c.slug] || [F.quarto];
  }
  /* suítes: acomodações e tarifas de baixa temporada do guia da pousada */
  var GUIA_SUITES = [
    {
      n: "Suíte Vista Mar",
      a: "Térreo ou piso superior",
      c: 3,
      v: 680,
      base: 2,
      f: ["vm-quarto", "vm-rede", "vm-tv", "vm-pia", "vm-banheiro"],
      slug: "dupla-vista-mar",
    },
    {
      n: "Suíte Varanda Reservada",
      a: "Térreo ou piso superior",
      c: 4,
      v: 590,
      base: 2,
      f: ["vr-quarto", "vr-rede", "vr-bicama", "vr-banheiro"],
      slug: "varanda-acessivel",
    },
    {
      n: "Suíte Panorâmica",
      a: "Piso superior",
      x: "Varanda telada e mais ampla: indicada para famílias com bebês e pets",
      c: 4,
      v: 650,
      base: 2,
      f: ["pn-quarto", "pn-varanda", "pn-bicama", "pn-pia"],
      slug: "panoramica",
    },
    {
      n: "Suíte Vista Piscina",
      a: "Térreo ou piso superior",
      c: 3,
      v: 620,
      base: 2,
      f: ["vp-quarto", "vp-vista", "vp-banheiro"],
      slug: "vista-piscina",
    },
    {
      n: "Suíte Tripla",
      a: "Térreo ou piso superior · 3 camas de solteiro",
      c: 3,
      v: 800,
      base: 3,
      f: ["g-suite-tripla"],
      slug: "tripla",
    },
    {
      n: "Suíte Econômica",
      a: "Piso superior",
      x: "Não possui varanda",
      c: 4,
      v: 550,
      base: 2,
      f: ["ec-quarto", "ec-janela", "ec-pia", "ec-banheiro"],
      slug: "economica",
    },
    {
      n: "Suíte Conjugada Vista Mar",
      a: "Para famílias · térreo ou piso superior",
      c: 5,
      v: 980,
      base: 0,
      f: ["g-conjugada-1", "g-conjugada-2", "cj-pia", "cj-banheiro"],
    },
  ];
  function renderSuites() {
    var cs = SITE.categorias || [],
      porSlug = {},
      atual = 0,
      N = GUIA_SUITES.length;
    cs.forEach(function (c) {
      porSlug[c.slug] = c.id;
    });
    var box = $("#t-suites");
    if (!box) return;
    /* todas as suítes num trilho só, desenhado uma vez: desliza com o dedo, passa sozinho e para quando a pessoa mexe */
    var card = function (g, k) {
      var id = g.slug && porSlug[g.slug],
        fs = g.f.map(function (x) {
          return NV(x);
        });
      var dois = g.base === 2 || g.base === 0,
        li = [mT(g.a), g.x ? mT(g.x) : "", dois ? "" : mT("Tarifa para 3 pessoas")].filter(Boolean);
      return (
        '<article class="sv-c" data-k="' +
        k +
        '"><div class="sv-ft">' +
        fs
          .map(function (f, n) {
            return (
              '<img alt="' +
              esc(mT(g.n)) +
              '" ' +
              (k < 2 && n === 0 ? "" : 'loading="lazy" ') +
              'src="' +
              esc(f) +
              '"' +
              (n ? "" : ' class="on"') +
              ">"
            );
          })
          .join("") +
        (fs.length > 1
          ? '<button type="button" class="sv-fa" data-fa="-1" aria-label="' +
            mT("Foto anterior") +
            '">‹</button><button type="button" class="sv-fa p" data-fa="1" aria-label="' +
            mT("Próxima foto") +
            '">›</button><div class="sv-pts">' +
            fs
              .map(function (f, n) {
                return "<i" + (n ? "" : ' class="on"') + "></i>";
              })
              .join("") +
            "</div>"
          : "") +
        '<span class="cap">' +
        mT("Até") +
        " " +
        g.c +
        " " +
        mT("pessoas") +
        '</span></div><div class="sv-info"><h3>' +
        esc(mT(g.n)) +
        "</h3><ul>" +
        li
          .map(function (x) {
            return "<li>" + esc(x) + "</li>";
          })
          .join("") +
        '</ul><div class="sv-pe"><div class="preco"><small>' +
        mT(g.base === 0 ? "Tarifa da suíte inteira a partir de" : dois ? "Tarifa para 2 pessoas a partir de" : "diária a partir de") +
        "</small><b>" +
        brl(g.v) +
        "</b>" +
        (dois ? '<small class="sv-ad">' + mT("Pessoa adicional: R$ 120 por diária") + "</small>" : "") +
        '</div><button class="btn" ' +
        (id ? 'data-suite="' + id + '"' : "data-reservar") +
        ">" +
        mT("Reservar") +
        "</button></div></div></article>"
      );
    };
    box.innerHTML =
      '<div class="sv-tabs" role="tablist" aria-label="' +
      mT("Suítes") +
      '">' +
      GUIA_SUITES.map(function (g, k) {
        return (
          '<button type="button" role="tab" data-sv="' +
          k +
          '"' +
          (k === 0 ? ' class="on" aria-selected="true"' : ' aria-selected="false"') +
          "><b>" +
          esc(mT(g.n).replace(/^(Suíte|Suite) /, "")) +
          "</b></button>"
        );
      }).join("") +
      "</div>" +
      '<div class="sv-tr" id="sv-tr">' +
      GUIA_SUITES.map(card).join("") +
      "</div>" +
      '<div class="sv-bar"><button type="button" data-svn="-1" aria-label="' +
      mT("Suíte anterior") +
      '">‹</button><span id="sv-cont">1 ' +
      mT("de") +
      " " +
      N +
      '</span><button type="button" data-svn="1" aria-label="' +
      mT("Próxima suíte") +
      '">›</button></div>';
    var tr = $("#sv-tr", box),
      cards = $$(".sv-c", tr),
      parou = false,
      visivel = false;
    var marca = function (k) {
      atual = k;
      $$(".sv-tabs button", box).forEach(function (x, q) {
        x.classList.toggle("on", q === k);
        x.setAttribute("aria-selected", q === k);
      });
      $("#sv-cont").textContent = k + 1 + " " + mT("de") + " " + N;
    };
    var larg = function () {
      return innerWidth > 860;
    };
    var pos = function (el) {
      return (
        tr.scrollLeft +
        el.getBoundingClientRect().left -
        tr.getBoundingClientRect().left -
        (larg() ? 0 : (tr.clientWidth - el.offsetWidth) / 2)
      );
    };
    var vai = function (k) {
      k = (k + N) % N;
      if (larg() && k > N - 3 && k !== 0 && atual >= N - 3 && k > atual) k = 0;
      tr.scrollTo({ left: Math.max(0, pos(cards[k])), behavior: REDUZ ? "auto" : "smooth" });
      marca(k);
    };
    var fr = 0;
    tr.addEventListener(
      "scroll",
      function () {
        cancelAnimationFrame(fr);
        fr = requestAnimationFrame(function () {
          var best = 0,
            bd = 1e9;
          cards.forEach(function (el, q) {
            var d = Math.abs(pos(el) - tr.scrollLeft);
            if (d < bd) {
              bd = d;
              best = q;
            }
          });
          if (best !== atual) marca(best);
        });
      },
      { passive: true },
    );
    var para = function () {
      parou = true;
    };
    ["pointerdown", "touchstart", "wheel"].forEach(function (ev) {
      tr.addEventListener(
        ev,
        function (e) {
          if (ev !== "wheel" || Math.abs(e.deltaX) > Math.abs(e.deltaY)) para();
        },
        { passive: true },
      );
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-svn]");
      if (b) {
        para();
        vai(atual + +b.dataset.svn);
        return;
      }
      var t = e.target.closest("[data-sv]");
      if (t) {
        para();
        vai(+t.dataset.sv);
        return;
      }
      var f = e.target.closest("[data-fa]");
      if (f) {
        para();
        var ft = f.closest(".sv-ft"),
          im = $$("img", ft),
          pt = $$(".sv-pts i", ft),
          n = im.findIndex(function (x) {
            return x.classList.contains("on");
          });
        n = (n + +f.dataset.fa + im.length) % im.length;
        im.forEach(function (x, q) {
          x.classList.toggle("on", q === n);
        });
        pt.forEach(function (x, q) {
          x.classList.toggle("on", q === n);
        });
      }
      if (e.target.closest("[data-suite],[data-reservar]")) para();
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(
        function (e) {
          visivel = e[0].isIntersecting;
        },
        { threshold: 0.5 },
      ).observe(tr);
    if (!REDUZ)
      setInterval(function () {
        if (!parou && visivel && !document.hidden) vai(atual + 1);
      }, 4500);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-suite]");
    if (b) {
      R.pref = +b.dataset.suite;
      abreReserva(R.checkin && R.checkout ? 2 : 1);
    }
  });

  /* experiências, pratos, galeria, faixa */
  if ($("#t-exp")) {
    $("#t-exp").innerHTML = [
      [NV("piscina-sauna"), "Piscina ampla com sauna", "Para nadar sem pressa, entre jardins e amendoeiras."],
      [NV("mar-amendoeira"), "Bar na praia", "Pé na areia, onde o rio encontra o mar."],
      [F.praiaGrama, "Quadra de beach tennis", "Na areia, para o fim da tarde."],
      [NV("suite"), "Quartos para famílias", "Suítes conjugadas e reversíveis."],
      [NV("jardim-mesas"), "Acessível de ponta a ponta", "Todas as áreas planejadas, suíte adaptada no térreo."],
      [F.jardim, "Copa baby e salão de jogos", "Copa para os pequenos, playground e sinuca."],
      [NV("cafe-salao"), "Café e chá da tarde", "Buffet à beira-mar e chá cortesia da casa."],
    ]
      .map(function (x) {
        return '<article class="cartao-e">' + ph(x[0], x[1]) + '<div class="t"><h3>' + x[1] + "</h3><p>" + x[2] + "</p></div></article>";
      })
      .join("");
    desliza("t-exp");
  }

  var GAL = [
    "drone-pousada",
    "drone-mar2",
    "praia-imbassuaba",
    "piscina-casa",
    "paella",
    "moqueca-colher",
    "paella-perto",
    "ingredientes-paella",
    "massa-polvo",
    "moqueca-panela",
    "paella-fogueira2",
    "moqueca-cima",
    "falesia-moreira",
    "suites-varandas",
    "japara-grande",
    "drone-topo",
    "massa-frutos-mar",
    "piscina-jardim",
    "deck-amendoeira",
    "drone-mar",
    "varanda-cabana",
    "piscina-pousada",
    "suite",
    "jardim-varanda",
    "frutas",
    "noite-fachada",
    "piscina-vertical",
    "restaurante",
    "varanda-rede",
    "drone-piscina",
    "cafe-salao",
    "mar-amendoeira",
    "caminho-noite",
    "jardim-mesas",
    "cafe-mesa",
  ];
  var galIt = function (g) {
      return (
        '<button type="button" class="foto-g" data-full="' +
        NV(g) +
        '" aria-label="Ver foto maior">' +
        ph(NV(g, 1), "Pousada Maré") +
        "</button>"
      );
    },
    gA = GAL.filter(function (_, i) {
      return i % 2 === 0;
    }),
    gB = GAL.filter(function (_, i) {
      return i % 2 === 1;
    });
  $("#t-gal").innerHTML =
    '<div class="gal-row"><div class="gal-in">' +
    gA.concat(gA).map(galIt).join("") +
    '</div></div><div class="gal-row r"><div class="gal-in">' +
    gB.concat(gB).map(galIt).join("") +
    "</div></div>";

  var LBL = GAL.map(function (g) {
      return NV(g);
    }),
    lbI = 0;
  function lbMostra(k) {
    lbI = (k + LBL.length) % LBL.length;
    var im = $("#lb-i");
    im.classList.add("troca");
    setTimeout(function () {
      im.src = LBL[lbI];
      im.onload = function () {
        im.classList.remove("troca");
      };
      if (im.complete) im.classList.remove("troca");
    }, 150);
    $("#lb-c").textContent = lbI + 1 + " / " + LBL.length;
  }
  $("#t-gal").addEventListener("click", function (e) {
    var p = e.target.closest(".foto-g");
    if (!p) return;
    $("#t-gal").classList.add("parada");
    var k = LBL.indexOf(p.dataset.full);
    lbMostra(k < 0 ? 0 : k);
    $("#lb").classList.add("on");
    document.body.style.overflow = "hidden";
  });
  /* fotos do casamento: abrem no visualizador de fotos */
  var CAS = [
      "/img/nova/casamento-cerimonia.jpg",
      "/img/nova/casamento-praia.jpg",
      "/img/nova/casamento-mesa.jpg",
      "/img/nova/casamento-convidados.jpg",
    ],
    LBG = LBL;
  $("#t-gal").addEventListener(
    "click",
    function () {
      LBL = LBG;
    },
    true,
  );
  $(".cas-mos").addEventListener("click", function (e) {
    var b = e.target.closest(".cas-f");
    if (!b) return;
    LBL = CAS;
    lbMostra(+b.dataset.k);
    $("#lb").classList.add("on");
    document.body.style.overflow = "hidden";
  });
  $("#lb").onclick = function (e) {
    if (e.target.closest("#lb-a")) {
      lbMostra(lbI - 1);
      return;
    }
    if (e.target.closest("#lb-p")) {
      lbMostra(lbI + 1);
      return;
    }
    if (e.target.id !== "lb-i") {
      $("#lb").classList.remove("on");
      document.body.style.overflow = "";
      setTimeout(function () {
        $("#t-gal").classList.remove("parada");
      }, 600);
    }
  };
  new MutationObserver(function () {
    if (!$("#lb").classList.contains("on")) {
      $("#t-gal").classList.remove("parada");
      if (!$("#reserva").classList.contains("on") && !$("#mesa").classList.contains("on")) document.body.style.overflow = "";
    }
  }).observe($("#lb"), { attributes: true, attributeFilter: ["class"] });
  /* qualquer foto do site abre ampliada no visualizador, com as fotos do mesmo bloco */
  (function () {
    var FORA = "#reserva, #mesa, #cardapio, #lb, header, .hero, .cd-capa, .foto-g, .cas-f, button[data-ch], .cc-logo, .av-c, .vd";
    var grupoSel = ".sv-ft, .ch-g, .st-trilho, .pr-pilha, .ph.surge, .cc-foto, .ce, section";
    var px = 0,
      py = 0;
    var grande = function (im) {
      var u = im.getAttribute("data-full") || im.currentSrc || im.src || im.getAttribute("data-src") || "";
      return u.replace(/-p(\.(jpe?g|png|webp))/i, "$1");
    };
    var serve = function (im) {
      if (!im || im.tagName !== "IMG" || im.closest(FORA)) return false;
      var r = im.getBoundingClientRect();
      return r.width > 120 && r.height > 90;
    };
    document.addEventListener(
      "pointerdown",
      function (e) {
        px = e.clientX;
        py = e.clientY;
      },
      true,
    );
    document.addEventListener("click", function (e) {
      if (e.target.closest("a, button:not(.foto-zoom), input, select, textarea, label")) return;
      if (Math.abs(e.clientX - px) > 8 || Math.abs(e.clientY - py) > 8) return; // foi arrasto, não toque
      var im = e.target.tagName === "IMG" ? e.target : null;
      if (!im) {
        var ph = e.target.closest(".ph, figure, .sv-ft, .cc-foto");
        if (ph) im = ph.querySelector(".sv-ft img.on") || ph.querySelector("img");
      }
      if (!serve(im)) return;
      if (im.closest(".sv-ft")) im = im.closest(".sv-ft").querySelector("img.on") || im;
      var g = im.closest(grupoSel) || document.body,
        vistos = {},
        lista = [];
      g.querySelectorAll("img").forEach(function (x) {
        if (x.closest(FORA) || x.classList.contains("cc-logo")) return;
        var u = grande(x);
        if (u && !vistos[u]) {
          vistos[u] = 1;
          lista.push(u);
        }
      });
      if (!lista.length) return;
      e.preventDefault();
      LBL = lista;
      lbMostra(Math.max(0, lista.indexOf(grande(im))));
      $("#lb").classList.add("on");
      document.body.style.overflow = "hidden";
    });
    /* dentro do visualizador: toque ou clique na foto aproxima; arrastar o mouse passeia pela foto */
    var li = $("#lb-i");
    li.addEventListener("click", function (e) {
      e.stopPropagation();
      var r = li.getBoundingClientRect();
      li.style.transformOrigin = ((e.clientX - r.left) / r.width) * 100 + "% " + ((e.clientY - r.top) / r.height) * 100 + "%";
      li.classList.toggle("zoom");
    });
    li.addEventListener("mousemove", function (e) {
      if (!li.classList.contains("zoom")) return;
      var r = li.getBoundingClientRect();
      li.style.transformOrigin = ((e.clientX - r.left) / r.width) * 100 + "% " + ((e.clientY - r.top) / r.height) * 100 + "%";
    });
    new MutationObserver(function () {
      li.classList.remove("zoom");
    }).observe(li, { attributes: true, attributeFilter: ["src"] });
    $("#lb").addEventListener("click", function () {
      li.classList.remove("zoom");
    });
  })();
  document.addEventListener("keydown", function (e) {
    if (!$("#lb").classList.contains("on")) return;
    if (e.key === "ArrowLeft") lbMostra(lbI - 1);
    if (e.key === "ArrowRight") lbMostra(lbI + 1);
  });
  (function () {
    var x0 = null;
    $("#lb").addEventListener(
      "touchstart",
      function (e) {
        x0 = e.touches[0].clientX;
      },
      { passive: true },
    );
    $("#lb").addEventListener(
      "touchend",
      function (e) {
        if (x0 == null || $("#lb-i").classList.contains("zoom")) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) lbMostra(lbI + (dx < 0 ? 1 : -1));
        x0 = null;
      },
      { passive: true },
    );
  })();
  var fr = [
    "Pé na areia",
    "Piscina com sauna",
    "Bar na praia",
    "Beach tennis",
    "Café à beira-mar",
    "Chá da tarde",
    "Restaurante Maré",
    "Copa baby",
  ]
    .map(function (x) {
      return "<span>" + x + "</span>";
    })
    .join("");
  if ($("#faixa")) $("#faixa").innerHTML = fr + fr;

  /* vídeos */
  function renderVideos() {
    var v = (SITE.videos || []).filter(function (x) {
      return x.url;
    });
    if (!v.length) {
      $("#videos").remove();
      return;
    }
    $("#t-vid").innerHTML = v
      .map(function (x) {
        var arq = /\.(mp4|webm|mov)(\?|$)/i.test(x.url) || /vercel-storage/.test(x.url);
        return arq
          ? '<div class="reel"><video muted loop playsinline preload="none" data-src="' +
              esc(x.url) +
              '"' +
              (x.capa ? ' poster="' + esc(foto(x.capa)) + '"' : "") +
              "></video><b>" +
              esc(x.titulo || "") +
              "</b></div>"
          : '<a class="reel" href="' +
              esc(x.url) +
              '" target="_blank" rel="noopener">' +
              (x.capa ? '<img alt="" src="' + esc(foto(x.capa)) + '">' : "") +
              "<b>" +
              esc(x.titulo || "Ver vídeo") +
              "</b></a>";
      })
      .join("");
    var vo = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          var vd = e.target;
          if (e.isIntersecting && !REDUZ) {
            if (!vd.src) vd.src = vd.dataset.src;
            var p = vd.play();
            if (p && p.catch) p.catch(function () {});
          } else vd.pause();
        });
      },
      { threshold: 0.5 },
    );
    $$("#t-vid video").forEach(function (x) {
      vo.observe(x);
    });
    desliza("t-vid");
  }

  /* abas */
  $(".abas").onclick = function (e) {
    var b = e.target.closest("[data-aba]");
    if (!b) return;
    $$(".abas button").forEach(function (x) {
      x.classList.toggle("on", x === b);
    });
    $$(".painel").forEach(function (p) {
      p.classList.toggle("on", p.id === b.dataset.aba);
    });
  };

  /* clima */
  var C = [
      ["jan", 28, 80],
      ["fev", 28, 66],
      ["mar", 28, 119],
      ["abr", 27, 102],
      ["mai", 26, 94],
      ["jun", 25, 71],
      ["jul", 24, 69],
      ["ago", 24, 56],
      ["set", 25, 63],
      ["out", 26, 109],
      ["nov", 27, 161],
      ["dez", 27, 134],
    ],
    mA = new Date().getMonth();
  if ($("#clima"))
    $("#clima").innerHTML = C.map(function (c, i) {
      return (
        '<div class="' +
        (i === mA ? "agora" : "") +
        '">' +
        (i === mA ? '<i class="pulso"></i>' : "") +
        "<span>" +
        c[0] +
        "</span><b>" +
        c[1] +
        "°</b><small>" +
        c[2] +
        " mm</small></div>"
      );
    }).join("");

  /* lua */
  (function () {
    var f = fa;
    var nome =
      f < 0.03 || f > 0.97
        ? "Lua nova"
        : f < 0.22
          ? "Lua crescente"
          : f < 0.28
            ? "Quarto crescente"
            : f < 0.47
              ? "Crescente gibosa"
              : f < 0.53
                ? "Lua cheia"
                : f < 0.72
                  ? "Minguante gibosa"
                  : f < 0.78
                    ? "Quarto minguante"
                    : "Lua minguante";
    $("#lua-n").textContent = "Hoje, " + nome.toLowerCase();
    var fz = Math.abs(Math.cos(2 * Math.PI * (fa - 1.5 / SIN)));
    $("#lua-tipo").textContent = fz > 0.75 ? "Maré viva" : fz < 0.35 ? "Maré morta" : "Maré média";
    $("#lua-p").textContent = viva
      ? "A maré baixa desce mais e aparecem piscinas naturais em frente à pousada. Dia de caminhar na areia."
      : "Mar mais calmo, com pouca diferença entre alta e baixa. Dia de nadar e de rede na varanda.";
    var cv = $("#lua-c"),
      c = cv.getContext("2d"),
      W = cv.width,
      r = (W / 2) * 0.9;
    c.translate(W / 2, W / 2);
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fillStyle = "rgba(255,255,255,.1)";
    c.fill();
    var k = Math.cos(2 * Math.PI * f),
      cr = f < 0.5;
    c.beginPath();
    for (var y = -r; y <= r; y += r / 80) {
      var w = Math.sqrt(Math.max(0, r * r - y * y));
      c.lineTo(cr ? w : Math.min(-k * w, w), y);
    }
    for (var y2 = r; y2 >= -r; y2 -= r / 80) {
      var w2 = Math.sqrt(Math.max(0, r * r - y2 * y2));
      c.lineTo(cr ? Math.max(k * w2, -w2) : -w2, y2);
    }
    c.closePath();
    c.fillStyle = "#F3EBD3";
    c.fill();
  })();

  /* cardápio */
  /* Restaurante na página inicial: três pratos da casa, de grupos diferentes, direto do cardápio */

  function fechaCardapio() {
    $("#cardapio").classList.remove("on");
    document.body.style.overflow = "";
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-cardapio]")) {
      e.preventDefault();
      $("#menu-tela").classList.remove("on");
      if ($("#cardapio").classList.contains("on")) fechaCardapio();
      if (!document.documentElement.classList.contains("pg-rest")) {
        location.href = "/restaurante#pedir";
        return;
      }
      $("#pedir").scrollIntoView({ behavior: REDUZ ? "auto" : "smooth" });
    }
  });

  /* contador do site: visitas e cliques, sem IP (o aparelho recebe um código aleatório). ?naocontar no link desliga neste aparelho */
  var CONTA = (function () {
    var ok =
      location.protocol.indexOf("http") === 0 &&
      !/claude\.ai|claudeusercontent|claude\.site|localhost|127\.0\.0\.1/.test(location.hostname) &&
      !navigator.webdriver &&
      !/bot|crawl|spider|headless|lighthouse|preview|puppeteer|playwright|selenium/i.test(navigator.userAgent || "");
    try {
      if (/[?&]naocontar/.test(location.search)) localStorage.setItem("mareNoCount", "1");
      if (localStorage.getItem("mareNoCount") === "1") ok = false;
    } catch (e) {}
    var vid;
    try {
      vid = localStorage.getItem("mareVid");
      if (!vid) {
        vid = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("mareVid", vid);
      }
    } catch (e) {
      vid = "s" + Math.random().toString(36).slice(2);
    }
    var ref = "";
    try {
      var h = document.referrer ? new URL(document.referrer).hostname : "";
      if (h && h.indexOf(location.hostname) < 0) ref = h;
      var qs = new URLSearchParams(location.search);
      if (qs.get("utm_source")) ref = qs.get("utm_source").slice(0, 40);
      else if (!ref && qs.get("fbclid")) ref = "instagram";
    } catch (e) {}
    try {
      if (ref) sessionStorage.mareRef = ref;
      else ref = sessionStorage.mareRef || "";
    } catch (e) {}
    var tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {}
    var vistos = {},
      envia = function (ev) {
        if (!ok || MODO === "demo") return;
        if (ev !== "whatsapp" && vistos[ev]) return;
        vistos[ev] = 1;
        var body = JSON.stringify({ e: ev, v: vid, r: ref, tz: tz });
        try {
          if (navigator.sendBeacon && navigator.sendBeacon("/api/public?a=hit", new Blob([body], { type: "text/plain" }))) return;
        } catch (e) {}
        try {
          fetch("/api/public?a=hit", { method: "POST", body: body, keepalive: true });
        } catch (e) {}
      };
    /* conta a visita só quando é gente: mexeu na página ou ficou alguns segundos */
    var foi = false,
      vis = function () {
        if (foi) return;
        foi = true;
        envia("view");
      };
    ["scroll", "pointerdown", "keydown", "touchstart"].forEach(function (t) {
      addEventListener(t, vis, { once: true, passive: true });
    });
    setTimeout(vis, 4000);
    document.addEventListener(
      "click",
      function (e) {
        var a = e.target.closest("a[href]");
        if (!a) return;
        var h = a.getAttribute("href") || "";
        if (a.id === "zap-cas") envia("casamento");
        else if (/wa\.me|whatsapp/.test(h)) envia("whatsapp");
        else if (/maps|waze/.test(h)) envia("rota");
      },
      true,
    );
    return { envia: envia, ref: ref, tz: tz };
  })();
  /* pedido no restaurante: escolhe os pratos no site, decide mesa ou suíte e manda pelo WhatsApp */
  var MS = {
      local: "salao",
      modo: "mesa",
      data: "",
      turno: "",
      hora: "",
      ad: 2,
      cr: 0,
      hosp: false,
      suite: "",
      quando: "agora",
      qhora: "",
      pratos: {},
      sel: {},
      nome: "",
      tel: "",
      obs: "",
    },
    mpasso = 1,
    CAT = 0;
  var TURNOS = {
    almoco: ["Almoço", "11h às 15h", ["11h", "11h30", "12h", "12h30", "13h", "13h30", "14h", "14h30"]],
    jantar: ["Jantar", "19h às 21h", ["19h", "19h30", "20h", "20h30"]],
  };
  /* as reservas do restaurante são sempre para o dia de hoje */
  function mHoje() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function mPassou(h) {
    var m = String(h).match(/(\d+)h(\d*)/);
    if (!m) return false;
    var d = new Date(),
      min = +m[1] * 60 + (+m[2] || 0);
    return min < d.getHours() * 60 + d.getMinutes() + 30;
  }
  function mTurnoPassou(k) {
    return TURNOS[k][2].every(mPassou);
  }
  function mT(t) {
    return window.mareT ? mareT(t) : t;
  }
  /* "Escolha: a | b" na descrição vira a lista de sabores */
  function opc(p) {
    var d = p.descricao || "",
      k = d.indexOf("Escolha:");
    return k < 0
      ? { d: d, o: [] }
      : {
          d: d.slice(0, k).trim(),
          o: d
            .slice(k + 8)
            .split("|")
            .map(function (x) {
              return x.trim();
            })
            .filter(Boolean),
        };
  }
  function mPratos() {
    var it = SITE.cardapio || [],
      l = [];
    Object.keys(MS.pratos).forEach(function (k) {
      var q = MS.pratos[k],
        a = k.split("|"),
        p = it[a[0]];
      if (q > 0 && p) l.push({ k: k, p: p, o: a[1] || "", q: q });
    });
    return l;
  }
  function mNome(x) {
    return x.p.nome + (x.o ? " (" + x.o + ")" : "");
  }
  function mSub() {
    return mPratos().reduce(function (a, x) {
      return a + (+x.p.preco || 0) * x.q;
    }, 0);
  }
  /* serviço de quarto: 15% acima de R$ 30; abaixo disso, taxa mínima de R$ 15 */
  function mTaxa() {
    return MS.modo === "suite" ? 0.15 : MS.hosp ? 0.05 : 0.1;
  }
  function mTaxaV() {
    var s = mSub();
    if (!s) return 0;
    if (MS.modo === "suite") return s > 30 ? Math.round(s * 0.15 * 100) / 100 : 15;
    return Math.round(s * mTaxa() * 100) / 100;
  }
  function mTotal() {
    return Math.round((mSub() + mTaxaV()) * 100) / 100;
  }
  function mQtd() {
    return mPratos().reduce(function (a, x) {
      return a + x.q;
    }, 0);
  }
  function mDataTxt() {
    if (!MS.data) return "";
    var d = new Date(MS.data + "T12:00:00");
    return ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()] + ", " + MS.data.split("-").reverse().join("/");
  }
  function mPes() {
    return MS.ad + " " + (MS.ad > 1 ? "adultos" : "adulto") + (MS.cr ? " e " + MS.cr + " " + (MS.cr > 1 ? "crianças" : "criança") : "");
  }
  function mPasso(n, m, max, k, rot) {
    return (
      '<div class="passo"><button type="button" data-st="' +
      esc(k) +
      '" data-d="-1" aria-label="' +
      mT("Menos") +
      (rot ? " " + esc(rot) : "") +
      '"' +
      (n <= m ? " disabled" : "") +
      ">−</button><span>" +
      n +
      '</span><button type="button" data-st="' +
      esc(k) +
      '" data-d="1" aria-label="' +
      mT("Mais") +
      (rot ? " " + esc(rot) : "") +
      '"' +
      (n >= max ? " disabled" : "") +
      ">+</button></div>"
    );
  }
  function mMuda(k, d) {
    if (k === "ad") MS.ad = Math.max(1, Math.min(30, MS.ad + d));
    else if (k === "cr") MS.cr = Math.max(0, Math.min(20, MS.cr + d));
    else {
      MS.pratos[k] = Math.max(0, Math.min(40, (MS.pratos[k] || 0) + d));
      if (!MS.pratos[k]) delete MS.pratos[k];
    }
  }
  function mHoje() {
    var h = new Date();
    h.setMinutes(h.getMinutes() - h.getTimezoneOffset());
    return h.toISOString().slice(0, 10);
  }

  function mComoOk() {
    return !!(MS.turno && MS.hora && !mPassou(MS.hora)) && (MS.modo === "suite" ? !!MS.suite.trim() : true);
  }

  /* cardápio na página: todas as partes em sequência, busca, "Adicionar" claro e escolha de sabor numa janelinha */
  var PVIS = false,
    PQ = "";
  if (window.IntersectionObserver)
    new IntersectionObserver(
      function (es) {
        PVIS = es[0].isIntersecting;
        $("#pbarra").hidden = !PVIS || !mQtd();
        document.body.classList.toggle("com-pedido", !$("#pbarra").hidden);
      },
      { rootMargin: "0px 0px -80px 0px" },
    ).observe($("#pedir"));
  function pGrupos() {
    var it = SITE.cardapio || [],
      gs = [];
    it.forEach(function (p) {
      var g = p.grupo || "Outros";
      if (gs.indexOf(g) < 0) gs.push(g);
    });
    return gs;
  }
  function pNorm(t) {
    return String(t || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
  }
  function pQtdItem(i) {
    var n = MS.pratos[i] || 0;
    Object.keys(MS.pratos).forEach(function (k) {
      if (k.indexOf(i + "|") === 0) n += MS.pratos[k];
    });
    return n;
  }
  function pDesenha() {
    var it = SITE.cardapio || [],
      gs = pGrupos();
    if (!$("#itens")) return;
    if (!it.length) {
      $("#cats").innerHTML = "";
      $("#itens").innerHTML = '<p class="calmo">O cardápio está sendo atualizado. Chame o restaurante no WhatsApp.</p>';
      return;
    }
    var q = pNorm(PQ),
      bate = function (p) {
        return !q || pNorm(p.nome + " " + (p.descricao || "") + " " + p.grupo).indexOf(q) >= 0;
      };
    $("#cats").innerHTML = gs
      .map(function (g, i) {
        var n = 0;
        it.forEach(function (p, k) {
          if ((p.grupo || "Outros") === g) n += pQtdItem(k);
        });
        var tem = it.some(function (p) {
          return (p.grupo || "Outros") === g && bate(p);
        });
        var tot = it.filter(function (p) {
          return (p.grupo || "Outros") === g;
        }).length;
        return tem
          ? '<button type="button" data-cat="' +
              i +
              '" class="' +
              (i === CAT ? "on" : "") +
              '"><span>' +
              esc(g.replace(/ \(2 pessoas\)/, "")) +
              "</span>" +
              (n ? '<i title="' + mT("no pedido") + '">' + n + "</i>" : "<em>" + tot + "</em>") +
              "</button>"
          : "";
      })
      .join("");
    if (
      !q &&
      !it.some(function (p) {
        return (p.grupo || "Outros") === gs[CAT];
      })
    )
      CAT = 0;
    var html = gs
      .map(function (g, gi) {
        if (!q && gi !== CAT) return "";
        var ls = it
          .map(function (p, i) {
            return { p: p, i: i };
          })
          .filter(function (x) {
            return (x.p.grupo || "Outros") === g && bate(x.p);
          });
        if (!ls.length) return "";
        var dois = /2 pessoas/.test(g);
        return (
          '<section class="grp" id="g-' +
          gi +
          '" data-gi="' +
          gi +
          '"><h4>' +
          esc(g.replace(/ \(2 pessoas\)/, "")) +
          (dois ? " <small>" + mT("para 2 pessoas") + "</small>" : "") +
          '<span class="grp-n">' +
          ls.length +
          (ls.length > 1 ? " " + mT("opções") : " " + mT("opção")) +
          '</span></h4><div class="grp-l">' +
          ls
            .map(function (x) {
              var p = x.p,
                i = x.i,
                o = opc(p),
                n = pQtdItem(i),
                preco = +p.preco ? brl(p.preco) : mT("consulte");
              var a =
                !o.o.length && n
                  ? mPasso(n, 0, 40, String(i), p.nome)
                  : '<button type="button" class="mais' +
                    (n ? " tem" : "") +
                    '" ' +
                    (o.o.length ? "data-esc" : "data-add") +
                    '="' +
                    i +
                    '" aria-label="' +
                    esc(mT("Adicionar") + " " + p.nome) +
                    '">' +
                    (n
                      ? "<b>" + n + "</b>"
                      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>') +
                    "</button>";
              var dsc = o.d || "";
              if (o.o.length) dsc = (dsc ? dsc + " " : "") + mT("Escolha:") + " " + o.o.join(", ");
              return (
                '<article class="item' +
                (n ? " tem" : "") +
                '"><div class="item-t"><b>' +
                esc(p.nome) +
                "</b>" +
                (dsc ? "<small>" + esc(dsc) + "</small>" : "") +
                '<span class="item-p">' +
                preco +
                "</span></div>" +
                a +
                "</article>"
              );
            })
            .join("") +
          "</div></section>"
        );
      })
      .join("");
    $("#itens").innerHTML = html || '<p class="calmo">Nada encontrado para "' + esc(PQ) + '". Tente outra palavra.</p>';
    var n = mQtd(),
      b = $("#pbarra");
    b.hidden = !n || !PVIS;
    document.body.classList.toggle("com-pedido", !b.hidden);
    if (n) {
      $("#pb-n").textContent = n + " " + mT(n > 1 ? "itens no pedido" : "item no pedido");
      $("#pb-t").textContent = brl(mSub()) + " " + mT("sem a taxa de serviço");
    }
  }
  /* aba acompanha a parte do cardápio que está na tela */

  /* janelinha de sabor */
  function pSabor(i) {
    var p = (SITE.cardapio || [])[i];
    if (!p) return;
    var o = opc(p),
      sel = MS.sel[i] || o.o[0];
    var el = $("#sabor");
    if (!el) {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div class="sabor-v" id="sabor-v"></div><div class="sabor" id="sabor" role="dialog" aria-modal="true" aria-labelledby="sb-t"></div>',
      );
      el = $("#sabor");
      $("#sabor-v").onclick = pSaborFecha;
      el.addEventListener("click", function (e) {
        var t = e.target,
          r = t.closest("[data-sb]");
        if (r) {
          el.dataset.sel = r.dataset.sb;
          $$("#sabor [data-sb]").forEach(function (x) {
            x.classList.toggle("on", x === r);
            x.setAttribute("aria-checked", x === r);
          });
          return;
        }
        var d = t.closest("[data-sq]");
        if (d) {
          var v = Math.max(1, Math.min(20, +el.dataset.q + +d.dataset.sq));
          el.dataset.q = v;
          $("#sb-q").textContent = v;
          $("#sb-ok").textContent = mT("Adicionar ao pedido") + " · " + brl(v * (+$("#sabor").dataset.preco || 0));
          return;
        }
        if (t.closest("#sb-x")) {
          pSaborFecha();
          return;
        }
        if (t.closest("#sb-ok")) {
          var k = el.dataset.i,
            s = el.dataset.sel,
            v2 = +el.dataset.q;
          MS.sel[k] = s;
          mMuda(k + "|" + s, v2);
          pSaborFecha();
          pDesenha();
          if (window.CONTA) CONTA.envia("cardapio");
        }
      });
    }
    el.dataset.i = i;
    el.dataset.sel = sel;
    el.dataset.q = 1;
    el.dataset.preco = +p.preco || 0;
    el.innerHTML =
      '<div class="sb-top"><div><small>' +
      esc(p.grupo) +
      '</small><h3 id="sb-t">' +
      esc(p.nome) +
      "</h3>" +
      (o.d ? "<p>" + esc(o.d) + "</p>" : "") +
      '</div><button type="button" class="fecha" id="sb-x" aria-label="Fechar"><svg width="16" height="16" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.5"><path d="M3 3l12 12M15 3 3 15"/></svg></button></div>' +
      '<span class="m-rot">' +
      mT("Escolha uma opção") +
      '</span><div class="sb-ops" role="radiogroup">' +
      o.o
        .map(function (x) {
          return (
            '<button type="button" role="radio" aria-checked="' +
            (x === sel) +
            '" data-sb="' +
            esc(x) +
            '" class="' +
            (x === sel ? "on" : "") +
            '"><i></i>' +
            esc(x) +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="sb-pe"><div class="passo"><button type="button" data-sq="-1" aria-label="' +
      mT("Menos") +
      '">−</button><span id="sb-q">1</span><button type="button" data-sq="1" aria-label="' +
      mT("Mais") +
      '">+</button></div><button type="button" class="btn" id="sb-ok">' +
      mT("Adicionar ao pedido") +
      " · " +
      (+p.preco ? brl(p.preco) : mT("consulte")) +
      "</button></div>";
    $("#sabor-v").classList.add("on");
    el.classList.add("on");
    setTimeout(function () {
      var b = $("#sabor [data-sb].on");
      if (b) b.focus();
    }, 50);
  }
  function pSaborFecha() {
    var el = $("#sabor");
    if (el) el.classList.remove("on");
    var v = $("#sabor-v");
    if (v) v.classList.remove("on");
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") pSaborFecha();
  });
  $("#cd-q") &&
    $("#cd-q").addEventListener("input", function (e) {
      PQ = e.target.value;
      pDesenha();
    });
  $("#pedir").addEventListener("click", function (e) {
    var t = e.target;
    var c = t.closest("[data-cat]");
    if (c) {
      CAT = +c.dataset.cat;
      if (PQ) {
        PQ = "";
        if ($("#cd-q")) $("#cd-q").value = "";
      }
      pDesenha();
      var cb = $("#cats");
      if ((cb && cb.getBoundingClientRect().top < 0) || cb.getBoundingClientRect().top > innerHeight * 0.5) {
        var y = $("#itens").getBoundingClientRect().top + scrollY - (cb.getBoundingClientRect().height + 110);
        scrollTo({ top: y, behavior: REDUZ ? "auto" : "smooth" });
      }
      var on = $("#cats button.on");
      if (on) cb.scrollTo({ left: on.offsetLeft - cb.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
      return;
    }
    var a = t.closest("[data-add]");
    if (a) {
      mMuda(a.dataset.add, 1);
      pDesenha();
      if (window.CONTA) CONTA.envia("cardapio");
      return;
    }
    var es = t.closest("[data-esc]");
    if (es) {
      pSabor(+es.dataset.esc);
      return;
    }
    var st = t.closest("[data-st]");
    if (st) {
      mMuda(st.dataset.st, +st.dataset.d);
      pDesenha();
      return;
    }
  });
  /* a barra do pedido fica no corpo da página (o vidro do cardápio prenderia a posição fixa) */
  document.body.appendChild($("#pbarra"));
  $("#pb-ok").onclick = function () {
    mpasso = 1;
    abreMesa();
  };

  /* janela: 1 como (mesa ou suíte), 2 pedido, 3 enviar */
  function mDesenha() {
    $$("#m-passos span").forEach(function (s, i) {
      s.classList.toggle("on", i < mpasso);
    });
    var c = $("#m-corpo"),
      pe = $("#m-pe"),
      ok = false;
    if (mpasso === 1) {
      MS.data = mHoje();
      var hoje = new Date(),
        SEM = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
      c.innerHTML =
        '<div class="m-hoje"><b>' +
        mT("Pedido para hoje") +
        "</b><span>" +
        mT(SEM[hoje.getDay()]) +
        ", " +
        hoje.getDate() +
        "/" +
        (hoje.getMonth() + 1) +
        "</span></div>" +
        '<div class="modos"><button type="button" data-modo="mesa" class="' +
        (MS.modo === "mesa" ? "on" : "") +
        '"><b>' +
        mT("No restaurante") +
        "</b><small>" +
        mT("Mesa reservada") +
        '</small></button><button type="button" data-modo="suite" class="' +
        (MS.modo === "suite" ? "on" : "") +
        '"><b>' +
        mT("Na minha suíte") +
        "</b><small>" +
        mT("Serviço de quarto") +
        "</small></button></div>" +
        (MS.modo === "mesa"
          ? '<span class="m-rot">' +
            mT("Onde prefere a mesa") +
            '</span><div class="locais">' +
            [
              ["salao", "No salão"],
              ["varanda", "Na varanda"],
              ["praia", "Na praia"],
            ]
              .map(function (o) {
                return (
                  '<button type="button" data-local="' +
                  o[0] +
                  '" class="' +
                  (MS.local === o[0] ? "on" : "") +
                  '">' +
                  mT(o[1]) +
                  "</button>"
                );
              })
              .join("") +
            "</div>"
          : "") +
        (MS.modo === "suite"
          ? '<label class="campo"><span>' +
            mT("Número ou nome da suíte") +
            '</span><input id="m-suite" value="' +
            esc(MS.suite) +
            '" autocomplete="off"></label>'
          : "") +
        '<span class="m-rot">' +
        mT("Para quando") +
        '</span><div class="turnos">' +
        Object.keys(TURNOS)
          .map(function (k) {
            var tt = TURNOS[k],
              px = mTurnoPassou(k);
            return (
              '<button type="button" data-turno="' +
              k +
              '" class="' +
              (MS.turno === k ? "on" : "") +
              '"' +
              (px ? " disabled" : "") +
              "><b>" +
              mT(tt[0]) +
              "</b><small>" +
              (px ? mT("encerrado hoje") : tt[1]) +
              "</small></button>"
            );
          })
          .join("") +
        "</div>" +
        (MS.turno
          ? '<span class="m-rot">' +
            mT(MS.modo === "mesa" ? "Horário de chegada" : "Horário da entrega") +
            '</span><div class="horas-m">' +
            TURNOS[MS.turno][2]
              .map(function (h) {
                var px = mPassou(h);
                return (
                  '<button type="button" data-hora="' +
                  h +
                  '" class="' +
                  (MS.hora === h ? "on" : "") +
                  '"' +
                  (px ? " disabled" : "") +
                  ">" +
                  h +
                  "</button>"
                );
              })
              .join("") +
            "</div>"
          : "") +
        (MS.modo === "mesa"
          ? '<span class="m-rot">' +
            mT("Pessoas") +
            '</span><div class="m-pes"><div class="cont"><div><b>' +
            mT("Adultos") +
            "</b></div>" +
            mPasso(MS.ad, 1, 30, "ad") +
            '</div><div class="cont"><div><b>' +
            mT("Crianças") +
            "</b><small>" +
            mT("até 12 anos") +
            "</small></div>" +
            mPasso(MS.cr, 0, 20, "cr") +
            "</div></div>" +
            '<label class="m-hosp"><input type="checkbox" id="m-hosp"' +
            (MS.hosp ? " checked" : "") +
            "><span><b>" +
            mT("Estou hospedado na Maré") +
            "</b><small>" +
            mT("Taxa de serviço de 5% em vez de 10%.") +
            "</small></span></label>"
          : '<p class="calmo">' + mT("O serviço de quarto tem taxa de 10% sobre o consumo e é lançado na conta da suíte.") + "</p>");
      ok = mComoOk();
      pe.innerHTML =
        '<div class="tot"><span>' +
        (ok ? "" : mT(MS.modo === "mesa" ? "Escolha a refeição e o horário." : "Diga a suíte, a refeição e o horário.")) +
        '</span></div><button class="act" id="m-ok"' +
        (ok ? "" : " disabled") +
        ">" +
        mT(mQtd() ? "Revisar o pedido" : "Escolher pratos") +
        "</button>";
    } else if (mpasso === 2) {
      var l = mPratos();
      c.innerHTML = l.length
        ? '<p class="calmo" style="margin-top:0">Confira os pratos. Para trocar ou incluir, use o cardápio da página.</p>' +
          l
            .map(function (x) {
              return (
                '<div class="m-it sel"><div><b>' +
                esc(mNome(x)) +
                "</b><small>" +
                (+x.p.preco ? brl(x.p.preco) : "consulte") +
                "</small></div>" +
                mPasso(x.q, 0, 40, x.k, x.p.nome) +
                "</div>"
              );
            })
            .join("") +
          '<button type="button" class="link" id="m-mais" style="margin-top:14px">+ Escolher mais pratos</button>'
        : '<p class="calmo" style="margin-top:0">' +
          mT(
            MS.modo === "mesa"
              ? "Você ainda não escolheu pratos. Pode escolher agora no cardápio ou decidir na hora."
              : "Escolha os pratos no cardápio da página.",
          ) +
          '</p><button type="button" class="act" id="m-mais" style="margin-top:6px">Abrir o cardápio</button>';
      var n = mQtd();
      ok = n || MS.modo === "mesa";
      pe.innerHTML =
        '<button class="link" id="m-v">Voltar</button><div class="tot">' +
        (n ? "<b>" + brl(mSub()) + "</b><span>" + n + " " + mT(n > 1 ? "itens" : "item") + "</span>" : "") +
        '</div><button class="act" id="m-ok"' +
        (ok ? "" : " disabled") +
        ">" +
        mT(n || MS.modo === "suite" ? "Continuar" : "Decidir na hora") +
        "</button>";
    } else if (mpasso === 3) {
      var l = mPratos();
      c.innerHTML =
        '<label class="campo"><span>Seu nome</span><input id="m-nome" autocomplete="name" value="' +
        esc(MS.nome) +
        '"></label>' +
        '<label class="campo"><span>Observações (alergias, ponto da carne, aniversário)</span><textarea id="m-obs" rows="2">' +
        esc(MS.obs) +
        "</textarea></label>" +
        '<p class="encomenda"><b>' +
        mT("Sob encomenda.") +
        "</b> " +
        mT(
          "O pedido e a mesa só ficam confirmados depois que o chef responder pelo WhatsApp. Alguns itens dependem de disponibilidade; o pagamento é feito no restaurante ou na conta da suíte.",
        ) +
        '</p><p style="font-size:13px;color:var(--muted)">Seu nome e WhatsApp ficam com a pousada só para falar com você sobre reservas. <a href="/privacidade.html" target="_blank">Política de Privacidade</a></p>';
      ok = MS.nome.trim().length > 1;
      pe.innerHTML =
        '<button class="link" id="m-v">Voltar</button><div class="tot"><span>' +
        mT(ok ? "Tudo pronto" : "Preencha seu nome") +
        '</span></div><button class="act" id="m-env" style="background:#1FAF5C"' +
        (ok ? "" : " disabled") +
        ">Enviar pelo WhatsApp</button>";
    } else {
      c.innerHTML =
        '<div class="pronto"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#16B48A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg><h4>Pedido enviado</h4><p>Conclua o envio na conversa do WhatsApp que abriu. O restaurante responde para confirmar.</p></div>';
      pe.innerHTML = '<div class="tot"></div><button class="act" id="m-fim">Fechar</button>';
    }
  }
  function mMensagem() {
    var l = mPratos(),
      m;
    if (MS.modo === "mesa")
      m =
        "Olá! Gostaria de reservar uma mesa no Restaurante Maré para hoje" +
        (l.length ? " e deixar o pedido." : ".") +
        "\n\n*Dia:* hoje, " +
        mDataTxt() +
        "\n*Refeição:* " +
        TURNOS[MS.turno][0] +
        ", " +
        MS.hora +
        "\n*Pessoas:* " +
        mPes() +
        "\n*Mesa:* " +
        ({ salao: "no salão", varanda: "na varanda (deck de madeira)", praia: "na praia, de frente para o mar" }[MS.local] || "no salão") +
        "\n*Hóspede da pousada:* " +
        (MS.hosp ? "sim" : "não");
    else
      m =
        "Olá! Sou hóspede e gostaria de pedir pelo serviço de quarto.\n\n*Suíte:* " +
        MS.suite.trim() +
        "\n*Para hoje:* " +
        TURNOS[MS.turno][0] +
        ", " +
        MS.hora;
    if (l.length)
      m +=
        "\n\n*Pedido:*\n" +
        l
          .map(function (x) {
            return x.q + "× " + mNome(x) + (+x.p.preco ? " (" + brl(x.p.preco * x.q) + ")" : "");
          })
          .join("\n") +
        "\n*Subtotal:* " +
        brl(mSub()) +
        "\n*" +
        (MS.modo === "suite" ? "Taxa do serviço de quarto" : "Taxa de serviço") +
        " (" +
        (MS.modo === "suite" && mSub() <= 30 ? "mínima" : Math.round(mTaxa() * 100) + "%") +
        "):* " +
        brl(mTaxaV()) +
        "\n*Total estimado:* " +
        brl(mTotal());
    else m += "\n\nVamos escolher os pratos na hora.";
    m += "\n\n*Nome:* " + MS.nome.trim();
    m += "\n\nSei que o restaurante funciona sob encomenda e vou aguardar a confirmação do chef.";
    if (MS.obs.trim()) m += "\n*Observações:* " + MS.obs.trim();
    return m;
  }
  function abreMesa(turno) {
    if (turno && TURNOS[turno]) {
      MS.modo = "mesa";
      if (MS.turno !== turno) {
        MS.turno = turno;
        MS.hora = "";
      }
    }
    mpasso = 1;
    $("#veu").classList.add("on");
    $("#mesa").classList.add("on");
    document.body.style.overflow = "hidden";
    mDesenha();
  }
  function fechaMesa() {
    $("#mesa").classList.remove("on");
    if (!$("#reserva").classList.contains("on")) $("#veu").classList.remove("on");
    if (!$("#cardapio").classList.contains("on")) document.body.style.overflow = "";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-mesa]");
    if (!b) return;
    e.preventDefault();
    $("#menu-tela").classList.remove("on");
    if ($("#cardapio").classList.contains("on")) fechaCardapio();
    abreMesa(b.dataset.mesa);
  });
  $("#m-x").onclick = fechaMesa;
  $("#veu").addEventListener("click", fechaMesa);
  $("#mesa").addEventListener("click", function (e) {
    var t = e.target;
    var st = t.closest("[data-st]");
    if (st) {
      mMuda(st.dataset.st, +st.dataset.d);
      var y = $("#m-corpo").scrollTop;
      mDesenha();
      $("#m-corpo").scrollTop = y;
      pDesenha();
      return;
    }
    var mo = t.closest("[data-modo]");
    if (mo) {
      MS.modo = mo.dataset.modo;
      mDesenha();
      return;
    }
    var lo = t.closest("[data-local]");
    if (lo) {
      MS.local = lo.dataset.local;
      mDesenha();
      return;
    }
    var qd = t.closest("[data-quando]");
    if (qd) {
      MS.quando = qd.dataset.quando;
      mDesenha();
      return;
    }
    var tu = t.closest("[data-turno]");
    if (tu && !tu.disabled) {
      if (MS.turno !== tu.dataset.turno) MS.hora = "";
      MS.turno = tu.dataset.turno;
      mDesenha();
      return;
    }
    var dd = t.closest("[data-dia]");
    if (dd) {
      MS.data = dd.dataset.dia;
      var sl = $("#mesa .m-dias").scrollLeft,
        y = $("#m-corpo").scrollTop;
      mDesenha();
      $("#mesa .m-dias").scrollLeft = sl;
      $("#m-corpo").scrollTop = y;
      return;
    }
    var h = t.closest("[data-hora]");
    if (h && !h.disabled) {
      MS.hora = h.dataset.hora;
      mDesenha();
      return;
    }
    if (t.closest("#m-mais")) {
      fechaMesa();
      if (!document.documentElement.classList.contains("pg-rest")) {
        location.href = "/restaurante#pedir";
        return;
      }
      $("#pedir").scrollIntoView({ behavior: REDUZ ? "auto" : "smooth" });
      return;
    }
    if (t.closest("#m-ok")) {
      mpasso++;
      mDesenha();
      $("#m-corpo").scrollTop = 0;
      return;
    }
    if (t.closest("#m-v")) {
      mpasso--;
      mDesenha();
      return;
    }
    if (t.closest("#m-fim")) {
      fechaMesa();
      mpasso = 1;
      MS.pratos = {};
      pDesenha();
      return;
    }
    if (t.closest("#m-env")) {
      if (window.CONTA) CONTA.envia("mesa");
      salvaContato({
        nome: MS.nome.trim(),
        telefone: MS.tel,
        origem: "mesa",
        detalhe:
          (MS.modo === "mesa"
            ? "Mesa " + TURNOS[MS.turno][0].toLowerCase() + " em " + mDataTxt() + ", " + MS.hora + ", " + mPes()
            : "Pedido na suíte " + MS.suite.trim()) + (mQtd() ? ", " + mQtd() + " itens (" + brl(mTotal()) + ")" : ""),
      });
      window.open(zap(cfg("whatsapp", "5573998456129"), mMensagem()), "_blank", "noopener");
      mpasso = 4;
      mDesenha();
    }
  });
  $("#mesa").addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "m-data") {
      MS.data = t.value;
      mDesenha();
      return;
    }
    if (t.id === "m-hosp") {
      MS.hosp = t.checked;
      return;
    }
    if (t.id === "m-suite" || t.id === "m-qh") {
      if (t.id === "m-suite") MS.suite = t.value;
      else MS.qhora = t.value;
      var ok = mComoOk();
      $("#m-ok").disabled = !ok;
      $("#m-pe .tot span").textContent = ok ? "" : mT("Diga a suíte e quando quer receber.");
      return;
    }
    if (t.id === "m-nome" || t.id === "m-obs") {
      MS[t.id.slice(2)] = t.value;
      if (t.id !== "m-obs") {
        var ok2 = MS.nome.trim().length > 1;
        $("#m-env").disabled = !ok2;
        $("#m-pe .tot span").textContent = mT(ok2 ? "Tudo pronto" : "Preencha seu nome");
      }
    }
  });
  $("#mesa").addEventListener("change", function (e) {
    if (e.target.id === "m-hosp") MS.hosp = e.target.checked;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fechaMesa();
  });

  /* calendário da maré: curva da força da maré nos próximos 14 dias (pela fase da lua) */
  (function () {
    var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
      h = new Date();
    h.setHours(12, 0, 0, 0);
    var forca = function (t) {
      var f = ((t - N0) / 864e5 / SIN - 1.5 / SIN) % 1;
      if (f < 0) f += 1;
      return Math.abs(Math.cos(2 * Math.PI * f));
    };
    var N = 14,
      W = 700,
      H = 150,
      K = [];
    for (var i = 0; i < N; i++) K.push(forca(h.getTime() + i * 864e5));
    var g = $("#mare-graf");
    if (g) {
      var px = function (i) {
          return (W * (i + 0.5)) / N;
        },
        py = function (k) {
          return H - 18 - k * (H - 46);
        };
      var pts = [];
      for (var x = 0; x <= W; x += 4) {
        var u = (x / W) * N - 0.5,
          a = Math.max(0, Math.min(N - 1, Math.floor(u))),
          b = Math.min(N - 1, a + 1),
          f = u - a,
          k = K[a] * (1 - f) + K[b] * f;
        var y = py(k) + Math.sin((x / W) * Math.PI * N * 2) * k * 7;
        pts.push([x, y]);
      }
      var d =
        "M" +
        pts
          .map(function (p) {
            return p[0] + " " + p[1].toFixed(1);
          })
          .join(" L");
      g.innerHTML =
        '<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4BE3B4" stop-opacity=".55"/><stop offset="1" stop-color="#0A97B4" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="' +
        d +
        " L" +
        W +
        " " +
        H +
        " L0 " +
        H +
        'Z" fill="url(#mg)" class="mg-a"/><path d="' +
        d +
        '" fill="none" stroke="#7FF0CC" stroke-width="2.5" class="mg-l" vector-effect="non-scaling-stroke"/>' +
        '<line x1="' +
        px(0) +
        '" x2="' +
        px(0) +
        '" y1="8" y2="' +
        H +
        '" stroke="rgba(255,255,255,.55)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>';
    }
    var mb = $(".mare-box");
    if (mb)
      new IntersectionObserver(
        function (es, o) {
          if (es[0].isIntersecting) {
            mb.classList.add("vis");
            o.disconnect();
          }
        },
        { threshold: 0.3 },
      ).observe(mb);
    var el = $("#mare-cal");
    if (el)
      el.innerHTML = K.map(function (k, i) {
        var d = new Date(h.getTime() + i * 864e5);
        return (
          '<span class="' +
          (i === 0 ? "hj" : "") +
          '" title="' +
          (k > 0.75 ? "Maré viva" : k < 0.35 ? "Maré morta" : "Maré média") +
          '"><small>' +
          (i === 0 ? mT("hoje") : mT(SEM[d.getDay()])) +
          "</small><b>" +
          d.getDate() +
          "</b></span>"
        );
      }).join("");
    /* interação: tocar num dia ou arrastar o dedo pelo gráfico mostra a lua e a maré daquele dia */
    (function () {
      var gr = $(".mb-graf"),
        cal = $("#mare-cal"),
        cv = $("#lua-c");
      if (!gr || !g || !cal) return;
      g.insertAdjacentHTML(
        "beforeend",
        '<line id="mg-cur" x1="' +
          px(0) +
          '" x2="' +
          px(0) +
          '" y1="8" y2="' +
          H +
          '" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>',
      );
      var pts = document.createElement("div");
      pts.className = "mg-pts";
      pts.innerHTML =
        K.map(function (k, i) {
          return (
            '<i class="' +
            (k > 0.75 ? "v" : k < 0.35 ? "q" : "m") +
            '" style="left:' +
            (px(i) / W) * 100 +
            "%;top:" +
            (py(k) / H) * 100 +
            '%"></i>'
          );
        }).join("") + '<b id="mg-dot"></b>';
      g.parentNode.insertBefore(pts, g.nextSibling);
      var ln = g.querySelector("line[stroke-dasharray]");
      if (ln) ln.remove();
      var NOMES = function (f) {
        return f < 0.03 || f > 0.97
          ? "Lua nova"
          : f < 0.22
            ? "Lua crescente"
            : f < 0.28
              ? "Quarto crescente"
              : f < 0.47
                ? "Crescente gibosa"
                : f < 0.53
                  ? "Lua cheia"
                  : f < 0.72
                    ? "Minguante gibosa"
                    : f < 0.78
                      ? "Quarto minguante"
                      : "Lua minguante";
      };
      var TX = {
        v: "A maré baixa desce mais e aparecem piscinas naturais em frente à pousada. Dia de caminhar na areia.",
        m: "Entre a viva e a morta: mar bom para nadar e, na baixa, para caminhar na areia.",
        q: "Mar mais calmo, com pouca diferença entre alta e baixa. Dia de nadar e de rede na varanda.",
      };
      var lua = function (f) {
        var c = cv.getContext("2d"),
          W2 = cv.width,
          r = (W2 / 2) * 0.9;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, W2, W2);
        c.translate(W2 / 2, W2 / 2);
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.fillStyle = "rgba(255,255,255,.1)";
        c.fill();
        var k = Math.cos(2 * Math.PI * f),
          cr = f < 0.5;
        c.beginPath();
        for (var y = -r; y <= r; y += r / 80) {
          var w = Math.sqrt(Math.max(0, r * r - y * y));
          c.lineTo(cr ? w : Math.min(-k * w, w), y);
        }
        for (var y2 = r; y2 >= -r; y2 -= r / 80) {
          var w2 = Math.sqrt(Math.max(0, r * r - y2 * y2));
          c.lineTo(cr ? Math.max(k * w2, -w2) : -w2, y2);
        }
        c.closePath();
        c.fillStyle = "#F3EBD3";
        c.fill();
      };
      var at = -1,
        spans = cal.querySelectorAll("span");
      function mostra(i) {
        i = Math.max(0, Math.min(N - 1, i));
        if (i === at) return;
        at = i;
        var d = new Date(h.getTime() + i * 864e5),
          f = (fa + i / SIN) % 1,
          k = K[i],
          tp = k > 0.75 ? "v" : k < 0.35 ? "q" : "m";
        $("#mg-cur").setAttribute("x1", px(i));
        $("#mg-cur").setAttribute("x2", px(i));
        $("#mg-dot").style.left = (px(i) / W) * 100 + "%";
        $("#mg-dot").style.top = (py(k) / H) * 100 + "%";
        var et = $(".mb-hoje .etiqueta");
        if (et) et.textContent = mT(i === 0 ? "A maré de hoje" : "A maré do dia");
        spans.forEach(function (s, j) {
          s.classList.toggle("sel", j === i);
        });
        $("#lua-n").textContent =
          (i === 0
            ? mT("Hoje")
            : mT(["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][d.getDay()]) +
              " " +
              d.getDate() +
              "/" +
              (d.getMonth() + 1)) +
          ", " +
          mT(NOMES(f)).toLowerCase();
        $("#lua-tipo").textContent = mT(tp === "v" ? "Maré viva" : tp === "q" ? "Maré morta" : "Maré média");
        $("#lua-tipo").dataset.t = tp;
        $("#lua-p").textContent = mT(TX[tp]);
        lua(f);
      }
      cal.querySelectorAll("span").forEach(function (s, j) {
        s.setAttribute("role", "button");
        s.tabIndex = 0;
        s.onclick = function () {
          mostra(j);
        };
        s.onkeydown = function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            mostra(j);
          }
          if (e.key === "ArrowRight") mostra(at + 1);
          if (e.key === "ArrowLeft") mostra(at - 1);
        };
      });
      var arr = false,
        idx = function (e) {
          var r = gr.getBoundingClientRect();
          return Math.floor(((e.clientX - r.left) / r.width) * N);
        };
      gr.addEventListener("pointerdown", function (e) {
        arr = true;
        mostra(idx(e));
      });
      gr.addEventListener("pointermove", function (e) {
        if (arr || e.pointerType === "mouse") mostra(idx(e));
      });
      addEventListener("pointerup", function () {
        arr = false;
      });
      addEventListener("pointercancel", function () {
        arr = false;
      });
      /* altura fixa: mede o maior título e o maior texto dos 14 dias e reserva esse espaço, para o cartão não mudar de tamanho */
      function fixa() {
        var n = $("#lua-n"),
          p = $("#lua-p"),
          hn = 0,
          hp = 0;
        n.style.minHeight = p.style.minHeight = "";
        var ant = at;
        for (var i = 0; i < N; i++) {
          at = -1;
          mostra(i);
          hn = Math.max(hn, Math.ceil(n.getBoundingClientRect().height));
          hp = Math.max(hp, Math.ceil(p.getBoundingClientRect().height));
        }
        n.style.minHeight = hn + "px";
        p.style.minHeight = hp + "px";
        at = -1;
        mostra(ant < 0 ? 0 : ant);
      }
      mostra(0);
      fixa();
      var rz;
      addEventListener("resize", function () {
        clearTimeout(rz);
        rz = setTimeout(fixa, 200);
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fixa);
    })();
    var k0 = K[0],
      ct = $("#selo-mare span"),
      sl = $("#selo-mare");
    if (sl) {
      sl.style.cursor = "pointer";
      sl.setAttribute("role", "link");
      sl.tabIndex = 0;
      sl.onclick = sl.onkeydown = function (e) {
        if (!e.key || e.key === "Enter") $("#mare").scrollIntoView({ behavior: REDUZ ? "auto" : "smooth" });
      };
    }
    if (ct)
      ct.textContent = mT(
        k0 > 0.75 ? "Hoje: maré viva, com piscinas naturais na baixa" : k0 < 0.35 ? "Hoje: maré morta, mar mais calmo" : "Hoje: maré média",
      );
  })();

  /* explore: o cartão aberto troca sozinho até a pessoa interagir */
  (function () {
    var h = $("#hub");
    if (!h) return;
    var bs = $$("#hub .hb"),
      i = 0,
      parou = false,
      ab = function (k) {
        i = k;
        bs.forEach(function (b, j) {
          b.classList.toggle("on", j === k);
        });
      };
    bs.forEach(function (b, k) {
      b.addEventListener("mouseenter", function () {
        parou = true;
        ab(k);
      });
      b.addEventListener("focus", function () {
        parou = true;
        ab(k);
      });
    });
    h.addEventListener(
      "touchstart",
      function () {
        parou = true;
      },
      { passive: true },
    );
    var vis = false;
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
    }).observe(h);
    if (!REDUZ)
      setInterval(function () {
        if (!parou && vis && innerWidth > 860) ab((i + 1) % bs.length);
      }, 3600);
  })();
  /* menu acompanha a seção que está na tela e a linha mostra o quanto já rolou */
  (function () {
    var ls = $$("header nav a"),
      mapa = {};
    ls.forEach(function (a) {
      mapa[a.getAttribute("href").slice(1)] = a;
    });
    var grupo = { acessivel: "mare", "galeria-s": "celebre", videos: "celebre" };
    var ob = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var id = e.target.id,
            a = mapa[id] || mapa[grupo[id]];
          ls.forEach(function (x) {
            x.classList.toggle("on", x === a);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    $$("main section[id], body > section[id]").forEach(function (x) {
      ob.observe(x);
    });
    var pg = $("#pg i"),
      tk = false;
    addEventListener(
      "scroll",
      function () {
        if (tk) return;
        tk = true;
        requestAnimationFrame(function () {
          tk = false;
          var m = document.documentElement.scrollHeight - innerHeight;
          pg.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0) + ")";
        });
      },
      { passive: true },
    );
  })();

  /* como chegar: mapinha com o caminho de avião, carro ou ônibus */
  (function () {
    var svg = $("#mp-svg");
    if (!svg) return;
    var P = { ps: [485, 60], eu: [202, 40], it: [232, 296], pr: [398, 416], cu: [424, 322], tf: [118, 492] };
    var NOME = { ps: "Porto Seguro", eu: "Eunápolis", it: "Itamaraju", pr: "Prado", tf: "Teixeira de Freitas" };
    var pts = "";
    Object.keys(NOME).forEach(function (k) {
      var p = P[k],
        ax = k === "pr" || k === "ps" ? "end" : "start",
        dx = k === "pr" || k === "ps" ? -14 : 14;
      pts +=
        '<g class="mp-c" data-c="' +
        k +
        '"><circle cx="' +
        p[0] +
        '" cy="' +
        p[1] +
        '" r="7"/><text x="' +
        (p[0] + dx) +
        '" y="' +
        (p[1] + 5) +
        '" text-anchor="' +
        ax +
        '">' +
        NOME[k] +
        "</text></g>";
    });
    $(".mp-pontos", svg).innerHTML = pts;
    var L = function () {
      return (
        "M" +
        [].slice
          .call(arguments)
          .map(function (k) {
            return P[k][0] + " " + P[k][1];
          })
          .join(" L")
      );
    };
    var R = {
      aviao: [
        { d: "M-40 -30 Q 300 -90 " + P.ps.join(" "), c: "voo", a: "ps" },
        { d: "M-40 120 Q 20 300 " + P.tf.join(" "), c: "voo", a: "tf" },
        { d: L("ps", "eu", "it", "pr"), c: "asf" },
        { d: L("tf", "pr"), c: "asf" },
        { d: L("pr", "cu"), c: "terra" },
      ],
      carro: [
        { d: "M170 -10 L" + P.eu.join(" ") + " L" + P.it.join(" "), c: "asf" },
        { d: "M90 570 L" + P.tf.join(" ") + " L" + P.pr.join(" "), c: "asf2" },
        { d: L("it", "pr"), c: "asf" },
        { d: L("pr", "cu"), c: "terra" },
      ],
    };
    var PASSOS = {
      aviao: [
        ["av", "Voe para Porto Seguro ou Teixeira de Freitas", "Porto Seguro tem mais voos; Teixeira fica mais perto."],
        ["car", "Alugue um carro ou peça transfer", "Porto Seguro: cerca de 230 km (4 h). Teixeira: cerca de 110 km (2 h)."],
        ["cid", "Passe por Prado", "Última cidade grande: abasteça e faça compras."],
        ["ond", "Siga até a Maré", "Os últimos 30 km são de estrada de terra."],
      ],
      carro: [
        [
          "rod",
          "Pegue a BR-101 até Itamaraju ou Teixeira",
          "Vindo do norte, saia em Itamaraju; do sul, em Teixeira de Freitas. De ônibus, desça em Prado.",
        ],
        ["cid", "Siga para Prado", "Estrada asfaltada até o centro de Prado."],
        ["taxi", "Sem carro? Táxi ou transfer em Prado", "Peça indicação à recepção pelo WhatsApp antes de viajar."],
        ["terra", "Estrada de terra até Cumuruxatiba", "Cerca de 30 km. Dirija com calma, principalmente com chuva."],
        ["ond", "Pousada Maré", "A 2,5 km da vila, pé na areia."],
      ],
    };
    var ICS = {
      rod: '<path d="M8 21l2-18M16 21l-2-18M12 6v2M12 11v2M12 16v2"/>',
      cid: '<path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M14 10h2M14 14h2"/>',
      terra: '<path d="M3 17c3-2 6-2 9 0s6 2 9 0M5 12h.01M10 13h.01M15 12h.01M19 13h.01"/>',
      bus: '<path d="M6 17V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11M6 11h12M6 17h12M8 17v2M16 17v2M9 14h.01M15 14h.01"/>',
      taxi: '<path d="M9 5h6l1 3M5 16h14M5 16v-3l2-5h10l2 5v3M5 16v2M19 16v2"/>',
      ond: '<path d="M3 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 3.5-2M3 19c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0"/><circle cx="16" cy="7" r="3"/>',
      av: '<path d="M10.5 3.5c.6-1 2.4-1 3 0l.5 5.5 7 4v2l-7-1.8V18l2 1.5V21l-3.5-1-3.5 1v-1.5l2-1.5v-4.8L4 15v-2l7-4z"/>',
      car: '<path d="M5 17h14M5 17v-4l2-5h10l2 5v4M5 17v2M19 17v2M7.5 13h.01M16.5 13h.01"/>',
    };
    var modo = "aviao",
      tm = [];
    function desenha() {
      tm.forEach(clearTimeout);
      tm = [];
      var g = $(".mp-rotas", svg);
      g.innerHTML = R[modo]
        .map(function (r) {
          return '<path class="rt ' + r.c + '" d="' + r.d + '"/>';
        })
        .join("");
      $$(".mp-c", svg).forEach(function (c) {
        var k = c.dataset.c,
          usa = R[modo].some(function (r) {
            return r.d.indexOf(P[k][0] + " " + P[k][1]) >= 0;
          });
        c.classList.toggle("on", usa);
      });
      $("#mp-passos").innerHTML = PASSOS[modo]
        .map(function (p, i) {
          return (
            '<li style="--i:' +
            i +
            '"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
            ICS[p[0]] +
            "</svg></span><div><b>" +
            mT(p[1]) +
            "</b><small>" +
            mT(p[2]) +
            "</small></div></li>"
          );
        })
        .join("");
      var ps = $$(".rt", svg),
        v = $("#mp-veic");
      $("#mp-veic-i").innerHTML = modo === "aviao" ? ICS.av : ICS.car;
      ps.forEach(function (p, k) {
        var n = p.getTotalLength();
        p.style.strokeDasharray = n;
        p.style.strokeDashoffset = REDUZ ? 0 : n;
        p.getBoundingClientRect();
        if (!REDUZ) {
          p.style.transition = "stroke-dashoffset 1.1s ease " + k * 0.55 + "s";
          p.style.strokeDashoffset = 0;
        }
        if (p.classList.contains("terra"))
          setTimeout(
            function () {
              p.style.strokeDasharray = "7 7";
            },
            REDUZ ? 0 : (k * 0.55 + 1.15) * 1000,
          );
      });
      if (REDUZ) {
        v.style.display = "none";
      }
    }
    $(".mp-modos").addEventListener("click", function (e) {
      var b = e.target.closest("[data-modo-c]");
      if (!b) return;
      modo = b.dataset.modoC;
      $$(".mp-modos button").forEach(function (x) {
        x.classList.toggle("on", x === b);
      });
      desenha();
      anima();
    });
    var raf = null;
    function anima() {
      var v = $("#mp-veic"),
        ps = $$(".rt", svg);
      if (REDUZ || !ps.length) return;
      var seq = ps.filter(function (p) {
        var c = p.getAttribute("class");
        return modo === "aviao" ? !/asf$/.test(c) || (c.indexOf("asf") >= 0 && p === ps[2]) : !/asf2|bus2/.test(c);
      });
      if (modo === "aviao") seq = [ps[0], ps[2], ps[4]];
      var dur = seq.map(function (p) {
          return Math.max(900, p.getTotalLength() * 5);
        }),
        tot = dur.reduce(function (a, b) {
          return a + b;
        }, 0),
        t0 = performance.now() + 600;
      cancelAnimationFrame(raf);
      (function f(t) {
        var e = Math.max(0, t - t0) % (tot + 1400),
          acc = 0,
          q = null;
        for (var i = 0; i < seq.length; i++) {
          if (e < acc + dur[i]) {
            q = seq[i].getPointAtLength((seq[i].getTotalLength() * (e - acc)) / dur[i]);
            var voo = seq[i].classList.contains("voo");
            if (voo !== v._voo) {
              v._voo = voo;
              $("#mp-veic-i").innerHTML = voo ? ICS.av : ICS.car;
              v.classList.toggle("no-ar", voo);
            }
            break;
          }
          acc += dur[i];
        }
        if (!q) q = { x: P.cu[0], y: P.cu[1] - 20 };
        v.setAttribute("transform", "translate(" + q.x + " " + q.y + ")");
        raf = requestAnimationFrame(f);
      })(performance.now());
    }
    var vis = false;
    new IntersectionObserver(
      function (es) {
        if (es[0].isIntersecting && !vis) {
          vis = true;
          desenha();
          anima();
        }
      },
      { threshold: 0.3 },
    ).observe(svg);
  })();

  /* restaurante em página própria: ajusta os links entre a página inicial e /restaurante */
  (function () {
    var R = document.documentElement.classList.contains("pg-rest");
    $$('a[href^="#"]').forEach(function (a) {
      var h = a.getAttribute("href");
      if (h === "#" || a.closest("#reserva,#mesa,#cardapio")) return;
      var id = h.slice(1);
      if (R) {
        if (id !== "pedir" && id !== "restaurante") a.setAttribute("href", "/" + h);
      } else if (id === "pedir" || id === "restaurante") a.setAttribute("href", "/restaurante" + (id === "pedir" ? "#pedir" : ""));
    });
    var m = $("header .marca");
    if (m && R) m.setAttribute("href", "/");
    if (R) {
      var fx = $(".fixa .mesa-f");
      if (fx) {
        fx.setAttribute("href", "/");
        var fs = fx.querySelector("span");
        if (fs) fs.textContent = mT("Voltar ao site");
        else fx.textContent = mT("Voltar ao site");
      }
      document.title = "Restaurante Maré: cardápio e pedido | Pousada Maré";
      var nr = $('header nav a[href="/restaurante"],header nav a[href="#restaurante"]');
      if (nr) nr.classList.add("on");
    }
  })();

  /* animações: títulos sobem como a maré, fotos se revelam de baixo para cima, letreiro de fundo acompanha a rolagem, gota ao tocar */
  (function () {
    /* observa um "fantasma" sem recorte no lugar do elemento (o recorte esconderia o próprio elemento do observador) */
    var alvo = new Map(),
      io2 = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) {
              (alvo.get(e.target) || []).forEach(function (el) {
                el.classList.add("vis2");
                if (el.classList.contains("sobe"))
                  setTimeout(function () {
                    el.classList.add("feito");
                  }, 1500);
              });
              io2.unobserve(e.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
      );
    var vigia = function (el, pai) {
      pai = pai || el.parentNode;
      if (!alvo.has(pai)) alvo.set(pai, []);
      alvo.get(pai).push(el);
      io2.observe(pai);
    };
    $$(".sec h2").forEach(function (h) {
      if (!h.closest(".final")) vigia(h);
    });
    $$(".rest-fotos .ph,.pis-foto,.pis-fotos .ph,.acess-fotos .ph,.ce .ph,.cafe-g .ph").forEach(function (p) {
      p.classList.add("sobe");
      vigia(p);
    });
    if (REDUZ) return;
    var ts = $$(".agua-t"),
      tk = false;
    var move = function () {
      tk = false;
      var vh = innerHeight;
      ts.forEach(function (t) {
        var r = t.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (vh - r.top) / (vh + r.height);
        t.style.setProperty("--ax", -p * 28 + 6 + "vw");
      });
    };
    addEventListener(
      "scroll",
      function () {
        if (!tk) {
          tk = true;
          requestAnimationFrame(move);
        }
      },
      { passive: true },
    );
    move();
    var px = innerWidth > 860 ? $$(".rest-fotos .rf2,.rest-fotos .rf3,.acess-fotos .y") : [];
    addEventListener(
      "scroll",
      function () {
        px.forEach(function (el, k) {
          var r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          var d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          el.style.translate = "0 " + Math.round(d * (k % 2 ? -50 : 50)) + "px";
        });
      },
      { passive: true },
    );
    /* (efeito de gotas ao tocar removido) */
  })();

  (function () {
    var o = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("vis3");
            o.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 },
    );
    $$(".onda-div").forEach(function (d) {
      o.observe(d);
    });
  })();

  /* selo da Maré: a logo oficial no centro e o nome girando em volta, espalhado pelo site */
  (function () {
    var n = 0,
      selo = function (cls) {
        n++;
        var id = "sl" + n;
        return (
          '<div class="selo ' +
          cls +
          '" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><path id="' +
          id +
          '" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs><circle cx="100" cy="100" r="96" class="sl-f"/><circle cx="100" cy="100" r="62" class="sl-c"/><g class="sl-gira"><text class="sl-t"><textPath href="#' +
          id +
          '" startOffset="0">POUSADA MARÉ · CUMURUXATIBA · BAHIA · PÉ NA AREIA ·</textPath></text></g></svg><img src="/img/logo-mare.svg" alt=""></div>'
        );
      };
    [
      ["#suites .topo-sec", "sl-suites"],
      [".rest-fotos", "sl-rest"],
      [".pis-foto", "sl-pis"],
      [".mare-box", "sl-mare"],
      [".cas-mos", "sl-cel"],
      [".mp-mapa", "sl-mapa"],
    ].forEach(function (x) {
      var el = $(x[0]);
      if (el && !el.querySelector(".selo")) {
        el.style.position = el.style.position || "relative";
        el.insertAdjacentHTML("beforeend", selo(x[1]));
      }
    });
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("vis");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 },
    );
    $$(".selo").forEach(function (x) {
      io.observe(x);
    });
  })();

  /* pousada adaptada: planta ilustrada com pontos e uma cadeira de rodas passeando pelo caminho */
  (function () {
    var pl = $("#planta");
    if (!pl) return;
    var D = [
        ["", "Suíte adaptada no térreo", "Com varanda reservada, ar-condicionado e frigobar."],
        ["", "Banheiro adaptado", "Barras de apoio, pia rebaixada e box amplo."],
        ["", "Caminhos planos e pavimentados", "Pelo jardim, entre as áreas da pousada."],
        ["", "Áreas comuns planejadas", "Todas as áreas foram pensadas para circular com autonomia."],
      ],
      at = 0,
      parou = false;
    var mostra = function (k) {
      at = k;
      $$(".pl-p", pl).forEach(function (g) {
        g.classList.toggle("on", +g.dataset.p === k);
      });
      var d = D[k];
      $("#pl-info").innerHTML =
        '<span class="pl-n">' +
        (k + 1) +
        '</span><span class="pl-e">' +
        d[0] +
        "</span><div><b>" +
        mT(d[1]) +
        "</b><small>" +
        mT(d[2]) +
        '</small></div><div class="pl-dots">' +
        D.map(function (_, i) {
          return '<i class="' + (i === k ? "on" : "") + '"></i>';
        }).join("") +
        "</div>";
    };
    pl.addEventListener("click", function (e) {
      var g = e.target.closest(".pl-p");
      if (g) {
        parou = true;
        mostra(+g.dataset.p);
      }
    });
    pl.addEventListener("keydown", function (e) {
      var g = e.target.closest(".pl-p");
      if (g && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        parou = true;
        mostra(+g.dataset.p);
      }
    });
    mostra(0);
    var vis = false;
    new IntersectionObserver(
      function (es) {
        vis = es[0].isIntersecting;
        pl.classList.toggle("vis", vis);
      },
      { threshold: 0.25 },
    ).observe(pl);
    setInterval(function () {
      if (!parou && vis) mostra((at + 1) % D.length);
    }, 3800);
    var cam = $("#pl-cam"),
      cad = $("#pl-cad"),
      L = cam.getTotalLength(),
      t0 = performance.now();
    if (REDUZ) {
      var q = cam.getPointAtLength(L * 0.4);
      cad.setAttribute("transform", "translate(" + q.x + " " + q.y + ")");
      return;
    }
    (function f(t) {
      if (vis) {
        var u = ((t - t0) / 14000) % 2,
          v = u < 1 ? u : 2 - u,
          q = cam.getPointAtLength(L * v);
        cad.setAttribute("transform", "translate(" + q.x + " " + (q.y - 2) + ")");
      }
      requestAnimationFrame(f);
    })(t0);
  })();

  /* mapa real (Google Maps) com o endereço, carregado só quando aparece */
  (function () {
    var f = $("#mr-frame");
    if (!f) return;
    new IntersectionObserver(
      function (es, o) {
        if (!es[0].isIntersecting) return;
        o.disconnect();
        var i = document.createElement("iframe");
        i.src = f.dataset.src;
        i.title = "Mapa da Pousada Maré";
        i.loading = "lazy";
        i.referrerPolicy = "no-referrer-when-downgrade";
        i.setAttribute("allowfullscreen", "");
        f.appendChild(i);
      },
      { rootMargin: "300px" },
    ).observe(f);
  })();

  /* maré: cena animada de um dia na praia (a água sobe e desce, piscinas naturais aparecem na baixa) */
  (function () {
    var c = $("#mb-cena");
    if (!c) return;
    var ag = $("#ce-agua"),
      es = $("#ce-espuma"),
      as = $("#ce-astro"),
      p1 = $("#ce-pisc1"),
      p2 = $("#ce-pisc2"),
      c1 = $("#ce-c1"),
      c2 = $("#ce-c2"),
      hr = $("#ce-hora"),
      st = $("#ce-est");
    var h = new Date();
    h.setHours(12, 0, 0, 0);
    var f = ((h - N0) / 864e5 / SIN - 1.5 / SIN) % 1;
    if (f < 0) f += 1;
    var K = Math.abs(Math.cos(2 * Math.PI * f)),
      A = 16 + K * 6,
      vis = false,
      t0 = performance.now(),
      last = "";
    new IntersectionObserver(
      function (e) {
        vis = e[0].isIntersecting;
      },
      { threshold: 0.2 },
    ).observe(c);
    var mix = function (a, b, k) {
      return (
        "rgb(" +
        a
          .map(function (x, i) {
            return Math.round(x + (b[i] - x) * k);
          })
          .join(",") +
        ")"
      );
    };
    function quadro(t) {
      var hora = ((t / 12000) * 24 + 6) % 24,
        nivel = Math.cos((2 * Math.PI * (hora - 2)) / 12.42),
        y = 186 - nivel * A,
        tt = t / 700;

      var praia = function (x) {
        return x < 120 ? 138 + x / 10 : x < 260 ? 150 + ((x - 120) * 26) / 140 : 176 + ((x - 260) * 50) / 440;
      };
      var corte = 0;
      for (var x2 = 0; x2 <= 700; x2 += 5) {
        if (praia(x2) >= y) {
          corte = x2;
          break;
        }
      }
      var fundo = " L700 230";
      for (var x3 = 700; x3 >= corte; x3 -= 5) fundo += " L" + x3 + " " + Math.min(230, praia(x3) + (x3 - corte) * 0.5).toFixed(1);
      var d = "M" + corte + " " + praia(corte).toFixed(1);
      for (var x = corte + 10; x <= 700; x += 10) {
        var yy = y + (Math.sin(x / 55 + tt) * 3 + Math.sin(x / 23 - tt * 1.4) * 1.5) * Math.min(1, (x - corte) / 40);
        d += " L" + x + " " + yy.toFixed(1);
      }
      ag.setAttribute("d", d + fundo + "Z");
      es.setAttribute("d", d);
      var baixa = y > 195;
      p1.style.opacity = p2.style.opacity = baixa ? 1 : 0;
      var dia = hora >= 6 && hora < 18,
        k = dia ? Math.sin((Math.PI * (hora - 6)) / 12) : 0,
        ax = dia ? 40 + ((hora - 6) / 12) * 620 : 40 + (((hora + 6) % 24) / 12) * 620;
      as.setAttribute(
        "transform",
        "translate(" + ax + " " + (110 - Math.sin(Math.PI * ((dia ? hora - 6 : (hora + 6) % 24) / 12)) * 80) + ")",
      );
      as.firstChild.setAttribute("fill", dia ? "#FFE29A" : "#F3EBD3");
      c1.setAttribute("stop-color", dia ? mix([22, 70, 92], [127, 200, 218], k) : "#0B2A33");
      c2.setAttribute("stop-color", dia ? mix([240, 190, 150], [217, 240, 238], k) : "#1D4B57");
      var hh = Math.floor(hora) + "h",
        lab = nivel > 0.5 ? "maré alta" : nivel < -0.35 ? "maré baixa, piscinas naturais" : nivel > 0 ? "maré enchendo" : "maré vazando";
      if (hh + lab !== last) {
        last = hh + lab;
        hr.textContent = hh;
        st.textContent = mT(lab);
      }
    }
    if (REDUZ) {
      quadro(4000);
      return;
    }
    (function f(t) {
      if (vis) quadro(t - t0);
      requestAnimationFrame(f);
    })(t0);
    quadro(0);
  })();

  /* vídeo do restaurante: toca mudo quando aparece na tela e pausa quando sai */
  (function () {
    var v = $(".rest-vid video");
    if (!v) return;
    if (REDUZ) {
      return;
    }
    /* agora começa pelo botão de play */ 0;
  })();

  /* pacotes: botão abre o WhatsApp da recepção com a mensagem pronta */
  (function () {
    var a = $("#zap-pac");
    if (a) a.href = zap(cfg("whatsapp", "5573998456129"), mT("Olá! Gostaria de saber as condições dos pacotes da Pousada Maré."));
  })();

  /* Chalé: miniaturas trocam a foto grande */
  (function () {
    var m = $(".ch-mini");
    if (!m) return;
    var big = $(".chale .ch1 img");
    m.firstChild.classList.add("on");
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ch]");
      if (!b) return;
      $$(".ch-mini button").forEach(function (x) {
        x.classList.toggle("on", x === b);
      });
      big.src = NV(b.dataset.ch);
      big.alt = b.getAttribute("aria-label");
    });
  })();

  /* cardápio: a barra das categorias rola sozinha devagar; para quando a pessoa toca nela ou rola o cardápio e volta depois de alguns segundos */
  (function () {
    var c = document.getElementById("cats");
    if (!c || REDUZ) return;
    var para = 0,
      vis = false,
      pos = 0,
      ant = 0;
    var pausa = function (ms) {
      para = Date.now() + ms;
    };
    ["pointerdown", "touchstart", "wheel"].forEach(function (e) {
      c.addEventListener(
        e,
        function () {
          pausa(6000);
        },
        { passive: true },
      );
    });
    c.addEventListener("click", function () {
      pausa(9000);
    });
    addEventListener(
      "scroll",
      function () {
        pausa(2500);
      },
      { passive: true },
    );
    if ("IntersectionObserver" in window)
      new IntersectionObserver(
        function (e) {
          vis = e[0].isIntersecting;
        },
        { threshold: 0.5 },
      ).observe(c);
    (function lp(t) {
      requestAnimationFrame(lp);
      if (!vis || document.hidden || Date.now() < para) {
        pos = c.scrollLeft;
        ant = t;
        return;
      }
      var dt = Math.min(50, t - ant || 16);
      ant = t;
      var max = c.scrollWidth - c.clientWidth;
      if (max <= 0) return;
      pos += dt * 0.03;
      if (pos >= max) {
        pausa(1500);
        c.scrollTo({ left: 0, behavior: "smooth" });
        pos = 0;
        return;
      }
      c.scrollLeft = pos;
    })(0);
  })();
  /* casamentos e temporada das baleias */
  $("#zap-cas").href = zap(
    cfg("whatsapp", "5573998456129"),
    "Olá! Vim pelo site e gostaria de saber como fazer meu casamento na Pousada Maré.",
  );
  (function () {
    var m = new Date().getMonth();
    if (m >= 6 && m <= 9) {
      var q = $("#baleia-q");
      q.textContent = "Estamos na temporada das baleias";
      q.classList.add("ja");
    }
  })();
  /* um dia na Maré: a foto e o relógio acompanham a rolagem */
  (function () {
    var ms = $$(".momento"),
      fs = $$(".jor-fotos .ph");
    if (!ms.length) return;
    var ativa = function (i) {
      ms.forEach(function (m, j) {
        m.classList.toggle("on", j === i);
      });
      fs.forEach(function (f, j) {
        f.classList.toggle("on", j === i);
      });
    };
    var ob = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) ativa(ms.indexOf(e.target));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    ms.forEach(function (m) {
      ob.observe(m);
    });
    ativa(0);
  })();

  /* piscina: a foto do alto se aproxima conforme a rolagem */
  (function () {
    var a = $(".piscina-g .a img");
    if (!a || REDUZ) return;
    var on = false;
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
    }).observe(a);
    addEventListener(
      "scroll",
      function () {
        if (!on) return;
        var r = a.parentNode.getBoundingClientRect(),
          p = Math.min(1, Math.max(0, 1 - (r.top + r.height) / (innerHeight + r.height)));
        a.style.transform = "scale(" + (1.16 - p * 0.16) + ")";
      },
      { passive: true },
    );
  })();
  $("#cd-x").onclick = fechaCardapio;
  $("#vm-x").onclick = function () {};

  /* pré-reserva */
  var LK = "mare_pre_v2",
    R;
  try {
    R = JSON.parse(localStorage.getItem(LK)) || {};
  } catch (e) {
    R = {};
  }
  var novoId = function () {
    return "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  };
  if (!R.id || R.enviado) R = { id: novoId() };
  R.adultos = R.adultos || 2;
  R.criancas = R.criancas || 0;
  R.sel = R.sel || {};
  R.dist = R.dist || [];
  if (R.checkin && R.checkin < hoje()) {
    R.checkin = null;
    R.checkout = null;
  }
  var DISP = null,
    passo = 1,
    mesCal = null;
  var guarda = function () {
    try {
      localStorage.setItem(LK, JSON.stringify(R));
    } catch (e) {}
  };
  var cat = function (id) {
    return (SITE.categorias || []).filter(function (c) {
      return c.id === +id;
    })[0];
  };
  function precoQ(cid, p) {
    var d =
      DISP &&
      DISP.categorias.filter(function (c) {
        return c.id === +cid;
      })[0];
    if (!d) return 0;
    var pr = d.precos || {},
      ks = Object.keys(pr)
        .map(Number)
        .sort(function (a, b) {
          return a - b;
        });
    if (!ks.length) return 0;
    return +pr[
      ks.filter(function (x) {
        return x >= Math.max(p, 1);
      })[0] || ks[ks.length - 1]
    ];
  }
  function qsel() {
    var l = [];
    Object.keys(R.sel).forEach(function (c) {
      for (var i = 0; i < R.sel[c]; i++) l.push(+c);
    });
    return l;
  }
  function distribui() {
    var qs = qsel(),
      old = R.dist || [],
      nd = qs.map(function (c, i) {
        return old[i] && old[i].cid === c ? { cid: c, a: old[i].a, c: old[i].c } : { cid: c, a: 0, c: 0 };
      }),
      soma = function (k) {
        return nd.reduce(function (s, x) {
          return s + x[k];
        }, 0);
      };
    if (soma("a") !== R.adultos || soma("c") !== R.criancas) {
      nd.forEach(function (x) {
        x.a = 0;
        x.c = 0;
      });
      var a = R.adultos,
        c = R.criancas,
        i = 0,
        g = 0;
      while ((a || c) && nd.length && g++ < 300) {
        var x = nd[i % nd.length],
          cp = cat(x.cid).capacidade;
        if (x.a + x.c < cp) {
          if (a && (x.a === 0 || !c)) {
            x.a++;
            a--;
          } else if (c) {
            x.c++;
            c--;
          } else if (a) {
            x.a++;
            a--;
          }
        }
        i++;
        if (
          nd.every(function (y) {
            return y.a + y.c >= cat(y.cid).capacidade;
          })
        )
          break;
      }
    }
    R.dist = nd;
  }
  var total = function () {
    return (R.dist || []).reduce(function (s, x) {
      return s + precoQ(x.cid, x.a + x.c);
    }, 0);
  };
  var cap = function () {
    return qsel().reduce(function (s, c) {
      return s + cat(c).capacidade;
    }, 0);
  };
  var noites = function () {
    return R.checkin && R.checkout ? dias(R.checkin, R.checkout) : 0;
  };
  function itensLead() {
    var o = {};
    (R.dist || []).forEach(function (x) {
      var n = cat(x.cid).nome;
      o[n] = o[n] || { categoria: n, quartos: 0, adultos: 0, criancas: 0 };
      o[n].quartos++;
      o[n].adultos += x.a;
      o[n].criancas += x.c;
    });
    return Object.keys(o).map(function (k) {
      return o[k];
    });
  }
  var lt;
  function sync(et, env) {
    guarda();
    clearTimeout(lt);
    var go = function () {
      salvaLead({
        id: R.id,
        nome: R.nome || "",
        telefone: R.tel || "",
        cidade: R.cidade || "",
        checkin: R.checkin,
        checkout: R.checkout,
        adultos: R.adultos,
        criancas: R.criancas,
        itens: itensLead(),
        valor: total(),
        obs:
          ({ es: "[Hóspede fala espanhol] ", en: "[Hóspede fala inglês] " }[window.mareLang] || "") +
          (R.aceite
            ? "[Aceitou condições e privacidade em " +
              new Date(R.aceite).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }) +
              "] "
            : "") +
          (R.pet ? "Vai levar pet. " : "") +
          (R.semPref && !itensLead().length ? "Sem preferência de suíte: a recepção escolhe. " : "") +
          (R.obs || ""),
        etapa: et || passo,
        enviado: !!env,
        motivo: R.motivo || "",
      });
    };
    if (env) return go();
    lt = setTimeout(go, 1200);
  }
  // Mensagem do WhatsApp no mesmo formato do site da Pousada Ingá: uma informação por linha, sem valores.
  function mensagemZap() {
    var DS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"],
      data = function (s) {
        var p = s.split("-"),
          d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
        return p[2] + "/" + p[1] + "/" + p[0] + " (" + DS[d.getUTCDay()] + ")";
      },
      n = noites(),
      L = ["Olá, Pousada Maré! Gostaria de consultar disponibilidade e valores.", ""];
    if (window.mareLang === "en") L.splice(1, 0, "(Hóspede fala inglês · Guest speaks English)");
    else if (window.mareLang === "es") L.splice(1, 0, "(Hóspede fala espanhol · Huésped habla español)");
    L.push("Nome: " + R.nome);
    if (R.cidade) L.push("De: " + R.cidade);
    if (R.tel) L.push("WhatsApp: " + R.tel);
    L.push("Check-in: " + data(R.checkin));
    L.push("Check-out: " + data(R.checkout) + (n ? " · " + n + (n > 1 ? " diárias" : " diária") : ""));
    L.push(
      "Hóspedes: " +
        R.adultos +
        (R.adultos > 1 ? " adultos" : " adulto") +
        (R.criancas ? " + " + R.criancas + (R.criancas > 1 ? " crianças" : " criança") : ""),
    );
    var it = itensLead();
    if (it.length)
      L.push(
        (it.reduce(function (s, x) {
          return s + x.quartos;
        }, 0) > 1
          ? "Suítes: "
          : "Suíte: ") +
          it
            .map(function (x) {
              return (x.quartos > 1 ? x.quartos + "× " : "") + x.categoria;
            })
            .join(" + "),
      );
    else L.push("Suíte: sem preferência");
    L.push("Pet: " + (R.pet ? "sim" : "não"));
    var oc = OCASIOES.filter(function (o) {
      return o[0] === R.motivo;
    })[0];
    if (oc) L.push("Motivo: " + oc[1]);
    if (R.obs) {
      L.push("");
      L.push("Obs.: " + R.obs);
    }
    return L.join("\n");
  }
  function resumoTopo() {}
  var OCASIOES = [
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

  function abreReserva(p) {
    passo = p || 1;
    $("#veu").classList.add("on");
    $("#reserva").classList.add("on");
    document.body.style.overflow = "hidden";
    desenha();
  }
  function fechaReserva() {
    $("#veu").classList.remove("on");
    $("#reserva").classList.remove("on");
    document.body.style.overflow = "";
    guarda();
    resumoTopo();
  }
  $("#veu").onclick = fechaReserva;
  $("#r-x").onclick = fechaReserva;
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-reservar]")) {
      e.preventDefault();
      $("#menu-tela").classList.remove("on");
      R.pref = null;
      abreReserva(1);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    fechaReserva();
    fechaCardapio();
    $("#vm").classList.remove("on");
    $("#vm-b").innerHTML = "";
    $("#lb").classList.remove("on");
    $("#t-gal").classList.remove("parada");
    if (!$("#reserva").classList.contains("on") && !$("#mesa").classList.contains("on")) document.body.style.overflow = "";
    $("#menu-tela").classList.remove("on");
  });
  var stp = function (id, v, mn, mx) {
    return (
      '<span class="passo"><button type="button" data-m="' +
      id +
      '" ' +
      (v <= mn ? "disabled" : "") +
      ' aria-label="Menos">−</button><span>' +
      v +
      '</span><button type="button" data-p="' +
      id +
      '" ' +
      (v >= mx ? "disabled" : "") +
      ' aria-label="Mais">+</button></span>'
    );
  };
  var SUB = [
    "Escolha as datas e quantas pessoas vêm.",
    "Toque na suíte que preferir.",
    "Deixe seu nome e WhatsApp para receber o valor da sua estadia.",
  ];
  var AVISO_VAL =
    '<div class="aviso-val" role="note"><span class="av-i" aria-hidden="true">$</span><div><b>Receba o valor da sua estadia</b><span>Os valores mudam conforme a temporada e a disponibilidade. Deixe seu nome e WhatsApp: a recepção envia o valor exato para as suas datas.</span></div></div>';
  function pe(txt, ok, esq) {
    var t = total();
    $("#r-pe").innerHTML =
      (passo > 1 && passo < 4 ? '<button class="link" id="r-v">Voltar</button>' : "") +
      '<div class="tot">' +
      (esq ||
        (passo > 1 && passo < 4 && noites()
          ? '<small class="pe-n">' + noites() + (noites() > 1 ? " noites" : " noite") + "</small>"
          : "")) +
      "</div>" +
      (txt ? '<button class="act" id="r-n" ' + (ok ? "" : "disabled") + ">" + txt + "</button>" : "");
    if ($("#r-v"))
      $("#r-v").onclick = function () {
        passo--;
        desenha();
      };
    if ($("#r-n"))
      $("#r-n").onclick = function () {
        passo++;
        desenha();
      };
  }
  function temporadaEm(d) {
    return (SITE.temporadas || []).some(function (t) {
      var i = String(t.ini).slice(0, 10),
        f = String(t.fim).slice(0, 10);
      return d >= i && d <= f;
    });
  }
  /* alta temporada ainda sem a gestão ligada: as datas aparecem, com aviso de que podem estar esgotadas */
  var ALTA_FIM = "2027-02-10";
  function altaEm(d) {
    return d >= hoje() && d <= ALTA_FIM;
  }
  function altaPedido() {
    return !!(R.checkin && R.checkin <= ALTA_FIM && (R.checkout || R.checkin) >= hoje());
  }
  function altaAviso() {
    var datas = R.checkin
      ? " de " + fd(R.checkin, { day: "2-digit", month: "2-digit" }) + (R.checkout ? " a " + fd(R.checkout, { day: "2-digit", month: "2-digit" }) : "")
      : "";
    return (
      '<div class="alta-av" role="note"><div><b>' +
      mT("Datas muito procuradas") +
      "</b><span>" +
      mT("Até 10 de fevereiro, as suítes podem estar esgotadas. Fale com a recepção pelo WhatsApp para confirmar a disponibilidade.") +
      '</span></div><a class="btn alta-wa" target="_blank" rel="noopener" href="' +
      zap(cfg("whatsapp", "5573998456129"), "Olá! Gostaria de saber se há suítes disponíveis" + datas + ".") +
      '"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.4 7.4 0 0 1-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>' +
      mT("Consultar no WhatsApp") +
      "</a></div>"
    );
  }
  function calendario() {
    var h = hoje(),
      m0 = h.slice(0, 7) + "-01",
      base = mesCal || (R.checkin || h).slice(0, 7) + "-01";
    if (base < m0) base = m0;
    mesCal = base;
    var NAV_E =
        '<button type="button" class="cal-b cal-e" ' +
        (base <= m0 ? "disabled" : "") +
        ' aria-label="Mês anterior"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 3 5 9l6 6"/></svg></button>',
      NAV_D =
        '<button type="button" class="cal-b cal-d" aria-label="Próximo mês"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m7 3 6 6-6 6"/></svg></button>';
    var mes = function (m) {
      var d0 = new Date(m + "T12:00:00Z"),
        ano = d0.getUTCFullYear(),
        mm = d0.getUTCMonth(),
        pri = new Date(Date.UTC(ano, mm, 1)).getUTCDay(),
        n = new Date(Date.UTC(ano, mm + 1, 0)).getUTCDate(),
        s = "";
      for (var i = 0; i < pri; i++) s += "<span></span>";
      for (var d = 1; d <= n; d++) {
        var ds = ano + "-" + String(mm + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0"),
          c = "dia";
        if (ds === h) c += " hoje";
        if (temporadaEm(ds)) c += " temp";
        if (altaEm(ds)) c += " alta";
        if (R.checkin && ds === R.checkin) c += " ini" + (R.checkout ? " temfim" : "");
        else if (R.checkout && ds === R.checkout) c += " fim";
        else if (R.checkin && R.checkout && ds > R.checkin && ds < R.checkout) c += " meio";
        s +=
          '<button type="button" class="' +
          c +
          '" data-d="' +
          ds +
          '" ' +
          (ds < h ? "disabled" : "") +
          ' aria-label="' +
          fd(ds, { day: "numeric", month: "long" }) +
          '">' +
          d +
          "</button>";
      }
      return (
        '<div><div class="cal-top">' +
        NAV_E +
        "<b>" +
        d0.toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }) +
        "</b>" +
        NAV_D +
        '</div><div class="sem"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div><div class="dias">' +
        s +
        "</div></div>"
      );
    };
    return (
      '<div class="cal">' +
      mes(base) +
      mes(add(base, 32).slice(0, 7) + "-01") +
      '</div><div class="leg"><span><i></i>feriado ou temporada, com valores especiais</span>' +
      (hoje() <= ALTA_FIM ? '<span class="leg-alta"><i></i>' + mT("até 10/fev: podem estar esgotadas") + "</span>" : "") +
      (R.checkin && !R.checkout ? '<span style="color:var(--ink)">Agora toque no dia da saída.</span>' : "") +
      "</div>"
    );
  }
  function desenha() {
    $$(".r-passos span").forEach(function (s, i) {
      s.classList.toggle("on", i < passo);
    });
    $("#r-t").textContent = passo < 4 ? ["Sua estadia", "Escolha a suíte", "Quase lá"][passo - 1] : "Pedido enviado";
    $("#reserva").classList.toggle("p1", passo === 1);
    $("#r-s").textContent = passo < 4 ? SUB[passo - 1] : "A recepção responde pelo WhatsApp.";
    var b = $("#r-corpo"),
      mesmo = desenha.ult === passo,
      sy = b.scrollTop;
    desenha.ult = passo;
    b.scrollTop = 0;
    b.onclick = null;
    var pr0;
    if (passo === 1 && R.checkin && R.checkout) {
      var pk = R.checkin + "|" + R.checkout;
      if (disp.pk !== pk) {
        disp.pk = pk;
        disp.p = disp(R.checkin, R.checkout).then(function (d) {
          if (disp.pk === pk) {
            disp.k = pk;
            disp.v = d;
          }
          return d;
        });
        disp.p.catch(function () {});
      }
    }
    if (passo === 1) {
      b.innerHTML =
        (altaPedido() ? altaAviso() : "") +
        calendario() +
        '<div style="margin-top:22px"><div class="cont"><div><b>Adultos</b><small>a partir de 13 anos</small></div>' +
        stp("ad", R.adultos, 1, 40) +
        '</div><div class="cont"><div><b>Crianças</b><small>até 12 anos</small></div>' +
        stp("cr", R.criancas, 0, 30) +
        '</div><div class="cont"><div><b>Vou levar meu pet</b><small>a recepção explica os cuidados</small></div><button type="button" class="chave' +
        (R.pet ? " on" : "") +
        '" id="pet" aria-pressed="' +
        !!R.pet +
        '" aria-label="Vou levar meu pet"></button></div></div>';
      b.onclick = function (e) {
        var d = e.target.closest("[data-d]");
        if (d && !d.disabled) {
          var v = d.dataset.d;
          if (!R.checkin || R.checkout || v <= R.checkin) {
            R.checkin = v;
            R.checkout = null;
            if (R._noites) {
              R.checkout = add(v, R._noites);
              delete R._noites;
            }
          } else R.checkout = v;
          desenha();
          return;
        }
        if (e.target.closest(".cal-e")) {
          mesCal = add(mesCal, -1).slice(0, 7) + "-01";
          desenha();
          return;
        }
        if (e.target.closest(".cal-d")) {
          mesCal = add(mesCal, 32).slice(0, 7) + "-01";
          desenha();
          return;
        }
        if (e.target.closest("#pet")) {
          R.pet = !R.pet;
          desenha();
          return;
        }
        var m = e.target.closest("[data-m]"),
          p = e.target.closest("[data-p]");
        if (m) {
          if (m.dataset.m === "ad") R.adultos--;
          else R.criancas--;
          desenha();
        }
        if (p) {
          if (p.dataset.p === "ad") R.adultos++;
          else R.criancas++;
          desenha();
        }
      };
      var ok = R.checkin && R.checkout && noites() <= 60;
      pe(
        "Ver as suítes",
        ok,
        ok
          ? fd(R.checkin, { weekday: "short", day: "numeric", month: "short" }) +
              " a " +
              fd(R.checkout, { weekday: "short", day: "numeric", month: "short" }) +
              '<b style="font-size:22px">' +
              noites() +
              (noites() > 1 ? " noites" : " noite") +
              "</b>"
          : "Escolha a chegada e a saída",
      );
      resumoTopo();
      return;
    }
    if (passo === 2) {
      var dk = R.checkin + "|" + R.checkout;
      if (disp.p && disp.pk === dk && !(disp.k === dk && disp.v)) pr0 = disp.p;
      var pr =
        disp.k === dk && disp.v
          ? Promise.resolve(disp.v)
          : ((b.innerHTML = '<p style="color:var(--muted)">Verificando as suítes livres…</p>'),
            pe("", false),
            ((typeof pr0 !== "undefined" && pr0) || disp(R.checkin, R.checkout)).then(function (d) {
              disp.k = dk;
              disp.v = d;
              return d;
            }));
      pr.then(function (d) {
        DISP = d;
        if (R.pref) {
          R.sel = {};
          var c = cat(R.pref);
          if (c) R.sel[c.id] = Math.max(1, Math.ceil((R.adultos + R.criancas) / c.capacidade));
          R.pref = null;
          R.semPref = false;
        }
        var h = altaPedido() ? altaAviso() : "";
        if (d.min_noites > noites())
          h +=
            '<div class="aviso">Nesse período a estadia mínima é de ' +
            d.min_noites +
            ' noites. <button class="link" id="aj-min">Ajustar a saída</button></div>';
        if (d.fechado)
          h +=
            '<div class="calmo">Essas datas ainda não estão abertas no site, mas você pode enviar o pedido: a recepção verifica e responde pelo WhatsApp.</div>';
        // Disponibilidade real: quantas suítes de cada tipo estão livres nessas datas
        var livres = function (c) {
          var x = (d.categorias || []).filter(function (y) {
            return y.id === c.id;
          })[0];
          return d.fechado || !x || x.livres == null ? c.quartos || 13 : +x.livres;
        };
        var cats = (SITE.categorias || []).slice().sort(function (a, b) {
          return (livres(a) > 0 ? 0 : 1) - (livres(b) > 0 ? 0 : 1);
        });
        cats.forEach(function (c) {
          if ((R.sel[c.id] || 0) > livres(c)) {
            if (livres(c) > 0) R.sel[c.id] = livres(c);
            else delete R.sel[c.id];
          }
        });
        var capLivre = cats.reduce(function (s, c) {
            return s + livres(c) * c.capacidade;
          }, 0),
          pess = R.adultos + R.criancas;
        if (!d.fechado && capLivre === 0)
          h +=
            '<div class="aviso">Todas as suítes já estão reservadas nessas datas. <button class="link" id="out-d">Escolher outras datas</button>' +
            '<div class="esp" id="esp"><button class="link" id="esp-b">Entrar na lista de espera</button><span class="esp-s"> e avisamos se abrir vaga.</span></div>' +
            "</div>";
        else if (!d.fechado && capLivre < pess)
          h +=
            '<div class="aviso">Nessas datas, as suítes livres acomodam até ' +
            capLivre +
            (capLivre > 1 ? " pessoas" : " pessoa") +
            '. <button class="link" id="out-d">Escolher outras datas</button>' +
            '<div class="esp" id="esp"><button class="link" id="esp-b">Entrar na lista de espera</button><span class="esp-s"> e avisamos se abrir vaga.</span></div>' +
            "</div>";
        // Modo simples: cada cartão já mostra o total da estadia para o grupo inteiro; um toque escolhe.
        var opc = function (c) {
          var q = Math.ceil(pess / c.capacidade),
            lv = livres(c);
          if (q > lv) return null;
          var a = R.adultos,
            k = R.criancas,
            tot = 0;
          for (var i = 0; i < q; i++) {
            var vagas = q - i,
              pa = Math.ceil(a / vagas),
              pk = Math.min(k, c.capacidade - pa);
            if (i === q - 1) pk = k;
            a -= pa;
            k -= pk;
            tot += precoQ(c.id, pa + pk);
          }
          return { q: q, tot: tot };
        };
        var selCats = Object.keys(R.sel);
        // Escolha sempre simples: um toque numa suíte (a quantidade de suítes é calculada para o grupo).
        if (selCats.length > 1 || (selCats.length && (opc(cat(selCats[0])) || {}).q !== R.sel[selCats[0]])) {
          R.sel = {};
          R.dist = [];
          selCats = [];
        }
        R.mix = false;
        var simples = true;
        if (simples) {
          var ops = cats
            .map(function (c) {
              return { c: c, o: opc(c) };
            })
            .sort(function (a, b) {
              return (a.o ? 0 : 1) - (b.o ? 0 : 1) || ((a.o && a.o.tot) || 1e9) - ((b.o && b.o.tot) || 1e9);
            });
          if (
            ops.some(function (x) {
              return x.o;
            }) ||
            d.fechado
          )
            h +=
              '<button type="button" class="op op1 sem-pref' +
              (R.semPref ? " sel" : "") +
              '" id="sem-pref"><span class="sp-i" aria-hidden="true">✦</span><div><h4>Não tenho preferência</h4>' +
              '<div class="meta">A recepção escolhe a melhor suíte disponível para o seu grupo.</div>' +
              '<div class="lin"><span class="pr"></span><span class="esc-b">' +
              (R.semPref ? "✓ Escolhido" : "Escolher") +
              "</span></div></div></button>";
          ops.forEach(function (x) {
            var c = x.c,
              o = x.o,
              lv = livres(c),
              on = !!R.sel[c.id];
            var tag = d.fechado
              ? ""
              : lv === 0
                ? '<span class="esg-t">Esgotada nessas datas</span>'
                : !o
                  ? '<span class="esg-t">Não há suítes livres suficientes para o grupo</span>'
                  : lv <= 2
                    ? '<span class="ult-t">' + (lv === 1 ? "Só resta 1 suíte" : "Últimas 2 suítes") + "</span>"
                    : "";
            h +=
              '<button type="button" class="op op1' +
              (on ? " sel" : "") +
              (!o ? " esg" : "") +
              '" data-esc="' +
              c.id +
              '"' +
              (!o ? " disabled" : "") +
              ">" +
              ph(fotosCat(c)[0], "") +
              "<div><h4>" +
              esc(c.nome) +
              "</h4>" +
              tag +
              '<div class="meta">Até ' +
              c.capacidade +
              " pessoas por suíte. " +
              esc(c.resumo || "") +
              '</div><div class="lin"><span class="pr">' +
              (o && o.q > 1 ? "<small>" + o.q + " suítes para o grupo</small>" : "") +
              "</span>" +
              (o ? '<span class="esc-b">' + (on ? "✓ Escolhida" : "Escolher") + "</span>" : "") +
              "</div></div></button>";
          });
        } else
          cats.forEach(function (c) {
            var n = R.sel[c.id] || 0,
              lv = livres(c),
              p2 = precoQ(c.id, Math.min(c.capacidade, 2)),
              pm = precoQ(c.id, c.capacidade);
            var tag = d.fechado
              ? ""
              : lv === 0
                ? '<span class="esg-t">Esgotada nessas datas</span>'
                : lv <= 2
                  ? '<span class="ult-t">' + (lv === 1 ? "Só resta 1 suíte" : "Últimas 2 suítes") + "</span>"
                  : "";
            h +=
              '<div class="op' +
              (n ? " sel" : "") +
              (lv === 0 ? " esg" : "") +
              '">' +
              ph(fotosCat(c)[0], "") +
              "<div><h4>" +
              esc(c.nome) +
              "</h4>" +
              tag +
              '<div class="meta">Até ' +
              c.capacidade +
              " pessoas. " +
              esc(c.resumo || "") +
              '</div><div class="lin"><span class="pr">' +
              (p2
                ? '<span class="ap">a partir de</span>' +
                  brl(p2) +
                  (pm !== p2 ? " <small>a " + brl(pm) + "</small>" : "") +
                  " <small>por " +
                  noites() +
                  (noites() > 1 ? " noites" : " noite") +
                  "</small>"
                : "<small>valor sob consulta</small>") +
              "</span>" +
              (lv > 0 ? stp("c" + c.id, n, 0, lv) : "") +
              "</div></div></div>";
          });
        if (!simples) h += '<p class="mix-l"><button type="button" class="link" id="mix-x">Voltar para a escolha simples</button></p>';
        b.innerHTML = h;
        distribui();
        if (mesmo) b.scrollTop = sy;
        Array.prototype.forEach.call(b.querySelectorAll("[data-esc]"), function (el) {
          el.onclick = function () {
            var c = cat(el.dataset.esc),
              o = opc(c);
            if (!o) return;
            R.sel = {};
            R.sel[c.id] = o.q;
            R.dist = [];
            R.semPref = false;
            desenha();
          };
        });
        if ($("#sem-pref"))
          $("#sem-pref").onclick = function () {
            R.semPref = !R.semPref;
            R.sel = {};
            R.dist = [];
            desenha();
          };
        if ($("#mix"))
          $("#mix").onclick = function () {
            R.semPref = false;
            R.mix = true;
            desenha();
          };
        if ($("#mix-x"))
          $("#mix-x").onclick = function () {
            R.mix = false;
            R.sel = {};
            R.dist = [];
            desenha();
          };
        if ($("#aj-min"))
          $("#aj-min").onclick = function () {
            R.checkout = add(R.checkin, d.min_noites);
            desenha();
          };
        if ($("#out-d"))
          $("#out-d").onclick = function () {
            R.sel = {};
            R.dist = [];
            passo = 1;
            desenha();
          };
        if ($("#esp-b"))
          $("#esp-b").onclick = function () {
            var w = $("#esp");
            w.innerHTML =
              '<form id="esp-f" class="esp-f"><input name="nome" required minlength="2" maxlength="120" placeholder="Seu nome" autocomplete="name"><input name="tel" required inputmode="tel" maxlength="20" placeholder="WhatsApp com DDD" autocomplete="tel"><button class="btn">Entrar na lista</button></form><small>Avisamos pelo WhatsApp se abrir vaga para ' +
              R.adultos +
              (R.criancas ? " + " + R.criancas : "") +
              (R.adultos + R.criancas > 1 ? " pessoas" : " pessoa") +
              " nessas datas.</small>";
            w.querySelector("input").focus();
            $("#esp-f").onsubmit = function (ev) {
              ev.preventDefault();
              var f = this,
                body = {
                  nome: f.nome.value.trim(),
                  telefone: f.tel.value,
                  checkin: R.checkin,
                  checkout: R.checkout,
                  adultos: R.adultos,
                  criancas: R.criancas,
                },
                bt = f.querySelector("button");
              bt.disabled = true;
              var ok = function () {
                  w.innerHTML = "<b>Pronto! Você está na lista de espera.</b> Se abrir vaga, avisamos pelo WhatsApp.";
                },
                er = function (m) {
                  bt.disabled = false;
                  alert(m || "Não foi possível agora. Tente de novo.");
                };
              if (MODO === "demo") {
                try {
                  MareDemo.espera(body);
                  ok();
                } catch (e) {
                  er(e.message);
                }
                return;
              }
              fetch("/api/public?a=espera", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
              })
                .then(function (r) {
                  return r.json().then(function (j) {
                    if (!r.ok) throw new Error(j.erro);
                    ok();
                  });
                })
                .catch(function (e) {
                  er(e.message);
                });
            };
          };
        var sel = qsel().length,
          falta = R.adultos + R.criancas - cap();
        if (sel && falta > 0 && !simples)
          b.insertAdjacentHTML(
            "beforeend",
            '<div class="aviso">Essas suítes acomodam ' +
              cap() +
              " pessoas e vocês são " +
              (R.adultos + R.criancas) +
              ". Escolha mais uma.</div>",
          );
        if (sel && falta <= 0 && !simples)
          b.insertAdjacentHTML(
            "beforeend",
            '<h4 class="serif" style="font-size:22px;margin:26px 0 4px">Quem fica em cada suíte</h4>' +
              R.dist
                .map(function (x, i) {
                  var c = cat(x.cid);
                  return (
                    '<div class="quem"><h5><span>' +
                    esc(c.nome) +
                    "</span><span>" +
                    brl(precoQ(x.cid, x.a + x.c)) +
                    '</span></h5><div class="lin"><div>Adultos ' +
                    stp("a" + i, x.a, 0, c.capacidade - x.c) +
                    "</div><div>Crianças " +
                    stp("k" + i, x.c, 0, c.capacidade - x.a) +
                    "</div></div></div>"
                  );
                })
                .join(""),
          );
        b.onclick = function (e) {
          var x = e.target.closest("[data-m],[data-p]");
          if (!x) return;
          var k = x.dataset.m || x.dataset.p,
            mais = !!x.dataset.p;
          if (k[0] === "c") {
            var cid = k.slice(1);
            R.sel[cid] = (R.sel[cid] || 0) + (mais ? 1 : -1);
            if (R.sel[cid] <= 0) delete R.sel[cid];
            desenha();
            return;
          }
          var i = +k.slice(1),
            campo = k[0] === "a" ? "a" : "c",
            dl = mais ? 1 : -1,
            alvo = campo === "a" ? R.adultos : R.criancas;
          R.dist[i][campo] += dl;
          for (
            var j = 0;
            j < R.dist.length &&
            R.dist.reduce(function (s, y) {
              return s + y[campo];
            }, 0) !== alvo;
            j++
          ) {
            if (j === i) continue;
            var y = R.dist[j],
              cp = cat(y.cid).capacidade;
            if (dl > 0 && y[campo] > 0) y[campo]--;
            else if (dl < 0 && y.a + y.c < cp) y[campo]++;
          }
          var tot = R.dist.reduce(function (s, y) {
            return s + y[campo];
          }, 0);
          if (tot !== alvo) {
            if (campo === "a") R.adultos = tot;
            else R.criancas = tot;
          }
          desenha();
        };
        var ok =
          sel > 0 &&
          falta <= 0 &&
          R.dist.every(function (x) {
            return x.a >= 1;
          });
        if (sel && falta <= 0 && !ok)
          b.insertAdjacentHTML("beforeend", '<div class="aviso">Cada suíte precisa de pelo menos um adulto.</div>');
        guarda();
        sync(2);
        if (R.semPref && !sel) pe("Continuar", true, '<span class="sp-pe">Sem preferência de suíte</span>');
        else pe("Continuar", ok);
      }).catch(function () {
        b.innerHTML =
          '<div class="calmo">Não foi possível ver as suítes livres agora. Continue e a recepção passa tudo pelo WhatsApp.</div>';
        R.sel = {};
        R.dist = [];
        pe("Continuar", true);
      });
      return;
    }
    if (passo === 3) {
      var t = total(),
        pct = +cfg("sinal_pct", 50) || 50;
      var h =
        '<div class="res-c"><div><b>' +
        fd(R.checkin, { weekday: "short", day: "numeric", month: "short" }) +
        " → " +
        fd(R.checkout, { weekday: "short", day: "numeric", month: "short" }) +
        "</b><small>" +
        noites() +
        (noites() > 1 ? " noites" : " noite") +
        " · " +
        R.adultos +
        (R.adultos > 1 ? " adultos" : " adulto") +
        (R.criancas ? " e " + R.criancas + (R.criancas > 1 ? " crianças" : " criança") : "") +
        (R.pet ? ", com pet" : "") +
        "</small></div>" +
        "<div><b>" +
        (R.semPref && !itensLead().length
          ? "Sem preferência de suíte"
          : itensLead()
              .map(function (x) {
                return (x.quartos > 1 ? x.quartos + "× " : "") + esc(x.categoria);
              })
              .join(" + ")) +
        "</b>" +
        (R.semPref && !itensLead().length ? "<small>A recepção indica a melhor suíte para o grupo</small>" : "") +
        '</div><button type="button" class="link" id="r-alt">Alterar</button></div>' +
        AVISO_VAL;
      h +=
        '<label class="campo"><span>Nome completo</span><input id="f-n" autocomplete="name" maxlength="80" value="' +
        esc(R.nome || "") +
        '"></label><label class="campo"><span>WhatsApp</span><input id="f-t" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="' +
        esc(R.tel || "") +
        '" placeholder="(31) 99999-9999"></label>' +
        '<label class="campo"><span>De onde você é?</span><input id="f-c" autocomplete="address-level2" maxlength="60" placeholder="Cidade e estado. Ex.: Belo Horizonte, MG" value="' +
        esc(R.cidade || "") +
        '"></label>' +
        '<details class="mais-d"' +
        (R.obs ? " open" : "") +
        '><summary>Pedidos especiais (opcional)</summary><label class="campo"><span>Algum pedido especial?</span><textarea id="f-o" rows="2" maxlength="400" placeholder="Aniversário, chegada depois das 19h, berço, acessibilidade">' +
        esc(R.obs || "") +
        "</textarea></label></details>";
      h +=
        '<div class="oca"><span>Qual a ocasião? <small>(opcional)</small></span><div class="oca-l">' +
        OCASIOES.map(function (o) {
          return (
            '<button type="button" class="oca-b' + (R.motivo === o[0] ? " on" : "") + '" data-oca="' + o[0] + '">' + o[1] + "</button>"
          );
        }).join("") +
        "</div></div>";
      var cd = cfg("condicoes", "");
      h +=
        '<details class="cond-r"><summary><b>Condições da reserva</b></summary><span>' +
        esc(
          cd || "Pedimos um sinal para garantir a reserva; o saldo é pago no check-in. Consulte a política de cancelamento com a recepção.",
        ) +
        "</span> <span>Check-in a partir das " +
        esc(cfg("checkin_hora", "14h")) +
        " e check-out até as " +
        esc(cfg("checkout_hora", "12h")) +
        ".</span>" +
        (R.criancas
          ? '<span class="eca-n">Menores de 18 anos que não estiverem com pai, mãe ou responsável legal precisam de autorização escrita deles, com firma reconhecida em cartório (ECA, art. 82). Traga o original no check-in.</span>'
          : "") +
        "</details>";
      b.innerHTML = h;
      $("#r-pe").innerHTML =
        '<button class="link" id="r-v">Voltar</button><div class="tot"></div><button class="act" id="r-env" style="background:#1FAF5C">Receber o valor pelo WhatsApp</button>';
      var okD = function () {
        return (R.nome || "").length >= 2 && String(R.tel || "").replace(/\D/g, "").length >= 10 && (R.cidade || "").length >= 3;
      };
      var dica = function () {
        var x = $("#r-pe .tot");
        $("#r-env").disabled = !okD();
        if (x) x.innerHTML = !okD() ? '<small class="ac-dica">Preencha nome, WhatsApp e de onde você é</small>' : "";
      };
      var chk = function () {
        R.nome = $("#f-n").value.trim();
        R.tel = $("#f-t").value.trim();
        R.cidade = $("#f-c").value.trim();
        R.obs = $("#f-o").value.trim();
        dica();
        sync(3);
      };
      $("#f-t").addEventListener("input", function () {
        var d = this.value.replace(/\D/g, "").slice(0, 11);
        this.value =
          d.length > 6
            ? "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4)
            : d.length > 2
              ? "(" + d.slice(0, 2) + ") " + d.slice(2)
              : d;
      });
      ["#f-n", "#f-t", "#f-c", "#f-o"].forEach(function (s) {
        $(s).addEventListener("input", chk);
      });
      $("#r-alt").onclick = function () {
        passo = 2;
        desenha();
      };
      Array.prototype.forEach.call(b.querySelectorAll("[data-oca]"), function (el) {
        el.onclick = function () {
          R.motivo = R.motivo === el.dataset.oca ? "" : el.dataset.oca;
          Array.prototype.forEach.call(b.querySelectorAll("[data-oca]"), function (x) {
            x.classList.toggle("on", x.dataset.oca === R.motivo);
          });
          guarda();
          sync(3);
        };
      });
      dica();
      if (!R.nome)
        setTimeout(function () {
          $("#f-n").focus({ preventScroll: true });
        }, 450);
      $("#r-v").onclick = function () {
        passo = 2;
        desenha();
      };
      $("#r-env").onclick = function () {
        var msg = mensagemZap();
        if (!okD()) return;
        sync(4, true);
        R.enviado = true;
        guarda();
        window.open(zap(cfg("whatsapp", "5573998456129"), msg), "_blank", "noopener");
        passo = 4;
        desenha();
      };
      return;
    }
    if (passo === 4) {
      b.innerHTML =
        '<div class="pronto"><svg width="120" height="40" viewBox="0 0 120 40" fill="none" stroke="#0A97B4" stroke-width="1.5" stroke-linecap="round"><path d="M2 20 Q17 6 32 20 T62 20 T92 20 T118 20"/></svg><h4>Até breve.</h4><p style="color:var(--muted);max-width:38ch;margin:0 auto">Seu pedido foi para o WhatsApp da recepção, que envia o valor da sua estadia e confirma a disponibilidade. Se o WhatsApp não abriu, <a href="' +
        zap(cfg("whatsapp", "5573998456129"), "Olá! Pedi o valor da estadia pelo site (pedido " + R.id.slice(-6).toUpperCase() + ").") +
        '" target="_blank" rel="noopener">toque aqui</a>.</p></div>';
      $("#r-pe").innerHTML = '<div class="tot"></div><button class="act escuro" id="r-fim">Fechar</button>';
      $("#r-fim").onclick = function () {
        R = { id: novoId(), adultos: 2, criancas: 0, sel: {}, dist: [] };
        guarda();
        passo = 1;
        fechaReserva();
      };
    }
  }

  function resumoBarra() {
    var nn = R.checkin && R.checkout ? Math.round((new Date(R.checkout) - new Date(R.checkin)) / 864e5) : 0,
      pp = (R.adultos || 2) + (R.criancas || 0),
      ub = $("#b-uni");
    var MSS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
      di = R.checkin ? new Date(R.checkin + "T12:00:00") : null,
      do_ = R.checkout ? new Date(R.checkout + "T12:00:00") : null,
      per = nn
        ? di.getMonth() === do_.getMonth()
          ? di.getDate() + " a " + do_.getDate() + " de " + MSS[di.getMonth()]
          : di.getDate() + " de " + MSS[di.getMonth()] + " a " + do_.getDate() + " de " + MSS[do_.getMonth()]
        : "";
    if (ub)
      ub.textContent =
        (nn ? per + " · " + nn + " " + mT(nn > 1 ? "noites" : "noite") : mT("Escolha as datas")) +
        " · " +
        pp +
        " " +
        mT(pp > 1 ? "pessoas" : "pessoa");
    $("#b-in").textContent = R.checkin ? fd(R.checkin) : "Escolher";
    $("#b-out").textContent = R.checkout ? fd(R.checkout) : "Escolher";
    var n = (R.adultos || 2) + (R.criancas || 0);
    $("#b-pes").textContent = n + (n > 1 ? " pessoas" : " pessoa");
  }
  resumoTopo = resumoBarra;
  resumoBarra();

  /* copiar contato */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b) return;
    var v = b.dataset.copy,
      ok = function () {
        var t = b.textContent;
        b.textContent = "Copiado";
        setTimeout(function () {
          b.textContent = t;
        }, 1500);
      };
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(ok, function () {});
    else ok();
  });
  carregaSite().then(function (s) {
    SITE = s || SITE;
    renderSuites();
    renderVideos();
    observa();
    pDesenha();
    if (document.documentElement.classList.contains("pg-rest") && location.hash === "#pedir")
      setTimeout(function () {
        $("#pedir").scrollIntoView();
      }, 80);
    var cd = cfg("condicoes", "");
    if (cd) {
      var partes = cd.split(/\.\s+/).map(function (x) {
        return x.replace(/\.$/, "") + ".";
      });
      var s1 = partes
        .filter(function (p) {
          return /sinal|saldo/i.test(p) && !/cancel|remarc|crédito|devolu/i.test(p);
        })
        .join(" ");
      if (s1) $("#r-sinal").textContent = s1;
      var c2 = partes
        .filter(function (p) {
          return /cancel|remarc|crédito/i.test(p);
        })
        .join(" ");
      if (c2) $("#r-cancel").textContent = c2;
    }
    var pets = cfg("politica_pets", "");
    if (pets) $("#r-pets").textContent = pets;
    var em = [
      cfg("empresa_razao", ""),
      cfg("empresa_cnpj", "") ? "CNPJ " + cfg("empresa_cnpj", "") : "",
      cfg("empresa_cadastur", "") ? "Cadastur " + cfg("empresa_cadastur", "") : "",
    ].filter(Boolean);
    if (em.length && $("#ft-emp")) $("#ft-emp").textContent = em.join(" · ");
    $("#r-hor").textContent =
      "Check-in a partir das " +
      cfg("checkin_hora", "14h") +
      " e check-out até as " +
      cfg("checkout_hora", "12h") +
      ". Portaria das 7h às 19h.";
    var zp = zap(cfg("whatsapp", "5573998456129"), "Olá! Vim pelo site da Pousada Maré.");
    $("#zap").href = zp;
    $("#zap2").href = zp;
    $("#zap3").href = zp;
    if (cfg("site_pausado", false)) {
      $$("[data-reservar]").forEach(function (b) {
        b.removeAttribute("data-reservar");
        b.addEventListener("click", function () {
          location.href = zap(cfg("whatsapp", "5573998456129"), "Olá! Gostaria de consultar valores e datas na Pousada Maré.");
        });
      });
    }
  });
  observa();
})();

(function () {
  /* ondas extras na abertura */
  var ab = document.querySelector(".abertura");
  if (ab && !ab.querySelector(".mar-css")) {
    var p = function (a, y) {
      var s = "M0 " + y;
      for (var x = 0; x < 2880; x += 720) s += " Q" + (x + 180) + " " + (y - a) + " " + (x + 360) + " " + y + " T" + (x + 720) + " " + y;
      return s + " V100 H0Z";
    };
    ab.insertAdjacentHTML(
      "beforeend",
      '<div class="mar-css" aria-hidden="true"><svg viewBox="0 0 2880 100" preserveAspectRatio="none"><path d="' +
        p(22, 62) +
        '" fill="rgba(75,227,180,.28)"/></svg><svg viewBox="0 0 2880 100" preserveAspectRatio="none"><path d="' +
        p(16, 72) +
        '" fill="rgba(10,151,180,.35)"/></svg></div>',
    );
  }
  /* régua da maré */
  if (!document.querySelector(".regua")) {
    document.body.insertAdjacentHTML("beforeend", '<div class="regua" aria-hidden="true"><i></i></div>');
    var rg = document.querySelector(".regua i");
    var sobe = function () {
      var m = document.documentElement.scrollHeight - innerHeight;
      rg.style.height = (m > 0 ? Math.min(100, (scrollY / m) * 100) : 0) + "%";
    };
    addEventListener("scroll", sobe, { passive: true });
    sobe();
  }
})();

(function () {
  var velha = document.querySelector(".faixa");
  if (!velha || document.querySelector(".faixa-onda")) return;
  var itens = [
    "Pé na areia",
    "Piscina com sauna",
    "Bar na praia",
    "Beach tennis",
    "Café à beira-mar",
    "Chá da tarde",
    "Restaurante Maré",
    "Copa baby",
    "Suítes com vista para o mar",
  ];
  if (window.mareT) itens = itens.map(window.mareT);
  var txt = itens.join("   〰   ") + "   〰   ";
  var box = document.createElement("div");
  box.className = "faixa-onda";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML =
    '<svg viewBox="0 0 1440 140" preserveAspectRatio="xMidYMid slice"><path class="tl2" id="fo-b"/><path class="tl" id="fo-a"/><path id="fo-p" fill="none"/><text><textPath href="#fo-p" id="fo-t"></textPath></text></svg>';
  velha.parentNode.replaceChild(box, velha);
  var p = box.querySelector("#fo-p"),
    a = box.querySelector("#fo-a"),
    b = box.querySelector("#fo-b"),
    tp = box.querySelector("#fo-t");
  tp.textContent = txt + txt + txt;
  var R = matchMedia("(prefers-reduced-motion:reduce)").matches,
    t = 0,
    off = 0,
    meia = 0,
    on = true;
  var onda = function (base, amp, fase) {
    var d = "M-200 " + base;
    for (var x = -200; x <= 4600; x += 24) {
      d += " L" + x + " " + (base + amp * Math.sin(x / 170 + t * 1.1 + fase) + amp * 0.35 * Math.sin(x / 70 - t * 1.7));
    }
    return d;
  };
  var des = function () {
    p.setAttribute("d", onda(78, 16, 0));
    a.setAttribute("d", onda(104, 12, 0.6));
    b.setAttribute("d", onda(40, 10, 1.4));
    if (!meia) {
      var tot = box.querySelector("text").getComputedTextLength();
      meia = tot / 3;
    }
    tp.setAttribute("startOffset", off);
  };
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
  }).observe(box);
  des();
  if (R) return;
  (function lp() {
    if (on && !document.hidden) {
      t += 0.016;
      off -= 0.9;
      if (meia && off < -meia) off += meia;
      des();
    }
    requestAnimationFrame(lp);
  })();
})();

(function () {
  var br = document.querySelector(".barra");
  if (!br || br.querySelector(".ic")) return;
  var CAL =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  var PES =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/></svg>';
  br.querySelectorAll("button.cp").forEach(function (b, i) {
    var ic = document.createElement("span");
    ic.className = "ic";
    ic.innerHTML = i < 2 ? CAL : PES;
    var tx = document.createElement("span");
    tx.className = "tx";
    while (b.firstChild) tx.appendChild(b.firstChild);
    b.appendChild(ic);
    b.appendChild(tx);
  });
  var go = br.querySelector(".btn");
  if (go && !go.querySelector("svg"))
    go.insertAdjacentHTML(
      "beforeend",
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    );
  br.insertAdjacentHTML("afterbegin", '<span class="barra-dica"><i></i>Toque para montar sua reserva</span>');
})();

(function () {
  var L = function (c) {
    return '<img class="' + c + '" src="/img/logo-mare.svg" alt="Pousada Maré" width="663" height="259" decoding="async">';
  };
  var put = function (sel, how, c) {
    var el = document.querySelector(sel);
    if (el && !document.querySelector("." + c)) el.insertAdjacentHTML(how, L(c));
  };
  var run = function () {
    (function () {
      var t = document.querySelector(".abertura .txt");
      if (t && !t.querySelector(".lg-hero")) t.insertAdjacentHTML("afterbegin", '<div class="lg-hero-w">' + L("lg-hero") + "</div>");
    })();
    put(".reserva .r-top>div", "afterbegin", "lg-res");
    put(".cd-capa .wrap", "afterbegin", "lg-cd");
    put(".final .wrap", "afterbegin", "lg-final");
    put(".pre-d .cx", "afterbegin", "lg-pre");
    put("#menu-tela .fecha-m", "afterend", "lg-menu");
    put("#mesa .r-top>div", "afterbegin", "lg-mesa");
    document.querySelectorAll(".onda-div").forEach(function (o) {
      if (!o.querySelector(".arcos"))
        o.insertAdjacentHTML(
          "beforeend",
          '<span class="arcos" aria-hidden="true"><i></i><img src="/img/logo-arcos.svg" alt="" width="200" height="60"><i></i></span>',
        );
    });
    var ps = document.getElementById("pousada");
    if (ps && !ps.querySelector(".marca-agua")) {
      ps.insertAdjacentHTML("beforeend", L("marca-agua"));
      ps.style.overflow = "hidden";
    }
    var lu = document.querySelector(".mare-g .lua");
    if (lu && !document.querySelector(".lg-lua")) {
      var w = document.createElement("div");
      w.className = "lua-par";
      lu.parentNode.insertBefore(w, lu);
      w.appendChild(lu);
      w.insertAdjacentHTML("beforeend", L("lg-lua"));
    }
  };
  run();
  setTimeout(run, 1500);
})();

(function () {
  var S =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  var R = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function trilhos() {
    document.querySelectorAll(".desliza").forEach(function (d) {
      var t = d.querySelector(".trilho");
      if (!t || d.querySelector(".st2")) return;
      d.insertAdjacentHTML(
        "beforeend",
        '<button type="button" class="st2 st2-a" aria-label="Anterior">' +
          S +
          '</button><button type="button" class="st2 st2-p" aria-label="Próximo">' +
          S +
          "</button>",
      );
      var at = function () {
        var m = t.scrollWidth - t.clientWidth;
        d.classList.toggle("st2-ini", t.scrollLeft < 8);
        d.classList.toggle("st2-fim", t.scrollLeft > m - 8);
        d.classList.toggle("st2-nada", m < 8);
      };
      var vai = function (s) {
        var it = t.children[0],
          w = it ? it.getBoundingClientRect().width + 16 : 300,
          n = Math.max(1, Math.floor((t.clientWidth * 0.85) / w));
        t.scrollBy({ left: s * w * n, behavior: R ? "auto" : "smooth" });
      };
      d.querySelector(".st2-a").onclick = function () {
        vai(-1);
      };
      d.querySelector(".st2-p").onclick = function () {
        vai(1);
      };
      t.addEventListener("scroll", at, { passive: true });
      addEventListener("resize", at);
      at();
      setTimeout(at, 600);
      setTimeout(at, 2000);
    });
  }
  function fotos() {
    document.querySelectorAll("[data-fotos]").forEach(function (f) {
      if (f.querySelector(".fa")) return;
      var b = f.querySelectorAll(".pts button");
      if (b.length < 2) return;
      f.insertAdjacentHTML(
        "beforeend",
        '<button type="button" class="fa" aria-label="Foto anterior">' +
          S +
          '</button><button type="button" class="fp" aria-label="Próxima foto">' +
          S +
          "</button>",
      );
      var mv = function (e, s) {
        e.preventDefault();
        e.stopPropagation();
        var bs = f.querySelectorAll(".pts button"),
          i = 0;
        bs.forEach(function (x, k) {
          if (x.classList.contains("on")) i = k;
        });
        bs[(i + s + bs.length) % bs.length].click();
      };
      ["pointerdown", "mousedown"].forEach(function (ev) {
        f.querySelectorAll(".fa,.fp").forEach(function (x) {
          x.addEventListener(ev, function (e) {
            e.stopPropagation();
          });
        });
      });
      f.querySelector(".fa").addEventListener("click", function (e) {
        mv(e, -1);
      });
      f.querySelector(".fp").addEventListener("click", function (e) {
        mv(e, 1);
      });
    });
  }
  var n = 0,
    run = function () {
      trilhos();
      fotos();
      if (++n < 12) setTimeout(run, 700);
    };
  run();
  new MutationObserver(function () {
    trilhos();
    fotos();
  }).observe(document.body, { childList: true, subtree: true });
})();

/* Página do restaurante: o cardápio vem primeiro e a página abre no topo */
(function () {
  if (!document.documentElement.classList.contains("pg-rest")) return;
  var pd = document.getElementById("pedir"),
    vt = document.querySelector("#restaurante .volta-inicio");
  if (pd && vt && vt.parentNode) vt.parentNode.insertBefore(pd, vt.nextSibling);
  if (location.hash === "#pedir") {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
  }
  var topo = function () {
    window.scrollTo(0, 0);
  };
  topo();
  addEventListener("load", function () {
    setTimeout(topo, 0);
  });
})();

/* Restaurante e Piscina: o cartão do centro cresce enquanto desliza; a foto da piscina se abre ao rolar a página */
(function () {
  var R = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-st]").forEach(function (tr) {
    var cs = tr.querySelectorAll(".st-c"),
      dots = tr.parentNode.querySelector(".st-dots");
    if (dots)
      dots.innerHTML = Array.prototype.map
        .call(cs, function () {
          return "<i></i>";
        })
        .join("");
    var ds = dots ? dots.querySelectorAll("i") : [];
    /* rolagem lisa: sem efeito de escala a cada quadro; só marca o ponto do cartão do centro */
    /* fotos do trilho baixam todas juntas quando o trilho chega perto da tela, para não carregar no meio do deslizar */
    (function () {
      var feito = false,
        pre = function () {
          if (feito) return;
          feito = true;
          tr.querySelectorAll("img").forEach(function (im) {
            im.loading = "eager";
            im.decoding = "async";
            if (im.decode) im.decode().catch(function () {});
          });
        };
      if ("IntersectionObserver" in window) {
        var o = new IntersectionObserver(
          function (e) {
            if (e[0].isIntersecting) {
              pre();
              o.disconnect();
            }
          },
          { rootMargin: "600px 0px" },
        );
        o.observe(tr);
      } else pre();
    })();
    cs.forEach(function (el) {
      el.style.transform = "";
      el.style.opacity = "";
    });
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            var i = Array.prototype.indexOf.call(cs, e.target);
            ds.forEach(function (d, q) {
              d.classList.toggle("on", q === i);
            });
          }
        });
      },
      { root: tr, threshold: 0.6 },
    );
    cs.forEach(function (el) {
      io.observe(el);
    });
    if (cs[1] && innerWidth > 900)
      setTimeout(function () {
        tr.scrollLeft = 0;
      }, 60);
    ds.forEach(function (d, i) {
      d.style.cursor = "pointer";
      d.onclick = function () {
        var el = cs[i];
        tr.scrollTo({ left: el.offsetLeft - (tr.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
      };
    });
  });
  var pxs = document.querySelectorAll("[data-px]");
  if (!pxs.length) return;
  if (R) {
    pxs.forEach(function (px) {
      px.style.setProperty("--a", 1);
    });
    return;
  }
  var pp = false;
  function abre() {
    pp = false;
    var h = innerHeight;
    pxs.forEach(function (px) {
      var b = px.getBoundingClientRect(),
        a = (h - b.top) / (h * 0.85);
      a = Math.max(0, Math.min(1, a));
      px.style.setProperty("--a", a.toFixed(3));
    });
  }
  addEventListener(
    "scroll",
    function () {
      if (!pp) {
        pp = true;
        requestAnimationFrame(abre);
      }
    },
    { passive: true },
  );
  addEventListener("resize", abre);
  abre();
})();

/* vídeos: começam parados, com botão de play de vidro; tocar no vídeo pausa; saem da tela e pausam */
(function () {
  var vs = document.querySelectorAll(".vd video,.rest-vid video");
  if (!vs.length) return;
  var ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  vs.forEach(function (v) {
    v.removeAttribute("autoplay");
    v.preload = "metadata";
    var box = v.parentNode;
    box.classList.add("vplay");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "play-g";
    b.setAttribute("aria-label", window.mT ? mT("Assistir ao vídeo") : "Assistir ao vídeo");
    b.innerHTML = ic;
    box.appendChild(b);
    var toca = function () {
      if (!v.src && v.dataset.v) v.src = v.dataset.v;
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    };
    /* um toque só: responde já no toque (pointerup), sem esperar o clique, e ignora o clique repetido logo depois */
    var ult = 0,
      acao = function (e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        var t = Date.now();
        if (t - ult < 450) return;
        ult = t;
        if (v.paused) toca();
        else v.pause();
      };
    b.addEventListener("pointerup", acao);
    b.addEventListener("click", acao);
    box.addEventListener("pointerup", function (e) {
      if (e.target.closest(".play-g")) return;
      if (e.pointerType === "mouse" && e.button) return;
      acao();
    });
    v.addEventListener("playing", function () {
      box.classList.add("tocando");
      v.classList.add("tocou");
    });
    v.addEventListener("pause", function () {
      box.classList.remove("tocando");
    });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting && !e.target.paused) e.target.pause();
        });
      },
      { threshold: 0.1 },
    );
    vs.forEach(function (v) {
      io.observe(v);
    });
  }
  /* todos os vídeos começam sozinhos, sem som, quando aparecem na tela; o botão de play só aparece se o celular bloquear (modo economia) */
  var pausou = new WeakMap();
  vs.forEach(function (v) {
    v.parentNode.addEventListener("pointerup", function () {
      setTimeout(function () {
        pausou.set(v, v.paused);
      }, 60);
    });
  });
  if ("IntersectionObserver" in window) {
    var ioA = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting && v.paused && !pausou.get(v)) {
            v.muted = true;
            v.preload = "auto";
            var p = v.play();
            if (p && p.catch)
              p.catch(function () {
                v.parentNode.classList.add("bloq");
              });
          }
        });
      },
      { threshold: 0.45 },
    );
    vs.forEach(function (v) {
      ioA.observe(v);
    });
  }
})();

/* perguntas frequentes: as mesmas cadastradas na gestão (Dúvidas do site), só as principais */
(function () {
  var box = document.getElementById("pf-lista"),
    sec = document.getElementById("perguntas");
  if (!box) return;
  var L = window.mareLang || "pt",
    PRINC = ["check-in", "pet", "criança", "pagamento", "aeroporto", "internet"];
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function pega() {
    return fetch("/api/public?a=faq")
      .then(function (r) {
        if (!r.ok || (r.headers.get("content-type") || "").indexOf("json") < 0) throw 0;
        return r.json();
      })
      .catch(function () {
        return window.MareDemo && MareDemo.faq ? MareDemo.faq() : null;
      });
  }
  function mostra(d) {
    if (!d || !d.itens || !d.itens.length) return;
    var c = d.config || {},
      it = d.itens.slice();
    var nota = function (f) {
      var p = (f.pergunta || "").toLowerCase();
      for (var i = 0; i < PRINC.length; i++) if (p.indexOf(PRINC[i]) >= 0) return i;
      return 99;
    };
    it.sort(function (a, b) {
      return nota(a) - nota(b);
    });
    it = it
      .filter(function (f) {
        return nota(f) < 99;
      })
      .slice(0, 6);
    if (!it.length) return;
    box.innerHTML = it
      .map(function (f) {
        var tr = (f.traducoes || {})[L] || {},
          p = L !== "pt" && tr.p ? tr.p : f.pergunta,
          r = L !== "pt" && tr.r ? tr.r : f.resposta;
        r = String(r)
          .replace("{condicoes}", c.condicoes || "")
          .replace("{pets}", c.politica_pets || "")
          .replace("{checkin}", c.checkin_hora || "14h")
          .replace("{checkout}", c.checkout_hora || "12h")
          .replace(/Montar reserva/g, "Reservar");
        return "<details><summary data-sem-trad>" + esc(p) + "</summary><p data-sem-trad>" + esc(r) + "</p></details>";
      })
      .join("");
    var z = document.getElementById("pf-zap");
    if (z) {
      z.href = "https://wa.me/" + String(c.whatsapp || "5573998456129").replace(/\D/g, "");
      z.target = "_blank";
      z.rel = "noopener";
    }
    sec.hidden = false;
  }
  pega().then(mostra);
})();

/* vídeos: só mostram o vídeo depois do primeiro quadro tocando (no iPhone o vídeo pisca preto ao começar) */
(function () {
  document.querySelectorAll(".vd video,#fundo video").forEach(liga);
  new MutationObserver(function () {
    var v = document.querySelector("#fundo video");
    if (v && !v._lig) liga(v);
  }).observe(document.getElementById("fundo") || document.body, { childList: true });
  function liga(v) {
    if (v._lig) return;
    v._lig = 1;
    var mostra = function () {
      if (v.currentTime > 0.05 && !v.paused) v.classList.add("tocou");
    };
    v.addEventListener("timeupdate", mostra);
    v.addEventListener("playing", function () {
      setTimeout(mostra, 120);
    });
  }
})();

/* abertura: se o celular bloquear o vídeo (modo de pouca energia, Instagram), o mesmo vídeo entra como imagem animada, que o iPhone toca sempre e nunca mostra botão de play */
(function () {
  var v = document.querySelector("#fundo .vd-h video");
  if (!v) return;
  var feito = false;
  function troca() {
    if (feito || !v.paused || document.hidden) return;
    feito = true;
    var box = v.parentNode,
      im = new Image();
    im.alt = "";
    im.setAttribute("aria-hidden", "true");
    im.className = "vd-img";
    im.onload = function () {
      box.appendChild(im);
      requestAnimationFrame(function () {
        im.classList.add("ok");
        v.style.visibility = "hidden";
        try {
          v.pause();
        } catch (e) {}
        try {
          v.dispatchEvent(new Event("heroimg"));
        } catch (e) {}
      });
    };
    im.onerror = function () {
      feito = false;
    };
    im.src = v.currentSrc || v.src;
  }
  var p = v.play();
  if (p && p.catch)
    p.catch(function (e) {
      if (e && e.name === "NotAllowedError") setTimeout(troca, 150);
    });
})();

/* abertura: tira a capa só quando o vídeo já está andando; volta a capa quando ele pausa */
(function () {
  var v = document.querySelector("#fundo .vd-h video");
  if (!v) return;
  var box = v.parentNode;
  function ve() {
    if (!v.paused && v.currentTime > 0.04 && v.style.visibility !== "hidden" && !box.classList.contains("rodando"))
      box.classList.add("rodando");
  }
  v.addEventListener("timeupdate", ve);
  v.addEventListener("playing", function () {
    setTimeout(ve, 80);
  });
  v.addEventListener("pause", function () {
    if (!box.querySelector(".vd-img.ok")) box.classList.remove("rodando");
  });
  var mo = new MutationObserver(function () {
    var im = box.querySelector(".vd-img.ok");
    if (im) {
      mo.disconnect();
      if (!box.classList.contains("rodando")) box.classList.add("rodando");
    }
  });
  mo.observe(box, { childList: true });
  var chk = setInterval(function () {
    if (box.querySelector(".vd-img.ok")) {
      clearInterval(chk);
      if (!box.classList.contains("rodando")) box.classList.add("rodando");
    }
  }, 200);
  setTimeout(function () {
    clearInterval(chk);
  }, 15000);
})();

/* cardápio: a faixa verde do topo vai até o fim do título */
(function () {
  if (!document.documentElement.classList.contains("pg-rest")) return;
  var s = document.getElementById("restaurante");
  function mede() {
    var fx = document.querySelector(".cd-fixo"),
      nx = fx && fx.nextElementSibling;
    if (!nx || !s) return;
    var y = nx.getBoundingClientRect().top - s.getBoundingClientRect().top;
    s.style.setProperty("--faixa", Math.round(y) + "px");
  }
  mede();
  addEventListener("load", mede);
  addEventListener("resize", mede);
  setTimeout(mede, 800);
})();

/* mede quanto da faixa de ícones fica abaixo da abertura, para as duas caberem na tela */
(function () {
  var dq = document.getElementById("destaques"),
    ab = document.getElementById("inicio");
  if (!dq || !ab) return;
  function mede() {
    var m = parseFloat(getComputedStyle(dq).marginTop) || 0,
      v = Math.max(0, dq.offsetHeight + m) + 12;
    document.documentElement.style.setProperty("--dq-vis", v + "px");
    document.documentElement.style.setProperty("--dq-sob", Math.max(0, -m) + "px");
  }
  mede();
  addEventListener("resize", mede);
  addEventListener("load", mede);
  if (window.ResizeObserver) new ResizeObserver(mede).observe(dq);
})();

requestAnimationFrame(function () {
  requestAnimationFrame(function () {
    document.documentElement.classList.add("carregou");
  });
});
