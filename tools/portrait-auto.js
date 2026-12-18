// CarmenHub - reads a character's written description (Turkish) and returns a portrait definition for Carmen's figure engine.
// Used by tools/build-portraits.ps1; portraits.json overrides single fields (a trait replaces the automatic one of the same group).
// Clothes are always worn and opaque: evening dresses, low necklines, satin, sequins. No underwear, swimwear or sheer pieces.
const AUTO = (() => {
  const low = s => String(s || '').toLocaleLowerCase('tr');
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; return Math.imul(h, 2654435761) >>> 0; };
  const first = (t, rules, def) => { for (const [re, v] of rules) if (re.test(t)) return v; return def; };

  const HAIR = [
    [/turkuaz/, ['Dyed', '#3fb9c0']], [/lavanta/, ['Dyed', '#b9a3e6']], [/pembe-mor/, ['Dyed', '#d76bd0']], [/pembe/, ['Dyed', '#f3a3bd']],
    [/platin|beyaza yakın|beyaz sarı/, ['Platinum', '#f1ead8']], [/gümüşe çalan sarı/, ['Platinum', '#dcd3bf']], [/kül rengi|kır saç|gri saç/, ['Platinum', '#b4b2b8']],
    [/kül sarısı/, ['Blonde', '#d8c08e']], [/bal köpüğü|bal sarısı|bal rengi/, ['Blonde', '#e2ad52']], [/koyu sarı/, ['Blonde', '#cfa04a']],
    [/kınalı/, ['Ginger', '#a8401f']], [/kızıl kahve|kızıl kumral/, ['Red', '#8f4228']], [/koyu (bakır )?kızıl|kızıla çalan/, ['Red', '#9c3222']], [/bakır/, ['Ginger', '#c8622c']], [/kızıl/, ['Ginger', '#d2502a']],
    [/sarı(?!l)/, ['Blonde', '#f2cc5c']],
    [/koyu kumral/, ['Brown', '#7a5438']], [/açık kumral/, ['Brown', '#c39a62']], [/kumral/, ['Brown', '#9c7046']],
    [/koyu kestane/, ['Brown', '#57301f']], [/kestane/, ['Brown', '#7a4226']], [/koyu kahve/, ['Brown', '#4a2e20']], [/kahve/, ['Brown', '#6d4329']],
    [/siyah|kuzgun|kara saç|esmer/, ['Black', '']]
  ];
  const HAIR_PICK = [['Black', ''], ['Brown', '#7a4226'], ['Brown', '#4a2e20'], ['Brown', '#9c7046']];
  const EYE = [[/buz mavi|açık mavi|deniz mavi|gri-mavi|mavi göz|lacivert göz/, 'Blue'], [/yeşil/, 'Green'], [/ela/, 'Hazel'], [/bal|kehribar|altın göz/, 'Honey'], [/gri/, 'Gray'], [/kahve/, 'Brown'], [/siyah|kara|koyu/, 'Black']];
  const COLOR = [[/zümrüt|yeşil/, '#1f7a4d'], [/bordo|mürdüm/, '#6a1830'], [/kırmızı/, '#b3142c'], [/gece mavisi|lacivert/, '#1b2a5c'], [/mavi/, '#2a5fa8'], [/mor|lila/, '#6a3a94'], [/altın/, '#c99a35'], [/gümüş/, '#a9adba'],
    [/pembe/, '#d65a86'], [/turuncu/, '#d9692a'], [/krem|bej/, '#e6d6b8'], [/beyaz/, '#f2eee6'], [/gri/, '#6d7280'], [/siyah/, '#1d1b22']];
  const PALETTE = ['#8e1538', '#1f5a5a', '#5a2a7a', '#1b2a5c', '#b3142c', '#1d1b22', '#a8662a', '#1f7a4d', '#c24a6a', '#3b3f7a', '#7a1f4d', '#c99a35', '#2a6f8f', '#b8482a'];
  const DRESS = ['gece', 'kruvaze', 'saten', 'tekomuzelbise', 'yirtmacli', 'dekolte+', 'kilif', 'payetelbise', 'halterbluz+', 'danskost', 'ipekbluz+', 'oyukelbise', 'tulum', 'askili+', 'sirt', 'darelbise'];
  const POSE = ['hip', 'threehair', 'cross', 'three', 'selfie', 'lean', 'drink', 'over', 'hair', 'peace', 'smile', 'twirl', 'heart', 'shy', 'wave', 'phone', 'selfiehigh'];
  // a hand or a lifted arm would cover the small round portrait
  const HEAD_POSE = { cross: 'over', selfie: 'three', drink: 'hip', hair: 'hip', peace: 'smile', twirl: 'lean', heart: 'smile', wave: 'smile', phone: 'shy', selfiehigh: 'over', threehair: 'three' };
  const SCENE = [
    [/eczac|hemşire|doktor|fizyoterap|veteriner/, 'hospital'], [/gazino|krupiye|rulet|tavşan/, 'casino'], [/\bdj\b|kulüp|hostes|gece hayatı|dansöz|eskort/, 'club'], [/\bbar\b|barmen|meyhane|garson/, 'pub'],
    [/polis|gardiyan/, 'police'], [/yelken|deniz|plaj|yüz(me|ücü)|dalış|sörf|tekne|(?<!\p{L})ada(?!\p{L})/u, 'beach'], [/antren|spor|yoga|pilates|fitness|hentbol|tırman/, 'gym'], [/masaj|masöz|sauna|hamam|spa\b/, 'spa'],
    [/öğretmen|hocam|kütüphane|öğretim|akademi/, 'school'], [/fırın|pasta|aşçı|şef\b|mutfak|yemek/, 'kitchen'], [/barista|kafe|kahveci/, 'cafe'], [/bağ sahib|çiftlik|çiftçi|bahç|üzüm/, 'farm'],
    [/otel|resepsiyon/, 'hotel'], [/sinema|oyuncu|tiyatro|sahne/, 'cinema'], [/mağaza|terzi|butik|moda/, 'mall'], [/patron|müdür|ofis|sekreter|avukat|emlak|yönetici|iş arkadaş|lider|asistan|ik\b/, 'office']
  ];
  const SCENE_PICK = ['home', 'hotel', 'park', 'cafe', 'fair', 'pub', 'beach', 'mall'];

  return (p, i, extra) => {
    const look = low(p.look), more = low(extra), seed = hash(p.id), pick = (a, k) => a[(seed >>> k) % a.length];
    const clauses = s => s.split(/[;,.(]/), age = +p.age || 30;
    const isHair = c => /saç|topuz|örgü|bukle|kuyruğ|atkuy|sarışın|dalgalar/.test(c) && !/zincir|kulak(lar)?ı? *$/.test(c);
    let hc = clauses(look).filter(isHair).join(' , ');
    const hairOf = s => first(s.replace(/uçları \S+/g, ''), HAIR, null); // dyed tips are not the hair colour
    const hm = clauses(more).filter(isHair).join(' , ');
    const hair = hairOf(hc) || hairOf(hm) || pick(HAIR_PICK, 3);
    if (!hc) hc = hm;
    const len = first(hc, [[/kısacık|tıraşlı|kazınmış/, 'Pixie'], [/bele|beline|kalçaya|yerlere|sırtına|çok uzun/, 'Very Long'], [/omu?z/, 'Shoulder'], [/kısa|küt|çene/, 'Short'], [/uzun/, 'Long']], pick(['Long', 'Shoulder', 'Long'], 5));
    const curly = /kıvırcık|bukle|kıvır kıvır/.test(hc), wavy = /dalga/.test(hc);
    let style = first(hc, [[/iki topuz/, 'Space Buns'], [/(gevşek|dağınık|kalemle|mandalla)[^,]*(topuz|tutturul|toplan)/, 'Messy Bun'], [/topuz/, 'Bun'], [/ince örgüler/, 'Box Braids'], [/örgü/, 'Braid'], [/kuyruğ|atkuy/, 'High Ponytail'],
      [/(gür|sıkı|kalın) kıvırcık|sıkı siyah bukle|kıvır kıvır|sıkı kıvırcık/, 'Afro']], 'Loose');
    if (style === 'Loose' && wavy && len === 'Shoulder') style = 'Wolf Cut';
    const L = ['Braid', 'High Ponytail', 'Box Braids'].includes(style) && ['Short', 'Pixie'].includes(len) ? 'Long' : len;
    const front = /k[aâ]h?kül/.test(hc + look) ? 'bangs' : pick(['side', 'middle', 'curtain', 'swept', 'wispy'], 7);
    const eyeTxt = clauses(look).concat(clauses(more)).filter(c => /göz/.test(c) && !/gözlük|gözbebek/.test(c)).join(' , ');
    const eye = first(eyeTxt, EYE, pick(['Brown', 'Hazel', 'Brown', 'Black'], 9));
    const skinTxt = clauses(look).filter(c => /\bten\b|ten[iı]|esmer|solgun|bronz|karamel/.test(c)).join(' , ') || clauses(more).filter(c => /\bten\b|teni|esmer|bronz/.test(c)).join(' , ');
    const skin = first(skinTxt, [[/abanoz|koyu kahve|siyahi/, 'Dark'], [/kahverengi ten/, 'Brown'], [/kar beyaz|süt beyaz|bembeyaz|solgun|sedef/, 'Pale'], [/koyu bronz|bakır ten|karamel|koyu bal|güneşten koyu/, 'Tan'], [/bronz|buğday|zeytin|esmer|bal rengi/, 'Olive'], [/pembe|açık|beyaz/, 'Pale']], hair[0] === 'Platinum' || hair[0] === 'Ginger' ? 'Pale' : pick(['Fair', 'Fair', 'Olive'], 11));
    const b = look + ' ' + more.slice(0, 900);
    const plump = /balık etli|tombul|iri kemikli|devasa|katman|dolgun (ve yumuşak|yumuşak|beden)|etli ve sıcak/.test(look) || (!look.includes('ince') && /balık etli|tombul/.test(more));
    const slim = /minyon|cılız|narin|ince uzun|uzun ince|^ince|; ince|, ince,/.test(look), fit = /kaslı|atletik|sporcu|yüzücü|kas /.test(look);
    const bust = first(look, [[/(çok|kocaman|devasa)[^;,]*(göğüs|meme)/, 95], [/küçük[^;,]*(göğüs|meme)/, 74], [/(iri|büyük|ağır)[^;,]*(göğüs|meme)/, 90], [/orta[^;,]*(göğüs|meme)/, 80]], 84);
    const T = [`Hair Color:${hair[0]}`, `Hair Length:${L}`, `Hairstyle:${style}`, `Hair Texture:${curly ? 'Coily' : wavy ? 'Curly' : 'Straight'}`, `Skin Tone:${skin}`,
      `Weight:${/katman|devasa/.test(look) ? 'Overweight' : plump ? 'Chubby' : slim ? 'Slim' : 'Curvy'}`, `Boob Size:${bust}`, `Waist:${/ince bel|dar bel/.test(look) ? 'Slim' : plump ? 'Wide' : 'Average'}`,
      `Face Shape:${plump ? pick(['Round', 'Oval', 'Heart'], 13) : pick(['Oval', 'Heart', 'Diamond', 'Long', 'Oval'], 13)}`, `Eye Shape:${age >= 40 ? pick(['Hooded', 'Almond', 'Downturned'], 15) : pick(['Almond', 'Upturned', 'Hooded', 'Almond', 'Downturned'], 15)}`,
      `Lip Shape:${/dolgun dudak|etli dudak/.test(b) ? 'Plump' : pick(['Full', 'Natural', 'Heart-shaped', 'Full'], 17)}`, `Brows:${/kalın[^;,]*kaş|gür kaş/.test(b) ? 'Thick' : /ince kaş/.test(b) ? 'Thin' : pick(['Natural', 'Arched', 'Natural'], 19)}`];
    if (eye !== 'Gray') T.push(`Eye Color:${eye}`); else T.push('Eye Color:Blue');
    if (fit) T.push('Body Type:Athletic');
    const tag = (re, t, s = look) => { if (re.test(s)) T.push(t); };
    tag(/gözlük/, 'Glasses'); tag(/çil/, 'Freckles'); tag(/ruj|sürme|eyeliner|kalemle uzat/, 'Heavy Makeup'); tag(/gamze/, 'Dimples', b); tag(/tek ben|yanağında ben/, 'Beauty Mark'); tag(/hızma/, 'Nose Piercing'); tag(/inci/, 'Pearl Necklace'); tag(/dövme/, 'Tattoo');
    T.push(/halka küpe/.test(b) ? 'Hoop Earrings' : pick(['Drop Earrings', 'Hoop Earrings', 'Pearl Earrings', 'Earrings'], 21)); if (!T.includes('Pearl Necklace') && seed % 3 === 0) T.push('Necklace');

    // clothes: hints from the text first, otherwise the wardrobe in turn
    const wearTxt = clauses(look).filter(c => /elbise|bluz|gömlek|ceket|kadife|saten|ipek|takım|tayyör|straplez|body|kimono|büstiyer|atlet|kazak|payet|pullu|smokin|korse|önlük|forma|kaftan|tulum|entari|sabahlık/.test(c) && !/kulak/.test(c)).join(' , ');
    let w = first(wearTxt, [[/payet|pullu/, 'payetelbise'], [/kimono|kaftan|sabahlık|entari/, 'kruvaze'], [/kadife/, 'gece'], [/ceket|takım|tayyör|smokin/, 'ipekbluz+']], '') || DRESS[(i * 5 + 3) % DRESS.length];
    let c1 = first(wearTxt, COLOR, '') || PALETTE[(i * 3 + (seed & 3)) % PALETTE.length];
    if (c1 === '#e6d6b8') c1 = '#d0a038'; else if (c1 === '#f2eee6' && /Pale|Fair/.test(skin)) c1 = '#b9cdf0'; // cream and white read as bare skin
    const c2 = /^#(1d1b22|1b2a5c)$/.test(c1) ? '#6a1830' : '#22212a';
    const outfit = w.endsWith('+') ? { ust: w.slice(0, -1), alt: 'kalem' } : { elbise: w };
    const job = low([(p.traits || []).join(' , '), (p.rels || []).join(' , ')].join(' , '));
    const scene = first(job, SCENE, '') || first(look, SCENE, '') || pick(SCENE_PICK, 23);
    const tr = low((p.traits || []).join(' ') + ' ' + p.voice);
    const expr = first(tr, [[/utangaç|çekingen|kızaran|mahcup/, { sm: .5, bl: .6, bi: .25, lid: .1 }], [/alaycı|meydan|kibirli|gururlu|otoriter|kontrolcü|dominant|sert|buyurgan/, { sk: .7, sm: .2, lid: .25 }], [/neşeli|kahkaha|şakacı|esprili|muzip/, { sm: .9, op: .3, tth: 1 }],
      [/anaç|şefkat|sıcak|sakin|yumuşak/, { sm: .75, lid: .12 }], [/soğuk|ciddi|mesafeli|disiplin/, { sm: .15, lid: .22, br: -.1 }], [/cesur|flört|kışkırt|çapkın|baştan/, { sk: .6, sm: .35, lid: .28 }]], pick([{ sm: .6 }, { sk: .5, sm: .3, lid: .15 }, { sm: .5, br: .2 }, { sm: .8, op: .12, tth: 1 }], 25));
    const pose = POSE[(i * 7 + 2) % POSE.length];
    return { traits: T, hair: hair[1], eye: eye === 'Gray' ? '#8fa3b5' : '', hairFront: front, outfit, colors: [c1, c2], pose, headPose: HEAD_POSE[pose] || pose, expr, scene, night: seed % 4 === 0 };
  };
})();
// override wins; traits of the same group ("Hair Color:...") are replaced
function mergeDef(a, o) {
  if (!o) return a;
  const g = t => t.split(':')[0], ov = new Set((o.traits || []).map(g)), drop = new Set(o.drop || []);
  const d = { ...a, ...o, traits: [...a.traits.filter(t => !ov.has(g(t)) && !drop.has(g(t))), ...(o.traits || [])] };
  if (o.pose && !o.headPose) d.headPose = { cross: 'over', selfie: 'three', drink: 'hip', hair: 'hip', peace: 'smile', heart: 'smile', wave: 'smile', threehair: 'three', twirl: 'lean', phone: 'shy' }[o.pose] || o.pose;
  return d;
}
