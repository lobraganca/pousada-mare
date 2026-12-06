/* Pousada Maré: tradução do site (português, espanhol, inglês).
   Como funciona: o site é escrito em português; este arquivo troca os textos na tela
   pelo idioma escolhido. Para traduzir um texto novo, acrescente uma linha em D:
   "Texto em português": ["Texto en español", "Text in English"]                    */
(function () {
  "use strict";
  var LS = ["pt", "es", "en"];
  var L = (function () {
    try { var q = new URLSearchParams(location.search).get("lang"); if (q && LS.indexOf(q) >= 0) { localStorage.mareLang = q; return q; } } catch (e) {}
    try { var s = localStorage.mareLang; if (s && LS.indexOf(s) >= 0) return s; } catch (e) {}
    var n = String(navigator.language || "pt").toLowerCase();
    return n.indexOf("pt") === 0 ? "pt" : n.indexOf("es") === 0 ? "es" : "en";
  })();
  var I = L === "es" ? 0 : 1;
  var LOC = { pt: "pt-BR", es: "es-ES", en: "en-US" }[L];
  window.mareLang = L;
  document.documentElement.lang = LOC === "pt-BR" ? "pt-BR" : L;

  /* datas no idioma escolhido */
  if (L !== "pt") {
    var tl = Date.prototype.toLocaleDateString, ts = Date.prototype.toLocaleString;
    Date.prototype.toLocaleDateString = function (l, o) { return tl.call(this, /^pt/i.test(l || "") ? LOC : l, o); };
    Date.prototype.toLocaleString = function (l, o) { return ts.call(this, /^pt/i.test(l || "") && !(o && o.style) ? LOC : l, o); };
  }

  var D = {

    /* redesenho: um dia, piscina, acessibilidade, reserva de mesa */
    "Cadeiras ao sol": ["Reposeras al sol", "Sun loungers"],
    "Jardim e sombra": ["Jardín y sombra", "Garden and shade"],
    "No meio do jardim, entre amendoeiras, com a praia a poucos passos.": ["En medio del jardín, entre almendros, con la playa a pocos pasos.", "In the middle of the garden, among almond trees, a few steps from the beach."],
    "Voltar ao site": ["Volver al sitio", "Back to site"],
    "‹ Voltar para o site da pousada": ["‹ Volver al sitio de la posada", "‹ Back to the inn's website"],
    "Um caminho pensado para circular com autonomia": ["Un camino pensado para moverse con autonomía", "A path designed for getting around on your own"],
    "a maré está baixando…": ["la marea está bajando…", "the tide is going out…"],
    "Ver o cardápio e pedir": ["Ver el menú y pedir", "See the menu and order"],
    "‹ Voltar para a pousada": ["‹ Volver a la posada", "‹ Back to the inn"],
    "De onde você sai?": ["¿Desde dónde sales?", "Where are you coming from?"],
    "Aeroporto de Porto Seguro": ["Aeropuerto de Porto Seguro", "Porto Seguro Airport"],
    "Aeroporto de Teixeira de Freitas": ["Aeropuerto de Teixeira de Freitas", "Teixeira de Freitas Airport"],
    "até a pousada": ["hasta la posada", "to the inn"],
    "de carro": ["en auto", "by car"],
    "Traçar rota no Google Maps": ["Trazar ruta en Google Maps", "Get directions on Google Maps"],
    "Abrir no Waze": ["Abrir en Waze", "Open in Waze"],
    "Ver o caminho de novo": ["Ver el camino de nuevo", "Replay the route"],
    "Estrada de terra": ["Camino de tierra", "Dirt road"],
    "O trecho final, de cerca de 30 km, é de terra. Dirija com calma.": ["El tramo final, de unos 30 km, es de tierra. Maneja con calma.", "The last stretch, about 30 km, is a dirt road. Drive carefully."],
    "Portaria das 7h às 19h": ["Recepción de 7h a 19h", "Front gate 7 am to 7 pm"],
    "Chegando mais tarde, avise pelo WhatsApp.": ["Si llegas más tarde, avisa por WhatsApp.", "Arriving later? Let us know on WhatsApp."],
    "Sinal de celular": ["Señal de celular", "Phone signal"],
    "Na praia, só a Vivo pega. Baixe o mapa antes de sair.": ["En la playa solo funciona Vivo. Descarga el mapa antes de salir.", "On the beach only Vivo has signal. Download the map before you leave."],
    "Rede 220 V": ["Red de 220 V", "220 V power"],
    "Traga adaptador se precisar.": ["Trae adaptador si lo necesitas.", "Bring an adapter if needed."],
    "até Prado": ["hasta Prado", "to Prado"],
    "Prado": ["Prado", "Prado"],
    "Última cidade grande: abasteça e faça compras": ["Última ciudad grande: carga combustible y haz compras", "Last big town: fill up and shop"],
    "cerca de 30 km de terra": ["unos 30 km de tierra", "about 30 km of dirt road"],
    "Mercadinhos, restaurantes e a praia": ["Almacenes, restaurantes y la playa", "Little shops, restaurants and the beach"],
    "Pousada Maré": ["Pousada Maré", "Pousada Maré"],
    "Pé na areia. Bem-vindo!": ["Con los pies en la arena. ¡Bienvenido!", "Right on the sand. Welcome!"],
    "cerca de": ["unas", "about"],
    "perto": ["cerca", "close"],
    "Saindo agora, você chega por volta das": ["Si sales ahora, llegas alrededor de las", "Leaving now, you'll arrive around"],
    "Depois das 19h, avise a portaria pelo WhatsApp.": ["Después de las 19h, avisa a la recepción por WhatsApp.", "After 7 pm, let the front gate know on WhatsApp."],
    "Atenção: quase todo o caminho a partir de Prado é de terra.": ["Atención: casi todo el camino desde Prado es de tierra.", "Note: almost the whole way from Prado is a dirt road."],
    "Explore a Maré": ["Explora Maré", "Explore Maré"],
    "Tudo o que a pousada oferece": ["Todo lo que ofrece la posada", "Everything the inn offers"],
    "Passe o dedo ou o mouse e toque para ir direto ao que procura.": ["Desliza o pasa el mouse y toca para ir directo a lo que buscas.", "Swipe or hover, then tap to jump to what you need."],
    "Para casal, família e com acessibilidade": ["Para parejas, familias y con accesibilidad", "For couples, families and accessible"],
    "Cardápio completo e pedido pelo WhatsApp": ["Menú completo y pedido por WhatsApp", "Full menu and ordering on WhatsApp"],
    "Piscina grande no meio do jardim": ["Piscina grande en medio del jardín", "A big pool in the middle of the garden"],
    "Calendário da maré e piscinas naturais": ["Calendario de mareas y piscinas naturales", "Tide calendar and natural pools"],
    "Celebrações": ["Celebraciones", "Celebrations"],
    "Casamentos, pets e temporada das baleias": ["Bodas, mascotas y temporada de ballenas", "Weddings, pets and whale season"],
    "Rotas, clima, regras e dúvidas": ["Rutas, clima, reglas y dudas", "Routes, weather, rules and FAQ"],
    "Suíte adaptada e acessibilidade": ["Suite adaptada y accesibilidad", "Adapted suite and accessibility"],
    "Restaurante e cardápio": ["Restaurante y menú", "Restaurant and menu"],
    "Fotos e vídeos": ["Fotos y videos", "Photos and videos"],
    "A maré": ["La marea", "The tide"],
    "As próximas duas semanas": ["Las próximas dos semanas", "The next two weeks"],
    "Maré viva: a maré baixa desce mais e aparecem piscinas naturais. Maré morta: mar mais calmo, com pouca diferença entre alta e baixa.": ["Marea viva: la bajamar baja más y aparecen piscinas naturales. Marea muerta: mar más calmo, con poca diferencia entre alta y baja.", "Spring tide: low tide drops further and natural pools appear. Neap tide: calmer sea, with little difference between high and low."],
    "Maré média": ["Marea media", "Average tide"],
    "Maré morta": ["Marea muerta", "Neap tide"],
    "hoje": ["hoy", "today"],
    "Hoje: maré viva, com piscinas naturais na baixa": ["Hoy: marea viva, con piscinas naturales en la bajamar", "Today: spring tide, natural pools at low tide"],
    "Hoje: maré morta, mar mais calmo": ["Hoy: marea muerta, mar más calmo", "Today: neap tide, calmer sea"],
    "Hoje: maré média": ["Hoy: marea media", "Today: average tide"],
    "dom": ["dom", "Sun"],
    "seg": ["lun", "Mon"],
    "ter": ["mar", "Tue"],
    "qua": ["mié", "Wed"],
    "qui": ["jue", "Thu"],
    "sex": ["vie", "Fri"],
    "sáb": ["sáb", "Sat"],
    "Monte seu pedido": ["Arma tu pedido", "Build your order"],
    "Escolha os pratos e as quantidades. No fim, o pedido vai pronto para o WhatsApp do restaurante.": ["Elige los platos y las cantidades. Al final, el pedido va listo al WhatsApp del restaurante.", "Choose dishes and quantities. At the end, your order goes ready-made to the restaurant's WhatsApp."],
    "Escolher os pratos": ["Elegir los platos", "Choose dishes"],
    "Pedir no restaurante": ["Pedir en el restaurante", "Order from the restaurant"],
    "Cardápio e pedido": ["Menú y pedido", "Menu and order"],
    "à tarde": ["por la tarde", "afternoons"],
    "Bom saber": ["Bueno saber", "Good to know"],
    "Taxa de serviço: 5% para hóspedes e 10% para visitantes.": ["Tasa de servicio: 5% para huéspedes y 10% para visitantes.", "Service charge: 5% for guests and 10% for visitors."],
    "Serviço de quarto: taxa de 10% sobre o consumo.": ["Servicio a la habitación: tasa del 10% sobre el consumo.", "Room service: 10% charge on the bill."],
    "Taxa de rolha para visitantes (somente vinhos): R$ 25,00. Não é permitido trazer outras bebidas.": ["Descorche para visitantes (solo vinos): R$ 25,00. No se permite traer otras bebidas.", "Corkage for visitors (wine only): R$ 25.00. Other drinks may not be brought in."],
    "Alguns itens dependem de consulta prévia.": ["Algunos ítems dependen de consulta previa.", "Some items depend on availability."],
    "Revisar e enviar": ["Revisar y enviar", "Review and send"],
    "itens": ["ítems", "items"],
    "item": ["ítem", "item"],
    "sem a taxa de serviço": ["sin la tasa de servicio", "before service charge"],
    "Adicionar": ["Añadir", "Add"],
    "Escolha": ["Elige", "Choose"],
    "consulte": ["consultar", "ask"],
    "Onde": ["Dónde", "Where"],
    "Pedido": ["Pedido", "Order"],
    "Mesa ou serviço de quarto, com o pedido pelo WhatsApp.": ["Mesa o servicio a la habitación, con el pedido por WhatsApp.", "Table or room service, with your order on WhatsApp."],
    "No restaurante": ["En el restaurante", "At the restaurant"],
    "Reservo a mesa e deixo o pedido": ["Reservo la mesa y dejo el pedido", "I book a table and leave my order"],
    "Na minha suíte": ["En mi suite", "In my suite"],
    "Sou hóspede: serviço de quarto": ["Soy huésped: servicio a la habitación", "I'm a guest: room service"],
    "Taxa de serviço de 5% em vez de 10%.": ["Tasa de servicio del 5% en lugar del 10%.", "5% service charge instead of 10%."],
    "Número ou nome da suíte": ["Número o nombre de la suite", "Suite number or name"],
    "Para quando": ["Para cuándo", "When"],
    "O quanto antes": ["Lo antes posible", "As soon as possible"],
    "o quanto antes": ["lo antes posible", "as soon as possible"],
    "Escolher horário": ["Elegir horario", "Pick a time"],
    "Horário": ["Horario", "Time"],
    "O serviço de quarto tem taxa de 10% sobre o consumo e é lançado na conta da suíte.": ["El servicio a la habitación tiene una tasa del 10% y se carga a la cuenta de la suite.", "Room service has a 10% charge and goes on your suite bill."],
    "Diga a suíte e quando quer receber.": ["Indica la suite y cuándo quieres recibirlo.", "Tell us your suite and when you want it."],
    "Confira os pratos. Para trocar ou incluir, use o cardápio da página.": ["Revisa los platos. Para cambiar o añadir, usa el menú de la página.", "Check your dishes. To change or add, use the menu on the page."],
    "+ Escolher mais pratos": ["+ Elegir más platos", "+ Add more dishes"],
    "Abrir o cardápio": ["Abrir el menú", "Open the menu"],
    "Você ainda não escolheu pratos. Pode escolher agora no cardápio ou decidir na hora.": ["Aún no elegiste platos. Puedes elegir ahora en el menú o decidir allí.", "You haven't chosen any dishes yet. Pick them now from the menu or decide there."],
    "Escolha os pratos no cardápio da página.": ["Elige los platos en el menú de la página.", "Choose dishes from the menu on the page."],
    "Decidir na hora": ["Decidir allí", "Decide there"],
    "Observações (alergias, ponto da carne, aniversário)": ["Observaciones (alergias, punto de la carne, cumpleaños)", "Notes (allergies, how you like your meat, birthday)"],
    "Entrega na suíte": ["Entrega en la suite", "Delivery to suite"],
    "Taxa do serviço de quarto": ["Tasa del servicio a la habitación", "Room service charge"],
    "Taxa de serviço": ["Tasa de servicio", "Service charge"],
    "O restaurante confirma pelo WhatsApp. Alguns itens dependem de consulta prévia; o pagamento é feito no restaurante ou na conta da suíte.": ["El restaurante confirma por WhatsApp. Algunos ítems dependen de consulta previa; el pago se hace en el restaurante o en la cuenta de la suite.", "The restaurant confirms on WhatsApp. Some items depend on availability; you pay at the restaurant or on your suite bill."],
    "Conclua o envio na conversa do WhatsApp que abriu. O restaurante responde para confirmar.": ["Termina el envío en la conversación de WhatsApp que se abrió. El restaurante responde para confirmar.", "Finish sending in the WhatsApp chat that opened. The restaurant will reply to confirm."],
    "Escolha o seu momento. Cada um tem o botão certo para reservar.": ["Elige tu momento. Cada uno tiene su botón para reservar.", "Pick your moment. Each one has its own booking button."],
    "A cozinha do Isidro mistura Bahia, Espanha e Minas. Escolha os pratos e mande o pedido pelo WhatsApp.": ["La cocina de Isidro mezcla Bahía, España y Minas. Elige los platos y envía el pedido por WhatsApp.", "Isidro's kitchen blends Bahia, Spain and Minas. Pick your dishes and send the order on WhatsApp."],
    "Manhã": ["Mañana", "Morning"],
    "Fim da manhã": ["Media mañana", "Late morning"],
    "Tarde": ["Tarde", "Afternoon"],
    "Pôr do sol": ["Atardecer", "Sunset"],
    "Noite": ["Noche", "Evening"],
    "Risotos": ["Risottos", "Risottos"],
    "Pratos individuais": ["Platos individuales", "Single plates"],
    "Frutos do mar, peixes e carnes (2 pessoas)": ["Mariscos, pescados y carnes (2 personas)", "Seafood, fish and meat (serves 2)"],
    "Massas": ["Pastas", "Pasta"],
    "Caldos e acompanhamentos": ["Caldos y acompañamientos", "Soups and sides"],
    "Sucos e bebidas": ["Jugos y bebidas", "Juices and drinks"],
    "Destilados": ["Destilados", "Spirits"],
    "Batata ou aipim": ["Papa o yuca", "Potato or cassava"],
    "Com manteiga de garrafa.": ["Con manteca de botella.", "With clarified butter."],
    "Batata cozida": ["Papa cocida", "Boiled potato"],
    "Aipim frito": ["Yuca frita", "Fried cassava"],
    "Aipim cozido": ["Yuca cocida", "Boiled cassava"],
    "Carne de sol com aipim ou batata frita": ["Carne de sol con yuca o papas fritas", "Sun-dried beef with cassava or fries"],
    "400 g de cada.": ["400 g de cada uno.", "400 g of each."],
    "Com aipim frito": ["Con yuca frita", "With fried cassava"],
    "Com batata frita": ["Con papas fritas", "With fries"],
    "Filé mignon acebolado": ["Lomo encebollado", "Filet mignon with onions"],
    "500 g": ["500 g", "500 g"],
    "Filé mignon com fritas ou aipim": ["Lomo con papas fritas o yuca", "Filet mignon with fries or cassava"],
    "400 g + 400 g.": ["400 g + 400 g.", "400 g + 400 g."],
    "Com fritas": ["Con papas fritas", "With fries"],
    "Com aipim": ["Con yuca", "With cassava"],
    "Iscas de peixe empanadas": ["Tiras de pescado empanadas", "Breaded fish strips"],
    "400 g": ["400 g", "400 g"],
    "Polvo ao vinagrete": ["Pulpo a la vinagreta", "Octopus vinaigrette"],
    "Ceviche de peixe": ["Ceviche de pescado", "Fish ceviche"],
    "Steak tartare": ["Steak tartare", "Steak tartare"],
    "Com salada, fritas e torradas": ["Con ensalada, papas fritas y tostadas", "With salad, fries and toast"],
    "Camarão maluco": ["Camarones locos", "Crazy shrimp"],
    "Camarão médio": ["Camarón mediano", "Medium shrimp"],
    "Porção de salgados": ["Porción de bocaditos", "Savory snacks platter"],
    "Combo de carnes": ["Combo de carnes", "Meat platter"],
    "Filé mignon, carne de sol, aipim, fritas, vinagrete e torradas": ["Lomo, carne de sol, yuca, papas fritas, vinagreta y tostadas", "Filet mignon, sun-dried beef, cassava, fries, vinaigrette and toast"],
    "Combo do mar": ["Combo del mar", "Seafood platter"],
    "Camarão maluco, iscas de peixe, batata ou aipim, ceviche, sunomono e torradas": ["Camarones locos, tiras de pescado, papa o yuca, ceviche, sunomono y tostadas", "Crazy shrimp, fish strips, potato or cassava, ceviche, sunomono and toast"],
    "Risoto": ["Risotto", "Risotto"],
    "Filé mignon": ["Lomo", "Filet mignon"],
    "Camarão": ["Camarón", "Shrimp"],
    "Bacon": ["Bacon", "Bacon"],
    "Frango com bacon": ["Pollo con bacon", "Chicken and bacon"],
    "Alho-poró": ["Puerro", "Leek"],
    "Moranga com carne de sol": ["Calabaza con carne de sol", "Pumpkin with sun-dried beef"],
    "Shiitake": ["Shiitake", "Shiitake"],
    "Risoto de polvo": ["Risotto de pulpo", "Octopus risotto"],
    "Prato feito": ["Plato del día", "Plate of the day"],
    "Acompanha arroz, fritas e saladas.": ["Con arroz, papas fritas y ensaladas.", "With rice, fries and salad."],
    "Peixe empanado": ["Pescado empanado", "Breaded fish"],
    "Frango": ["Pollo", "Chicken"],
    "Strogonoff": ["Strogonoff", "Stroganoff"],
    "Camarão pequeno": ["Camarón pequeño", "Small shrimp"],
    "Prato infantil": ["Plato infantil", "Kids' plate"],
    "Receita original": ["Receta original", "Original recipe"],
    "Filé mignon ao molho": ["Lomo en salsa", "Filet mignon with sauce"],
    "Com arroz e fritas.": ["Con arroz y papas fritas.", "With rice and fries."],
    "Molho madeira": ["Salsa madeira", "Madeira sauce"],
    "Molho gorgonzola": ["Salsa gorgonzola", "Gorgonzola sauce"],
    "Com salada simples": ["Con ensalada simple", "With side salad"],
    "Moqueca de peixe com camarão pequeno": ["Moqueca de pescado con camarón pequeño", "Fish moqueca with small shrimp"],
    "Moqueca de peixe com camarão grande": ["Moqueca de pescado con camarón grande", "Fish moqueca with large shrimp"],
    "Moqueca de camarão grande": ["Moqueca de camarón grande", "Large shrimp moqueca"],
    "Moqueca vegetariana": ["Moqueca vegetariana", "Vegetarian moqueca"],
    "Banana-da-terra e alho-poró, com arroz e pirão": ["Plátano macho y puerro, con arroz y pirão", "Plantain and leek, with rice and pirão"],
    "Filé de peixe com batatas e alcaparras": ["Filete de pescado con papas y alcaparras", "Fish fillet with potatoes and capers"],
    "Filé de peixe à parmegiana mediterrânea": ["Filete de pescado a la parmesana mediterránea", "Mediterranean fish parmigiana"],
    "Camarão na moranga, camarão pequeno": ["Camarón en calabaza, camarón pequeño", "Shrimp in pumpkin, small shrimp"],
    "Camarão na moranga, camarão grande": ["Camarón en calabaza, camarón grande", "Shrimp in pumpkin, large shrimp"],
    "Bobó de camarão pequeno": ["Bobó de camarón pequeño", "Small shrimp bobó"],
    "Bobó de camarão grande": ["Bobó de camarón grande", "Large shrimp bobó"],
    "Spaghetti de frutos do mar": ["Spaghetti de mariscos", "Seafood spaghetti"],
    "Spaghetti ao sugo, bolonhesa, frango ou camarão": ["Spaghetti al sugo, boloñesa, pollo o camarón", "Spaghetti with tomato, bolognese, chicken or shrimp"],
    "Ao sugo": ["Al sugo", "Tomato sauce"],
    "Bolonhesa": ["Boloñesa", "Bolognese"],
    "Spaghetti de filé mignon, alfredo ou shiitake": ["Spaghetti de lomo, alfredo o shiitake", "Spaghetti with filet mignon, alfredo or shiitake"],
    "Alfredo": ["Alfredo", "Alfredo"],
    "Spaghetti alla carbonara": ["Spaghetti alla carbonara", "Spaghetti carbonara"],
    "Caldo": ["Caldo", "Soup"],
    "Feijão": ["Frijol", "Bean"],
    "Verde": ["Verde", "Green (kale and potato)"],
    "Aipim": ["Yuca", "Cassava"],
    "Legumes": ["Verduras", "Vegetable"],
    "Salada completa": ["Ensalada completa", "Full salad"],
    "Babaganoush com torradas": ["Babaganoush con tostadas", "Baba ganoush with toast"],
    "Guarnição": ["Guarnición", "Side dish"],
    "Arroz, feijão e salada": ["Arroz, frijoles y ensalada", "Rice, beans and salad"],
    "Omelete de 3 ovos": ["Omelette de 3 huevos", "3-egg omelette"],
    "Queijo, presunto, tomate, cebola e ervas": ["Queso, jamón, tomate, cebolla y hierbas", "Cheese, ham, tomato, onion and herbs"],
    "Suco de frutas": ["Jugo de frutas", "Fruit juice"],
    "Jarra de 500 ml": ["Jarra de 500 ml", "500 ml jug"],
    "Limonada suíça com leite condensado": ["Limonada suiza con leche condensada", "Swiss lemonade with condensed milk"],
    "400 ml": ["400 ml", "400 ml"],
    "Refrigerante": ["Refresco", "Soda"],
    "Água": ["Agua", "Water"],
    "Consulte as opções": ["Consulta las opciones", "Ask for options"],
    "Cerveja Original": ["Cerveza Original", "Original beer"],
    "600 ml": ["600 ml", "600 ml"],
    "Heineken": ["Heineken", "Heineken"],
    "Caipvodca com frutas": ["Caipivodka con frutas", "Fruit caipivodka"],
    "Caipcoco": ["Caipcoco", "Caipcoco"],
    "Leite condensado, coco, duas doses de vodca e sorvete de coco": ["Leche condensada, coco, dos medidas de vodka y helado de coco", "Condensed milk, coconut, two shots of vodka and coconut ice cream"],
    "Gin tônica": ["Gin tonic", "Gin and tonic"],
    "Whisky": ["Whisky", "Whisky"],
    "Red Label": ["Red Label", "Red Label"],
    "Ballantine's 12 anos": ["Ballantine's 12 años", "Ballantine's 12 years"],
    "Vodca Smirnoff ou Orloff": ["Vodka Smirnoff u Orloff", "Smirnoff or Orloff vodka"],
    "Smirnoff": ["Smirnoff", "Smirnoff"],
    "Orloff": ["Orloff", "Orloff"],
    "Vodca Absolut": ["Vodka Absolut", "Absolut vodka"],
    "Cachaça 51": ["Cachaza 51", "Cachaça 51"],
    "Cachaça Ypióca": ["Cachaza Ypióca", "Cachaça Ypióca"],
    "Cachaça Seleta": ["Cachaza Seleta", "Cachaça Seleta"],
    "Balde pequeno de gelo": ["Balde pequeño de hielo", "Small ice bucket"],
    "Seu nome e WhatsApp ficam com a pousada só para falar com você sobre reservas.": ["Tu nombre y WhatsApp quedan con la posada solo para hablar contigo sobre reservas.", "Your name and WhatsApp stay with the inn only to contact you about bookings."],
    "Mais motivos para vir": ["Más motivos para venir", "More reasons to come"],
    "Casamento, pet e baleias": ["Boda, mascota y ballenas", "Weddings, pets and whales"],
    "Casamentos pé na areia": ["Bodas con los pies en la arena", "Barefoot beach weddings"],
    "A Maré recebe casamentos e celebrações no jardim, de frente para o mar, com hospedagem para os convidados e o Restaurante Maré cuidando da mesa.": ["Maré recibe bodas y celebraciones en el jardín, frente al mar, con alojamiento para los invitados y el Restaurante Maré a cargo de la mesa.", "Maré hosts weddings and celebrations in the garden facing the sea, with rooms for guests and Maré Restaurant taking care of the food."],
    "Planejar meu casamento": ["Planear mi boda", "Plan my wedding"],
    "Seu pet é bem-vindo": ["Tu mascota es bienvenida", "Your pet is welcome"],
    "Pode trazer o seu companheiro de quatro patas. Avise no pedido de reserva que ele vem junto e conte o porte para a equipe se preparar.": ["Puedes traer a tu compañero de cuatro patas. Avisa en el pedido de reserva que viene y cuéntanos su tamaño para que el equipo se prepare.", "Bring your four-legged friend. Mention in your booking request that they're coming and their size so the team can get ready."],
    "Reservar com meu pet": ["Reservar con mi mascota", "Book with my pet"],
    "Observação de baleias": ["Avistamiento de ballenas", "Whale watching"],
    "Na temporada das baleias-jubarte, elas passam pela costa de Cumuruxatiba e é comum ver os saltos no mar. A recepção indica passeios de barco para chegar mais perto.": ["En la temporada de las ballenas jorobadas, pasan por la costa de Cumuruxatiba y es común ver sus saltos en el mar. La recepción recomienda paseos en barco para acercarse más.", "During humpback whale season they pass along the Cumuruxatiba coast and it's common to see them breaching. Reception can suggest boat trips to get closer."],
    "Temporada: de julho a novembro": ["Temporada: de julio a noviembre", "Season: July to November"],
    "Estamos na temporada das baleias": ["Estamos en temporada de ballenas", "It's whale season now"],
    "Reservar na temporada": ["Reservar en temporada", "Book for the season"],
    "Casamentos, pets e baleias": ["Bodas, mascotas y ballenas", "Weddings, pets and whales"],
    "Piscina": ["Piscina", "Pool"],
    "Acessibilidade": ["Accesibilidad", "Accessibility"],
    "Um dia na Maré": ["Un día en Maré", "A day at Maré"],
    "Piscina e sauna": ["Piscina y sauna", "Pool and sauna"],
    "Reservar mesa no restaurante": ["Reservar mesa en el restaurante", "Book a table at the restaurant"],
    "Mesa": ["Mesa", "Table"],
    "Do café ao jantar, sem sair do pé na areia": ["Del desayuno a la cena, con los pies en la arena", "From breakfast to dinner, feet in the sand"],
    "Role a página e escolha o seu momento. Cada um tem o botão certo para reservar.": ["Desplázate y elige tu momento. Cada uno tiene su botón para reservar.", "Scroll and pick your moment. Each one has its own booking button."],
    "Café com o mar na frente": ["Desayuno frente al mar", "Breakfast facing the sea"],
    "Frutas, bolos e quitutes da casa no buffet do café da manhã, incluído na diária.": ["Frutas, tortas y delicias caseras en el bufé del desayuno, incluido en la tarifa.", "Fruit, cakes and homemade treats at the breakfast buffet, included in the rate."],
    "Piscina grande, sem pressa": ["Piscina grande, sin prisa", "A big pool, no rush"],
    "Espreguiçadeira à sombra das amendoeiras e água de sobra para nadar de verdade.": ["Tumbona a la sombra de los almendros y agua de sobra para nadar de verdad.", "A lounger in the shade of the almond trees and plenty of water for a real swim."],
    "Almoço no Restaurante Maré": ["Almuerzo en el Restaurante Maré", "Lunch at Maré Restaurant"],
    "A cozinha do Isidro mistura Bahia, Espanha e Minas. Escolha os pratos já na reserva da mesa.": ["La cocina de Isidro mezcla Bahía, España y Minas. Elige los platos al reservar la mesa.", "Isidro's kitchen blends Bahia, Spain and Minas. Pick your dishes when you book the table."],
    "Chá da tarde e sauna": ["Té de la tarde y sauna", "Afternoon tea and sauna"],
    "Chá de cortesia da casa e uma sauna para fechar o dia de praia.": ["Té de cortesía de la casa y una sauna para cerrar el día de playa.", "Complimentary tea and a sauna to end a beach day."],
    "Rede na varanda": ["Hamaca en la terraza", "Hammock on the porch"],
    "O sol baixa atrás das amendoeiras e o mar continua ali, a poucos passos.": ["El sol baja detrás de los almendros y el mar sigue ahí, a pocos pasos.", "The sun sets behind the almond trees and the sea is still right there, a few steps away."],
    "Jantar à luz do jardim": ["Cena a la luz del jardín", "Dinner in the garden lights"],
    "Faça o pedido do jantar das 15h às 19h e chegue só para aproveitar.": ["Haz el pedido de la cena de 15h a 19h y llega solo a disfrutar.", "Order dinner between 3 and 7 pm and just come to enjoy it."],
    "Reservar hospedagem": ["Reservar alojamiento", "Book your stay"],
    "A piscina grande da Maré": ["La gran piscina de Maré", "Maré's big pool"],
    "Uma piscina ampla no meio do jardim, com espreguiçadeiras e sauna. A praia fica a poucos passos.": ["Una piscina amplia en medio del jardín, con tumbonas y sauna. La playa está a pocos pasos.", "A large pool in the middle of the garden, with loungers and a sauna. The beach is a few steps away."],
    "Piscina ampla": ["Piscina amplia", "Large pool"],
    "Sauna": ["Sauna", "Sauna"],
    "Espreguiçadeiras": ["Tumbonas", "Loungers"],
    "Vista do alto": ["Vista desde arriba", "From above"],
    "A praia logo ali": ["La playa ahí nomás", "The beach right there"],
    "Pousada adaptada para quem tem mobilidade reduzida": ["Posada adaptada para personas con movilidad reducida", "An inn adapted for guests with reduced mobility"],
    "A Maré foi pensada para que todos circulem com autonomia: quem usa cadeira de rodas, quem anda com apoio, quem viaja com avós ou com carrinho de bebê.": ["Maré fue pensada para que todos circulen con autonomía: en silla de ruedas, con apoyo, con abuelos o con cochecito de bebé.", "Maré was designed so everyone gets around on their own: wheelchair users, people who walk with support, families with grandparents or strollers."],
    "Com varanda reservada, ar-condicionado e frigobar.": ["Con terraza privada, aire acondicionado y frigobar.", "With a private porch, air conditioning and minibar."],
    "Banheiro adaptado": ["Baño adaptado", "Adapted bathroom"],
    "Barras de apoio, pia rebaixada e box amplo.": ["Barras de apoyo, lavabo bajo y ducha amplia.", "Grab bars, lowered sink and a wide shower."],
    "Caminhos planos e pavimentados": ["Caminos planos y pavimentados", "Flat, paved paths"],
    "Pelo jardim, entre as áreas da pousada.": ["Por el jardín, entre las áreas de la posada.", "Through the garden, between the inn's areas."],
    "Áreas comuns planejadas": ["Áreas comunes planificadas", "Planned common areas"],
    "Todas as áreas foram pensadas para circular com autonomia.": ["Todas las áreas fueron pensadas para circular con autonomía.", "Every area was designed for getting around independently."],
    "Precisa de algo a mais? Conte no pedido de reserva e a equipe prepara tudo antes da sua chegada.": ["¿Necesitas algo más? Cuéntalo en el pedido de reserva y el equipo lo prepara antes de tu llegada.", "Need anything else? Tell us in your booking request and the team will prepare it before you arrive."],
    "Reservar a suíte adaptada": ["Reservar la suite adaptada", "Book the adapted suite"],
    "Buffet de frutas da estação, bolos, pães e quitutes, servido de frente para o mar.": ["Bufé de frutas de temporada, tortas, panes y delicias, servido frente al mar.", "A buffet of seasonal fruit, cakes, breads and treats, served facing the sea."],
    "Toque numa foto para ver maior.": ["Toca una foto para verla más grande.", "Tap a photo to see it larger."],
    "Toque em + para levar o prato à reserva da mesa.": ["Toca + para añadir el plato a la reserva de mesa.", "Tap + to add the dish to your table booking."],
    "Reservar mesa com os pratos": ["Reservar mesa con los platos", "Book a table with these dishes"],
    "Restaurante Maré, aberto também a quem não está hospedado.": ["Restaurante Maré, abierto también a quien no está alojado.", "Maré Restaurant, open to non-guests too."],
    "Pratos": ["Platos", "Dishes"],
    "Dia": ["Día", "Day"],
    "Refeição": ["Comida", "Meal"],
    "15h às 17h": ["15h a 17h", "3 to 5 pm"],
    "pedido até 19h": ["pedido hasta las 19h", "order by 7 pm"],
    "Horário de chegada": ["Hora de llegada", "Arrival time"],
    "Até 12 anos": ["Hasta 12 años", "Up to 12"],
    "Estou hospedado na Maré": ["Estoy alojado en Maré", "I'm staying at Maré"],
    "Hóspedes podem lançar na conta da suíte.": ["Los huéspedes pueden cargarlo a la cuenta de la suite.", "Guests can charge it to their suite."],
    "Escolha o dia, a refeição e o horário.": ["Elige el día, la comida y la hora.", "Choose the day, meal and time."],
    "Escolher pratos": ["Elegir platos", "Choose dishes"],
    "Escolha os pratos para a cozinha já se preparar. Se preferir decidir na hora, é só seguir em frente.": ["Elige los platos para que la cocina se prepare. Si prefieres decidir allí, solo sigue.", "Choose your dishes so the kitchen can get ready. If you'd rather decide there, just continue."],
    "Nenhum prato escolhido": ["Ningún plato elegido", "No dishes chosen"],
    "Pular": ["Saltar", "Skip"],
    "pratos": ["platos", "dishes"],
    "prato": ["plato", "dish"],
    "Seu nome": ["Tu nombre", "Your name"],
    "Observações (alergias, aniversário, cadeirinha para bebê)": ["Observaciones (alergias, cumpleaños, silla para bebé)", "Notes (allergies, birthday, high chair)"],
    "Pessoas": ["Personas", "People"],
    "Total estimado": ["Total estimado", "Estimated total"],
    "O restaurante confirma a mesa pelo WhatsApp. Valores podem mudar; o pagamento é feito no restaurante.": ["El restaurante confirma la mesa por WhatsApp. Los precios pueden cambiar; el pago se hace en el restaurante.", "The restaurant confirms your table on WhatsApp. Prices may change; you pay at the restaurant."],
    "Tudo pronto": ["Todo listo", "All set"],
    "Conclua o envio na conversa do WhatsApp que abriu. O restaurante responde para confirmar a mesa.": ["Termina el envío en la conversación de WhatsApp que se abrió. El restaurante responde para confirmar la mesa.", "Finish sending in the WhatsApp chat that opened. The restaurant will reply to confirm your table."],
    "Adicionar à reserva da mesa": ["Añadir a la reserva de mesa", "Add to table booking"],
    /* menu e cabeçalho */
    "Suítes": ["Suites", "Suites"], "Restaurante": ["Restaurante", "Restaurant"], "A pousada": ["La posada", "The inn"],
    "Como chegar": ["Cómo llegar", "Getting here"], "Esgotada nessas datas": ["Agotada en estas fechas", "Sold out for these dates"], "Só resta 1 suíte": ["Queda solo 1 suite", "Only 1 suite left"], "Últimas 2 suítes": ["Últimas 2 suites", "Last 2 suites"],
    "Todas as suítes já estão reservadas nessas datas.": ["Todas las suites ya están reservadas en estas fechas.", "All suites are already booked for these dates."], "Escolher outras datas": ["Elegir otras fechas", "Choose other dates"], "Dúvidas": ["Preguntas", "FAQ"], "Cardápio": ["Menú", "Menu"], "Montar reserva": ["Reservar", "Book your stay"],
    "Principal": ["Principal", "Main"], "Menu": ["Menú", "Menu"], "Abrir menu": ["Abrir menú", "Open menu"], "Fechar menu": ["Cerrar menú", "Close menu"],
    "Pousada Maré, início": ["Pousada Maré, inicio", "Pousada Maré, home"],
    /* abertura */
    "Agora em Cumuru: maré calma": ["Ahora en Cumuru: marea tranquila", "Now in Cumuru: calm tide"],
    "Agora em Cumuru: maré viva": ["Ahora en Cumuru: marea viva", "Now in Cumuru: spring tide"],
    "Agora em Cumuru": ["Ahora en Cumuru", "Now in Cumuru"],
    "Pé na areia em Cumuruxatiba, Bahia": ["Frente al mar en Cumuruxatiba, Bahía", "Right on the beach in Cumuruxatiba, Bahia"],
    "Café da manhã incluído": ["Desayuno incluido", "Breakfast included"], "Chá da tarde de cortesia": ["Merienda de cortesía", "Complimentary afternoon tea"],
    "Toque para montar sua reserva": ["Toca para armar tu reserva", "Tap to plan your stay"],
    "Chegada": ["Llegada", "Check-in"], "Saída": ["Salida", "Check-out"], "Hóspedes": ["Huéspedes", "Guests"], "Escolher": ["Elegir", "Choose"],
    "Ver valores e reservar": ["Ver precios y reservar", "See prices and book"],
    "Anterior": ["Anterior", "Previous"], "Próximo": ["Siguiente", "Next"],
    /* destaques */
    "Pé na areia": ["Frente al mar", "Right on the sand"], "Praia do Rio do Peixe Grande": ["Playa de Rio do Peixe Grande", "Rio do Peixe Grande beach"],
    "Piscina ampla com sauna": ["Gran piscina con sauna", "Large pool with sauna"], "Entre jardins e amendoeiras": ["Entre jardines y almendros", "Among gardens and almond trees"],
    "Café e chá da tarde": ["Desayuno y merienda", "Breakfast and afternoon tea"], "Incluídos na diária": ["Incluidos en la tarifa", "Included in the rate"],
    "Acessível de ponta a ponta": ["Accesible de punta a punta", "Accessible throughout"], "Suíte adaptada no térreo": ["Suite adaptada en planta baja", "Adapted suite on the ground floor"],
    /* suítes */
    "Acomodações": ["Alojamiento", "Rooms"], "Escolha sua suíte": ["Elige tu suite", "Choose your suite"],
    "Arraste para o lado e toque em \"Reservar\" para ver o valor das suas datas.": ["Desliza hacia el lado y toca \"Reservar\" para ver el precio de tus fechas.", "Swipe sideways and tap \"Book\" to see the price for your dates."],
    "Suíte Dupla": ["Suite Doble", "Double Suite"], "Vista para o mar": ["Vista al mar", "Sea view"], "Varanda com rede": ["Balcón con hamaca", "Balcony with hammock"],
    "Ar-condicionado": ["Aire acondicionado", "Air conditioning"], "Frigobar": ["Minibar", "Minibar"], "diária a partir de": ["por noche desde", "per night from"],
    "Reservar": ["Reservar", "Book"], "Suíte Quádrupla Conjugada": ["Suite Cuádruple Comunicada", "Connecting Family Suite"],
    "Quartos reversíveis para famílias, até 5 pessoas": ["Habitaciones comunicadas para familias, hasta 5 personas", "Connecting rooms for families, up to 5 people"],
    "Quartos conjugados": ["Habitaciones comunicadas", "Connecting rooms"], "Suíte de Varanda Reservada": ["Suite con Balcón Privado", "Private Balcony Suite"],
    "Acessível": ["Accesible", "Accessible"], "Acessível (PcD)": ["Accesible (movilidad reducida)", "Accessible (reduced mobility)"], "Piso térreo": ["Planta baja", "Ground floor"],
    "Varanda reservada": ["Balcón privado", "Private balcony"], "Suíte Econômica": ["Suite Económica", "Standard Suite"], "Sem varanda": ["Sin balcón", "No balcony"],
    "Cama casal + bicama": ["Cama doble + cama nido", "Double bed + trundle bed"],
    "Suíte Dupla · Vista para o mar": ["Suite Doble · Vista al mar", "Double Suite · Sea view"],
    "Suíte de Varanda Reservada · Acessível": ["Suite con Balcón Privado · Accesible", "Private Balcony Suite · Accessible"],
    "Suíte Econômica · Sem varanda": ["Suite Económica · Sin balcón", "Standard Suite · No balcony"],
    "Varanda com rede de frente para o mar": ["Balcón con hamaca frente al mar", "Balcony with hammock facing the sea"],
    "Piso térreo, adaptada para PcD, até 5 pessoas": ["Planta baja, adaptada para movilidad reducida, hasta 5 personas", "Ground floor, adapted for reduced mobility, up to 5 people"],
    "24 m², cama de casal + bicama, até 4 pessoas": ["24 m², cama doble + cama nido, hasta 4 personas", "24 m², double bed + trundle bed, up to 4 people"],
    "Foto anterior": ["Foto anterior", "Previous photo"], "Próxima foto": ["Foto siguiente", "Next photo"],
    /* faixa */
    "Piscina com sauna": ["Piscina con sauna", "Pool with sauna"], "Bar na praia": ["Bar en la playa", "Beach bar"], "Beach tennis": ["Beach tenis", "Beach tennis"],
    "Café à beira-mar": ["Desayuno frente al mar", "Seaside breakfast"], "Chá da tarde": ["Merienda", "Afternoon tea"], "Restaurante Maré": ["Restaurante Maré", "Maré Restaurant"],
    "Copa baby": ["Rincón del bebé", "Baby corner"], "Suítes com vista para o mar": ["Suites con vista al mar", "Sea-view suites"],
    /* restaurante */
    "Bahia, Espanha e Minas à mesa": ["Bahía, España y Minas en la mesa", "Bahia, Spain and Minas on the table"],
    "A cozinha do Isidro, com ingredientes frescos da região. Aberto também a quem não está hospedado.": ["La cocina de Isidro, con ingredientes frescos de la región. Abierto también a quienes no se hospedan.", "Isidro's cooking, with fresh local ingredients. Also open to non-guests."],
    "Almoço": ["Almuerzo", "Lunch"], "12h às 15h": ["12 a 15 h", "12 to 3 pm"], "Petiscos": ["Tapas", "Snacks"], "até 17h": ["hasta las 17 h", "until 5 pm"],
    "Jantar": ["Cena", "Dinner"], "pedidos 15h às 19h": ["pedidos de 15 a 19 h", "orders 3 to 7 pm"], "Ver o cardápio": ["Ver el menú", "See the menu"], "Reservar mesa": ["Reservar mesa", "Book a table"],
    "Mesa do Restaurante Maré de frente para o mar": ["Mesa del Restaurante Maré frente al mar", "Table at Maré Restaurant facing the sea"],
    /* experiências */
    "O que só a Maré tem": ["Lo que solo Maré tiene", "Only at Maré"], "Para nadar sem pressa, entre jardins e amendoeiras.": ["Para nadar sin prisa, entre jardines y almendros.", "For an unhurried swim among gardens and almond trees."],
    "Pé na areia, onde o rio encontra o mar.": ["Frente al mar, donde el río se encuentra con el océano.", "On the sand, where the river meets the sea."],
    "Quadra de beach tennis": ["Cancha de beach tenis", "Beach tennis court"], "Na areia, para o fim da tarde.": ["En la arena, para el final de la tarde.", "On the sand, for late afternoons."],
    "Quartos para famílias": ["Habitaciones para familias", "Family rooms"], "Suítes conjugadas e reversíveis.": ["Suites comunicadas y flexibles.", "Connecting, flexible suites."],
    "Todas as áreas planejadas, suíte adaptada no térreo.": ["Todas las áreas planificadas, suite adaptada en planta baja.", "Every area planned for access, adapted suite on the ground floor."],
    "Copa baby e salão de jogos": ["Rincón del bebé y sala de juegos", "Baby corner and games room"], "Copa para os pequenos, playground e sinuca.": ["Cocina para los pequeños, juegos infantiles y billar.", "A kitchen corner for little ones, playground and pool table."],
    "Buffet à beira-mar e chá cortesia da casa.": ["Bufé frente al mar y merienda de cortesía.", "Seaside buffet and complimentary afternoon tea."],
    /* maré */
    "A maré de hoje": ["La marea de hoy", "Today's tide"], "Lua de hoje": ["Luna de hoy", "Tonight's moon"], "Fase da lua hoje": ["Fase de la luna hoy", "Moon phase today"],
    "Maré mais calma": ["Marea más tranquila", "Calmer tide"], "Maré viva": ["Marea viva", "Spring tide"], "maré calma": ["marea tranquila", "calm tide"], "maré viva": ["marea viva", "spring tide"],
    "Lua cheia": ["Luna llena", "Full moon"], "Lua nova": ["Luna nueva", "New moon"], "Lua crescente": ["Luna creciente", "Waxing crescent"], "Lua minguante": ["Luna menguante", "Waning crescent"],
    "Quarto crescente": ["Cuarto creciente", "First quarter"], "Quarto minguante": ["Cuarto menguante", "Last quarter"], "Crescente gibosa": ["Gibosa creciente", "Waxing gibbous"], "Minguante gibosa": ["Gibosa menguante", "Waning gibbous"],
    "Longe das luas cheia e nova, a diferença entre maré alta e baixa é menor e o mar fica mais calmo. Bom dia para nadar e para a rede na varanda.": ["Lejos de la luna llena y la nueva, la diferencia entre marea alta y baja es menor y el mar está más tranquilo. Buen día para nadar y para la hamaca en el balcón.", "Away from the full and new moons, the gap between high and low tide is smaller and the sea is calmer. A good day for a swim and the hammock on the balcony."],
    "Perto da lua cheia e da nova, a maré baixa desce mais e aparecem piscinas naturais e bancos de areia em frente à pousada. Bom dia para caminhar na maré baixa.": ["Cerca de la luna llena y la nueva, la marea baja desciende más y aparecen piscinas naturales y bancos de arena frente a la posada. Buen día para caminar con la marea baja.", "Near the full and new moons, low tide drops further and natural pools and sandbanks appear in front of the inn. A good day for a walk at low tide."],
    "Calculado pela fase da lua. Horários exatos na": ["Calculado por la fase lunar. Horarios exactos en la", "Worked out from the moon phase. Exact times in the"],
    "tábua de marés da Marinha": ["tabla de mareas de la Marina de Brasil", "Brazilian Navy tide table"],
    /* como chegar */
    "Antes de vir": ["Antes de venir", "Before you come"], "Tudo para planejar": ["Todo para planificar", "Everything to plan your trip"],
    "Clima": ["Clima", "Weather"], "Regras e pets": ["Normas y mascotas", "Rules and pets"],
    "Aeroporto de Porto Seguro, cerca de 4 h": ["Aeropuerto de Porto Seguro, unas 4 h", "Porto Seguro airport, about 4 h"],
    "Aeroporto de Teixeira de Freitas, cerca de 2 h": ["Aeropuerto de Teixeira de Freitas, unas 2 h", "Teixeira de Freitas airport, about 2 h"],
    "Centro de Prado": ["Centro de Prado", "Prado town centre"], "Vila de Cumuruxatiba": ["Pueblo de Cumuruxatiba", "Cumuruxatiba village"],
    "O trecho final, de cerca de 30 km, é de estrada de terra.": ["El último tramo, de unos 30 km, es de camino de tierra.", "The last stretch, about 30 km, is a dirt road."],
    "Portaria das 7h às 19h. Chegando mais tarde, avise pelo WhatsApp.": ["Recepción de 7 a 19 h. Si llegas más tarde, avísanos por WhatsApp.", "Front desk open 7 am to 7 pm. Arriving later? Let us know on WhatsApp."],
    "Internet limitada na região: só a Vivo tem sinal na praia. Rede 220 V.": ["Internet limitada en la zona: solo la operadora Vivo tiene señal en la playa. Corriente de 220 V.", "Limited internet in the area: only the Vivo network has signal on the beach. 220 V power."],
    "Abrir no Google Maps": ["Abrir en Google Maps", "Open in Google Maps"],
    "Calor o ano todo, com meses mais secos de junho a setembro. Máxima média e chuva do mês em Prado (Climatempo).": ["Calor todo el año, con meses más secos de junio a septiembre. Máxima media y lluvia del mes en Prado (Climatempo).", "Warm all year, with drier months from June to September. Average high and monthly rainfall in Prado (Climatempo)."],
    "jan": ["ene", "Jan"], "fev": ["feb", "Feb"], "mar": ["mar", "Mar"], "abr": ["abr", "Apr"], "mai": ["may", "May"], "jun": ["jun", "Jun"],
    "jul": ["jul", "Jul"], "ago": ["ago", "Aug"], "set": ["sep", "Sep"], "out": ["oct", "Oct"], "nov": ["nov", "Nov"], "dez": ["dic", "Dec"],
    "Sinal e pagamento": ["Seña y pago", "Deposit and payment"], "Cancelamento": ["Cancelación", "Cancellation"], "Pets": ["Mascotas", "Pets"], "Horários": ["Horarios", "Times"],
    "Sinal de 50% para confirmar a reserva via PIX. Saldo no check-in. Cancelamento com até 30 dias: devolução do sinal; depois disso o sinal vira crédito para remarcação em até 6 meses.": ["Seña del 50% para confirmar la reserva por PIX (transferencia brasileña). El resto se paga en el check-in. Cancelación con 30 días o más: se devuelve la seña; después, la seña queda como crédito para cambiar la fecha dentro de 6 meses.", "50% deposit to confirm the booking via PIX (Brazilian bank transfer). Balance due at check-in. Cancel 30 or more days ahead and the deposit is refunded; after that it becomes credit to rebook within 6 months."],
    "Cancelamento com até 30 dias: devolução do sinal; depois disso o sinal vira crédito para remarcação em até 6 meses.": ["Cancelación con 30 días o más: se devuelve la seña; después, la seña queda como crédito para cambiar la fecha dentro de 6 meses.", "Cancel 30 or more days ahead and the deposit is refunded; after that it becomes credit to rebook within 6 months."],
    "Pets são bem-vindos com aviso prévio. Pedimos que fiquem sempre acompanhados, fora das camas e da área da piscina e do restaurante. Consulte a recepção.": ["Las mascotas son bienvenidas con aviso previo. Pedimos que estén siempre acompañadas y fuera de las camas, la piscina y el restaurante. Consulta con la recepción.", "Pets are welcome with advance notice. Please keep them with you at all times and off the beds, the pool area and the restaurant. Ask the front desk."],
    "Check-in a partir das 14h e check-out até as 12h. Portaria das 7h às 19h.": ["Check-in desde las 14 h y check-out hasta las 12 h. Recepción de 7 a 19 h.", "Check-in from 2 pm, check-out by 12 noon. Front desk open 7 am to 7 pm."],
    "Check-in a partir das 14h e check-out até as 12h.": ["Check-in desde las 14 h y check-out hasta las 12 h.", "Check-in from 2 pm, check-out by 12 noon."],
    "Pedimos um sinal para garantir a reserva; o saldo é pago no check-in.": ["Pedimos una seña para garantizar la reserva; el resto se paga en el check-in.", "We ask for a deposit to secure the booking; the balance is paid at check-in."],
    "Consulte a política de cancelamento com a recepção.": ["Consulta la política de cancelación con la recepción.", "Ask the front desk about the cancellation policy."],
    "Fale com a recepção antes de trazer seu pet.": ["Habla con la recepción antes de traer a tu mascota.", "Talk to the front desk before bringing your pet."],
    /* galeria, vídeos, final */
    "Galeria": ["Galería", "Gallery"], "Dias na Maré": ["Días en Maré", "Days at Maré"], "Vídeos": ["Videos", "Videos"], "A Maré em movimento": ["Maré en movimiento", "Maré in motion"],
    "Nascer do sol na praia": ["Amanecer en la playa", "Sunrise on the beach"], "Fechar vídeo": ["Cerrar video", "Close video"],
    "Monte sua reserva em 1 minuto": ["Arma tu reserva en 1 minuto", "Plan your stay in 1 minute"],
    "Escolha as datas e as suítes, veja o valor e envie o pedido pelo WhatsApp. A recepção confirma e manda os dados para pagamento.": ["Elige las fechas y las suites, mira el precio y envía el pedido por WhatsApp. La recepción confirma y te manda los datos para el pago.", "Choose your dates and suites, see the price and send your request on WhatsApp. The front desk confirms and sends payment details."],
    "Falar no WhatsApp": ["Hablar por WhatsApp", "Chat on WhatsApp"],
    /* rodapé */
    "Fale com a pousada": ["Habla con la posada", "Contact the inn"], "Recepção, WhatsApp": ["Recepción, WhatsApp", "Front desk, WhatsApp"], "Conversar": ["Escribir", "Chat"],
    "Copiar": ["Copiar", "Copy"], "Copiado": ["Copiado", "Copied"], "E-mail": ["Correo", "Email"], "Escrever": ["Escribir", "Write"], "Onde estamos": ["Dónde estamos", "Where we are"],
    "Área da pousada": ["Área de la posada", "Staff area"], "Site criado por": ["Sitio creado por", "Website by"],
    "Pousada Maré · Cumuruxatiba, BA ·": ["Pousada Maré · Cumuruxatiba, Bahía ·", "Pousada Maré · Cumuruxatiba, Bahia, Brazil ·"],
    "Pousada Maré · Cumuruxatiba, Bahia": ["Pousada Maré · Cumuruxatiba, Bahía", "Pousada Maré · Cumuruxatiba, Bahia, Brazil"],
    "Conversar no WhatsApp": ["Escribir por WhatsApp", "Chat on WhatsApp"], "Fechar": ["Cerrar", "Close"],
    "WhatsApp de Lorena Bragança": ["WhatsApp de Lorena Bragança", "Lorena Bragança on WhatsApp"], "Instagram de Lorena Bragança": ["Instagram de Lorena Bragança", "Lorena Bragança on Instagram"],
    /* reserva */
    "Sua estadia": ["Tu estadía", "Your stay"], "Escolha as datas e quantas pessoas vêm.": ["Elige las fechas y cuántas personas vienen.", "Choose your dates and how many people are coming."],
    "Seus dados": ["Tus datos", "Your details"], "Datas": ["Fechas", "Dates"], "Enviar": ["Enviar", "Send"],
    "Para começar, seu nome e WhatsApp. Assim a recepção fala com você.": ["Para empezar, tu nombre y WhatsApp. Así la recepción puede hablar contigo.", "To start, your name and WhatsApp number, so the front desk can reach you."],
    "Nome completo": ["Nombre completo", "Full name"], "Cidade": ["Ciudad", "City"], "Algum pedido especial?": ["¿Algún pedido especial?", "Any special requests?"],
    "Aniversário, chegada depois das 19h, berço, acessibilidade": ["Cumpleaños, llegada después de las 19 h, cuna, accesibilidad", "Birthday, arriving after 7 pm, cot, accessibility"],
    "Usamos estes dados só para responder sobre esta reserva.": ["Usamos estos datos solo para responder sobre esta reserva.", "We only use these details to reply about this booking."],
    "Usamos estes dados só para responder sobre esta reserva. O que você preencher fica salvo para a recepção poder te ajudar, mesmo que você não envie.": ["Usamos estos datos solo para responder sobre esta reserva. Lo que completes queda guardado para que la recepción pueda ayudarte, aunque no lo envíes.", "We only use these details to reply about this booking. What you fill in is saved so the front desk can help you, even if you don't send it."],
    "Escolher as datas": ["Elegir las fechas", "Choose dates"], "Mês anterior": ["Mes anterior", "Previous month"], "Próximo mês": ["Mes siguiente", "Next month"],
    "feriado ou temporada, com valores especiais": ["feriado o temporada, con precios especiales", "holiday or peak season, special rates"],
    "Adultos": ["Adultos", "Adults"], "a partir de 13 anos": ["desde 13 años", "13 and over"], "Crianças": ["Niños", "Children"], "até 12 anos": ["hasta 12 años", "up to 12"],
    "Vou levar meu pet": ["Voy a llevar a mi mascota", "I'm bringing my pet"], "a recepção explica os cuidados": ["la recepción te explica las normas", "the front desk will explain the rules"],
    "Menos": ["Menos", "Fewer"], "Mais": ["Más", "More"], "Voltar": ["Volver", "Back"], "Escolha a chegada e a saída": ["Elige la llegada y la salida", "Choose check-in and check-out"],
    "Ver as suítes": ["Ver las suites", "See the suites"], "Agora toque no dia da saída.": ["Ahora toca el día de salida.", "Now tap your check-out day."],
    "As suítes": ["Las suites", "The suites"], "Escolha as suítes. A recepção confirma a disponibilidade com você.": ["Elige las suites. La recepción te confirma la disponibilidad.", "Choose your suites. The front desk will confirm availability with you."],
    "Calculando os valores…": ["Calculando los precios…", "Working out prices…"], "Revisar o pedido": ["Revisar el pedido", "Review request"],
    "Quem fica em cada suíte": ["Quién se queda en cada suite", "Who stays in each suite"], "Cada suíte precisa de pelo menos um adulto.": ["Cada suite necesita al menos un adulto.", "Each suite needs at least one adult."],
    "valor sob consulta": ["precio a consultar", "price on request"], "Ajustar a saída": ["Ajustar la salida", "Change check-out"],
    "Essas datas ainda não estão abertas no site, mas você pode enviar o pedido: a recepção verifica e responde pelo WhatsApp.": ["Estas fechas aún no están abiertas en el sitio, pero puedes enviar el pedido: la recepción lo revisa y responde por WhatsApp.", "These dates aren't open on the website yet, but you can still send your request: the front desk will check and reply on WhatsApp."],
    "Não foi possível calcular os valores agora. Continue e a recepção passa tudo pelo WhatsApp.": ["No pudimos calcular los precios ahora. Continúa y la recepción te pasa todo por WhatsApp.", "We couldn't work out prices right now. Carry on and the front desk will send everything on WhatsApp."],
    "Tudo certo?": ["¿Todo bien?", "All set?"], "Confira e envie pelo WhatsApp.": ["Revisa y envía por WhatsApp.", "Check and send on WhatsApp."], "Nome": ["Nombre", "Name"],
    "Enviar pelo WhatsApp": ["Enviar por WhatsApp", "Send on WhatsApp"], "Pedido enviado": ["Pedido enviado", "Request sent"], "A recepção responde pelo WhatsApp.": ["La recepción responde por WhatsApp.", "The front desk will reply on WhatsApp."],
    "Até breve.": ["Hasta pronto.", "See you soon."], "toque aqui": ["toca aquí", "tap here"],
    "Seu pedido foi para o WhatsApp da recepção, que confirma a disponibilidade e envia os dados para pagamento. Se o WhatsApp não abriu,": ["Tu pedido fue al WhatsApp de la recepción, que confirma la disponibilidad y envía los datos para el pago. Si WhatsApp no se abrió,", "Your request went to the front desk's WhatsApp. They'll confirm availability and send payment details. If WhatsApp didn't open,"],
    "Montar reserva ": ["Reservar ", "Book your stay "],
    "Marque “Li e concordo” para enviar": ["Marca “Leí y acepto” para enviar", "Tick “I agree” to send"],
    "Condições da reserva": ["Condiciones de la reserva", "Booking terms"],
    "Pedimos um sinal para garantir a reserva; o saldo é pago no check-in. Consulte a política de cancelamento com a recepção.": ["Pedimos una seña para garantizar la reserva; el resto se paga en el check-in. Consulta la política de cancelación con la recepción.", "We ask for a deposit to secure the booking; the balance is paid at check-in. Ask the front desk about the cancellation policy."],
    "Menores de 18 anos que não estiverem com pai, mãe ou responsável legal precisam de autorização escrita deles, com firma reconhecida em cartório (ECA, art. 82). Traga o original no check-in.": ["Los menores de 18 años que no viajen con su padre, madre o tutor legal necesitan una autorización escrita de ellos, con firma certificada ante notario (ley brasileña, ECA art. 82). Trae el original al check-in.", "Under-18s not travelling with a parent or legal guardian need their written authorisation with a notarised signature (Brazilian law, ECA art. 82). Please bring the original to check-in."],
    "Li e concordo com as condições da reserva e com a": ["Leí y acepto las condiciones de la reserva y la", "I have read and agree to the booking terms and the"],
    "Política de Privacidade": ["Política de Privacidad", "Privacy Policy"],
    /* reserva em 3 passos */
    "Datas": ["Fechas", "Dates"], "Suíte": ["Suite", "Suite"], "Enviar": ["Enviar", "Send"],
    "Escolha a suíte": ["Elige la suite", "Choose your suite"], "Quase lá": ["Ya casi", "Almost done"],
    "Toque na suíte que preferir. O valor já é o total da estadia.": ["Toca la suite que prefieras. El precio ya es el total de la estadía.", "Tap the suite you like. The price is already the total for your stay."],
    "Falta pouco: seu nome e WhatsApp para a recepção confirmar.": ["Falta poco: tu nombre y WhatsApp para que la recepción confirme.", "Nearly there: your name and WhatsApp so the front desk can confirm."],
    "Continuar": ["Continuar", "Continue"], "Escolher": ["Elegir", "Choose"], "✓ Escolhida": ["✓ Elegida", "✓ Selected"], "Melhor preço": ["Mejor precio", "Best price"],
    "Não há suítes livres suficientes para o grupo": ["No hay suites libres suficientes para el grupo", "Not enough free suites of this type for your group"],
    "Prefere combinar suítes diferentes?": ["¿Prefieres combinar suites diferentes?", "Prefer to mix different suites?"],
    "Voltar para a escolha simples": ["Volver a la elección simple", "Back to the simple choice"],
    "Alterar": ["Cambiar", "Change"], "Cidade e pedidos especiais (opcional)": ["Ciudad y pedidos especiales (opcional)", "City and special requests (optional)"],
    "Preencha nome e WhatsApp": ["Completa nombre y WhatsApp", "Fill in name and WhatsApp"],
    /* cardápio */
    "Cardápio do Restaurante Maré": ["Menú del Restaurante Maré", "Maré Restaurant menu"], "Fechar cardápio": ["Cerrar menú", "Close menu"], "Tudo": ["Todo", "All"],
    "Almoço das 12h às 15h, petiscos até as 17h, jantar com pedido das 15h às 19h.": ["Almuerzo de 12 a 15 h, tapas hasta las 17 h, cena con pedido de 15 a 19 h.", "Lunch 12 to 3 pm, snacks until 5 pm, dinner orders 3 to 7 pm."],
    "Valores em reais. Hóspedes podem lançar na conta da suíte.": ["Precios en reales brasileños. Los huéspedes pueden cargarlo a la cuenta de la suite.", "Prices in Brazilian reais. Guests can charge it to their suite."],
    "Pedir pelo WhatsApp": ["Pedir por WhatsApp", "Order on WhatsApp"],
    "O cardápio está sendo atualizado. Fale com o restaurante pelo WhatsApp.": ["El menú se está actualizando. Habla con el restaurante por WhatsApp.", "The menu is being updated. Contact the restaurant on WhatsApp."],
    "Pratos da casa": ["Platos de la casa", "House dishes"], "Petiscos (até 17h)": ["Tapas (hasta las 17 h)", "Snacks (until 5 pm)"], "Bebidas": ["Bebidas", "Drinks"],
    "Cervejas": ["Cervezas", "Beers"], "Drinks": ["Cócteles", "Cocktails"],
    "Paella de frutos do mar": ["Paella de mariscos", "Seafood paella"], "Receita espanhola do Isidro, para 2 pessoas": ["Receta española de Isidro, para 2 personas", "Isidro's Spanish recipe, serves 2"],
    "Moqueca de peixe": ["Moqueca de pescado", "Fish moqueca (Bahian stew)"], "Com pirão, arroz e farofa de dendê, para 2 pessoas": ["Con pirão, arroz y farofa de aceite de palma, para 2 personas", "With pirão, rice and palm-oil farofa, serves 2"],
    "Arroz de polvo": ["Arroz con pulpo", "Octopus rice"], "Polvo macio, arroz cremoso e azeite": ["Pulpo tierno, arroz cremoso y aceite de oliva", "Tender octopus, creamy rice and olive oil"],
    "Risoto de camarão": ["Risotto de camarones", "Shrimp risotto"], "Camarões frescos da costa": ["Camarones frescos de la costa", "Fresh local shrimp"],
    "Isca de peixe": ["Bocaditos de pescado", "Fried fish bites"], "Com molho tártaro": ["Con salsa tártara", "With tartar sauce"],
    "Camarão alho e óleo": ["Camarones al ajillo", "Garlic shrimp"], "Porção": ["Porción", "Portion"], "Batata frita": ["Papas fritas", "French fries"],
    "Água mineral": ["Agua mineral", "Mineral water"], "Refrigerante lata": ["Refresco en lata", "Soft drink (can)"], "Suco natural": ["Jugo natural", "Fresh juice"],
    "Frutas da estação": ["Frutas de temporada", "Seasonal fruit"], "Água de coco": ["Agua de coco", "Coconut water"], "Gelada": ["Bien fría", "Chilled"],
    "Cerveja long neck": ["Cerveza long neck", "Beer (long neck)"], "Cerveja 600 ml": ["Cerveza 600 ml", "Beer 600 ml"], "Caipirinha": ["Caipiriña", "Caipirinha"],
    "Limão, cachaça artesanal": ["Lima, cachaza artesanal", "Lime, craft cachaça"], "Caipiroska de frutas": ["Caipiroska de frutas", "Fruit caipiroska"],
    "Morango, maracujá ou kiwi": ["Fresa, maracuyá o kiwi", "Strawberry, passion fruit or kiwi"]
  };
  var PES = ["persona", "person"], PESS = ["personas", "people"], NO = ["noche", "night"], NOS = ["noches", "nights"];
  var MES = { pt: "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "), es: "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), en: "January February March April May June July August September October November December".split(" ") };
  var pl = function (n, a, b) { return n + " " + (+n === 1 ? a[I] : b[I]); };
  var R = [
    [/^(\d+) pessoas?$/, function (m) { return pl(m[1], PES, PESS); }],
    [/^Até (\d+) pessoas?$/, function (m) { return (I ? "Up to " : "Hasta ") + pl(m[1], PES, PESS); }],
    [/^Até (\d+) pessoas?\. (.+)$/, function (m) { return (I ? "Up to " : "Hasta ") + pl(m[1], PES, PESS) + ". " + (tr(m[2]) || m[2]); }],
    [/^Até (\d+) pessoas? por suíte\. (.*)$/, function (m) { return (I ? "Up to " : "Hasta ") + pl(m[1], PES, PESS) + (I ? " per suite. " : " por suite. ") + (tr(m[2]) || m[2]); }],
    [/^no total · (\d+) noites?( · (\d+) suítes)?$/, function (m) { return (I ? "in total · " : "en total · ") + pl(m[1], NO, NOS) + (m[3] ? " · " + m[3] + " suites" : ""); }],
    [/^(\d+) noites? · (\d+) adultos?(?: e (\d+) crianças?)?(, com pet)?$/, function (m) { return pl(m[1], NO, NOS) + " · " + pl(m[2], ["adulto", "adult"], ["adultos", "adults"]) + (m[3] ? (I ? " and " : " y ") + pl(m[3], ["niño", "child"], ["niños", "children"]) : "") + (m[4] ? (I ? ", with pet" : ", con mascota") : ""); }],
    [/^Total (R\$\s[\d.,]+) · sinal de (\d+)% \((R\$\s[\d.,]+)\) para confirmar$/, function (m) { return "Total " + m[1] + (I ? " · " + m[2] + "% deposit (" + m[3] + ") to confirm" : " · seña del " + m[2] + "% (" + m[3] + ") para confirmar"); }],
    [/^Foto (\d+)$/, function (m) { return (I ? "Photo " : "Foto ") + m[1]; }],
    [/^(\d+) noites?$/, function (m) { return pl(m[1], NO, NOS); }],
    [/^por (\d+) noites?$/, function (m) { return (I ? "for " : "por ") + pl(m[1], NO, NOS); }],
    [/^Total, (\d+) noites?$/, function (m) { return "Total, " + pl(m[1], NO, NOS); }],
    [/^a (R\$\s.+)$/, function (m) { return (I ? "to " : "a ") + m[1]; }],
    [/^Hoje, (.+)$/, function (m) { return (I ? "Today, " : "Hoy, ") + (tr(m[1]) || tr(m[1].charAt(0).toUpperCase() + m[1].slice(1)) || m[1]).toLowerCase(); }],
    [/^(\d+) adultos?(?: e (\d+) crianças?)?(, com pet)?$/, function (m) { return pl(m[1], ["adulto", "adult"], ["adultos", "adults"]) + (m[2] ? (I ? " and " : " y ") + pl(m[2], ["niño", "child"], ["niños", "children"]) : "") + (m[3] ? (I ? ", with a pet" : ", con mascota") : ""); }],
    [/^(.+), (\d+) pessoas?$/, function (m) { var t = tr(m[1]); return t ? t + ", " + pl(m[2], PES, PESS) : null; }],
    [/^Adultos (.*)$/, function (m) { return (I ? "Adults " : "Adultos ") + m[1]; }],
    [/^Crianças (.*)$/, function (m) { return (I ? "Children " : "Niños ") + m[1]; }],
    [/^Suíte (\d+)(.*)$/, function (m) { return "Suite " + m[1] + (m[2] ? m[2].replace("Acessível", I ? "Accessible" : "Accesible") : ""); }],
    [/^Para confirmar, a recepção pede um sinal de (\d+)% \((R\$\s[^)]+)\) e envia os dados para pagamento pelo WhatsApp\.$/, function (m) { return I ? "To confirm, the front desk asks for a " + m[1] + "% deposit (" + m[2] + ") and sends payment details on WhatsApp." : "Para confirmar, la recepción pide una seña del " + m[1] + "% (" + m[2] + ") y envía los datos para el pago por WhatsApp."; }],
    [/^Essas suítes acomodam (\d+) pessoas e vocês são (\d+)\. Escolha mais uma\.$/, function (m) { return I ? "These suites fit " + m[1] + " people and you are " + m[2] + ". Choose one more." : "Estas suites alojan a " + m[1] + " personas y ustedes son " + m[2] + ". Elige una más."; }],
    [/^Nessas datas, as suítes livres acomodam até (\d+) pessoas?\.$/, function (m) { return I ? "For these dates, the available suites fit up to " + pl(m[1], PES, PESS) + "." : "En estas fechas, las suites libres alojan hasta " + pl(m[1], PES, PESS) + "."; }],
    [/^Nesse período a estadia mínima é de (\d+) noites\.$/, function (m) { return I ? "For these dates the minimum stay is " + m[1] + " nights." : "En este período la estadía mínima es de " + m[1] + " noches."; }],
    [/^(\d+) de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)$/, function (m) { var k = MES.pt.indexOf(m[2]); return I ? MES.en[k] + " " + m[1] : m[1] + " de " + MES.es[k]; }],
    [/^(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (\d{4})$/, function (m) { var k = MES.pt.indexOf(m[1]); return I ? MES.en[k] + " " + m[2] : MES.es[k] + " de " + m[2]; }]
  ];
  var SEM = [["D", "L", "M", "X", "J", "V", "S"], ["S", "M", "T", "W", "T", "F", "S"]];
  function tr(t) {
    if (Object.prototype.hasOwnProperty.call(D, t)) return D[t][I];
    for (var i = 0; i < R.length; i++) { var m = t.match(R[i][0]); if (m) { var r = R[i][1](m); if (r != null) return r; } }
    return null;
  }
  window.mareT = function (t) { return L === "pt" ? t : (tr(t) || t); };
  /* mensagem de WhatsApp: a recepção lê em português, então avisamos o idioma */
  var OLA = { "Olá! Vim pelo site da Pousada Maré.": ["¡Hola! Vengo del sitio web de Pousada Maré.", "Hi! I found you on the Pousada Maré website."],
    "Olá! Vim pelo site e gostaria de saber como fazer meu casamento na Pousada Maré.": ["¡Hola! Vengo del sitio y me gustaría saber cómo hacer mi boda en Pousada Maré.", "Hi! I came from the website and would like to know about having my wedding at Pousada Maré."],
    "Olá! Gostaria de reservar uma mesa no Restaurante Maré.": ["¡Hola! Me gustaría reservar una mesa en el Restaurante Maré.", "Hi! I'd like to book a table at Maré Restaurant."],
    "Olá! Vi o cardápio no site e gostaria de fazer um pedido ou reservar uma mesa no Restaurante Maré.": ["¡Hola! Vi el menú en el sitio y me gustaría hacer un pedido o reservar una mesa en el Restaurante Maré.", "Hi! I saw the menu on the website and would like to order or book a table at Maré Restaurant."],
    "Olá! Gostaria de consultar valores e datas na Pousada Maré.": ["¡Hola! Quisiera consultar precios y fechas en Pousada Maré.", "Hi! I'd like to ask about prices and dates at Pousada Maré."] };
  window.mareZap = function (m) {
    if (L === "pt" || !m) return m;
    if (OLA[m]) return OLA[m][I] + (I ? " (I speak English)" : " (Hablo español)");
    return (I ? "Hi! I'm writing in English.\n\n" : "¡Hola! Escribo en español.\n\n") + m;
  };

  /* troca de textos na tela */
  var W = new WeakMap(), ATR = ["placeholder", "aria-label", "title", "alt"], escrevendo = false;
  function txt(n) {
    var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest("[data-sem-trad]"))) return;
    var cur = n.nodeValue, st = W.get(n), pt = st && cur === st.out ? st.pt : cur;
    var k = pt.replace(/\s+/g, " ").trim(); if (!k) return;
    var out;
    if (p.parentNode && p.parentNode.classList && p.parentNode.classList.contains("sem") && k.length === 1) { var ix = [].indexOf.call(p.parentNode.children, p); out = SEM[I][ix] || k; }
    else { var t = tr(k); if (t == null) { W.set(n, { pt: pt, out: cur }); return; } out = pt.indexOf(k) >= 0 ? pt.replace(k, t) : (pt.match(/^\s*/)[0] + t + pt.match(/\s*$/)[0]); }
    W.set(n, { pt: pt, out: out }); if (out !== cur) n.nodeValue = out;
  }
  function atr(el) {
    var st = W.get(el) || {};
    ATR.forEach(function (a) {
      if (!el.hasAttribute(a)) return; var cur = el.getAttribute(a), s = st[a], pt = s && cur === s.out ? s.pt : cur, t = tr(pt.trim());
      if (t == null) { st[a] = { pt: pt, out: cur }; return; } st[a] = { pt: pt, out: t }; if (t !== cur) el.setAttribute(a, t);
    });
    W.set(el, st);
  }
  function passa(raiz) {
    if (raiz.nodeType === 3) { txt(raiz); return; }
    if (raiz.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(raiz.nodeName)) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) txt(n);
    if (raiz.hasAttribute && ATR.some(function (a) { return raiz.hasAttribute(a); })) atr(raiz);
    raiz.querySelectorAll && raiz.querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach(atr);
  }
  var ob;
  function tudo(ms) {
    if (escrevendo) return; escrevendo = true;
    try { if (ms) ms.forEach(function (m) { if (m.type === "characterData") txt(m.target); else if (m.type === "attributes") atr(m.target); else m.addedNodes.forEach(passa); }); else passa(document.body); }
    finally { if (ob) ob.takeRecords(); escrevendo = false; }
  }
  /* seletor de idioma */
  function seletor() {
    var css = document.createElement("style");
    css.textContent = ".lang{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(127,127,127,.16);flex:none}.lang button{border:0;background:none;color:inherit;font:inherit;font-size:12.5px;font-weight:700;padding:6px 9px;border-radius:999px;cursor:pointer;letter-spacing:.02em}.lang button[aria-pressed=true]{background:#fff;color:#0B3B45}header .lang{margin-left:4px}.menu-tela .lang{align-self:flex-start;margin-top:14px;background:rgba(11,59,69,.08);color:#0B3B45}.menu-tela .lang button{font-size:15px;padding:9px 14px}@media (max-width:900px){header .lang{margin-left:auto}header .lang+.abre{margin-left:0}}";
    document.head.appendChild(css);
    var h = function () { return '<div class="lang" role="group" aria-label="Idioma / Language" data-sem-trad>' + [["pt", "PT", "Português"], ["es", "ES", "Español"], ["en", "EN", "English"]].map(function (x) { return '<button type="button" data-lang="' + x[0] + '" aria-pressed="' + (x[0] === L) + '" title="' + x[2] + '" lang="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
    var ab = document.querySelector("header .abre"); if (ab) ab.insertAdjacentHTML("beforebegin", h());
    var mt = document.querySelector(".menu-tela .btn"); if (mt) mt.insertAdjacentHTML("afterend", h());
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-lang]"); if (!b) return; var l = b.dataset.lang; if (l === L) return;
      try { localStorage.mareLang = l; sessionStorage.mareY = String(scrollY); } catch (x) {}
      var u = new URL(location.href); u.searchParams.delete("lang"); location.replace(u.toString());
    });
    try { var y = sessionStorage.mareY; if (y) { sessionStorage.removeItem("mareY"); setTimeout(function () { scrollTo(0, +y); }, 60); } } catch (x) {}
  }
  function inicia() {
    seletor();
    if (L === "pt") return;
    var tt = { "Pousada Maré · Cumuruxatiba, Bahia": ["Pousada Maré · Cumuruxatiba, Bahía", "Pousada Maré · Beachfront inn in Cumuruxatiba, Bahia, Brazil"] };
    if (tt[document.title]) document.title = tt[document.title][I];
    tudo();
    ob = new MutationObserver(tudo);
    ob.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia); else inicia();
})();
