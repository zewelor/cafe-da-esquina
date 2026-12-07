/* Café da Esquina — authored content.
   European Portuguese (pt-PT) at CEFR A2, with Polish as the learner's language. */
(() => {
  const MENU = [
    // Bebidas
    { id: 'cafe', cat: 'bebidas', pt: 'café', plural: 'cafés', pl: 'espresso / bica', price: 0.80, gender: 'm', icon: 'coffee' },
    { id: 'galao', cat: 'bebidas', pt: 'galão', plural: 'galões', pl: 'kawa z mlekiem', price: 1.40, gender: 'm', icon: 'galao' },
    { id: 'meia', cat: 'bebidas', pt: 'meia de leite', plural: 'meias de leite', pl: 'kawa pół na pół', price: 1.20, gender: 'f', icon: 'halfcup' },
    { id: 'cha', cat: 'bebidas', pt: 'chá', plural: 'chás', pl: 'herbata', price: 1.00, gender: 'm', icon: 'tea' },
    { id: 'sumo', cat: 'bebidas', pt: 'sumo de laranja', plural: 'sumos de laranja', pl: 'sok pomarańczowy', price: 1.80, gender: 'm', icon: 'juice' },
    { id: 'agua', cat: 'bebidas', pt: 'água com gás', plural: 'águas com gás', pl: 'woda gazowana', price: 1.20, gender: 'f', icon: 'water' },
    { id: 'limonada', cat: 'bebidas', pt: 'limonada', plural: 'limonadas', pl: 'lemonada', price: 1.60, gender: 'f', icon: 'lemonade' },
    { id: 'vinho', cat: 'bebidas', pt: 'vinho tinto', plural: 'vinhos tintos', pl: 'czerwone wino', price: 2.50, gender: 'm', icon: 'wine' },
    { id: 'cerveja', cat: 'bebidas', pt: 'cerveja', plural: 'cervejas', pl: 'piwo', price: 1.50, gender: 'f', icon: 'beer' },
    // Comida
    { id: 'pastel', cat: 'comida', pt: 'pastel de nata', plural: 'pastéis de nata', pl: 'ciastko z kremem', price: 1.20, gender: 'm', icon: 'tart' },
    { id: 'croissant', cat: 'comida', pt: 'croissant', plural: 'croissants', pl: 'rogalik', price: 1.10, gender: 'm', icon: 'croissant' },
    { id: 'torrada', cat: 'comida', pt: 'torrada', plural: 'torradas', pl: 'grzanka', price: 1.50, gender: 'f', icon: 'toast' },
    { id: 'sandes', cat: 'comida', pt: 'sandes de queijo', plural: 'sandes de queijo', pl: 'kanapka z serem', price: 2.20, gender: 'f', icon: 'sandwich' },
    { id: 'tosta', cat: 'comida', pt: 'tosta mista', plural: 'tostas mistas', pl: 'tost z szynką i serem', price: 2.80, gender: 'f', icon: 'tosta' },
    { id: 'bolo', cat: 'comida', pt: 'bolo de arroz', plural: 'bolos de arroz', pl: 'ciastko ryżowe', price: 1.30, gender: 'm', icon: 'cake' },
    { id: 'sopa', cat: 'comida', pt: 'sopa do dia', plural: 'sopas do dia', pl: 'zupa dnia', price: 2.50, gender: 'f', icon: 'soup' },
    { id: 'salada', cat: 'comida', pt: 'salada', plural: 'saladas', pl: 'sałatka', price: 3.50, gender: 'f', icon: 'salad' },
    { id: 'bacalhau', cat: 'comida', pt: 'bacalhau à Brás', plural: 'bacalhau à Brás', pl: 'dorsz à Brás', price: 8.50, gender: 'm', icon: 'fish' },
    { id: 'arroz', cat: 'comida', pt: 'arroz de pato', plural: 'arroz de pato', pl: 'ryż z kaczką', price: 7.50, gender: 'm', icon: 'rice' },
    { id: 'frango', cat: 'comida', pt: 'frango assado', plural: 'frangos assados', pl: 'pieczony kurczak', price: 6.50, gender: 'm', icon: 'chicken' },
  ];

  const EXTRAS = [
    { id: 'sem_acucar', pt: 'sem açúcar', pl: 'bez cukru', icon: '∅' },
    { id: 'com_canela', pt: 'com canela', pl: 'z cynamonem', icon: '✦' },
    { id: 'para_levar', pt: 'para levar', pl: 'na wynos', icon: '↗' },
    { id: 'sem_gelo', pt: 'sem gelo', pl: 'bez lodu', icon: '∅' },
    { id: 'com_manteiga', pt: 'com manteiga', pl: 'z masłem', icon: '+' },
    { id: 'sem_manteiga', pt: 'sem manteiga', pl: 'bez masła', icon: '∅' },
    { id: 'com_leite', pt: 'com leite', pl: 'z mlekiem', icon: '+' },
  ];

  const ASKS = {
    sem_acucar: {
      pt: 'Desculpe, a bica tem açúcar?',
      pl: 'Przepraszam, czy ta bica ma cukier?',
      options: [
        { pt: 'Não, não tem. Pediu sem açúcar.', pl: 'Nie, nie ma. To bez cukru.', ok: true, why: '„Tem” opisuje zawartość. „Sem açúcar” znaczy „bez cukru”.' },
        { pt: 'Não, não está. Pediu sem açúcar.', pl: 'Nie, nie jest. To bez cukru.', ok: false, why: 'Stan opisujemy przez „estar”, ale zawartość przez „ter”. Kawa „tem” cukier albo „não tem”.' },
        { pt: 'Não, não é. Pediu sem açúcar.', pl: 'Nie, nie jest. To bez cukru.', ok: false, why: '„É” służy do cech trwałych. Tu chodzi o zawartość → „não tem”.' },
      ],
    },
    tem_suco: {
      pt: 'Tem sumo natural?',
      pl: 'Czy macie świeży sok?',
      options: [
        { pt: 'Tenho, sim. De laranja ou de maçã?', pl: 'Mam, tak. Pomarańczowy czy jabłkowy?', ok: false, why: '„Tenho” = ja mam. Pracujesz w kawiarni, więc mówisz w imieniu lokalu: „temos”.' },
        { pt: 'Temos, sim. De laranja ou de maçã?', pl: 'Mamy, tak. Pomarańczowy czy jabłkowy?', ok: true, why: '„Temos” = my mamy. Naturalna odpowiedź obsługi: „Temos, sim”.' },
        { pt: 'Tem, sim. De laranja ou de maçã?', pl: 'Ma, tak. Pomarańczowy czy jabłkowy?', ok: false, why: '„Tem” = on/ona ma. Brakuje osoby „my” → „temos”.' },
      ],
    },
    para_levar: {
      pt: 'Pode pôr a sandes para levar?',
      pl: 'Czy można zapakować kanapkę na wynos?',
      options: [
        { pt: 'Claro, ponho já.', pl: 'Jasne, już pakuję.', ok: true, why: '„Ponho” = ja kładę/wkładam. „Já” = już.' },
        { pt: 'Claro, pões já.', pl: 'Jasne, ty już kładziesz.', ok: false, why: '„Pões” to forma „ty”. Mówisz o sobie → „ponho”.' },
        { pt: 'Claro, põe já.', pl: 'Jasne, on/ona już kładzie.', ok: false, why: '„Põe” to forma „on/ona”. Mówisz o sobie → „ponho”.' },
      ],
    },
    guardanapo: {
      pt: 'Pode trazer mais um guardanapo?',
      pl: 'Czy można przynieść jeszcze jedną serwetkę?',
      options: [
        { pt: 'Claro, já trazes um.', pl: 'Jasne, ty już przynosisz jedną.', ok: false, why: '„Trazes” = ty przynosisz. Obsługujesz klienta → „trago” (ja przynoszę).' },
        { pt: 'Claro, já trago uma.', pl: 'Jasne, już przynoszę jedną.', ok: false, why: '„Guardanapo” jest rodzaju męskiego → „um guardanapo”, nie „uma”.' },
        { pt: 'Claro, já trago um.', pl: 'Jasne, już przynoszę jedną.', ok: true, why: '„Trago” = ja przynoszę. „Um guardanapo” — rodzaj męski.' },
      ],
    },
    mesa: {
      pt: 'Tem uma mesa para duas pessoas?',
      pl: 'Czy jest stolik dla dwóch osób?',
      options: [
        { pt: 'Temos, sim. É aquele ali.', pl: 'Mamy, tak. Tamten stolik.', ok: false, why: '„Mesa” jest żeńska → „aquela”, nie „aquele”.' },
        { pt: 'Temos, sim. São aquela ali.', pl: 'Mamy, tak. Są tamten tam.', ok: false, why: 'Jeden stolik → „é”. „São” to liczba mnoga.' },
        { pt: 'Temos, sim. É aquela ali.', pl: 'Mamy, tak. Tamten stolik.', ok: true, why: '„Mesa” → żeńska „aquela”; jeden stolik → „é”.' },
      ],
    },
    cartao: {
      pt: 'Posso pagar com cartão?',
      pl: 'Czy mogę zapłacić kartą?',
      options: [
        { pt: 'Podes, sim. A máquina está aqui.', pl: 'Możesz, tak. Terminal jest tutaj.', ok: false, why: '„Podes” to nieformalne „ty”. Klientowi mówimy formalnie „pode”.' },
        { pt: 'Pode, sim. A máquina está aqui.', pl: 'Może pan, tak. Terminal jest tutaj.', ok: true, why: 'Forma grzecznościowa do klienta: „pode” (o senhor / a senhora).' },
        { pt: 'Posso, sim. A máquina está aqui.', pl: 'Mogę, tak. Terminal jest tutaj.', ok: false, why: '„Posso” = ja mogę. Odpowiadasz o możliwości klienta → „pode”.' },
      ],
    },
    conta: {
      pt: 'A conta, por favor.',
      pl: 'Rachunek, proszę.',
      options: [
        { pt: 'Claro. Aqui está o conta.', pl: 'Jasne. Oto rachunek.', ok: false, why: '„Conta” jest żeńska → „a conta”.' },
        { pt: 'Claro. Aqui estão a conta.', pl: 'Jasne. Oto rachunek.', ok: false, why: 'Jedna conta → „está”. „Estão” to liczba mnoga.' },
        { pt: 'Claro. Aqui está a conta.', pl: 'Jasne. Oto rachunek.', ok: true, why: '„Conta” jest żeńska (a conta) i pojedyncza (está).' },
      ],
    },
    sopa_quente: {
      pt: 'A sopa está quente?',
      pl: 'Czy zupa jest gorąca?',
      options: [
        { pt: 'É, sim. Acabou de sair.', pl: 'Jest, tak. Właśnie wyszła.', ok: false, why: 'Temperatura to stan chwilowy → „está”. „É” opisuje cechę trwałą.' },
        { pt: 'Tem, sim. Acabou de sair.', pl: 'Ma, tak. Właśnie wyszła.', ok: false, why: '„Ter” = mieć. Tu potrzebujemy „estar” dla stanu.' },
        { pt: 'Está, sim. Acabou de sair.', pl: 'Jest, tak. Właśnie wyszła.', ok: true, why: '„Estar” dla stanu chwilowego: gorąca zupa „está quente”.' },
      ],
    },
    cha_hortela: {
      pt: 'Este chá é de hortelã?',
      pl: 'Czy to herbata miętowa?',
      options: [
        { pt: 'É, sim. Quer açúcar?', pl: 'Tak. Czy chce pani cukier?', ok: true, why: 'Rodzaj herbaty to cecha stała → „é”.' },
        { pt: 'Está, sim. Quer açúcar?', pl: 'Jest, tak. Czy chce pani cukier?', ok: false, why: '„Estar” opisuje stan. Rodzaj herbaty → „é”.' },
        { pt: 'Tem, sim. Quer açúcar?', pl: 'Ma, tak. Czy chce pani cukier?', ok: false, why: '„Ter” = mieć. Tu mówimy, czym jest herbata → „é”.' },
      ],
    },
    aquecer_croissant: {
      pt: 'Pode aquecer o croissant?',
      pl: 'Czy można podgrzać croissanta?',
      options: [
        { pt: 'Claro, já a aqueço.', pl: 'Jasne, już go podgrzewam.', ok: false, why: '„A” to rodzaj żeński. „Croissant” jest męski → „o”.' },
        { pt: 'Claro, já o aqueço.', pl: 'Jasne, już go podgrzewam.', ok: true, why: '„Croissant” męski → „o aqueço” (podgrzewam go).' },
        { pt: 'Claro, já os aqueço.', pl: 'Jasne, już je podgrzewam.', ok: false, why: 'Jeden croissant → „o”, nie „os” (liczba mnoga).' },
      ],
    },
    preco_cafe: {
      pt: 'Quanto custa um café?',
      pl: 'Ile kosztuje kawa?',
      options: [
        { pt: 'Custam 80 cêntimos.', pl: 'Kosztują 80 centymów.', ok: false, why: 'Jedna kawa → „custa” (liczba pojedyncza).' },
        { pt: 'Custa 80 cêntimo.', pl: 'Kosztuje 80 centym.', ok: false, why: '80 to więcej niż jeden → „cêntimos” w liczbie mnogiej.' },
        { pt: 'Custa 80 cêntimos.', pl: 'Kosztuje 80 centymów.', ok: true, why: 'Jedna kawa → „custa”. 80 cêntimos — liczba mnoga.' },
      ],
    },
    preco_dois_pasteis: {
      pt: 'Quanto custam dois pastéis de nata?',
      pl: 'Ile kosztują dwa pastéis de nata?',
      options: [
        { pt: 'Custa 2,40 €.', pl: 'Kosztuje 2,40 €.', ok: false, why: 'Dwa ciastka → liczba mnoga „custam”.' },
        { pt: 'Custam 2,40 cêntimo.', pl: 'Kosztują 2,40 centym.', ok: false, why: '2,40 € to więcej niż jeden centym → „cêntimos”.' },
        { pt: 'Custam 2,40 €.', pl: 'Kosztują 2,40 €.', ok: true, why: 'Dwa pastéis → „custam”. Cena 2,40 € jest poprawna.' },
      ],
    },
    agua_gelo: {
      pt: 'A água tem gelo?',
      pl: 'Czy woda ma lód?',
      options: [
        { pt: 'Não, esta não é. Quer com gelo?', pl: 'Nie, ta nie jest. Czy dodać lód?', ok: false, why: 'Zawartość wyrażamy przez „ter”, nie „ser”.' },
        { pt: 'Não, esta não tem. Quer com gelo?', pl: 'Nie, ta nie ma. Czy dodać lód?', ok: true, why: '„Ter” = mieć zawartość. „Não tem gelo” = nie ma lodu.' },
        { pt: 'Não, esta não está. Quer com gelo?', pl: 'Nie, ta nie jest. Czy dodać lód?', ok: false, why: '„Estar” to stan. Tu chodzi o zawartość → „não tem”.' },
      ],
    },
    horario: {
      pt: 'A que horas fecha o café?',
      pl: 'O której zamyka się kawiarnia?',
      options: [
        { pt: 'Fechou à meia-noite.', pl: 'Zamknęła się o północy.', ok: false, why: '„Fechou” odnosi się do przeszłości. Pytanie dotyczy godziny zamknięcia w zwykłym rozkładzie dnia.' },
        { pt: 'Fecha à meia-noite.', pl: 'Zamyka się o północy.', ok: true, why: '„Fecha” odnosi się do kawiarni: „O café fecha à meia-noite”.' },
        { pt: 'Fechamos à meia-noite.', pl: 'Zamykamy o północy.', ok: true, why: '„Fechamos” = my zamykamy. „À meia-noite” = o północy.' },
      ],
    },
    obrigado: {
      pt: 'Muito obrigada pela ajuda!',
      pl: 'Dziękuję bardzo za pomoc!',
      options: [
        { pt: 'Por favor. Bom apetite!', pl: 'Proszę. Smacznego!', ok: false, why: '„Por favor” to prośba, nie odpowiedź na podziękowanie.' },
        { pt: 'Muito obrigada. Bom apetite!', pl: 'Dziękuję bardzo. Smacznego!', ok: false, why: 'Na podziękowanie odpowiadamy „de nada”, a nie kolejnym podziękowaniem.' },
        { pt: 'De nada. Bom apetite!', pl: 'Nie ma za co. Smacznego!', ok: true, why: '„De nada” = nie ma za co. Naturalna odpowiedź na podziękowanie.' },
      ],
    },
  };

  const AVATARS = {
    manuel: { skin: '#C98E68', hair: '#B9B3AA', shirt: '#4E6E58', style: 'cap', glasses: false, beard: false, scarf: false, earrings: false },
    rosa: { skin: '#B97A5B', hair: '#D8D3C8', shirt: '#8C4A5B', style: 'bun', glasses: true, beard: false, scarf: false, earrings: true },
    marta: { skin: '#E0B090', hair: '#A24E2E', shirt: '#D9A441', style: 'long', glasses: false, beard: false, scarf: false, earrings: true },
    tiago: { skin: '#7A4E36', hair: '#2E2620', shirt: '#3C7FA8', style: 'curly', glasses: false, beard: false, scarf: false, earrings: false },
    fatima: { skin: '#C08A64', hair: '#4A3A32', shirt: '#6B7F4E', style: 'scarf', glasses: false, beard: false, scarf: true, earrings: false },
    joao: { skin: '#D3A17C', hair: '#5B4636', shirt: '#B35C44', style: 'short', glasses: false, beard: true, scarf: false, earrings: false },
    ines: { skin: '#F0C7A8', hair: '#6B3E2E', shirt: '#7A5C8E', style: 'bun', glasses: false, beard: false, scarf: false, earrings: true },
    rui: { skin: '#A66B4A', hair: '#3A2E26', shirt: '#C96A4A', style: 'cap', glasses: false, beard: false, scarf: false, earrings: false },
    amelia: { skin: '#C08A6B', hair: '#CFC8BC', shirt: '#7A3E4E', style: 'bun', glasses: true, beard: false, scarf: false, earrings: true, apron: true },
  };

  const CUSTOMERS = [
    {
      id: 'c1', name: 'Sr. Manuel', avatar: 'manuel', thanks: 'Obrigado!',
      text: 'Bom dia! Queria um galão e um pastel de nata, por favor.',
      pl: 'Dzień dobry! Chciałbym galão i pastel de nata, proszę.',
      items: { galao: 1, pastel: 1 }, extras: [], ask: null,
      lesson: { pt: 'queria = chciałbym / chciałabym', pl: 'Uprzejma forma od „querer”. W kawiarni brzmi lepiej niż „quero”.' },
    },
    {
      id: 'c2', name: 'Dona Rosa', avatar: 'rosa', thanks: 'Obrigada!',
      text: 'Para mim, uma bica sem açúcar e uma torrada com manteiga.',
      pl: 'Dla mnie espresso (bica) bez cukru i grzanka z masłem.',
      items: { cafe: 1, torrada: 1 }, extras: ['sem_acucar', 'com_manteiga'], ask: 'sem_acucar',
      lesson: { pt: 'bica = espresso (Lisboa) · sem/com', pl: 'Bica to lizbońskie espresso; „sem” = bez, „com” = z.' },
    },
    {
      id: 'c3', name: 'Marta', avatar: 'marta', thanks: 'Obrigada!',
      text: 'Tem sumo de laranja natural? Queria um sem gelo.',
      pl: 'Czy macie świeży sok pomarańczowy? Chciałabym jeden bez lodu.',
      items: { sumo: 1 }, extras: ['sem_gelo'], ask: 'tem_suco',
      lesson: { pt: 'sumo = sok (pt-PT)', pl: 'W Portugalii mówi się „sumo”; w Brazylii „suco”. „Natural” = świeży.' },
    },
    {
      id: 'c4', name: 'Tiago', avatar: 'tiago', thanks: 'Obrigado!',
      text: 'Queria dois pastéis de nata com canela e uma meia de leite, se faz favor.',
      pl: 'Chciałbym dwa pastéis de nata z cynamonem i meia de leite, proszę.',
      items: { pastel: 2, meia: 1 }, extras: ['com_canela'], ask: null,
      lesson: { pt: 'pastel → dois pastéis · com canela', pl: 'Liczba mnoga: -el → -éis. „Com canela” = z cynamonem.' },
    },
    {
      id: 'c5', name: 'Sra. Fátima', avatar: 'fatima', thanks: 'Obrigada!',
      text: 'Uma sandes de queijo para levar, por favor.',
      pl: 'Kanapka z serem na wynos, proszę.',
      items: { sandes: 1 }, extras: ['para_levar'], ask: 'para_levar',
      lesson: { pt: 'sandes = kanapka (pt-PT)', pl: '„Para levar” = na wynos; „para aqui” = na miejscu.' },
    },
    {
      id: 'c6', name: 'Sr. João', avatar: 'joao', thanks: 'Obrigado!',
      text: 'Um café e um pastel de nata com canela, por favor.',
      pl: 'Kawę i pastel de nata z cynamonem, proszę.',
      items: { cafe: 1, pastel: 1 }, extras: ['com_canela'], ask: 'guardanapo',
      lesson: { pt: 'com canela = z cynamonem', pl: 'W Portugalii pastel de nata często podaje się z cynamonem.' },
    },
    {
      id: 'c7', name: 'Inês', avatar: 'ines', thanks: 'Obrigada!',
      text: 'Boa tarde! Para mim, uma sopa do dia e uma água com gás.',
      pl: 'Dzień dobry! Dla mnie zupa dnia i woda gazowana.',
      items: { sopa: 1, agua: 1 }, extras: [], ask: 'sopa_quente',
      lesson: { pt: 'sopa do dia = zupa dnia', pl: '„do dia” = dnia. „O dia” jest rodzaju męskiego, więc „do”, nie „da”.' },
    },
    {
      id: 'c8', name: 'Rui', avatar: 'rui', thanks: 'Obrigado!',
      text: 'Queria uma tosta mista sem manteiga e uma limonada.',
      pl: 'Chciałbym tost z szynką i serem bez masła oraz lemonadę.',
      items: { tosta: 1, limonada: 1 }, extras: ['sem_manteiga'], ask: 'cartao',
      lesson: { pt: 'tosta mista = tost z szynką i serem', pl: '„Mista” znaczy mieszana: szynka i ser. „Sem manteiga” = bez masła.' },
    },
    {
      id: 'c9', name: 'Dona Rosa', avatar: 'rosa', thanks: 'Obrigada!',
      text: 'Duas torradas com manteiga e um chá, por favor.',
      pl: 'Dwie grzanki z masłem i herbatę, proszę.',
      items: { torrada: 2, cha: 1 }, extras: ['com_manteiga'], ask: 'cha_hortela',
      lesson: { pt: 'duas torradas', pl: '„Torrada” jest żeńska → „duas torradas”.' },
    },
    {
      id: 'c10', name: 'Sr. Manuel', avatar: 'manuel', thanks: 'Obrigado!',
      text: 'Uma salada e um sumo de laranja sem gelo, por favor.',
      pl: 'Sałatkę i sok pomarańczowy bez lodu, proszę.',
      items: { salada: 1, sumo: 1 }, extras: ['sem_gelo'], ask: 'conta',
      lesson: { pt: 'sem gelo = bez lodu', pl: '„Gelo” jest męski: „o gelo”. Dlatego „sem gelo”, a nie „sem a gelo”.' },
    },
    {
      id: 'c11', name: 'Marta', avatar: 'marta', thanks: 'Obrigada!',
      text: 'Queria um café e um bolo de arroz, por favor.',
      pl: 'Chciałabym kawę i ciastko ryżowe, proszę.',
      items: { cafe: 1, bolo: 1 }, extras: [], ask: 'preco_cafe',
      lesson: { pt: 'bolo de arroz', pl: 'Lizbońskie ciastko ryżowe. „Bolo” = ciasto, „arroz” = ryż.' },
    },
    {
      id: 'c12', name: 'Tiago', avatar: 'tiago', thanks: 'Obrigado!',
      text: 'Uma sandes de queijo e uma água com gás, por favor.',
      pl: 'Kanapkę z serem i wodę gazowaną, proszę.',
      items: { sandes: 1, agua: 1 }, extras: [], ask: 'mesa',
      lesson: { pt: 'água com gás', pl: 'Woda gazowana. Niegazowana to „água sem gás”.' },
    },
    {
      id: 'c13', name: 'Sr. João', avatar: 'joao', thanks: 'Obrigado!',
      text: 'Boa noite! Queria um copo de vinho tinto e um bacalhau à Brás.',
      pl: 'Dobry wieczór! Chciałbym kieliszek czerwonego wina i bacalhau à Brás.',
      items: { vinho: 1, bacalhau: 1 }, extras: [], ask: 'conta',
      lesson: { pt: 'copo de vinho = kieliszek wina', pl: '„Bacalhau à Brás” to dorsz z ziemniakami, cebulą i jajkiem.' },
    },
    {
      id: 'c14', name: 'Sra. Fátima', avatar: 'fatima', thanks: 'Obrigada!',
      text: 'Para nós, duas cervejas e um frango assado, por favor.',
      pl: 'Dla nas dwa piwa i pieczonego kurczaka, proszę.',
      items: { cerveja: 2, frango: 1 }, extras: [], ask: 'mesa',
      lesson: { pt: 'duas cervejas', pl: '„Cerveja” jest żeńska → „duas cervejas”.' },
    },
    {
      id: 'c15', name: 'Inês', avatar: 'ines', thanks: 'Obrigada!',
      text: 'Uma sopa do dia e uma torrada sem manteiga, por favor.',
      pl: 'Zupę dnia i grzankę bez masła, proszę.',
      items: { sopa: 1, torrada: 1 }, extras: ['sem_manteiga'], ask: 'guardanapo',
      lesson: { pt: 'sem manteiga = bez masła', pl: '„Manteiga” to masło. Uważaj: masło to nie margaryna!' },
    },
    {
      id: 'c16', name: 'Rui', avatar: 'rui', thanks: 'Obrigado!',
      text: 'Queria um arroz de pato e uma limonada sem gelo.',
      pl: 'Chciałbym ryż z kaczką i lemonadę bez lodu.',
      items: { arroz: 1, limonada: 1 }, extras: ['sem_gelo'], ask: 'horario',
      lesson: { pt: 'arroz de pato', pl: 'Ryż z kaczką zapiekany w piekarniku — klasyk portugalskiej kuchni.' },
    },
    {
      id: 'c17', name: 'Sr. Manuel', avatar: 'manuel', thanks: 'Obrigado!',
      text: 'Um café e dois pastéis de nata para levar, por favor.',
      pl: 'Kawę i dwa pastéis de nata na wynos, proszę.',
      items: { cafe: 1, pastel: 2 }, extras: ['para_levar'], ask: 'preco_dois_pasteis',
      lesson: { pt: 'para levar = na wynos', pl: 'Dwa ciastka: „dois pastéis”. „Para levar” = zapakować na wynos.' },
    },
    {
      id: 'c18', name: 'Marta', avatar: 'marta', thanks: 'Obrigada!',
      text: 'Uma sandes de queijo e uma água com gás, por favor.',
      pl: 'Kanapkę z serem i wodę gazowaną, proszę.',
      items: { sandes: 1, agua: 1 }, extras: [], ask: 'agua_gelo',
      lesson: { pt: 'água com gás', pl: '„Com gás” = gazowana. „Sem gás” = niegazowana.' },
    },
    {
      id: 'c19', name: 'Tiago', avatar: 'tiago', thanks: 'Obrigado!',
      text: 'Um croissant e um café, por favor.',
      pl: 'Croissanta i kawę, proszę.',
      items: { croissant: 1, cafe: 1 }, extras: [], ask: 'aquecer_croissant',
      lesson: { pt: 'um croissant', pl: '„Croissant” jest męski: „um croissant”, „o croissant”.' },
    },
    {
      id: 'c20', name: 'Dona Rosa', avatar: 'rosa', thanks: 'Obrigada!',
      text: 'Um chá e uma torrada com manteiga, por favor.',
      pl: 'Herbatę i grzankę z masłem, proszę.',
      items: { cha: 1, torrada: 1 }, extras: ['com_manteiga'], ask: 'obrigado',
      lesson: { pt: 'chá = herbata', pl: '„Chá” jest męski: „o chá”, „um chá”.' },
    },
  ];

  const SHIFTS = [
    {
      id: 'manha', label: 'Pequeno-almoço', pl: 'Śniadanie', time: '08:00 – 11:00',
      target: 5, patience: 9, customers: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
      intro: {
        pt: 'Bom dia, Ana! Bem-vinda ao Café da Esquina. Hoje é o teu primeiro turno. Ouve com atenção, monta o tabuleiro e serve com um sorriso. Boa sorte!',
        pl: 'Dzień dobry, Ana! Witaj w Café da Esquina. Dziś twoja pierwsza zmiana. Słuchaj uważnie, przygotuj tacę i uśmiechnij się. Powodzenia!',
      },
    },
    {
      id: 'almoco', label: 'Almoço', pl: 'Lunch', time: '12:00 – 15:00',
      target: 5, patience: 8, customers: ['c7', 'c8', 'c9', 'c10', 'c11', 'c12'],
      intro: {
        pt: 'Boa tarde! O almoço é a hora de maior correria. Lembra-te: «sem» é sem, «com» é com. E não te esqueças de responder aos clientes!',
        pl: 'Dobry dzień! Lunch to najbardziej gorąca pora. Pamiętaj: „sem” znaczy bez, a „com” — z. I nie zapomnij odpowiadać klientom!',
      },
    },
    {
      id: 'noite', label: 'Jantar', pl: 'Kolacja', time: '19:00 – 23:00',
      target: 6, patience: 8, customers: ['c13', 'c14', 'c15', 'c16', 'c17', 'c18', 'c19', 'c20'],
      intro: {
        pt: 'Boa noite! Hoje há jantar e a sala enche-se. Fala devagar, usa «queria» e não tenhas medo de errar. No fim, ofereço-te um pastel de nata.',
        pl: 'Dobry wieczór! Dziś kolacja i sala się zapełni. Mów powoli, używaj „queria” i nie bój się błędów. Na koniec stawiam ci pastel de nata.',
      },
    },
  ];

  const byId = Object.fromEntries(MENU.map((m) => [m.id, m]));
  const extrasById = Object.fromEntries(EXTRAS.map((e) => [e.id, e]));
  const customersById = Object.fromEntries(CUSTOMERS.map((c) => [c.id, c]));

  window.CAFE_DATA = { MENU, EXTRAS, ASKS, SHIFTS, CUSTOMERS, AVATARS, byId, extrasById, customersById };
})();
