(function () {
  "use strict";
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
  document.documentElement.lang = L === "pt" ? "pt-BR" : L;
  var T = {
    pt: {
      h1: "Check-in online",
      hp: "Adiante a sua ficha e chegue direto para descansar.",
      ola: "Olá, ",
      res: "Sua reserva",
      cheg: "Chegada",
      said: "Saída",
      sui: "Suíte",
      hos: "Hóspedes",
      ad: ["adulto", "adultos"],
      cr: ["criança", "crianças"],
      tit: "Titular da reserva",
      titS: "Precisa ser maior de idade e apresentar este documento na chegada.",
      nome: "Nome completo",
      doc: "Documento",
      num: "Número",
      nasc: "Data de nascimento",
      nac: "Nacionalidade",
      email: "E-mail",
      opc: "(opcional)",
      cid: "Cidade",
      uf: "Estado",
      pais: "País",
      aco: "Acompanhantes",
      acoS: "Quem vem com você: a lei pede a ficha de todos. Para menores de 18 anos, informe o vínculo.",
      acoN: "Acompanhante ",
      vin: "Vínculo (se tiver menos de 18 anos)",
      vins: [
        ["", "Maior de idade"],
        ["filho_titular", "Filho(a) do titular"],
        ["filho_hospede", "Filho(a) de outro acompanhante"],
        ["tutela", "Sob tutela do titular"],
        ["parente", "Outro parente (avô, tio…)"],
        ["sem", "Sem parentesco"],
      ],
      eca: "Criança ou adolescente que não está com pai, mãe ou responsável legal precisa de autorização escrita deles, com firma reconhecida em cartório (Estatuto da Criança e do Adolescente, art. 82). Traga o original na chegada.",
      certidao: "Certidão de nascimento",
      par: "Parentesco com o titular",
      parPh: "Ex.: filho(a), neto(a), sobrinho(a)",
      mais: "+ Incluir acompanhante",
      tira: "Remover",
      mot: "Motivo da viagem",
      tra: "Como você vem",
      mots: [
        ["Lazer/férias", "Lazer / férias"],
        ["Visita a parentes ou amigos", "Visita a parentes ou amigos"],
        ["Negócios", "Negócios"],
        ["Congresso/evento", "Congresso ou evento"],
        ["Saúde", "Saúde"],
        ["Estudos/cursos", "Estudos / cursos"],
        ["Compras", "Compras"],
        ["Religião", "Religião"],
      ],
      tras: [
        ["Carro", "Carro"],
        ["Ônibus", "Ônibus"],
        ["Avião", "Avião"],
        ["Moto", "Moto"],
        ["Barco", "Barco"],
        ["A pé", "A pé"],
        ["Bicicleta", "Bicicleta"],
        ["Trem", "Trem"],
      ],
      escolha: "Escolha",
      via: "Chegada",
      viaS: "Ajuda a recepção a se preparar para receber você.",
      hora: "Horário previsto de chegada",
      placa: "Placa do carro",
      carro: "Modelo e cor",
      carroPh: "Ex.: Gol prata",
      obs: "Algum pedido para a chegada?",
      obsPh: "Ex.: chegaremos com um bebê, precisamos de berço",
      aceite:
        'Li e concordo com a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>. Meus dados serão usados só para o registro de hospedagem e para esta estadia.',
      priv: "A ficha é exigida por lei para todo meio de hospedagem (Lei 11.771/2008). Seus dados ficam guardados com segurança e só a equipe da pousada tem acesso.",
      env: "Enviar ficha",
      envd: "Enviando…",
      ja: "Recebemos a sua ficha em {d}. Se precisar corrigir algo, é só alterar e enviar de novo.",
      ok: "Pronto! Ficha enviada",
      okS: "Na chegada, é só apresentar o documento do titular na recepção. Boa viagem!",
      zap: "Falar com a recepção",
      feito: "O check-in desta reserva já foi feito. Boa estadia!",
      inv: "Este link não é válido ou a reserva já terminou.",
      invS: "Fale com a recepção pelo WhatsApp que enviamos um novo link.",
      erro: "Não foi possível enviar agora. Tente de novo em instantes.",
      tipos: { cpf: "CPF", rg: "RG", passaporte: "Passaporte", outro: "Outro" },
      Brasil: "Brasil",
      Brasileira: "Brasileira",
      privL: "Política de Privacidade",
    },
    es: {
      h1: "Check-in online",
      hp: "Completa tu ficha antes y llega directo a descansar.",
      ola: "¡Hola, ",
      res: "Tu reserva",
      cheg: "Llegada",
      said: "Salida",
      sui: "Suite",
      hos: "Huéspedes",
      ad: ["adulto", "adultos"],
      cr: ["niño", "niños"],
      tit: "Titular de la reserva",
      titS: "Debe ser mayor de edad y presentar este documento al llegar.",
      nome: "Nombre completo",
      doc: "Documento",
      num: "Número",
      nasc: "Fecha de nacimiento",
      nac: "Nacionalidad",
      email: "E-mail",
      opc: "(opcional)",
      cid: "Ciudad",
      uf: "Provincia / estado",
      pais: "País",
      aco: "Acompañantes",
      acoS: "Quienes vienen contigo: la ley pide la ficha de todos. Para menores de 18 años, indica el vínculo.",
      acoN: "Acompañante ",
      vin: "Vínculo (si es menor de 18 años)",
      vins: [
        ["", "Mayor de edad"],
        ["filho_titular", "Hijo(a) del titular"],
        ["filho_hospede", "Hijo(a) de otro acompañante"],
        ["tutela", "Bajo tutela del titular"],
        ["parente", "Otro pariente (abuelo, tío…)"],
        ["sem", "Sin parentesco"],
      ],
      eca: "Un menor que no viaja con su padre, madre o tutor legal necesita una autorización escrita de ellos, con firma certificada (ley brasileña, ECA art. 82). Trae el original al llegar.",
      certidao: "Partida de nacimiento",
      par: "Parentesco con el titular",
      parPh: "Ej.: hijo(a), nieto(a), sobrino(a)",
      mais: "+ Agregar acompañante",
      tira: "Quitar",
      mot: "Motivo del viaje",
      tra: "Cómo llegas",
      mots: [
        ["Lazer/férias", "Ocio / vacaciones"],
        ["Visita a parentes ou amigos", "Visita a familiares o amigos"],
        ["Negócios", "Negocios"],
        ["Congresso/evento", "Congreso o evento"],
        ["Saúde", "Salud"],
        ["Estudos/cursos", "Estudios / cursos"],
        ["Compras", "Compras"],
        ["Religião", "Religión"],
      ],
      tras: [
        ["Carro", "Auto"],
        ["Ônibus", "Bus"],
        ["Avião", "Avión"],
        ["Moto", "Moto"],
        ["Barco", "Barco"],
        ["A pé", "A pie"],
        ["Bicicleta", "Bicicleta"],
        ["Trem", "Tren"],
      ],
      escolha: "Elige",
      via: "Llegada",
      viaS: "Ayuda a la recepción a prepararse para recibirte.",
      hora: "Hora prevista de llegada",
      placa: "Patente del auto",
      carro: "Modelo y color",
      carroPh: "Ej.: Gol gris",
      obs: "¿Algún pedido para la llegada?",
      obsPh: "Ej.: llegaremos con un bebé, necesitamos cuna",
      aceite:
        'Leí y acepto la <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidad</a>. Mis datos se usarán solo para el registro de hospedaje y para esta estadía.',
      priv: "La ley brasileña exige esta ficha a todo alojamiento (Ley 11.771/2008). Tus datos se guardan de forma segura y solo el equipo de la posada tiene acceso.",
      env: "Enviar ficha",
      envd: "Enviando…",
      ja: "Recibimos tu ficha el {d}. Si necesitas corregir algo, cámbialo y envíala de nuevo.",
      ok: "¡Listo! Ficha enviada",
      okS: "Al llegar, solo presenta el documento del titular en la recepción. ¡Buen viaje!",
      zap: "Hablar con la recepción",
      feito: "El check-in de esta reserva ya fue hecho. ¡Buena estadía!",
      inv: "Este enlace no es válido o la reserva ya terminó.",
      invS: "Escríbele a la recepción por WhatsApp y te enviamos un enlace nuevo.",
      erro: "No fue posible enviar ahora. Intenta de nuevo en un momento.",
      tipos: { cpf: "CPF (Brasil)", rg: "DNI / cédula", passaporte: "Pasaporte", outro: "Otro" },
      Brasil: "",
      Brasileira: "",
      privL: "Política de Privacidad",
    },
    en: {
      h1: "Online check-in",
      hp: "Fill in your registration ahead and arrive ready to relax.",
      ola: "Hi, ",
      res: "Your booking",
      cheg: "Arrival",
      said: "Departure",
      sui: "Suite",
      hos: "Guests",
      ad: ["adult", "adults"],
      cr: ["child", "children"],
      tit: "Main guest",
      titS: "Must be an adult and show this document on arrival.",
      nome: "Full name",
      doc: "Document",
      num: "Number",
      nasc: "Date of birth",
      nac: "Nationality",
      email: "E-mail",
      opc: "(optional)",
      cid: "City",
      uf: "State / region",
      pais: "Country",
      aco: "Companions",
      acoS: "Who is coming with you: the law requires a record for everyone. For anyone under 18, tell us the relationship.",
      acoN: "Companion ",
      vin: "Relationship (if under 18)",
      vins: [
        ["", "Adult"],
        ["filho_titular", "Child of the main guest"],
        ["filho_hospede", "Child of another companion"],
        ["tutela", "Under the main guest's legal guardianship"],
        ["parente", "Other relative (grandparent, uncle…)"],
        ["sem", "Not related"],
      ],
      eca: "A minor who is not travelling with a parent or legal guardian needs their written authorisation with a notarised signature (Brazilian law, ECA art. 82). Please bring the original on arrival.",
      certidao: "Birth certificate",
      par: "Relationship to the main guest",
      parPh: "E.g. son, daughter, grandchild",
      mais: "+ Add companion",
      tira: "Remove",
      mot: "Reason for the trip",
      tra: "How you are travelling",
      mots: [
        ["Lazer/férias", "Leisure / holiday"],
        ["Visita a parentes ou amigos", "Visiting family or friends"],
        ["Negócios", "Business"],
        ["Congresso/evento", "Conference or event"],
        ["Saúde", "Health"],
        ["Estudos/cursos", "Studies / courses"],
        ["Compras", "Shopping"],
        ["Religião", "Religion"],
      ],
      tras: [
        ["Carro", "Car"],
        ["Ônibus", "Bus"],
        ["Avião", "Plane"],
        ["Moto", "Motorbike"],
        ["Barco", "Boat"],
        ["A pé", "On foot"],
        ["Bicicleta", "Bicycle"],
        ["Trem", "Train"],
      ],
      escolha: "Choose",
      via: "Arrival",
      viaS: "Helps the front desk get ready to welcome you.",
      hora: "Expected arrival time",
      placa: "Car plate",
      carro: "Make and colour",
      carroPh: "E.g. silver Gol",
      obs: "Any request for your arrival?",
      obsPh: "E.g. we're bringing a baby and need a cot",
      aceite:
        'I have read and agree to the <a href="/privacidade" target="_blank" rel="noopener">Privacy Policy</a>. My data will only be used for the guest register and this stay.',
      priv: "Brazilian law requires this registration at every lodging (Law 11.771/2008). Your data is stored securely and only the inn's staff can see it.",
      env: "Send registration",
      envd: "Sending…",
      ja: "We received your registration on {d}. If anything needs fixing, just change it and send again.",
      ok: "Done! Registration sent",
      okS: "On arrival, just show the main guest's document at the front desk. Have a good trip!",
      zap: "Talk to the front desk",
      feito: "Check-in for this booking has already been done. Enjoy your stay!",
      inv: "This link isn't valid or the booking has ended.",
      invS: "Message the front desk on WhatsApp and we'll send you a new link.",
      erro: "We couldn't send it right now. Please try again in a moment.",
      tipos: { cpf: "CPF (Brazil)", rg: "ID card", passaporte: "Passport", outro: "Other" },
      Brasil: "",
      Brasileira: "",
      privL: "Privacy Policy",
    },
  }[L];
  /* gênero e profissão: a ficha do governo (FNRH) pede */
  Object.assign(
    T,
    {
      pt: {
        gen: "Gênero",
        gens: [
          ["", "Prefiro não informar"],
          ["feminino", "Feminino"],
          ["masculino", "Masculino"],
          ["outro", "Outro"],
        ],
        prof: "Profissão",
        ali: "Alimentação",
        aliS: "Para o café da manhã e o restaurante prepararem tudo com segurança.",
        aliQ: "Alguém na reserva tem alergia ou restrição alimentar?",
        nao: "Não",
        sim: "Sim",
        aliOps: [
          "Sem glúten",
          "Sem lactose",
          "Vegetariano",
          "Vegano",
          "Diabetes",
          "Alergia a frutos do mar",
          "Alergia a amendoim ou castanhas",
          "Bebê / papinha",
        ],
        aliT: "Conte quais e de quem",
        aliPh: "Ex.: Ana é celíaca; Pedro tem alergia a camarão",
      },
      es: {
        gen: "Género",
        gens: [
          ["", "Prefiero no informar"],
          ["feminino", "Femenino"],
          ["masculino", "Masculino"],
          ["outro", "Otro"],
        ],
        prof: "Profesión",
        ali: "Alimentación",
        aliS: "Para que el desayuno y el restaurante preparen todo con seguridad.",
        aliQ: "¿Alguien en la reserva tiene alergia o restricción alimentaria?",
        nao: "No",
        sim: "Sí",
        aliOps: [
          "Sin gluten",
          "Sin lactosa",
          "Vegetariano",
          "Vegano",
          "Diabetes",
          "Alergia a mariscos",
          "Alergia a maní o frutos secos",
          "Bebé / papilla",
        ],
        aliT: "Cuéntanos cuáles y de quién",
        aliPh: "Ej.: Ana es celíaca; Pedro es alérgico al camarón",
      },
      en: {
        gen: "Gender",
        gens: [
          ["", "Prefer not to say"],
          ["feminino", "Female"],
          ["masculino", "Male"],
          ["outro", "Other"],
        ],
        prof: "Occupation",
        ali: "Food",
        aliS: "So breakfast and the restaurant can prepare everything safely.",
        aliQ: "Does anyone in the booking have a food allergy or dietary restriction?",
        nao: "No",
        sim: "Yes",
        aliOps: ["Gluten-free", "Lactose-free", "Vegetarian", "Vegan", "Diabetes", "Seafood allergy", "Peanut or nut allergy", "Baby food"],
        aliT: "Tell us which and who",
        aliPh: "E.g.: Ana is celiac; Pedro is allergic to shrimp",
      },
    }[L],
  );
  /* endereço, raça/cor e deficiência: a FNRH Digital pede */
  Object.assign(
    T,
    {
      pt: {
        tel: "Celular com DDD",
        endT: "Onde você mora",
        cep: "CEP",
        cepS: "Digite o CEP e o endereço se preenche sozinho.",
        rua: "Rua / avenida",
        num: "Número",
        compl: "Complemento",
        bairro: "Bairro",
        raca: "Raça/cor",
        defic: "Pessoa com deficiência?",
        deft: "Tipo de deficiência",
        sel: "Selecione",
        racas: [
          ["amarela", "Amarela"],
          ["branca", "Branca"],
          ["indigena", "Indígena"],
          ["parda", "Parda"],
          ["preta", "Preta"],
          ["nao_informar", "Prefiro não informar"],
        ],
        defics: [
          ["nao", "Não"],
          ["sim", "Sim"],
          ["nao_informar", "Prefiro não informar"],
        ],
        defts: [
          ["fisica", "Física"],
          ["auditiva", "Auditiva/surdez"],
          ["visual", "Visual"],
          ["intelectual", "Intelectual"],
          ["multipla", "Múltipla"],
        ],
        gov: "Gênero, raça/cor e deficiência são pedidos pela Ficha Nacional de Registro de Hóspedes do Ministério do Turismo. Você pode escolher “Prefiro não informar”.",
        faltaCep: "Informe o CEP de onde você mora.",
        faltaSel: "Escolha uma opção em raça/cor e deficiência.",
      },
      es: {
        tel: "Celular con código de área",
        endT: "Dónde vives",
        cep: "Código postal (CEP)",
        cepS: "Si vives en Brasil, escribe el CEP y la dirección se completa sola.",
        rua: "Calle / avenida",
        num: "Número",
        compl: "Complemento",
        bairro: "Barrio",
        raca: "Raza/color",
        defic: "¿Persona con discapacidad?",
        deft: "Tipo de discapacidad",
        sel: "Selecciona",
        racas: [
          ["amarela", "Amarilla"],
          ["branca", "Blanca"],
          ["indigena", "Indígena"],
          ["parda", "Parda"],
          ["preta", "Negra"],
          ["nao_informar", "Prefiero no informar"],
        ],
        defics: [
          ["nao", "No"],
          ["sim", "Sí"],
          ["nao_informar", "Prefiero no informar"],
        ],
        defts: [
          ["fisica", "Física"],
          ["auditiva", "Auditiva"],
          ["visual", "Visual"],
          ["intelectual", "Intelectual"],
          ["multipla", "Múltiple"],
        ],
        gov: "Género, raza/color y discapacidad los pide la Ficha Nacional de Registro de Huéspedes de Brasil. Puedes elegir “Prefiero no informar”.",
        faltaCep: "Escribe el CEP de donde vives.",
        faltaSel: "Elige una opción en raza/color y discapacidad.",
      },
      en: {
        tel: "Mobile with area code",
        endT: "Where you live",
        cep: "Postal code (CEP)",
        cepS: "If you live in Brazil, type the CEP and the address fills in by itself.",
        rua: "Street",
        num: "Number",
        compl: "Apt / unit",
        bairro: "Neighbourhood",
        raca: "Race/colour",
        defic: "Person with a disability?",
        deft: "Type of disability",
        sel: "Select",
        racas: [
          ["amarela", "Asian"],
          ["branca", "White"],
          ["indigena", "Indigenous"],
          ["parda", "Mixed race"],
          ["preta", "Black"],
          ["nao_informar", "Prefer not to say"],
        ],
        defics: [
          ["nao", "No"],
          ["sim", "Yes"],
          ["nao_informar", "Prefer not to say"],
        ],
        defts: [
          ["fisica", "Physical"],
          ["auditiva", "Hearing"],
          ["visual", "Visual"],
          ["intelectual", "Intellectual"],
          ["multipla", "Multiple"],
        ],
        gov: "Gender, race/colour and disability are required by Brazil's national guest registration form. You can choose “Prefer not to say”.",
        faltaCep: "Please enter the postal code (CEP) where you live.",
        faltaSel: "Choose an option for race/colour and disability.",
      },
    }[L],
  );
  function selK(k, ops, v, req) {
    return (
      '<select data-k="' +
      k +
      '"' +
      (req ? " required" : "") +
      '><option value="">' +
      esc(T.sel) +
      "</option>" +
      ops
        .map(function (o) {
          return '<option value="' + o[0] + '"' + ((v || "") === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        })
        .join("") +
      "</select>"
    );
  }
  function genSel(p) {
    return (
      '<label class="f">' +
      esc(T.gen) +
      '<select data-k="sexo">' +
      T.gens
        .map(function (o) {
          return '<option value="' + o[0] + '"' + ((p.sexo || "") === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        })
        .join("") +
      "</select></label>"
    );
  }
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
  var dia = function (s) {
    s = String(s || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return "";
    return new Date(s + "T12:00:00Z").toLocaleDateString(L === "pt" ? "pt-BR" : L === "es" ? "es-ES" : "en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  };
  $("#h1").textContent = T.h1;
  $("#hp").textContent = T.hp;
  $("#ft-p").textContent = T.privL;
  document.title = T.h1 + " · Pousada Maré";
  $$(".lang button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.l === L);
    b.onclick = function () {
      try {
        localStorage.mareLang = b.dataset.l;
      } catch (e) {}
      var u = new URL(location.href);
      u.searchParams.set("lang", b.dataset.l);
      location.replace(u.toString());
    };
  });

  var TK = new URLSearchParams(location.search).get("t") || "",
    MODO = "api",
    D = null;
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
  function busca() {
    return fetch("/api/public?a=ficha&t=" + encodeURIComponent(TK))
      .then(function (r) {
        if ((r.headers.get("content-type") || "").indexOf("json") < 0) throw { demo: 1 };
        return r.json().then(function (j) {
          if (!r.ok) throw { status: r.status, j: j };
          return j;
        });
      })
      .catch(function (e) {
        if (e && e.status) throw e;
        return demo().then(function () {
          if (window.MareDemo && MareDemo.ficha) {
            MODO = "demo";
            return MareDemo.ficha(TK);
          }
          throw { status: 404 };
        });
      });
  }
  function envia(f) {
    if (MODO === "demo")
      return new Promise(function (ok, no) {
        try {
          ok(MareDemo.fichaSalvar(TK, f));
        } catch (e) {
          no({ j: { erro: e.message } });
        }
      });
    return fetch("/api/public?a=ficha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: TK, ficha: f }),
    }).then(function (r) {
      return r
        .json()
        .catch(function () {
          return {};
        })
        .then(function (j) {
          if (!r.ok) throw { status: r.status, j: j };
          return j;
        });
    });
  }
  var cfg = function (k, d) {
    var v = D && D.config && D.config[k];
    if (Array.isArray(v)) v = v[0];
    return v == null || v === "" ? d : v;
  };
  var zap = function (m) {
    return "https://wa.me/" + String(cfg("whatsapp", "5573998456129")).replace(/\D/g, "") + "?text=" + encodeURIComponent(m);
  };

  function docSel(p, i) {
    return (
      '<div class="doc"><select data-k="doc_tipo" aria-label="' +
      esc(T.doc) +
      '">' +
      (i < 0 ? ["cpf", "rg", "passaporte", "outro"] : ["cpf", "rg", "passaporte", "certidao", "outro"])
        .map(function (t) {
          return (
            '<option value="' +
            t +
            '"' +
            ((p.doc_tipo || (L === "pt" ? "cpf" : "passaporte")) === t ? " selected" : "") +
            ">" +
            esc(t === "certidao" ? T.certidao : T.tipos[t]) +
            "</option>"
          );
        })
        .join("") +
      '</select><input data-k="doc" required maxlength="30" autocomplete="off" value="' +
      esc(p.doc || "") +
      '" aria-label="' +
      esc(T.num) +
      '" placeholder="' +
      esc(T.num) +
      '"></div>'
    );
  }
  function pessoaHtml(p, i) {
    p = p || {};
    return (
      '<div class="pessoa" data-p="' +
      i +
      '"><h3>' +
      esc(T.acoN + (i + 1)) +
      '<button type="button" data-tira>' +
      esc(T.tira) +
      '</button></h3><div class="grid">' +
      '<label class="f full">' +
      esc(T.nome) +
      '<input data-k="nome" maxlength="120" autocomplete="off" value="' +
      esc(p.nome || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.doc) +
      docSel(p, i) +
      '</label><label class="f">' +
      esc(T.nasc) +
      '<input data-k="nascimento" type="date" max="' +
      new Date().toISOString().slice(0, 10) +
      '" value="' +
      esc(p.nascimento || "") +
      '"></label>' +
      genSel(p) +
      '<label class="f">' +
      esc(T.vin) +
      '<select data-k="vinculo">' +
      T.vins
        .map(function (o) {
          return '<option value="' + o[0] + '"' + ((p.vinculo || "") === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        })
        .join("") +
      '</select></label><p class="eca"' +
      (p.vinculo === "parente" || p.vinculo === "sem" ? "" : " hidden") +
      ">" +
      esc(T.eca) +
      "</p></div></div>"
    );
  }
  function desenha() {
    var f = D.ficha || {},
      t = f.titular || {},
      n = D.adultos + D.criancas,
      ac = (f.acompanhantes && f.acompanhantes.length ? f.acompanhantes : []).slice();
    while (ac.length < Math.max(0, n - 1)) ac.push({});
    var pl = function (x, a) {
      return x + " " + (x === 1 ? a[0] : a[1]);
    };
    var h =
      '<div class="card"><h2><small>' +
      esc(T.res) +
      " #" +
      esc(D.codigo) +
      "</small>" +
      esc(T.ola) +
      esc(String(D.nome || "").split(" ")[0]) +
      (L === "es" ? "!" : "!") +
      '</h2><div class="res" style="margin-top:14px"><div><small>' +
      esc(T.cheg) +
      "</small><b>" +
      esc(dia(D.checkin)) +
      "</b></div><div><small>" +
      esc(T.said) +
      "</small><b>" +
      esc(dia(D.checkout)) +
      "</b></div><div><small>" +
      esc(T.sui) +
      "</small><b>" +
      esc((D.suites || []).join(", ") || "–") +
      "</b></div><div><small>" +
      esc(T.hos) +
      "</small><b>" +
      esc(pl(D.adultos, T.ad) + (D.criancas ? " + " + pl(D.criancas, T.cr) : "")) +
      "</b></div></div></div>";
    if (D.fechada) {
      $("#app").innerHTML = h + '<div class="card"><div class="aviso ok" style="margin:0">' + esc(T.feito) + "</div></div>";
      return;
    }
    h +=
      '<form id="fm" novalidate><div id="msg"></div>' +
      (D.ficha_em
        ? '<div class="aviso info">' +
          esc(
            T.ja.replace(
              "{d}",
              new Date(D.ficha_em).toLocaleString(L === "pt" ? "pt-BR" : L, {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              }),
            ),
          ) +
          "</div>"
        : "") +
      '<div class="card" id="tit"><h2>' +
      esc(T.tit) +
      '</h2><p class="sub">' +
      esc(T.titS) +
      '</p><div class="grid">' +
      '<label class="f full">' +
      esc(T.nome) +
      '<input data-k="nome" required maxlength="120" autocomplete="name" value="' +
      esc(t.nome || D.nome || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.doc) +
      docSel(t, -1) +
      '</label><label class="f">' +
      esc(T.nasc) +
      '<input data-k="nascimento" type="date" required max="' +
      new Date().toISOString().slice(0, 10) +
      '" autocomplete="bday" value="' +
      esc(t.nascimento || "") +
      '"></label>' +
      genSel(t) +
      '<label class="f">' +
      esc(T.prof) +
      " <em>" +
      esc(T.opc) +
      '</em><input data-k="profissao" maxlength="60" autocomplete="organization-title" value="' +
      esc(t.profissao || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.nac) +
      '<input data-k="nacionalidade" maxlength="40" value="' +
      esc(t.nacionalidade || T.Brasileira) +
      '"></label><label class="f">' +
      esc(T.email) +
      " <em>" +
      esc(T.opc) +
      '</em><input data-k="email" type="email" maxlength="120" autocomplete="email" value="' +
      esc(t.email || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.tel) +
      '<input data-k="telefone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" value="' +
      esc(t.telefone || D.telefone || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.raca) +
      selK("raca", T.racas, t.raca, true) +
      '</label><label class="f">' +
      esc(T.defic) +
      selK("defic", T.defics, t.defic, true) +
      '</label><label class="f" id="deft"' +
      (t.defic === "sim" ? "" : " hidden") +
      ">" +
      esc(T.deft) +
      selK("defic_tipo", T.defts, t.defic_tipo, false) +
      '</label><p class="gov full">' +
      esc(T.gov) +
      "</p>" +
      '<h3 class="full sec-t">' +
      esc(T.endT) +
      "</h3>" +
      '<label class="f full">' +
      esc(T.pais) +
      '<input data-k="pais" id="f-pais" maxlength="40" autocomplete="country-name" value="' +
      esc(t.pais || T.Brasil) +
      '"></label>' +
      '<label class="f cep-f">' +
      esc(T.cep) +
      '<input data-k="cep" id="f-cep" inputmode="numeric" maxlength="9" autocomplete="postal-code" placeholder="00000-000" value="' +
      esc(t.cep ? String(t.cep).replace(/^(\d{5})(\d{3})$/, "$1-$2") : "") +
      '"><small class="dica">' +
      esc(T.cepS) +
      "</small></label>" +
      '<input type="hidden" data-k="ibge" id="f-ibge" value="' +
      esc(t.ibge || "") +
      '">' +
      '<label class="f full">' +
      esc(T.rua) +
      '<input data-k="rua" id="f-rua" maxlength="100" autocomplete="address-line1" value="' +
      esc(t.rua || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.num) +
      '<input data-k="numero" id="f-num" maxlength="12" value="' +
      esc(t.numero || "") +
      '"></label><label class="f">' +
      esc(T.compl) +
      " <em>" +
      esc(T.opc) +
      '</em><input data-k="compl" maxlength="40" autocomplete="address-line2" value="' +
      esc(t.compl || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.bairro) +
      '<input data-k="bairro" id="f-bai" maxlength="60" value="' +
      esc(t.bairro || "") +
      '"></label>' +
      '<label class="f">' +
      esc(T.cid) +
      '<input data-k="cidade" id="f-cid" maxlength="60" autocomplete="address-level2" value="' +
      esc(t.cidade || "") +
      '"></label><label class="f">' +
      esc(T.uf) +
      '<input data-k="uf" id="f-uf" maxlength="30" autocomplete="address-level1" value="' +
      esc(t.uf || "") +
      '"></label></div></div>' +
      '<div class="card" id="acs"' +
      (n < 2 && !ac.length ? " hidden" : "") +
      "><h2>" +
      esc(T.aco) +
      '</h2><p class="sub" style="margin:0">' +
      esc(T.acoS) +
      '</p><div id="acl">' +
      ac.map(pessoaHtml).join("") +
      '</div><button type="button" class="btn linha sm" id="mais" style="margin-top:16px">' +
      esc(T.mais) +
      "</button></div>" +
      '<div class="card"><h2>' +
      esc(T.via) +
      '</h2><p class="sub">' +
      esc(T.viaS) +
      '</p><div class="grid">' +
      '<label class="f">' +
      esc(T.mot) +
      '<select id="f-mo" required><option value="">' +
      esc(T.escolha) +
      "</option>" +
      T.mots
        .map(function (o) {
          return '<option value="' + o[0] + '"' + (f.motivo === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        })
        .join("") +
      '</select></label><label class="f">' +
      esc(T.tra) +
      '<select id="f-tr" required><option value="">' +
      esc(T.escolha) +
      "</option>" +
      T.tras
        .map(function (o) {
          return '<option value="' + o[0] + '"' + (f.transporte === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        })
        .join("") +
      "</select></label>" +
      '<label class="f">' +
      esc(T.hora) +
      '<input id="f-h" type="time" value="' +
      esc(f.chegada_hora || "") +
      '"></label><label class="f">' +
      esc(T.placa) +
      " <em>" +
      esc(T.opc) +
      '</em><input id="f-pl" maxlength="8" autocapitalize="characters" placeholder="ABC1D23" value="' +
      esc(f.placa || "") +
      '"></label>' +
      '<label class="f full">' +
      esc(T.carro) +
      " <em>" +
      esc(T.opc) +
      '</em><input id="f-c" maxlength="40" placeholder="' +
      esc(T.carroPh) +
      '" value="' +
      esc(f.carro || "") +
      '"></label>' +
      '<label class="f full">' +
      esc(T.obs) +
      " <em>" +
      esc(T.opc) +
      '</em><textarea id="f-o" rows="2" maxlength="400" placeholder="' +
      esc(T.obsPh) +
      '">' +
      esc(f.obs || "") +
      "</textarea></label></div></div>" +
      '<div class="card" id="ali"><h2>' +
      esc(T.ali) +
      '</h2><p class="sub">' +
      esc(T.aliS) +
      '</p><p class="aliq">' +
      esc(T.aliQ) +
      '</p><div class="sn" role="radiogroup"><label><input type="radio" name="rt" value="nao"' +
      (f.aceite_em && !f.restricoes ? " checked" : "") +
      "><span>" +
      esc(T.nao) +
      '</span></label><label><input type="radio" name="rt" value="sim"' +
      (f.restricoes ? " checked" : "") +
      "><span>" +
      esc(T.sim) +
      "</span></label></div>" +
      '<div id="ali-d"' +
      (f.restricoes ? "" : " hidden") +
      '><div class="chs">' +
      T.aliOps
        .map(function (o) {
          return '<button type="button" data-ch="' + esc(o) + '">' + esc(o) + "</button>";
        })
        .join("") +
      '</div><label class="f full">' +
      esc(T.aliT) +
      '<textarea id="f-r" rows="2" maxlength="300" placeholder="' +
      esc(T.aliPh) +
      '">' +
      esc(f.restricoes || "") +
      "</textarea></label></div></div>" +
      '<div class="card"><label class="aceite"><input type="checkbox" id="f-a"><span>' +
      T.aceite +
      '</span></label><p class="priv">' +
      esc(T.priv) +
      '</p><button class="btn" id="env" style="width:100%;margin-top:16px">' +
      esc(T.env) +
      "</button></div></form>";
    $("#app").innerHTML = h;
    var renum = function () {
      $$("#acl .pessoa").forEach(function (p, i) {
        p.dataset.p = i;
        $("h3", p).firstChild.nodeValue = T.acoN + (i + 1);
      });
    };
    $("#mais").onclick = function () {
      if ($$("#acl .pessoa").length >= 12) return;
      $("#acl").insertAdjacentHTML("beforeend", pessoaHtml({}, $$("#acl .pessoa").length));
      renum();
    };
    $("#acl").onclick = function (e) {
      var b = e.target.closest("[data-tira]");
      if (b) {
        b.closest(".pessoa").remove();
        renum();
      }
    };
    $("#acl").onchange = function (e) {
      if (e.target.dataset.k === "vinculo") {
        var n = $(".eca", e.target.closest(".pessoa"));
        n.hidden = !(e.target.value === "parente" || e.target.value === "sem");
      }
    };
    $$("input[name=rt]").forEach(function (x) {
      x.onchange = function () {
        $("#ali-d").hidden = x.value !== "sim";
        $("#ali").classList.remove("falta");
        if (x.value === "sim") $("#f-r").focus();
      };
    });
    $$("[data-ch]").forEach(function (b) {
      b.onclick = function () {
        var t = $("#f-r"),
          v = b.dataset.ch,
          cur = t.value.trim();
        if (cur.indexOf(v) >= 0) return;
        t.value = cur ? cur.replace(/[;,.\s]+$/, "") + "; " + v : v;
        b.classList.add("on");
      };
    });
    var brasil = function () {
      return /^bra[sz]il/i.test(($("#f-pais").value || "").trim());
    };
    var cepVis = function () {
      $("#f-cep").closest("label").hidden = !brasil();
    };
    $("#f-pais").oninput = cepVis;
    cepVis();
    $("[data-k=defic]", $("#tit")).onchange = function () {
      $("#deft").hidden = this.value !== "sim";
    };
    $("#f-cep").oninput = function () {
      var d = this.value.replace(/\D/g, "").slice(0, 8);
      this.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
      if (d.length !== 8) return;
      fetch("https://viacep.com.br/ws/" + d + "/json/")
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          if (!j || j.erro) return;
          if (j.logradouro) $("#f-rua").value = j.logradouro;
          if (j.bairro) $("#f-bai").value = j.bairro;
          if (j.localidade) $("#f-cid").value = j.localidade;
          if (j.uf) $("#f-uf").value = j.uf;
          $("#f-ibge").value = j.ibge || "";
          $("#f-num").focus();
        })
        .catch(function () {});
    };
    $("#fm").onsubmit = function (e) {
      e.preventDefault();
      if (brasil() && $("#f-cep").value.replace(/\D/g, "").length !== 8) {
        $("#msg").innerHTML = '<div class="aviso err">' + esc(T.faltaCep) + "</div>";
        $("#f-cep").focus();
        $("#f-cep").scrollIntoView({ block: "center" });
        return;
      }
      if (!$("[data-k=raca]", $("#tit")).value || !$("[data-k=defic]", $("#tit")).value) {
        $("#msg").innerHTML = '<div class="aviso err">' + esc(T.faltaSel) + "</div>";
        $("[data-k=raca]", $("#tit")).focus();
        return;
      }
      var le = function (box) {
        var o = {};
        $$("[data-k]", box).forEach(function (i) {
          o[i.dataset.k] = i.value.trim();
        });
        return o;
      };
      var ficha = {
        titular: le($("#tit")),
        acompanhantes: $$("#acl .pessoa")
          .map(le)
          .filter(function (p) {
            return p.nome;
          }),
        chegada_hora: $("#f-h").value,
        motivo: $("#f-mo").value,
        transporte: $("#f-tr").value,
        placa: $("#f-pl").value,
        carro: $("#f-c").value.trim(),
        obs: $("#f-o").value.trim(),
        aceite: $("#f-a").checked,
        restricoes_tem: (document.querySelector("input[name=rt]:checked") || {}).value || "",
        restricoes: $("#f-r").value.trim(),
      };
      var b = $("#env");
      b.disabled = true;
      b.textContent = T.envd;
      envia(ficha)
        .then(function () {
          $("#app").innerHTML =
            '<div class="card fim"><div class="ic"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>' +
            esc(T.ok) +
            '</h2><p class="sub">' +
            esc(T.okS) +
            '</p><a class="btn zap" target="_blank" rel="noopener" href="' +
            esc(
              zap(
                (L === "pt"
                  ? "Olá! Acabei de enviar a ficha do check-in online da reserva #"
                  : L === "es"
                    ? "¡Hola! Acabo de enviar la ficha de check-in online de la reserva #"
                    : "Hi! I just sent the online check-in for booking #") +
                  D.codigo +
                  ".",
              ),
            ) +
            '">' +
            esc(T.zap) +
            "</a></div>";
          scrollTo(0, 0);
        })
        .catch(function (x) {
          b.disabled = false;
          b.textContent = T.env;
          $("#msg").innerHTML = '<div class="aviso err">' + esc((x && x.j && x.j.erro) || T.erro) + "</div>";
          $("#msg").scrollIntoView({ behavior: "smooth", block: "center" });
        });
    };
  }
  if (!TK) {
    $("#app").innerHTML = '<div class="card"><h2>' + esc(T.inv) + '</h2><p class="sub" style="margin:0">' + esc(T.invS) + "</p></div>";
  } else
    busca()
      .then(function (d) {
        D = d;
        desenha();
      })
      .catch(function () {
        $("#app").innerHTML =
          '<div class="card"><h2>' +
          esc(T.inv) +
          '</h2><p class="sub" style="margin:0 0 16px">' +
          esc(T.invS) +
          '</p><a class="btn zap" href="' +
          esc(
            zap(
              L === "pt"
                ? "Olá! O link do check-in online não abriu. Pode me enviar de novo?"
                : "Hi! The online check-in link didn't open. Could you send it again?",
            ),
          ) +
          '" target="_blank" rel="noopener">' +
          esc(T.zap) +
          "</a></div>";
      });
})();
