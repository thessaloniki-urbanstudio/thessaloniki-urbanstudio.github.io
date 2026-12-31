/* UI4 · סיפור הפרויקט · שכבה מעל UI3
   נגן אחד עם שעון מרכזי. כל סצנה מוגדרת כמצב (מצלמה, שכבות, טקסט, מסמכים),
   ולכן אפשר לפתוח כל רגע ישירות, בלי שהקודמים רצו. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const D = window.U4_DATA;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const L = () => (document.documentElement.lang === 'en' ? 'en' : 'he');
  const t = (he, en) => (L() === 'en' ? (en || he) : he);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAVY = '#263F59', AEG = '#4D80B4', BUT = '#E8D99A', LIME = '#D8C8AD', CON = '#9A9B98', CHA = '#34383C', PAP = '#F7F5F0';
  const EASE = (p) => 1 - Math.pow(1 - p, 3);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const isPhone = () => innerWidth <= 760;
  let map, U3;

  // ---------------------------------------------------------------- מצלמות
  const B_FRONT = 39;           // כיוון שבו קו החוף אופקי והים למטה (כמו בתוכנית 1:1,500)
  const B_DRAG = 216;           // לאורך יונוס דרגומי, מהעיר אל הים
  const CAM = {
    front: { center: [22.9418, 40.6312], zoom: 15.05, bearing: B_FRONT, pitch: 0 },
    frontWide: { center: [22.9418, 40.6318], zoom: 14.75, bearing: B_FRONT, pitch: 0 },
    drag: { center: [22.9405, 40.6371], zoom: 15.75, bearing: B_DRAG, pitch: 48 },
    square: { center: [22.9381, 40.6340], zoom: 17.35, bearing: B_DRAG, pitch: 46 },
    sqMid: { center: [22.9383, 40.6342], zoom: 16.45, bearing: B_DRAG, pitch: 38 },
    cross: { center: [22.9405, 40.6322], zoom: 16.35, bearing: B_FRONT, pitch: 24 },
    hist: { center: [22.9428, 40.6352], zoom: 14.55, bearing: 0, pitch: 0 },
    hist1936: { center: [22.9395, 40.6350], zoom: 14.75, bearing: 0, pitch: 0 },
    water: { center: [22.9447, 40.6172], zoom: 13.5, bearing: B_FRONT, pitch: 0 },
    grow: { center: [22.9450, 40.6262], zoom: 12.2, bearing: B_FRONT, pitch: 0 },
    wq: { center: [22.9422, 40.6305], zoom: 15.1, bearing: B_FRONT, pitch: 0 },
    wq2: { center: [22.9432, 40.6302], zoom: 15.85, bearing: B_FRONT, pitch: 0 },
    wq3: { center: [22.9421, 40.6317], zoom: 15.75, bearing: B_FRONT, pitch: 0 },
    wqEnd: { center: [22.9408, 40.6313], zoom: 16.5, bearing: B_FRONT, pitch: 0 },
    cutAll: { center: [22.9440, 40.6325], zoom: 15.1, bearing: B_FRONT, pitch: 0 },
    sqTop: { center: [22.9382, 40.6342], zoom: 16.6, bearing: B_FRONT, pitch: 0 },
    focus: { center: [22.9415, 40.6330], zoom: 14.95, bearing: B_FRONT, pitch: 0 },
    anchors: { center: [22.9413, 40.6312], zoom: 15.0, bearing: B_FRONT, pitch: 0 },
    plan: { center: [22.9420, 40.6318], zoom: 15.15, bearing: B_FRONT, pitch: 0 },
    agia: { center: [22.9432, 40.6311], zoom: 17.25, bearing: B_FRONT, pitch: 0 },
    agia3d: { center: [22.9430, 40.6314], zoom: 17.0, bearing: B_FRONT, pitch: 50 },
    nikis: { center: [22.9422, 40.6309], zoom: 16.0, bearing: B_FRONT, pitch: 0 },
    wall3d: { center: [22.9418, 40.6322], zoom: 16.05, bearing: B_FRONT, pitch: 60 },
    wallTop: { center: [22.9418, 40.6318], zoom: 15.2, bearing: B_FRONT, pitch: 20 },
    city: { center: [22.9520, 40.6330], zoom: 13.4, bearing: 0, pitch: 0 },
    fire: { center: [22.9418, 40.6360], zoom: 15.0, bearing: B_FRONT, pitch: 40 },
    cityAx: { center: [22.9440, 40.6215], zoom: 12.85, bearing: 0, pitch: 0 }
  };
  const SEC = {   // קצות הרחובות של חמשת החתכים בפולדר (מיקום בקירוב)
    elef: [22.9381, 40.6340], arist: [22.9410, 40.6327], nikis: [22.94358, 40.63003], agia: [22.9433, 40.6306], goun: [22.9485, 40.6273]
  };
  const camAt = (k, over) => Object.assign({}, CAM[k] || k, over || {});
  const secCam = (k) => ({ center: SEC[k], zoom: 16.5, bearing: B_FRONT, pitch: 32 });

  // ---------------------------------------------------------------- התסריט
  // כל צעד = מסך אחד בגלילה. st = מצב השכבות, doc = מסמך שמוצג בתוך הצעד, ui = רכיב אינטראקטיבי
  let AT = 0;
  const BEAT = (he, en, cam, st, extra) => Object.assign({ he, en, cam, st: st || {} }, extra || {});
  // שמונת הפרקים, לפי המהלך הסיפורי של שקד ושירה (30.12). W = אותו מסלול הליכה, בפרק 2 (היום) ובפרק 8 (אחרי)
  const WALK = [['וניזלו', 'Venizelou'], ['הכיכר', 'The square'], ['ניקיס', 'Nikis'], ['המים', 'The water']];
  const WCAM = [
    { center: [22.94085, 40.63585], zoom: 16.55, bearing: B_DRAG, pitch: 50 },
    { center: [22.93855, 40.63405], zoom: 17.2, bearing: B_DRAG, pitch: 50 },
    { center: [22.93820, 40.63345], zoom: 17.9, bearing: B_DRAG, pitch: 48 },
    { center: [22.93775, 40.63290], zoom: 17.2, bearing: B_DRAG, pitch: 58 }
  ];
  const WP = [[0, 0.6], [0.6, 0.86], [0.86, 0.96], [0.96, 1]];
  const WST = (i, o) => Object.assign({ shore: 1, rt: 'venizelou', rtP: WP[i] }, o || {});
  const CUT8 = { ts: { ll: [22.94008, 40.634427], he: 'חתך צימיסקי', en: 'Tsimiski section' }, nk1: { ll: [22.943445, 40.630107], he: 'חתך ניקיס', en: 'Nikis section' }, nk4: { ll: [22.937699, 40.633569], he: 'חתך מול הכיכר', en: 'Section at the square' }, ari: { ll: [22.94059, 40.631765], he: 'חתך אריסטוטלוס', en: 'Aristotelous section' }, ags: { ll: [22.9438, 40.6313], he: 'חתך אגיה סופיה', en: 'Agia Sofia section' }, eye: { ll: [22.9411, 40.6327], he: 'נקודת המבט', en: 'Viewpoint' } };
  // ================================================================ סבב 31.12 ב׳: ארבעת שלבי טיהור המים, ואיתור החתכים במפה
  const X10 = D.x10, IT10 = {};
  const WQ = [
    { sea: '#BDBFA7' },
    { sea: '#BFC7B2', doc: 'W-TL1', yr: '0–3', he: 'שלוש בריכות צפות', en: 'Three floating pools', use: 3,
      r: [['שלוש דוברות רחצה בקצות הצירים, כל אחת עם מים מסוננים משלה. מתחילים לדגום את הים בשלוש הנקודות.', 'Three bathing barges at the ends of the axes, each with its own filtered water. Sampling of the sea starts at the three points.'],
        ['לחזור אל קו המים מיד, בלי לחכות שהים יהיה נקי.', 'To return to the waterline right away, without waiting for a clean sea.'],
        ['יושבים ליד המים ושוחים בבריכה. נאספים הנתונים שחסרים היום.', 'People sit by the water and swim in the pool. The data missing today is collected.']], nx: ['דיגום רציף בשלוש הנקודות', 'continuous sampling at the three points'],
      lg: [['solid', '#E8D99A', 'בריכה צפה, 32×8 מ׳', 'Floating pool, 32×8 m'], ['ring', '#4D80B4', 'נקודת דיגום', 'Sampling point']] },
    { sea: '#BECBC2', doc: 'W-TL2', yr: '2–8', he: 'הים מתחיל להתנקות', en: 'The sea starts to clear', use: 3,
      r: [['שובר גלים עם פתחים, קווי מולים, סלי צדפות ושתילת ניסיון של עשב ים.', 'A breakwater with openings, mussel lines, oyster baskets and a trial planting of seagrass.'],
        ['שהמים יזרמו. בלי פתחים הם נכלאים ליד הקיר.', 'To let the water move. Without openings it is trapped by the wall.'],
        ['המים מתבהרים, ורק אז עשב הים נקלט.', 'The water clears, and only then does the seagrass take root.']], nx: ['שתי עונות בלי פריחת אצות ליד הבריכות', 'two seasons with no algal bloom near the pools'],
      lg: [['solid', '#A79F90', 'שובר גלים עם פתחים', 'Breakwater with openings'], ['solid', '#D2A63C', 'קווי מולים וצדפות', 'Mussel and oyster lines'], ['dot', '#6F8B52', 'עשב ים', 'Seagrass']] },
    { sea: '#C2D1D8', doc: 'W-TL3', yr: '0–20', he: 'העיר עוצרת את הגשם', en: 'The city holds the rain', use: 3,
      r: [['ניקיס הופכת לגן גשם. ערוגות, ריצוף מחלחל ומאגרי השהיה בצירים, וסילוק זרחן במכון סינדוס.', 'Nikis becomes a rain garden. Planted beds, permeable paving and holding tanks on the axes, and phosphorus removal at the Sindos plant.'],
        ['לעצור את הזיהום במקור, לפני שהוא מגיע לחוף.', 'To stop pollution at its source, before it reaches the shore.'],
        ['פחות גלישות של ביוב וגשם אל הים.', 'Fewer overflows of sewage and rain into the sea.']], nx: ['פחות גלישות, נמדד בנקודות היציאה', 'fewer overflows, measured at the outlets'],
      lg: [['solid', '#8FA869', 'גן גשם וערוגות', 'Rain garden and beds'], ['dash', '#263F59', 'מאגר השהיה תת־קרקעי', 'Underground holding tank']] },
    { sea: '#C3D8E9', doc: 'W-TL4', yr: '2–6', he: 'בודקים ומטפלים', en: 'Test and treat', use: 3,
      r: [['סורג, מסנן חול ו־UV בקצה צינורות הניקוז. חיישנים, ודגל אדום אחרי גשם.', 'A screen, sand filter and UV at the end of the drainage pipes. Sensors, and a red flag after rain.'],
        ['לתפוס את הזרימה הראשונה אחרי גשם, שהיא המלוכלכת.', 'To catch the first flow after rain, which is the dirty one.'],
        ['יודעים בכל רגע אם המים בטוחים לרחצה.', 'It is known at any moment whether the water is safe for bathing.']], nx: ['4 עונות דיגום ברמת "טוב" לפחות', '4 sampling seasons rated “good” or better'],
      lg: [['solid', '#263F59', 'נקודת טיפול', 'Treatment point'], ['dash', '#4D80B4', 'צינור אל מוצא רחוק מהבריכה', 'Pipe to an outlet away from the pool'], ['box', '#263F59', 'טיפול ביציאת ביוב', 'Treatment at a sewer outlet']] },
    { sea: '#BBDCF0', doc: 'W-TL5', yr: '10–20', he: 'התוצאה: נכנסים לים', en: 'The outcome: into the sea', use: 4, out: 1,
      r: [['המפרצונים מחליפים את הדוברות, ומדרגות יורדות אל המים.', 'Coves replace the barges, and steps go down to the water.'],
        ['מים פתוחים, אבל בשטח קטן שאפשר לנטר.', 'Open water, but in a small area that can be monitored.'],
        ['הים הופך למרחב ציבורי: יושבים על המדרגות ושוחים במפרצון. סוגרים זמנית אחרי גשם חזק.', 'The sea becomes public space: people sit on the steps and swim in the cove. It closes temporarily after heavy rain.']],
      lg: [['solid', '#F3E3A3', 'מפרצון תחום', 'Enclosed cove'], ['solid', '#B9A06A', 'מדרגות אל המים', 'Steps to the water']] }
  ];
  const CSOLG = ['dot', '#263F59', 'יציאת ביוב (לפי מודל, ±30 מ׳)', 'Sewer outlet (modelled, ±30 m)'];
  const USE10 = [['רואים', 'See'], ['יושבים ליד', 'Sit by'], ['שוחים בבריכה', 'Swim in pool'], ['שוחים במפרצון', 'Swim in cove'], ['שוחים בים', 'Swim in sea']];
  // תוויות החידוש של כל שלב, על המפה עצמה
  const WLB = { 1: [['p0', 'בריכת אריסטוטלוס', 'Aristotelous pool', 0, 36], ['p1', 'בריכת מזח 1', 'Pier 1 pool', 66, 26], ['p2', 'בריכת גונארי', 'Gounari pool', 0, 38]], 2: [['brk', 'שובר גלים', 'Breakwater', 0, 26], ['mus', 'קווי מולים וצדפות', 'Mussel and oyster lines', 0, 26], ['grass', 'עשב ים', 'Seagrass', 0, -26]], 3: [['nik', 'ניקיס, גן גשם', 'Nikis, a rain garden', 0, -26], ['tank', 'מאגר השהיה', 'Holding tank', 0, -34]], 4: [['treat', 'נקודת טיפול', 'Treatment point', 0, -30], ['out', 'מוצא רחוק מהבריכה', 'Outlet away from the pool', 0, 26]], 5: [['cove', 'מפרצון', 'Cove', 0, 40], ['steps', 'מדרגות אל המים', 'Steps to the water', 0, -28]] };
  const T10 = ['t1', 't2', 't3', 't4', 't5', 't6'], G10 = ['A', 'B', 'C'], ALL10 = [...T10, 'ts', ...G10];
  const STN = { egnatia: ['אגנטיה', 'Egnatia'], dragoumi: ['איונוס דרגומי', 'Ionos Dragoumi'], venizelou: ['וניזלו', 'Venizelou'], tsimiski: ['צימיסקי', 'Tsimiski'], mitropoleos: ['מיטרופולאוס', 'Mitropoleos'], pavloumela: ['פבלו מלה', 'Pavlou Mela'], dil: ['קרולו דיל', 'Karolou Dil'], ethnikisamynis: ['אתניקיס אמיניס', 'Ethnikis Amynis'], agiassofias: ['אגיה סופיה', 'Agia Sofia'], nikis: ['שדרות ניקיס', 'Nikis Avenue'], koromila: ['קורומילה', 'Koromila'], aristotelous: ['אריסטוטלוס', 'Aristotelous'] };
  // m = הסימן בקצות הקו · o = היסט הסימן בתצוגת כל הקווים, בפיקסלים · w/l/s/y = איפה, לאן מסתכלים, מה רואים, מה זה מוסיף
  const CT = {
    t1: { m: 'ט1', me: 'T1', n: 'egnatia', sc: '1:400', z: 17, w: ['אגנטיה, ליד איונוס דרגומי', 'Egnatia, near Ionos Dragoumi'], l: ['דרום־מזרח, לאורך הרחוב', 'South-east, along the street'], s: ['שדרה רחבה: 29.9 מ׳ בין החזיתות', 'A wide avenue: 29.9 m between façades'], y: ['כאן מתחילה הדרך: הגבול הצפוני של אזור המיקוד', 'The way starts here: the northern edge of the focus area'] },
    t2: { m: 'ט2', me: 'T2', n: 'tsimiski', sc: '1:400', z: 17, w: ['צימיסקי, ליד פבלו מלה', 'Tsimiski, near Pavlou Mela'], l: ['דרום־מזרח, לאורך הרחוב. הים מימין', 'South-east, along the street. The sea is on the right'], s: ['רחוב מסחר: 23 מ׳ בין החזיתות', 'A shopping street: 23 m between façades'], y: ['רחוב שמקביל לחוף, וחוצים אותו בדרך לים', 'A street parallel to the coast, crossed on the way to the sea'] },
    t3: { m: 'ט3', me: 'T3', n: 'dil', sc: '1:400', z: 17.2, w: ['קרולו דיל, ליד צימיסקי', 'Karolou Dil, near Tsimiski'], l: ['צפון־מזרח, אל תוך העיר. הים מאחור', 'North-east, into the city. The sea is behind'], s: ['רחוב צר: 13.8 מ׳ בין החזיתות', 'A narrow street: 13.8 m between façades'], y: ['כך נראית ירידה לים ברחוב צר', 'What a way down to the sea looks like in a narrow street'] },
    t4: { m: 'ט4', me: 'T4', n: 'ethnikisamynis', sc: '1:400', z: 16.9, w: ['אתניקיס אמיניס, מעל המגדל הלבן', 'Ethnikis Amynis, above the White Tower'], l: ['דרום־מערב, לכיוון הים', 'South-west, towards the sea'], s: ['ציר תנועה: 21.3 מ׳ בין החזיתות', 'A traffic axis: 21.3 m between façades'], y: ['ירידה לים שרובה תנועת רכב', 'A way down to the sea that is mostly traffic'] },
    t5: { m: 'ט5', me: 'T5', n: 'agiassofias', sc: '1:400', z: 17.1, w: ['אגיה סופיה, ליד קורומילה', 'Agia Sofia, near Koromila'], l: ['דרום־מערב, אל הים', 'South-west, to the sea'], s: ['ציר הולכי רגל: 27.9 מ׳ בין החזיתות', 'A walking axis: 27.9 m between façades'], y: ['רחוב רחב שיורד ישר אל המים', 'A wide street running straight down to the water'] },
    t6: { m: 'ט6', me: 'T6', n: 'nikis', sc: '1:400', z: 17.1, w: ['שדרות ניקיס, ליד אגיה סופיה', 'Nikis Avenue, near Agia Sofia'], l: ['דרום־מזרח, לאורך החוף. הים מימין', 'South-east, along the coast. The sea is on the right'], s: ['מהבניין עד קיר הים: 23.4 מ׳', 'From the building to the sea wall: 23.4 m'], y: ['החצייה האחרונה לפני המים', 'The last crossing before the water'] },
    ts: { m: '5', me: '5', n: 'tsimiski', sc: '1:200', z: 17, w: ['צימיסקי, בין וניזלו לקומנינון', 'Tsimiski, between Venizelou and Komninon'], l: ['צפון־מערב, עם כיוון הנסיעה. הים משמאל', 'North-west, with the traffic. The sea is on the left'], s: ['אותו רוחב, היום ובהצעה: כ־22.8 מ׳', 'The same width, today and proposed: about 22.8 m'], y: ['התחנה הראשונה בדרך: צל ומדרכה רחבה', 'The first stop on the way: shade and a wide pavement'] },
    A: { m: 'א', me: 'A', n: 'agiassofias', sc: '1:500', z: 16.6, w: ['לאורך אגיה סופיה, ממיטרופולאוס ועד המים', 'Along Agia Sofia, from Mitropoleos to the water'], l: ['דרום־מזרח. הים מימין', 'South-east. The sea is on the right'], s: ['הרחוב כולו, מהבניינים ועד הבריכה', 'The whole street, from the buildings to the pool'], y: ['הדרך אל הים כרצף אחד', 'The way to the sea as one sequence'] },
    B: { m: 'ב', me: 'B', n: 'agiassofias', sc: '1:200', z: 17.1, w: ['חוצה את אגיה סופיה, בקו חומת הים', 'Across Agia Sofia, on the sea-wall line'], l: ['דרום־מערב, אל הים', 'South-west, to the sea'], s: ['קומת קרקע פתוחה, עצים, והים בסוף הרחוב', 'Open ground floor, trees, and the sea at the end of the street'], y: ['המבט אל הים נשאר פתוח', 'The view to the sea stays open'] },
    C: { m: 'ג', me: 'C', n: 'nikis', sc: '1:200', z: 17.1, w: ['חוצה את שדרות ניקיס, מהבניין אל המים', 'Across Nikis Avenue, from the building to the water'], l: ['צפון־מערב. הים משמאל', 'North-west. The sea is on the left'], s: ['גן גשם, טיילת ומדרגות אל המים', 'A rain garden, a promenade and steps to the water'], y: ['כך נגמרת הדרך: יורדים אל המים', 'How the way ends: going down to the water'] },
    nk4: { m: '4', me: '4', n: 'nikis', sc: '1:200', z: 17.1, l: ['צפון־מערב. הים משמאל', 'North-west. The sea is on the left'] },
    nk1: { m: '1', me: '1', n: 'nikis', sc: '1:200', z: 16.9, l: ['צפון־מערב. הים משמאל', 'North-west. The sea is on the left'] },
    ari: { m: 'א', me: 'A', n: 'aristotelous', sc: '', z: 16.2, l: ['צפון־מערב. הים משמאל', 'North-west. The sea is on the left'] }
  };
  const OFF10 = { t5: ['b', -18, 6], t6: ['a', 18, -14], A: ['a', 0, -14], B: ['b', 0, 0], C: ['a', 8, 14], ts: ['b', 0, -14], t2: ['a', 0, -14], t1: ['a', 0, -14], t3: ['b', -14, 0], t4: ['b', 14, 0] };
  OFF10.B = ['b', -18, -2];
  const camC = (id) => ({ center: X10.cuts[id].m, zoom: CT[id].z, bearing: B_FRONT, pitch: 0 });

  const NKCAM = { center: [22.9437, 40.6298], zoom: 15.55, bearing: B_FRONT, pitch: 0 };
  const SC = [
    { id: 'c01', n: '1', he: 'העיר שנולדה מהים', en: 'The city born of the sea', years: true, beats: [
      BEAT('סלוניקי התפתחה לאורך הים. חזית המים שלה נמשכת מהנמל הישן, דרך הטיילת הישנה והמגדל הלבן, ועד לגנים של הטיילת החדשה. לאורך החוף מתקיים רצף של תנועה, שהייה ומפגש.|אבל מה קורה כשמנסים להגיע אל הים מתוך העיר?', 'Thessaloniki developed along the sea. Its waterfront runs from the old port, past the old promenade and the White Tower, to the gardens of the new promenade. Along the coast there is a continuous sequence of movement, rest and encounter.|But what happens when you try to reach the sea from inside the city?', 'water', { wf: 'p', names: ['wport', 'wt', 'hall', 'wold', 'wnew'] }, { hint: true, lg9: [['solid', '#9A9B98', 'הנמל הישן, רציף 1', 'Old port, Pier 1'], ['solid', '#263F59', 'הטיילת הישנה, כ־1.2 ק״מ', 'Old promenade, about 1.2 km'], ['solid', '#4D80B4', 'הטיילת החדשה, כ־3.8 ק״מ', 'New promenade, about 3.8 km']] }),
      BEAT('העיר נולדה על שפת המים. בכל תקופה היא גדלה, ורוב מה שנוסף התרחק מהים.', 'The city was born at the water’s edge. In every period it grew, and most of what was added moved further from the sea.', 'grow', { grow: 1 }, { ui: 'grow', kd: 'm', tall: 6.4, note: ['שכבות הצמיחה: האטלס החברתי של סלוניקי, מפה 9 (Μ. Οικονόμου, 2024), אחרי עיגון ושרטוט מחדש. הגבול הרומי סכמטי. קו החוף שלפני 1870 משוחזר, והמילויים לפי שנות הבנייה של הנמל ושל הטיילת. השטחים והמרחקים נמדדו מהשכבות, בקירוב.', 'Growth layers: Thessaloniki Social Atlas, map 9 (Μ. Οικονόμου, 2024), georeferenced and redrawn. The Roman edge is schematic. The shoreline before 1870 is reconstructed; reclaimed land follows the construction dates of the port and the promenade. Areas and distances are measured from the layers, approximately.'] }),
      BEAT('2,300 שנה של התפתחות, במבט מן הים.', '2,300 years of development, seen from the sea.', 'water', { wf: 1 }, { film: 1 }),
      BEAT('מתקרבים אל החזית הישנה, המקום שבו העיר והים נפגשו לאורך רוב ההיסטוריה. ב־1864 חומת ים עדיין עמדה ביניהם.', 'We move closer to the old waterfront, where city and sea met for most of its history. In 1864 a sea wall still stood between them.', 'wall3d', { wall: 1, remains: 1, year: '1864', lbl: ['wall'], lg: ['wall'] }, { note: ['קו החומה משוחזר מ־3 שרידים מאומתים (±15–25 מ׳). הגובה והעובי להמחשה. קווי החוף משוחזרים ממפות מעוגנות (±30–55 מ׳).', 'Wall line reconstructed from 3 verified remains (±15–25 m). Height and width are illustrative. Shorelines from georeferenced maps (±30–55 m).'] }),
      BEAT('בין 1866 ל־1874 החומה נהרסה. על המים נבנה רציף, וקו החוף זז החוצה.', 'In 1866–1874 the wall came down. A quay was built on the water and the shoreline moved out.', 'wall3d', { shy: 1882, quay: 1, wall: 0, wallGhost: 1, year: '1882', lbl: ['quay', 'ghost'], lg: ['quayM', 'ghost'] }, { note: ['הרציף משורטט ממפת 1882 המעוגנת (±30–55 מ׳). הגובה להמחשה בלבד.', 'The quay is traced from the georeferenced 1882 map (±30–55 m). Height is illustrative only.'] }),
      BEAT('אחרי השריפה של 1917, תוכנית אברר (1919) מסדרת את העיר מחדש, עם צירים אל הים.', 'After the 1917 fire, the Hébrard plan (1919) reorders the city, with axes to the sea.', 'fire', { shy: 1882, quay: 1, fire: 1, wallGhost: 1, year: '1919', lbl: ['fire', 'quay'], lg: ['fire', 'quayM', 'ghost'] }),
      BEAT('בציר הכיכר, קו החומה נמצא היום כ־110 מ׳ מהמים. בין השניים נמצאים היום רציף, כביש וכיכר ששימשה כחניון.', 'On the square axis, the wall line is now about 110 m from the water. Between the two there is now a quay, a road, and a square used as a car park.', 'wallTop', { shore: 1, shy: 2026, shyOld: [1882], wallGhost: 1, remains: 1, year: '2024', lbl: ['now', 'ghost'], lg: ['now', 'quayOld', 'ghost'] }, { kd: 'm' })
    ] },
    { id: 'c02', n: '2', he: 'הים שנשאר ברקע', en: 'The sea left in the background', beats: [
      BEAT('כיצד התכנון והשימוש בחזית הים משפיעים על הקשר היומיומי עם הים, ואילו מהלכים יכולים לחדש אותו?', 'How do the planning and use of the waterfront shape the everyday connection to the sea, and which moves can renew it?', 'water', { wf: 1 }, { q: 1 }),
      BEAT('הרחובות היורדים אל הים יוצרים קשרים שונים בין העיר לקו המים. בחלקם הים נוכח במבט, באחרים הרצף המרחבי נקטע או משתנה לאורך הדרך.|כדי להשוות ביניהם בודקים ארבע רציפויות:', 'The streets running down to the sea create different connections between the city and the water. In some the sea is present in the view; in others the spatial sequence breaks or changes along the way.|To compare them we check four kinds of continuity:', 'front', { shore: 1 }, { ui: 'cont4' }),
      BEAT('שדרות ניקיס מקבילות לחוף, בין הבניינים לטיילת. כדי להגיע אל הטיילת הולכי הרגל חוצים אותן.', 'Nikis Avenue runs parallel to the coast, between the buildings and the promenade. To reach the promenade, pedestrians cross it.', NKCAM, { shore: 1, nk: 'p' }, { kd: 'f', doc: 'K-NK1-EX' }),
      BEAT('חמישה רחובות יורדים מאגנטיה אל הים.', 'Five streets run from Egnatia down to the sea.', 'front', { shore: 1, nk: 1, ax5: 'p' }, { kd: 'f', ui: 'ax5', note: ['הצירים לפי תוכנית המצב הקיים 1:1,500, מעוגנים לתוכנית הבסיס.', 'Axes as drawn on the existing-state plan 1:1,500, registered to the base plan.'] }),
      BEAT('כל החמישה מגיעים עד ניקיס. לאורכה 11 מעברי חצייה, ובין שניים מהם מרווח של 273 מ׳. מיקום המעברים, רוחב הכביש והמשכיות המדרכות קובעים אם ההגעה אל הטיילת ישירה.', 'All five reach Nikis. There are 11 crossings along it, with a gap of 273 m between two of them. The position of the crossings, the width of the road and the continuity of the pavements decide whether the way to the promenade is direct.', NKCAM, { shore: 1, nk: 1, ax5: 1, cross: 'p', gap: 'p' }, { kd: 'm', lg9: [['dot', '#263F59', 'מעבר מרומזר', 'Signalised crossing'], ['ring', '#263F59', 'מעבר בלי רמזור', 'Crossing without signals']], more: ['B-BLK'] }),
      BEAT('הנתק שונה מרחוב לרחוב. לחצו על רחוב כדי לראות היכן הוא נוצר ולמה.', 'The break differs from street to street. Click a street to see where it forms and why.', 'front', { shore: 1, nk: 1, ax5: 1, cross: 1, sight: 1, brk: 1 }, { kd: 'm', ui: 'mat', note: ['מצב 2024: OpenStreetMap, ‏1.1.2025, ומיפויי המבט של המחקר. עצים וכלי רכב לא נכללו בבדיקת המבט. נגישות המעברים לא נסקרה בשטח.', 'State of 2024: OpenStreetMap, 1.1.2025, and the research view mappings. Trees and vehicles are not included in the view test. Accessibility of the crossings was not surveyed on site.'] }),
      BEAT('כך הולכים בפועל. בארבעה רחובות חוצים בקצה הרחוב או סמוך לו. בוניזלו רואים את הים ישר מולנו, אבל עוקפים 85 מ׳ מערבה או 93 מ׳ מזרחה עד למעבר.', 'This is how people actually walk. On four streets you cross at the end of the street or close to it. On Venizelou the sea is straight ahead, but the way to a crossing is a detour of 85 m west or 93 m east.', { center: [22.9399, 40.6321], zoom: 16.15, bearing: B_FRONT, pitch: 0 }, { shore: 1, nk: 1, nkDim: 1, ax5: 1, cross: 1, sight: 1, go: 'p', det: 1 }, { kd: 'm', lg9: [['solid', '#5D6C30', 'חצייה סמוך לציר', 'Crossing close to the axis'], ['dash', '#A7452F', 'עקיפה עד למעבר', 'Detour to a crossing'], ['dash', '#4D80B4', 'רואים את הים', 'The sea is visible']] }),
      BEAT('לראות את הים, להגיע אליו ולשהות לידו הם שלושה דברים שונים. טיילת רציפה לאורך החוף לא מבטיחה קשר טוב בין העיר לים.', 'Seeing the sea, reaching it and staying beside it are three different things. A continuous promenade along the coast does not guarantee a good connection between city and sea.', 'front', { shore: 1, wf: 1, ax5: 1, go: 1, cross: 1 }, { kd: 'i', ui: 'lv3' }),
      BEAT('גם הים עצמו הוא חסם. בגשם חזק נגר וביוב עלולים להתערבב ולגלוש למפרץ, ולפעמים פורחות בו אצות.', 'The sea itself is a barrier too. In heavy rain, runoff and sewage may mix and spill into the gulf, and at times algae bloom.', 'frontWide', { shore: 1 }, { gal: { items: [['W-RAIN', 'גשם', 'Rain'], ['L-06-SEC', 'מתחת למים', 'Under water'], ['L-06-A11', 'פריחת אצות', 'Algal bloom']] } }),
      BEAT('עכשיו הולכים. יוצאים מאגנטיה ויורדים ברחוב וניזלו אל הים, 522 מ׳.', 'Now we walk. From Egnatia down Venizelou Street to the sea, 522 m.', WCAM[0], WST(0), { walk: 0, doc: 'E-A1' }),
      BEAT('הדרך נפתחת אל כיכר אלפתריאס, שב־2024 שימשה כחניון.', 'The way opens onto Eleftherias Square, used as a car park in 2024.', WCAM[1], WST(1, { ring: 'elef', ref: true }), { walk: 1, doc: 'S-EYE-EX' }),
      BEAT('בין הכיכר לטיילת: 8.6 מ׳ של כביש. בהמשך הישר אין מעבר חצייה.', 'Between the square and the promenade: 8.6 m of road. There is no crossing straight ahead.', WCAM[2], WST(2, { cross: 1, cuts: ['nk4'] }), { walk: 2, doc: 'K-NK4-EX' }),
      BEAT('מגיעים לשפת הרציף. את הים רואים, אבל לא נוגעים בו.', 'We reach the edge of the quay. You see the sea, but you cannot touch it.', WCAM[3], WST(3, { rtEnd: 'vis' }), { walk: 3, doc: 'W-TL0', note: ['החתך מצויר בציר אריסטוטלוס. גוון המים להמחשה, לא מדידה.', 'The section is drawn on the Aristotelous axis. Water colour is illustrative, not measured.'] })
    ] },
    { id: 'c03', n: '3', he: 'קריאת העיר', en: 'Reading the city', beats: [
      BEAT('השלד העירוני של החזית הישנה: צירים, נקודות וחיבורים.', 'The urban skeleton of the old waterfront: axes, points and connections.', 'focus', { shore: 1, sk: 'p', skDim: 1 }, { doc: 'B-AXO' }),
      BEAT('הצירים. השלד מקביל לים, לא ניצב לו: אגנטיה, צימיסקי וניקיס חזקים, והרחובות שיורדים אל המים קצרים.', 'The axes. The skeleton runs parallel to the sea, not towards it: Egnatia, Tsimiski and Nikis are strong, and the streets down to the water are short.', 'focus', { shore: 1, sk: 'p' }, { kd: 'm', lg8: 'ax', more: ['B-AX'] }),
      BEAT('הנקודות. 66 מוקדים שמושכים אנשים, רובם בשתי רצועות: בין אגנטיה לצימיסקי, ולאורך קו המים.', 'The points. 66 anchors that draw people, most of them in two strips: between Egnatia and Tsimiski, and along the waterline.', 'focus', { shore: 1, sk: 1, skDim: 1, pts: 'p' }, { kd: 'm', lg8: 'pt', more: ['B-PT'] }),
      BEAT('בחרנו מתוכם חמישה עוגנים לאורך החזית. לחצו על עוגן כדי לראות אותו.', 'We picked five of them as the anchors of the waterfront. Click an anchor to see it.', 'anchors', { shore: 1, anchors: [1, 2, 3, 4, 5] }, { kd: 'i', ui: 'arc' }),
      BEAT('החיבורים. 62 מפגשים בין רחובות, 6 מהם ראשיים. רק מפגש ראשי אחד נוגע בים: כיכר אלפתריאס.', 'The connections. 62 street junctions, 6 of them main ones. Only one main junction touches the sea: Eleftherias Square.', 'focus', { shore: 1, sk: 1, skDim: 1, jn: 'p', cross: 1 }, { kd: 'm', lg8: 'jn', more: ['B-CN'] }),
      BEAT('על השלד יושבות ארבע רשתות: ירוקה, כלכלית, הליכה, וציר מורשת וזיכרון. הגלילה מפרידה ביניהן. לחצו על רשת כדי לבודד אותה.', 'Four networks sit on the skeleton: green, economic, walking, and a heritage and memory axis. Scrolling separates them. Click a network to isolate it.', 'focus', { shore: 1, explode: 1 }, { ui: 'exp', tall: 2.4, more: ['V-NET-G', 'V-NET-E', 'V-NET-W', 'V-NET-H'], note: ['מצב קיים. מקורות: תוכנית הבסיס 1:1,500, OpenStreetMap, מיפויי המחקר. ברשת הכלכלית: מבני מסחר ומלונות. לבניינים בלי נתון גובה (כמחצית) הונחו 6 קומות, החציון באזור.', 'Existing state. Sources: 1:1,500 base plan, OpenStreetMap, the research mappings. Economic network: commercial and hotel buildings. Buildings without height data (about half) are shown at 6 storeys, the local median.'] }),
      BEAT('קריאה משולבת של המיפויים העירוניים חשפה את מערכות היחסים בין הרחובות, מוקדי הפעילות, התנועה, המורשת והמרחבים הציבוריים לאורך חזית הים.', 'Reading the urban mappings together revealed the relations between streets, centres of activity, movement, heritage and public space along the waterfront.', 'water', { wf: 1, wfDim: 0.55 }, { doc: 'F-02', ui: 'six', tall: 2.6 }),
      BEAT('כשמניחים את המערכות זו על זו, רק בשניים מתוך 62 המפגשים נמצאים ארבעה סוגי מוקדים בטווח של 120 מ׳. אחד מהם, היחיד שהוא מפגש ראשי, נמצא בפינת כיכר אלפתריאס. הדליקו וכבו מערכות כדי להשוות.', 'When the systems are laid over one another, only 2 of the 62 junctions have four kinds of anchors within 120 m. One of them, the only main junction, is at the corner of Eleftherias Square. Switch systems on and off to compare.', 'focus', { shore: 1, sk: 1, skDim: 1, pts: 1, meet: 'p', cross: 1 }, { kd: 'm', ui: 'sys', lg9: [['ring', '#263F59', 'מפגש של ארבעה סוגי מוקדים', 'Four kinds of anchors meet']], note: ['נספרו שישה סוגי מוקדים מתוך 66 הנקודות שבמפה, בקו אווירי מכל מפגש.', 'Counted over six kinds of anchors among the 66 mapped points, as a straight-line distance from each junction.'] }),
      BEAT('מתוך הקריאה הזו בחרנו להתמקד ברצועה שבין הנמל הישן למגדל הלבן, 1,120 דונם. שני ממצאים הובילו לשם: כיכר היסטורית ששימשה כחניון, וקשר קטוע בין העיר הצפופה לים לאורך ניקיס.', 'From this reading we chose to focus on the strip between the old port and the White Tower, 1,120 dunams. Two findings led there: a historic square used as a car park, and a broken link between the dense city and the sea along Nikis.', 'frontWide', { shore: 1, focus: 'p', nk: 1, names: ['port', 'tower'] }, { kd: 'd', doc: 'L-04-FOC' }),
      BEAT('בתוך הרצועה בולטת כיכר אלפתריאס כמקום שבו נפגשים זיכרון היסטורי, תנועה, שימושי קרקע ופוטנציאל למרחב ציבורי משמעותי.', 'Within the strip, Eleftherias Square stands out as the place where historical memory, movement, land use and the potential for a meaningful public space meet.', 'sqTop', { shore: 1, ring: 'elef', ref: true, sk: 1, skDim: 1, pts: 1, cross: 1, meet: 1 }, { kd: 'i', doc: 'L-04-USE' }),
      BEAT('מה לוקחים מהמחקר אל התכנון?', 'What do we take from the research into the plan?', 'front', { shore: 1, nk: 1, ax5: 1, cross: 1, brk: 1 }, { ui: 'concl', more: ['B-SUM'] })
    ] },
    { id: 'c04', n: '4', he: 'אסטרטגיה עירונית', en: 'Urban strategy', beats: [
      BEAT('מהמסקנות נגזרו חמישה עקרונות תכנון.', 'Five planning principles came from the conclusions.', 'focus', { shore: 1, focus: 1, ax5: 1, cross: 1, ring: 'elef' }, { kd: 'd', doc: 'N-PR', ui: 'where' }),
      BEAT('נבחנו שתי חלופות. החליפו ביניהן באותו מסגור.', 'Two alternatives were examined. Switch between them in the same frame.', 'front', { shore: 1, focus: 1 }, { doc: 'ALT-A', ui: 'ab', note: ['החשמלית שמופיעה בחלופה ב׳ לא נכנסה לתוכנית.', 'The tram shown in alternative B did not enter the plan.'] }),
      BEAT('בחרנו לשלב. מא׳ נלקח הים כעמוד שדרה, מב׳ הצירים שיורדים אליו. ניקיס הופכת לפארק חוף.', 'We chose to combine. From A, the sea as a spine; from B, the axes running down to it. Nikis becomes a coastal park.', 'plan', { shore: 1, plan: ['walk', 'green', 'water'], base: true }, { kd: 'd', doc: 'N-NIK', ver: 1 }),
      BEAT('התוכנית המשולבת: "הים נכנס לעיר".', 'The combined plan: "The sea enters the city".', 'plan', { plan: ['full'] }, { doc: 'N-PLAN', ver: 1, planK: 1 }),
      BEAT('חמישה עקרונות, תוכנית אחת. לחצו על עיקרון כדי לבודד אותו במפה.', 'Five principles, one plan. Click a principle to isolate it on the map.', 'plan', { plan: ['walk', 'green', 'water', 'her', 'floor'], base: true }, { doc: 'N-5P', ui: 'princ' }),
      BEAT('מהים המזוהם אל המים כמרחב ציבורי|החיבור מחדש של העיר לים מחייב גם התמודדות עם איכות המים. באמצעות ארבעה שלבי התערבות הדרגתיים, אנחנו מציעות לשקם את המרחב הימי ולפתח אפשרויות חדשות למפגש, לתנועה ולשהייה במים ובסביבתם.', 'From a polluted sea to water as public space|Reconnecting the city to the sea also means dealing with the quality of the water. Through four gradual stages of intervention, we propose to restore the marine space and open new possibilities for meeting, moving and staying in the water and around it.', 'wq', { shore: 1, wq: 0 }, { doc: 'W-TL0', wq0: 1, note: ['היום: ביוב וגשם זורמים באותו צינור, וגולשים לים בגשם חזק. פריחות אצות פעמיים בשנה, ואין נקודת דיגום רשמית.', 'Today: sewage and rain run in the same pipe and overflow into the sea in heavy rain. Algal blooms twice a year, and no official sampling point.'] }),
      BEAT('ארבעה שלבי טיהור, שלב אחרי שלב', 'Four purification stages, step by step', 'wq', { shore: 1, wq: 1 }, { ui: 'wq', tall: 5.4, ver: 1, cams: ['wq', 'wq2', 'wq3', 'wqEnd', 'wqEnd'], more: ['W-TL', 'W-S1', 'W-S5'], note: ['שלבי העבודה חופפים, והשנים הן הערכת הסטודיו. גוון הים מסמן שיפור, לא מדידה. מיקומי שובר הגלים, המולים, המאגרים ונקודות הטיפול מוצעים ומוערכים.', 'The stages overlap, and the years are the studio’s estimate. The sea colour marks improvement, not a measurement. The breakwater, mussel lines, tanks and treatment points are proposed, estimated positions.'] }),
      BEAT('הליבה: כיכר אלפתריאס והמפגש עם הים. מכאן נכנסים לפרטים.', 'The core: Eleftherias Square and the meeting with the sea. From here we go into detail.', 'sqMid', { plan: ['full'], ring: 'elef' })
    ] },
    { id: 'c05', n: '5', he: 'הדרך אל הים', en: 'The way to the sea', beats: [
      BEAT('בדרך אל הים חתכנו את העיר בעשרה מקומות. לחצו על קו במפה כדי להגיע אל החתך שלו.', 'On the way to the sea we cut through the city in ten places. Click a line on the map to go to its section.', 'cutAll', { shore: 1, cutAll: 1 }, { ui: 'cuts' }),
      BEAT('שישה טיפוסי רחוב מרכיבים את האזור. הקו הצהוב מראה איפה נחתך כל אחד מהם.', 'Six street types make up the area. The yellow line shows where each one is cut.', camC('t1'), { shore: 1, sk: 1, skTyp: 1, c10: 1 }, { tall: 5.6, c10: T10, cams: T10.map(camC), gal: { typ: 1, items: [['B-TYP1', 'שדרה עירונית', 'Avenue'], ['B-TYP2', 'רחוב מסחרי', 'Shopping street'], ['B-TYP3', 'רחוב צר', 'Narrow street'], ['B-TYP4', 'ציר תנועה לים', 'Traffic axis to sea'], ['B-TYP5', 'ציר הולכי רגל', 'Pedestrian axis'], ['B-TYP6', 'חזית לים', 'Sea front']] }, more: ['B-TYP'] }),
      BEAT('צימיסקי, אותו רוחב. הרחוב ממשיך לשאת תנועה, עם עצים ומדרכות של 5.3 מ׳ משני הצדדים.', 'Tsimiski, same width. The street keeps carrying traffic, with trees and 5.3 m pavements on both sides.', camC('ts'), { shore: 1, c10: 1 }, { c10: ['ts'], cmp: ['K-TS-EX', 'K-TS-PR'], ver: 1 }),
      BEAT('אגיה סופיה: הרחוב הופך למקום. קומת קרקע פתוחה, צל, ותוואי חומת הים מסומן בריצוף.', 'Agia Sofia: the street becomes a place. Open ground floor, shade, and the sea-wall line marked in the paving.', camC('A'), { plan: ['full'], c10: 1 }, { tall: 3.2, c10: G10, cams: G10.map(camC), gal: { items: [['N-AS-A', 'חתך א׳', 'Section A'], ['N-AS-B', 'חתך ב׳', 'Section B'], ['N-AS-C', 'חתך ג׳', 'Section C']] }, more: ['N-AS-PL', 'N-AS-AX'], ver: 1 }),
      BEAT('הצמתים לאורך אריסטוטלוס, מאגנטיה ועד הים. מה קורה בכל חצייה?', 'The junctions along Aristotelous, from Egnatia to the sea. What happens at each crossing?', { center: [22.9423, 40.6339], zoom: 15.95, bearing: B_FRONT, pitch: 0 }, { shore: 1, rt: 'aristotelous', plan: ['walk'], base: true }, { ui: 'jun', ver: 1, more: ['K-JUN'] }),
      BEAT('כך משתנה ההליכה: יותר צל ומקומות לעצור, והמבט אל הים נשאר פתוח.', 'This is how the walk changes: more shade and places to stop, while the view to the sea stays open.', { center: [22.9409, 40.6322], zoom: 16.9, bearing: B_DRAG, pitch: 55 }, { shore: 1, cuts: ['eye'] }, { cmp: ['A-EYE-EX', 'A-EYE-PR'], ver: 1 }),
      BEAT('ארבע הרשתות נפגשות באותו רחוב: צל, מסחר, הליכה ומורשת.', 'The four networks meet in the same street: shade, commerce, walking and heritage.', 'plan', { plan: ['walk', 'green', 'her', 'floor'], base: true }, { doc: 'K-NET', ver: 1 })
    ] },
    { id: 'c06', n: '6', he: 'הכיכר', en: 'The square', beats: [
      BEAT('כיכר אלפתריאס. שטח פתוח גדול על המים, בסוף וניזלו, ששימש ב־2024 כחניון.', 'Eleftherias Square. A large open space on the water, at the end of Venizelou, used as a car park in 2024.', 'square', { shore: 1, ring: 'elef', ref: true }, { kd: 'f', doc: 'ANC-A3', more: ['L-05-ELE', 'L-04-USE'] }),
      BEAT('ב־11.7.1942, השבת השחורה, כונסו כאן בכפייה גברים יהודים מהעיר. היום ניצבת בכיכר אנדרטה לזכר הקהילה.', 'On 11 July 1942, the Black Sabbath, Jewish men of the city were rounded up here. Today a memorial to the community stands in the square.', 'square', { shore: 1, ring: 'elef' }, { kd: 'f', doc: 'ANC-M3', more: ['R-ELTL'] }),
      BEAT('המרחב הציבורי מתחלק לשלושה: גן שקט, רחבת התכנסות, ומעבר יומיומי אל המים.', 'The public space has three parts: a quiet garden, a gathering plaza, and an everyday passage to the water.', 'sqMid', { shore: 1, ring: 'elef', plan: ['full'] }, { gal: { items: [['S-PLAN', 'תוכנית', 'Plan'], ['S-RAIN', 'חתך', 'Section']] }, more: ['S-SQ'], ver: 1 }),
      BEAT('בכיכר נפגשות ארבע הרשתות: ירוקה, כלכלית, הליכה, וציר המורשת.', 'The four networks meet in the square: green, economic, walking and the heritage axis.', 'sqTop', { ring: 'elef', plan: ['walk', 'green', 'her', 'floor'], base: true }, { doc: 'V-SQ4', ver: 1 }),
      BEAT('והכיכר מתחברת לחזית: במקום כביש וחניון, כיכר, גן גשם, טיילת ומדרגות אל המים.', 'And the square joins the waterfront: instead of a road and a car park, a square, a rain garden, a promenade and steps to the water.', { center: [22.93775, 40.6336], zoom: 17.3, bearing: B_FRONT, pitch: 40 }, { shore: 1, cuts: ['nk4'] }, { cmp: ['K-NK4-EX', 'K-NK4-PR'], ver: 1 })
    ] },
    { id: 'c07', n: '7', he: 'המפגש עם הים', en: 'Meeting the sea', beats: [
      BEAT('החזית היום: בניינים, כביש, טיילת, קיר. והים מתחתיו.', 'The front today: buildings, a road, a promenade, a wall. And the sea below it.', 'nikis', { shore: 1, sec: ['nikis'] }, { doc: 'L-06-SEC' }),
      BEAT('החזית בהצעה, באותו רוחב: 18.6 מ׳. הרכב יוצא, במקומו גן גשם, והטיילת יורדת אל המים.', 'The proposed front, same width: 18.6 m. Cars leave, a rain garden takes their place, and the promenade steps down to the water.', { center: [22.943445, 40.630107], zoom: 16.9, bearing: B_FRONT, pitch: 40 }, { shore: 1, cuts: ['nk1'] }, { cmp: ['K-NK1-EX', 'K-NK1-PR'], more: ['K-NK-EX', 'K-NK-PR'], ver: 1 }),
      BEAT('עד שהים נקי, מציעים לשחות בבריכה צפה. דוברה אחת, שלושה מקומות: עירוני, נמלי ופארק.', 'Until the sea is clean, we propose swimming in a floating pool. One barge, three places: civic, port and park.', 'front', { shore: 1, pools: 1 }, { gal: { pool: 1, items: [['W-P1', 'אריסטוטלוס', 'Aristotelous'], ['W-P2', 'מזח 1', 'Pier 1'], ['W-P3', 'גונארי', 'Gounari']] }, more: ['W-POOL', 'W-S1'], ver: 1 }),
      BEAT('בסוף התהליך נוגעים במים. מדרגות ומפרצון תחום מחליפים את הדוברה.', 'At the end of the process we touch the water. Steps and an enclosed cove replace the barge.', 'front', { shore: 1, pools: 1 }, { gal: { pool: 1, items: [['W-T1', 'אריסטוטלוס', 'Aristotelous'], ['W-T2', 'מזח 1', 'Pier 1'], ['W-T3', 'גונארי', 'Gounari']] }, more: ['W-S5'], ver: 1 }),
      BEAT('בדרך לשם משקמים את הים, בהדרגה. הזיזו את הסליידר לאורך השנים.', 'On the way there the sea is restored, step by step. Move the slider through the years.', { center: [22.94059, 40.6313], zoom: 16.2, bearing: B_FRONT, pitch: 40 }, { shore: 1, cuts: ['ari'] }, { gal: { range: 1, items: [['W-TL0', 'היום', 'Today'], ['W-TL1', 'שנים 0–3 · בריכות צפות', 'Years 0–3 · floating pools'], ['W-TL2', 'שנים 2–8 · הים מתחיל להתנקות', 'Years 2–8 · the sea starts to clear'], ['W-TL3', 'שנים 0–20 · העיר עוצרת את הגשם והביוב', 'Years 0–20 · the city holds rain and sewage'], ['W-TL4', 'שנים 2–6 · נקודות טיפול', 'Years 2–6 · treatment points'], ['W-TL5', 'שנים 10–20 · נכנסים למים', 'Years 10–20 · into the water'], ['W-TL6', 'שנים 20–50 · רחצה לאורך החזית', 'Years 20–50 · bathing along the front']] }, more: ['W-TL', 'W-RUN'], ver: 1, note: ['השנים הן הערכת הסטודיו, לא לוח זמנים מאושר. חלק מהשלבים חופפים. גוון המים מסמן שיפור, לא מדידה.', 'The years are the studio’s estimate, not an approved schedule. Some stages overlap. Water colour marks improvement, not a measurement.'] })
    ] },
    { id: 'c08', n: '8', he: 'חוויה עירונית חדשה', en: 'A new urban experience', end: true, beats: [
      BEAT('אותו מסלול, אחרי ההתערבות. וניזלו הוא ציר הליכה, עם עצים וקומת קרקע פתוחה.', 'The same walk, after the intervention. Venizelou is a walking axis, with trees and an open ground floor.', WCAM[0], WST(0, { plan: ['full'] }), { walk: 0, ui: 'mcmp', ver: 1 }),
      BEAT('הכיכר היא מקום. עוברים בה, נעצרים וזוכרים.', 'The square is a place. You cross it, stop, and remember.', WCAM[1], WST(1, { ring: 'elef', plan: ['full'] }), { walk: 1, cmp: ['S-EYE-EX', 'S-EYE-PR'] }),
      BEAT('את ניקיס חוצים דרך גן, בלי מכוניות.', 'You cross Nikis through a garden, with no cars.', WCAM[2], WST(2, { plan: ['full'] }), { walk: 2, cmp: ['K-NK4-EX', 'K-NK4-PR'] }),
      BEAT('והדרך לא נגמרת בקיר. יורדים במדרגות ונכנסים למים.', 'And the way does not end at a wall. You go down the steps and into the water.', WCAM[3], WST(3, { plan: ['full'], rtEnd: 'cont' }), { walk: 3, cmp: ['W-TL0', 'W-TL6'], note: ['החתך מצויר בציר אריסטוטלוס, בשלב האחרון של השיקום.', 'The section is drawn on the Aristotelous axis, at the last stage of restoration.'] }),
      BEAT('שאלנו אילו מהלכים יכולים לחדש את הקשר היומיומי עם הים. התשובה היא רצף אחד: רחוב, כיכר, חזית, מים.', 'We asked which moves can renew the everyday connection to the sea. The answer is one continuous sequence: street, square, front, water.', 'plan', { plan: ['full'], shore: 1, rt: 'venizelou', rtEnd: 'cont' }, { ui: 'end' })
    ] }
  ];
  SC.forEach((s) => { s.t0 = AT; s.beats.forEach((b, i) => { b.at = i * 10; }); s.dur = s.beats.length * 10; AT += s.dur; });
  const TOTAL = AT;
  const CH_PLAN = SC.findIndex((s) => s.id === 'c04');
  const STEPS = []; SC.forEach((s, si) => s.beats.forEach((b, bi) => STEPS.push({ si, bi, s, b })));
  const CHMAP = { c00: 'c01', c01: 'c01', c02: 'c03', c03: 'c02', c04: 'c03', c05: 'c03', c06: 'c05', c07: 'c03', c08: 'c04', c09: 'c04', c10: 'c04', c11: 'c04', c12: 'c08' };
  const CHDOC = [[/^(R-ELTL|ANC-A3|ANC-M3|L-05-ELE|E-S1)$/, 'c06'], [/^(L-05-NIK|E-T\d|N-NIK|L-06-SEC)$/, 'c07'], [/^(N-AS-|E-A\d)/, 'c05'], [/^F-SIDE$/, 'c02']];
  const STEP_PLAN = STEPS.findIndex((x) => x.b.planK), PRINC_K = STEPS.findIndex((x) => x.b.ui === 'princ'), WHERE_K = STEPS.findIndex((x) => x.b.ui === 'where');
  const PR = [['1', 'walk', 'חיבור העיר לים', 'Linking city and sea', '#E9742A'], ['2', 'green', 'חזית ים ציבורית', 'Public waterfront', '#6D9A3A'], ['3', 'water', 'ים בריא וקצה פתוח', 'Healthy sea, open edge', '#3F8ECD'], ['4', 'her', 'שימור מורשת', 'Heritage', '#A7452F'], ['5', 'floor', 'ייעודי קרקע ועירוב שימושים', 'Land use and mixed use', '#EFCE4B']];

  // ---------------------------------------------------------------- מצב
  const S = { mode: 'entry', t: 0, playing: false, si: -1, bi: -1, token: 0, ended: false, why: '', over: null };
  const KEY = 'u4-explore';
  const pause = () => { };

  function locate(time) {
    let si = SC.length - 1; for (let i = 0; i < SC.length; i++) if (time < SC[i].t0 + SC[i].dur) { si = i; break; }
    const s = SC[si], lt = time - s.t0; let bi = 0;
    s.beats.forEach((b, i) => { if (lt >= b.at) bi = i; });
    const b = s.beats[bi], bEnd = bi + 1 < s.beats.length ? s.beats[bi + 1].at : s.dur;
    return { si, bi, s, b, lt, bp: clamp((lt - b.at) / Math.max(0.1, (bEnd - b.at) * 0.72), 0, 1) };
  }

  // ---------------------------------------------------------------- שכבות המפה של הסיפור
  const SRC = {};
  function gj(id, data) { if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data, lineMetrics: true }); else map.getSource(id).setData(data); }
  function addLayer(def, before) { if (!map.getLayer(def.id)) map.addLayer(def, before); }
  function setVis(id, on) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); }
  function grad(id, p, col) {
    if (!map.getLayer(id)) return; p = clamp(p, 0, 1);
    if (p >= 0.999) { map.setPaintProperty(id, 'line-gradient', ['interpolate', ['linear'], ['line-progress'], 0, col, 1, col]); return; }
    const a = Math.max(0.0001, p), b = Math.min(0.9999, a + 0.0002);
    map.setPaintProperty(id, 'line-gradient', ['interpolate', ['linear'], ['line-progress'], 0, col, a, col, b, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)']);
  }
  function dragGeom() {
    const a = (window.U3_DATA && window.U3_DATA.axes || []).find((x) => String(x.n) === '1');
    let g = null;
    try { const src = map.getSource('S_seaax'); const d = src && (src._data || (src.serialize && src.serialize().data)); const f = d && d.features && d.features.find((x) => String(x.properties && x.properties.n) === '1'); if (f) g = f.geometry; } catch (e) { }
    if (!g && a && a.coords) g = { type: 'LineString', coordinates: a.coords };
    if (!g) return null;
    let c = g.type === 'MultiLineString' ? [].concat(...g.coordinates) : g.coordinates.slice();
    if (a && a.start) { const d0 = Math.hypot(c[0][0] - a.start[0], c[0][1] - a.start[1]), d1 = Math.hypot(c[c.length - 1][0] - a.start[0], c[c.length - 1][1] - a.start[1]); if (d1 < d0) c.reverse(); }
    return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } };
  }
  // קו מידה: קו בין שני המעברים, עם שני קווי קצה ניצבים (קואורדינטות מ־OSM, u5data.gap)
  function gapGeom() {
    const g = D.u5 && D.u5.gap; if (!g) return { type: 'FeatureCollection', features: [] };
    const k = Math.cos(g.a[1] * Math.PI / 180), dx = (g.b[0] - g.a[0]) * k, dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * 0.00028, ny = dx / L * 0.00028;   // ~30 מ׳ אל הצד, הקו לא מסתיר את המעברים
    const off = (p, f) => [p[0] + nx * f / k, p[1] + ny * f];
    const A = off(g.a, 1), B = off(g.b, 1);
    return { type: 'FeatureCollection', features: [
      { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [A, B] } },
      { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [off(g.a, 0.35), off(g.a, 1.45)] } },
      { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [off(g.b, 0.35), off(g.b, 1.45)] } }] };
  }
  const gapMid = () => { const g = gapGeom().features[0]; if (!g) return null; const [A, B] = g.geometry.coordinates; return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; };
  const AX5C = '#5D6C30';   // הירוק של הצירים בתוכנית המצב הקיים
  let ADDED = false;
  function ensureLayers() {
    if (ADDED && map.getSource('u4-shore')) return; ADDED = true;
    const G = D.geo;
    // תוכנית "הים נכנס לעיר" כשכבות תמונה מעוגנות (6 רכיבים + הגיליון השלם)
    const C = D.plan.corners;
    ['full', 'green', 'water', 'walk', 'floor', 'her', 'car'].forEach((k) => {
      const url = D.plan.img[k]; if (!url) return;
      if (!map.getSource('u4-p-' + k)) map.addSource('u4-p-' + k, { type: 'image', url, coordinates: C });
      addLayer({ id: 'u4-p-' + k, type: 'raster', source: 'u4-p-' + k, layout: { visibility: 'none' }, paint: { 'raster-opacity': 0, 'raster-opacity-transition': { duration: 0 }, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } });
    });
    gj('u4-focus', { type: 'Feature', properties: {}, geometry: G.focus });
    addLayer({ id: 'u4-focus', type: 'line', source: 'u4-focus', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': NAVY, 'line-width': 2, 'line-dasharray': [3, 2], 'line-opacity': 0.9 } });
    gj('u4-ax', G.axstat);
    addLayer({ id: 'u4-ax-cont', type: 'line', source: 'u4-ax', filter: ['==', ['get', 'st'], 'cont'], layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': AEG, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3, 17, 8], 'line-opacity': 0.95 } });
    addLayer({ id: 'u4-ax-vis', type: 'line', source: 'u4-ax', filter: ['==', ['get', 'st'], 'vis'], layout: { visibility: 'none', 'line-cap': 'butt' }, paint: { 'line-color': AEG, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 17, 7], 'line-dasharray': [1, 0.9], 'line-opacity': 0.95 } });
    addLayer({ id: 'u4-ax-cut', type: 'line', source: 'u4-ax', filter: ['==', ['get', 'st'], 'cut'], layout: { visibility: 'none', 'line-cap': 'butt' }, paint: { 'line-color': CHA, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2, 17, 5], 'line-dasharray': [2, 2], 'line-opacity': 0.7 } });
    gj('u4-shore', D.geo.shore);
    addLayer({ id: 'u4-shore', type: 'line', source: 'u4-shore', layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 17, 5], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, NAVY, 1, NAVY] } });
    const dg = dragGeom(); gj('u4-drag', dg || { type: 'FeatureCollection', features: [] });
    addLayer({ id: 'u4-drag-case', type: 'line', source: 'u4-drag', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': PAP, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 7, 18, 16], 'line-opacity': 0.9, 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, PAP, 1, PAP] } });
    addLayer({ id: 'u4-drag', type: 'line', source: 'u4-drag', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 18, 9], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, NAVY, 1, NAVY] } });
    gj('u4-cross', G.cross);
    addLayer({ id: 'u4-cross', type: 'circle', source: 'u4-cross', layout: { visibility: 'none' }, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 3.5, 18, 9], 'circle-color': ['case', ['get', 'sig'], NAVY, PAP], 'circle-stroke-color': NAVY, 'circle-stroke-width': 2, 'circle-opacity': 1, 'circle-stroke-opacity': 1 } });
    const HG = D.geo.hist;
    if (HG) {
      gj('u4-shy', HG.shores);
      addLayer({ id: 'u4-shy-old', type: 'line', source: 'u4-shy', filter: ['==', ['get', 'y'], -1], layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': CHA, 'line-width': 1.3, 'line-dasharray': [3, 2], 'line-opacity': 0.5 } });
      addLayer({ id: 'u4-shy', type: 'line', source: 'u4-shy', filter: ['==', ['get', 'y'], -1], layout: { visibility: 'none', 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2.5, 17, 6] } });
      gj('u4-wallp', HG.wallp); gj('u4-wall-l', HG.wall);
      addLayer({ id: 'u4-wall-ghost', type: 'line', source: 'u4-wall-l', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': '#A7452F', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2, 17, 5], 'line-dasharray': [1.5, 1.2], 'line-opacity': 0.85 } });
      if (HG.fire) { gj('u4-fire', HG.fire); addLayer({ id: 'u4-fire', type: 'fill', source: 'u4-fire', layout: { visibility: 'none' }, paint: { 'fill-color': '#C0582F', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 900 } } }); addLayer({ id: 'u4-fire-l', type: 'line', source: 'u4-fire', layout: { visibility: 'none', 'line-join': 'round' }, paint: { 'line-color': '#A7452F', 'line-width': 2.5, 'line-dasharray': [3, 1.5] } }); }
      if (HG.quayp) { gj('u4-quayp', HG.quayp); addLayer({ id: 'u4-quay', type: 'fill-extrusion', source: 'u4-quayp', layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': '#D8C8AD', 'fill-extrusion-height': 0, 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.95, 'fill-extrusion-height-transition': { duration: 1400 } } }); }
      addLayer({ id: 'u4-wall', type: 'fill-extrusion', source: 'u4-wallp', layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': '#A7452F', 'fill-extrusion-height': 0, 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.95, 'fill-extrusion-height-transition': { duration: 1400 } } });
    }
    gj('u4-veil', { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[22.6, 40.4], [23.3, 40.4], [23.3, 40.9], [22.6, 40.9], [22.6, 40.4]]] } });
    addLayer({ id: 'u4-veil', type: 'fill', source: 'u4-veil', layout: { visibility: 'none' }, paint: { 'fill-color': '#F7F5F0', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 500 } } });
    gj('u4-axc', D.geo.seaax || { type: 'FeatureCollection', features: [] });
    addLayer({ id: 'u4-ax-city', type: 'line', source: 'u4-axc', layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 16, 6], 'line-opacity': 0 } });
    addLayer({ id: 'u4-ax-all', type: 'line', source: 'u4-ax', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2.5, 17, 6], 'line-opacity': 0.85 } });
    // UI5: מסלול ברחוב אחד, וקו מידה למרווח הגדול בין מעברים
    gj('u5-rt', (D.u5 && (D.u5.ax5 || D.u5.ax1)) || { type: 'FeatureCollection', features: [] });
    addLayer({ id: 'u5-rt-case', type: 'line', source: 'u5-rt', filter: ['==', ['get', 'key'], ''], layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': PAP, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 8, 18, 18], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, PAP, 1, PAP] } });
    addLayer({ id: 'u5-rt', type: 'line', source: 'u5-rt', filter: ['==', ['get', 'key'], ''], layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': NAVY, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 4, 18, 10], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, NAVY, 1, NAVY] } });
    gj('u5-gap', gapGeom());
    addLayer({ id: 'u5-gap', type: 'line', source: 'u5-gap', layout: { visibility: 'none', 'line-cap': 'butt' }, paint: { 'line-color': '#A7452F', 'line-width': 2, 'line-opacity': 0 } });
    gj('u5-ax5', (D.u5 && D.u5.ax5) || { type: 'FeatureCollection', features: [] });
    addLayer({ id: 'u5-ax5', type: 'line', source: 'u5-ax5', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': AX5C, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 17, 9], 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, AX5C, 1, AX5C] } });
    [['cont', '#263F59', null], ['vis', '#4D80B4', [1.2, 1]], ['cut', '#34383C', [2, 2]]].forEach(([k, c, da]) => addLayer({ id: 'u5-ax5-' + k, type: 'line', source: 'u5-ax5', filter: ['==', ['get', 'st'], k], layout: { visibility: 'none', 'line-cap': da ? 'butt' : 'round' }, paint: Object.assign({ 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 17, 9], 'line-opacity': k === 'cut' ? 0.8 : 1 }, da ? { 'line-dasharray': da } : {}) }));
    if (D.u5 && D.u5.sk_ax) {
      const W = (a, b) => ['interpolate', ['linear'], ['zoom'], 13, ['match', ['get', 'r'], 1, a, 2, a * 0.6, a * 0.35], 17, ['match', ['get', 'r'], 1, b, 2, b * 0.6, b * 0.35]];
      gj('u8-ax', D.u5.sk_ax);
      addLayer({ id: 'u8-ax', type: 'line', source: 'u8-ax', layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'r'], 1, NAVY, 2, AEG, CON], 'line-width': W(5, 14), 'line-opacity': 0 } });
      addLayer({ id: 'u8-axt', type: 'line', source: 'u8-ax', filter: ['==', ['get', 't'], -1], layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': AEG, 'line-opacity': 0.42, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 4.5, 17, 13] } });
      gj('u8-jn', D.u5.sk_jn);
      addLayer({ id: 'u8-jn', type: 'circle', source: 'u8-jn', layout: { visibility: 'none' }, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, ['match', ['get', 't'], 1, 9, 2, 5.5, 3.5], 17, ['match', ['get', 't'], 1, 18, 2, 11, 7]], 'circle-color': ['match', ['get', 't'], 1, NAVY, 2, AEG, CON], 'circle-stroke-color': PAP, 'circle-stroke-width': 1.5, 'circle-opacity': 0, 'circle-stroke-opacity': 0 } });
      gj('u8-pt', D.u5.sk_pt);
      addLayer({ id: 'u8-pt', type: 'circle', source: 'u8-pt', layout: { visibility: 'none' }, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 5.5, 17, 11], 'circle-color': ['match', ['get', 's'], 'culture_heritage', '#A7452F', 'open_green', '#6F8450', 'economy_commerce', '#D2A63C', 'public_civic', CHA, 'transport', NAVY, AEG], 'circle-stroke-color': PAP, 'circle-stroke-width': 1.8, 'circle-opacity': 0, 'circle-stroke-opacity': 0 } });
    }
    layers9(); layers10();
    gj('u4-sec', G.sec);
    addLayer({ id: 'u4-sec', type: 'line', source: 'u4-sec', layout: { visibility: 'none', 'line-cap': 'butt' }, paint: { 'line-color': NAVY, 'line-width': 2.5, 'line-dasharray': [4, 1.5] } });
    keepTop();
  }
  const MYL = () => (map.getStyle().layers || []).map((l) => l.id).filter((id) => /^u4-/.test(id));
  function keepTop() { try { [...ORD9, 'u4-veil', 'u4-p-full', 'u4-p-car', 'u4-p-green', 'u4-p-floor', 'u4-p-her', 'u4-p-walk', 'u4-p-water', 'u4-focus', 'u4-ax-all', 'u4-ax-city', 'u4-ax-cut', 'u4-ax-vis', 'u4-ax-cont', 'u4-shy-old', 'u4-shore', 'u4-shy', 'u4-fire', 'u4-fire-l', 'u4-quay', 'u4-wall-ghost', 'u4-wall', 'u4-drag-case', 'u4-drag', 'u5-rt-case', 'u5-rt', 'u9-meet', 'u9-wfc-port', 'u9-wfc-old', 'u9-wfc-new', 'u9-wf-port', 'u9-wf-old', 'u9-wf-new', 'u9-nk', 'u9-sight', 'u8-ax', 'u8-axt', 'u5-ax5', 'u9-goc', 'u9-go', 'u9-det', 'u5-ax5-cont', 'u5-ax5-vis', 'u5-ax5-cut', 'u5-rt-case', 'u5-rt', 'u8-jn', 'u8-pt', 'u4-sec', 'u4-cross', 'u5-gap', ...ORD10].forEach((id) => { if (map.getLayer(id)) map.moveLayer(id); }); } catch (e) { } }

  // סמנים: עיגול חמאה, עוגנים, שמות, מוקדי בדיקה, תוויות חתך
  const MK = {};
  function marker(id, ll, html, cls) {
    let m = MK[id];
    if (!m) { const el = document.createElement('div'); el.className = 'u4-mk ' + (cls || ''); el.innerHTML = html; mkText(el); m = MK[id] = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(ll); m._on = false; }
    return m;
  }
  function mkText(el) { $$('[data-he]', el).forEach((x) => { x.textContent = t(x.dataset.he, x.dataset.en); }); $$('.u4-anc', el).forEach((b) => b.setAttribute('aria-label', b.textContent.trim())); }
  function showMk(id, on) { const m = MK[id]; if (!m) return; if (on && !m._on) { m.addTo(map); m._on = true; requestAnimationFrame(() => m.getElement().classList.add('on')); } else if (!on && m._on) { m.getElement().classList.remove('on'); m.remove(); m._on = false; } }
  const ANCH = [
    [1, [22.9351, 40.6328], 'רציף 1', 'Pier 1', 'ANC-A1'], [2, [22.9368, 40.6357], 'לדאדיקה', 'Ladadika', 'ANC-A2'], [3, [22.9383, 40.6344], 'כיכר אלפתריאס', 'Eleftherias Sq.', 'ANC-M3', ['כיכר אלפתריאס | זיכרון ומורשת', 'Eleftherias Square | Memory and heritage', 'כיכר אלפתריאס היא מוקד של זיכרון היסטורי בחזית הים של סלוניקי. האנדרטה לזכר יהודי העיר מנכיחה את עברה של הקהילה היהודית ואת אירועי 1942 במרחב הציבורי העירוני.', 'Eleftherias Square is a focus of historical memory on the Thessaloniki waterfront. The memorial to the city’s Jews makes the past of the Jewish community and the events of 1942 present in the urban public space.', 'צילום: Arie Darzi, ‏2010, Wikimedia Commons, CC BY-SA 3.0. האנדרטה: "מנורה בלהבות", נאנדור גליד, 1997.', 'Photo: Arie Darzi, 2010, Wikimedia Commons, CC BY-SA 3.0. Memorial: “Menorah in Flames”, Nandor Glid, 1997.']],
    [4, [22.9409, 40.6328], 'כיכר אריסטוטלוס', 'Aristotelous Sq.', 'ANC-A4'], [5, [22.94838, 40.62646], 'המגדל הלבן', 'White Tower', 'ANC-A5']
  ];
  const HLBL = { wall: [22.9441, 40.6311, 'חומת הים, משוחזרת', 'Sea wall, reconstructed'], ghost: [22.9441, 40.6311, 'קו החומה שנהרסה', 'Line of the demolished wall'], quay: [22.9412, 40.6303, 'הרציף החדש, 1882', 'The new quay, 1882'], fire: [22.9420, 40.6395, 'האזור שנשרף ב־1917', 'Area burnt in 1917'], now: [22.9398, 40.6312, 'קו החוף היום', 'Shoreline today'] };
  const REM = [[22.93987, 40.633073, 'שריד מאומת · 1992', 'Verified remain · 1992'], [22.938456, 40.634242, 'שריד מאומת · 2020', 'Verified remain · 2020'], [22.94838, 40.62633, 'המגדל הלבן · עומד', 'White Tower · standing']];
  function buildMarkers() {
    Object.entries(HLBL).forEach(([k, [x, y, he, en]]) => marker('hl-' + k, [x, y], `<span class="u4-hlbl ${k}" data-he="${he}" data-en="${en}"></span>`, 'u4-hlmk'));
    REM.forEach(([x, y, he, en], i) => marker('rem-' + i, [x, y], `<span class="u4-remdot"></span><span class="u4-name sm" data-he="${he}" data-en="${en}"></span>`, 'u4-remmk'));
    marker('ring-elef', [22.93808, 40.63393], `<span class="u4-ring"></span><span class="u4-ring-l" data-he="מקום מחקרי, לא רדיוס השפעה" data-en="Research site, not a measured radius"></span>`, 'u4-ringmk');
    marker('ring-port', [22.9330, 40.6352], `<span class="u4-ring s"></span><span class="u4-ring-l" data-he="הנמל, 1936" data-en="The port, 1936"></span>`, 'u4-ringmk');
    marker('n-port', [22.9352, 40.6342], `<span class="u4-name" data-he="הנמל הישן" data-en="Old port"></span>`, 'u4-namemk');
    marker('n-tower', [22.94838, 40.62646], `<span class="u4-name" data-he="המגדל הלבן" data-en="White Tower"></span>`, 'u4-namemk');
    [['f1', [22.9410, 40.6326]], ['f2', [22.9433, 40.6306]], ['f3', [22.9485, 40.6273]], ['f4', [22.9465, 40.6283]]].forEach(([k, ll]) => marker('foc-' + k, ll, '<span class="u4-dot"></span>', 'u4-focmk'));
    ANCH.forEach(([n, ll, he, en, doc]) => {
      const m = marker('anc-' + n, ll, `<button type="button" class="u4-anc" data-doc="${doc}" aria-label=""><b>${n}</b><span class="u4-anc-l" data-he="${he}" data-en="${en}"></span></button>`, 'u4-ancmk');
      m.getElement().querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); openDoc(doc, e.currentTarget); });
    });
    const SECL = { elef: ['כיכר אלפתריאס', 'Eleftherias Sq.'], arist: ['כיכר אריסטוטלוס', 'Aristotelous Sq.'], nikis: ['שדרות ניקיס', 'Nikis Ave.'], agia: ['רחוב אגיה סופיה', 'Agia Sofia St.'], goun: ['רחוב גונארי', 'Gounari St.'], agiaA: ['חתכים א׳–ג׳, אגיה סופיה', 'Sections A–C, Agia Sofia'] };
    Object.entries(SECL).forEach(([k, [he, en]]) => { const ll = k === 'agiaA' ? [22.9437, 40.6303] : SEC[k]; const m = marker('sec-' + k, ll, `<button type="button" class="u4-secl" data-doc="${k === 'agiaA' ? 'N-AS-PL' : 'F-05'}"><span data-he="${he}" data-en="${en}"></span><i data-he="חתך · מיקום בקירוב" data-en="Section · approx. position"></i></button>`, 'u4-secmk'); m.getElement().querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); openDoc(e.currentTarget.dataset.doc, e.currentTarget); }); });
  }

  // ---------------------------------------------------------------- הרכבת מצב (idempotent)
  const HISTS = ['hist-roman', 'hist-1845_religions', 'hist-1864_plan', 'hist-1882_ottoman', 'hist-1912_monuments', 'hist-1917_fire', 'hist-1919_hebrard', 'hist-1936_map', 'hist-1942_ghetto', 'hist-1980_topo'];
  const HIDE_IN_STORY = ['seaax', 'seaaxglow', 'strip', 'stripglow', 'u3-ax', 'u3-ax-case', 'u3-ax-start', 'u3-shore'];
  let storyHidden = null;
  function hideUI3Layers(on) {
    const ids = (map.getStyle().layers || []).map((l) => l.id).filter((id) => HIDE_IN_STORY.includes(id) || /^focus-/.test(id));
    if (on) { if (!storyHidden) { storyHidden = {}; ids.forEach((id) => { storyHidden[id] = map.getLayoutProperty(id, 'visibility') || 'visible'; setVis(id, false); }); } else ids.forEach((id) => setVis(id, false)); }
    else if (storyHidden) { Object.entries(storyHidden).forEach(([id, v]) => { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', v); }); storyHidden = null; }
  }
  let histPrev = null;
  function setHist(id, op) {
    HISTS.forEach((h) => { if (!map.getLayer(h)) return; const on = h === id; if (on) { setVis(h, true); try { map.setPaintProperty(h, 'raster-opacity', op == null ? 0.88 : op); } catch (e) { } } else if (histPrev && histPrev.includes(h)) setVis(h, false); });
    histPrev = id ? [id] : histPrev;
    if (!id && histPrev) { histPrev.forEach((h) => setVis(h, false)); histPrev = null; }
  }
  const PLAN_K = ['full', 'green', 'water', 'walk', 'floor', 'her', 'car'];
  // UI5: סימון בסוף המסלול. רק מה שהמיפוי אומר (רצף / נקטע), בלי סיבה
  function rtEndMk(key, kind, q) {
    const f = key && D.u5 && (D.u5.ax5 || D.u5.ax1).features.find((x) => x.properties.key === key);
    const id = 'rt-end';
    if (!f || q < 0.97 || kind === 'none') { showMk(id, false); return; }
    kind = kind || f.properties.st;
    const c = f.geometry.coordinates, ll = c[c.length - 1];
    const m = marker(id, ll, '<span class="u5-rtend"><i></i><b></b><span></span></span>', 'u5-rtmk');
    m.setLngLat(ll); const el = m.getElement();
    el.classList.toggle('cut', kind !== 'cont');
    $('b', el).textContent = t('רחוב ' + f.properties.he, f.properties.en + ' St.');
    $('span span', el).textContent = kind === 'vis' ? t('רואים את הים, לא מגיעים אליו', 'You see the sea but do not reach it') : kind === 'cut' ? t('מכאן חוצים את ניקיס', 'From here you cross Nikis') : t('בהצעה: ממשיכים ברצף עד המים', 'Proposed: continues to the water');
    showMk(id, true);
  }
  function gapMk(on) {
    const ll = gapMid(); if (!ll) return;
    const m = marker('gap', ll, '<span class="u5-gaplb"><b>273 מ׳</b><span data-he="המרווח הגדול ביותר בין מעברים" data-en="The largest gap between crossings"></span></span>', 'u5-gapmk');
    showMk('gap', !!on);
  }
  let ordTok = -1;
  function apply(st, animate, bp) {
    ensureLayers();
    const p = (v) => (v === 'p' ? EASE(clamp(bp, 0, 1)) : (v ? 1 : 0));
    // קו החוף
    const sh = st.shore == null || (st.plan && st.plan.includes('full') && !st.base) ? 0 : p(st.shore); setVis('u4-shore', sh > 0); if (sh > 0) { grad('u4-shore', reduced() ? 1 : sh, NAVY); try { map.setPaintProperty('u4-shore', 'line-opacity', st.hist ? 0.45 : 1); } catch (e) { } }
    const dr = st.drag == null ? 0 : p(st.drag); ['u4-drag', 'u4-drag-case'].forEach((id) => setVis(id, dr > 0)); if (dr > 0) { const q = reduced() ? 1 : dr; grad('u4-drag', q, NAVY); grad('u4-drag-case', q, PAP); }
    // UI5: חמשת הצירים מתוכנית המצב הקיים
    const a5 = st.ax5 == null ? 0 : p(st.ax5); setVis('u5-ax5', a5 > 0); if (a5 > 0) { grad('u5-ax5', reduced() ? 1 : a5, AX5C); try { map.setPaintProperty('u5-ax5', 'line-opacity', st.ax5dim ? 0.35 : 1); } catch (e) { } }
    ['cont', 'vis', 'cut'].forEach((k) => setVis('u5-ax5-' + k, !!st.ax5s));
    ((D.u5 && D.u5.ax5 && D.u5.ax5.features) || []).forEach((f) => { const n = f.properties.n; const m = marker('ax5-' + n, f.geometry.coordinates[0], `<span class="u5-ax5n"><b>${n}</b><span data-he="${esc(f.properties.he)}" data-en="${esc(f.properties.en)}"></span></span>`, 'u5-ax5mk'); showMk('ax5-' + n, !st.ax5dim && (a5 > 0.5 || (a5 > 0 && reduced()) || !!st.ax5s)); });
    // UI5: מסלול ברחוב אחד
    const rk = st.rt || ''; ['u5-rt', 'u5-rt-case'].forEach((id) => { setVis(id, !!rk); if (rk) try { map.setFilter(id, ['==', ['get', 'key'], rk]); } catch (e) { } });
    if (rk) { const w = st.rtP || [0, 1], q = Math.max(0.0005, w[0] + (w[1] - w[0]) * (reduced() ? 1 : EASE(clamp(bp, 0, 1)))); grad('u5-rt', q, NAVY); grad('u5-rt-case', q, PAP); }
    rtEndMk(rk, st.rtEnd || (st.rtP ? 'none' : ''), reduced() ? 1 : clamp(bp, 0, 1));
    const gp = st.gap == null ? 0 : p(st.gap); setVis('u5-gap', gp > 0); if (gp > 0) try { map.setPaintProperty('u5-gap', 'line-opacity', reduced() ? 1 : gp); } catch (e) { }
    gapMk(gp > 0.6 || (gp > 0 && reduced()));
    // השלד: צירים, נקודות, מפגשים; בריכות וסימוני חתך
    const op8 = (id, props, v) => { setVis(id, v > 0); if (v > 0) props.forEach((k) => { try { map.setPaintProperty(id, k, v); } catch (e) { } }); };
    op8('u8-ax', ['line-opacity'], (st.sk == null ? 0 : (reduced() && st.sk ? 1 : p(st.sk))) * (st.skTyp ? 0.16 : st.skDim ? 0.3 : 0.95));
    setVis('u8-axt', !!st.skTyp); if (st.skTyp) try { map.setFilter('u8-axt', ['==', ['get', 't'], st.skTyp]); } catch (e) { }
    op8('u8-pt', ['circle-opacity', 'circle-stroke-opacity'], st.pts == null ? 0 : (reduced() && st.pts ? 1 : p(st.pts)));
    op8('u8-jn', ['circle-opacity', 'circle-stroke-opacity'], st.jn == null ? 0 : (reduced() && st.jn ? 1 : p(st.jn)));
    ((D.u5 && D.u5.pools) || []).forEach((o, i) => { const nm = [['אריסטוטלוס', 'Aristotelous'], ['מזח 1', 'Pier 1'], ['גונארי', 'Gounari']][i]; const m = marker('pool-' + o.k, o.ll, `<span class="u8-pool"><i></i><span data-he="${nm[0]}" data-en="${nm[1]}"></span></span>`, 'u8-poolmk'); m.getElement().classList.toggle('hi', st.pools === i + 1); showMk('pool-' + o.k, !!st.pools); });
    Object.keys(CUT8).forEach((k) => { const c = CUT8[k], on = k === 'eye' && (st.cuts || []).includes(k); if (!on && !MK['cut-' + k]) return; marker('cut-' + k, c.ll, `<span class="u8-cut"><i></i><span data-he="${c.he}" data-en="${c.en}"></span></span>`, 'u8-cutmk'); showMk('cut-' + k, on); });
    // מעברי חצייה
    const cr = st.cross == null ? 0 : p(st.cross); setVis('u4-cross', cr > 0);
    if (cr > 0) { const q = reduced() ? 1 : cr; try { map.setPaintProperty('u4-cross', 'circle-opacity', q); map.setPaintProperty('u4-cross', 'circle-stroke-opacity', q); } catch (e) { } }
    // צירים לפי מצב הקשר
    const ax = st.ax || []; ['cont', 'vis', 'cut'].forEach((k) => setVis('u4-ax-' + k, ax.includes(k)));
    const ac = st.axCity == null ? 0 : p(st.axCity); setVis('u4-ax-city', ac > 0); if (ac > 0) try { map.setPaintProperty('u4-ax-city', 'line-opacity', 0.9 * (reduced() ? 1 : ac)); } catch (e) { }
    const aa = st.axAll == null ? 0 : p(st.axAll); setVis('u4-ax-all', aa > 0); if (aa > 0) try { map.setPaintProperty('u4-ax-all', 'line-opacity', 0.85 * (reduced() ? 1 : aa)); } catch (e) { }
    // חומת הים וקווי החוף לפי שנים
    if (map.getLayer('u4-shy')) {
      const y = st.shy || 0;
      const old = st.shyOld || [];
      setVis('u4-shy', y === 1882); setVis('u4-shy-old', old.length > 0);
      try { map.setFilter('u4-shy', ['==', ['get', 'y'], 1882]); map.setFilter('u4-shy-old', ['in', ['get', 'y'], ['literal', old.length ? old : [-1]]]); } catch (e) { }
      if (map.getLayer('u4-fire')) { setVis('u4-fire', !!st.fire); setVis('u4-fire-l', !!st.fire); try { map.setPaintProperty('u4-fire', 'fill-opacity', st.fire ? 0.22 : 0); } catch (e) { } }
      if (map.getLayer('u4-quay')) { setVis('u4-quay', !!st.quay); try { map.setPaintProperty('u4-quay', 'fill-extrusion-height-transition', { duration: animate && !reduced() ? 1400 : 0 }); map.setPaintProperty('u4-quay', 'fill-extrusion-height', st.quay ? 5 : 0); } catch (e) { } }
      const wv = st.wall != null; setVis('u4-wall', wv || !!st.wallGhost);
      try { map.setPaintProperty('u4-wall', 'fill-extrusion-height-transition', { duration: animate && !reduced() ? 1400 : 0 }); map.setPaintProperty('u4-wall', 'fill-extrusion-height', st.wall ? 16 : 0); } catch (e) { }
      setVis('u4-wall-ghost', !!st.wallGhost);
    }
    REM.forEach((r, i) => showMk('rem-' + i, !!st.remains));
    const lb = st.lbl || []; Object.keys(HLBL).forEach((k) => showMk('hl-' + k, lb.includes(k)));
    explode(st.explode != null);
    // גבול אזור המיקוד
    const fo = st.focus == null ? 0 : p(st.focus); setVis('u4-focus', fo > 0); if (fo > 0) try { map.setPaintProperty('u4-focus', 'line-opacity', 0.9 * (reduced() ? 1 : fo)); } catch (e) { }
    // חתכים
    const sec = st.sec || []; const SK = ['elef', 'arist', 'nikis', 'agia', 'goun', 'agiaA'];
    setVis('u4-sec', sec.length > 0); if (sec.length) try { map.setFilter('u4-sec', ['in', ['get', 'k'], ['literal', sec]]); } catch (e) { }
    SK.forEach((k) => showMk('sec-' + k, sec.includes(k)));
    // היסטוריה
    setHist(st.hist || null, st.histOp);
    // תוכנית
    const pl = st.plan || [];
    PLAN_K.forEach((k) => {
      const want = pl.includes(k) || (k === 'car' && st.car && pl.length);
      const id = 'u4-p-' + k; if (!map.getLayer(id)) return;
      let op = 0; if (want) op = k === 'full' ? (st.base ? 0.35 : 0.92) : 1;
      if (st.base && k === 'full' && pl.length) { op = 0.32; }
      setVis(id, true); try { map.setPaintProperty(id, 'raster-opacity-transition', { duration: animate && !reduced() ? 600 : 0 }); map.setPaintProperty(id, 'raster-opacity', op); } catch (e) { }
    });
    if (st.base && map.getLayer('u4-p-full')) { setVis('u4-p-full', true); try { map.setPaintProperty('u4-p-full', 'raster-opacity', st.iso ? 0.07 : 0.3); } catch (e) { } }
    if (map.getLayer('u4-veil')) { setVis('u4-veil', !!st.iso); try { map.setPaintProperty('u4-veil', 'fill-opacity', st.iso ? 0.82 : 0); } catch (e) { } }
    // סמנים
    showMk('ring-elef', st.ring === 'elef'); showMk('ring-port', st.ring === 'port');
    const nm = st.names || []; showMk('n-port', nm.includes('port')); showMk('n-tower', nm.includes('tower'));
    ['f1', 'f2', 'f3', 'f4'].forEach((k) => showMk('foc-' + k, !!st.foci));
    const an = st.anchors || []; ANCH.forEach(([n]) => { showMk('anc-' + n, an.includes(n)); const m = MK['anc-' + n]; if (m) m.getElement().classList.toggle('hi', !!(st.hi && st.hi.includes(n))); });
    if (st.wq == null) wqShow(false);
    apply9(st, p); apply10(st);
    document.body.classList.toggle('u4-quiet', !!st.quiet);
    if (ordTok !== S.token) { ordTok = S.token; keepTop(); }
  }
  let EXP = null, expIso = null;
  // ================================================================ סבב 31.12: חזית מלאה, צמיחה, ארבע רציפויות, חפיפת מערכות, אקסונומטריה
  const U9 = D.u9, SEA9 = '#AFC6DB', OLD9 = '#C9BA9B', NEW9 = '#263F59';
  const GRW = [
    ['~300', 'העיר הרומית', 'The Roman city', 'עיר מוקפת חומה, ודרך אגנטיה חוצה אותה. הגבול המדויק מול המים אינו ידוע.', 'A walled city, crossed by the Via Egnatia. Its exact edge along the water is not known.'],
    ['330–1430', 'העיר הביזנטית', 'The Byzantine city', 'החומות סוגרות את העיר, גם מול הים.', 'Walls enclose the city, on the sea side too.'],
    ['1882', 'סוף המאה ה־19', 'Late 19th century', 'חומת הים יורדת, ובמקום המים נבנה רציף. העיר יוצאת מהחומות.', 'The sea wall comes down and a quay is built out into the water. The city grows beyond its walls.'],
    ['1909', 'ראשית המאה ה־20', 'Early 20th century', 'נמל חדש נבנה במים (1900–1905). העיר נמתחת לאורך החוף ומתחילה להתרחק ממנו.', 'A new port is built out in the water (1900–1905). The city stretches along the coast and starts to move away from it.'],
    ['1928–1945', 'אחרי השריפה', 'After the fire', 'המרכז שנשרף ב־1917 נבנה מחדש לפי תוכנית אברר. התוספות החדשות כבר רחוקות מהמים.', 'The centre burnt in 1917 is rebuilt to the Hébrard plan. The new additions are already far from the water.'],
    ['1960–1969', 'אחרי המלחמה', 'After the war', 'הנמל מתרחב מערבה אל תוך המים: רציפים 3, 4 ו־5 (1946–1965).', 'The port expands westward into the water: piers 3, 4 and 5 (1946–1965).'],
    ['1978–1981', 'מילוי ים במזרח', 'Land reclaimed in the east', 'קו החוף זז החוצה מדרום למגדל הלבן (עד 1973). על הקרקע הזו נמצאת היום הטיילת החדשה.', 'The shoreline moves out south of the White Tower (until 1973). The new promenade stands on this land today.'],
    ['2003', 'הפרברים', 'The suburbs', 'התוספת הגדולה ביותר, ורובה רחוק מהים. רציף 6 הושלם ב־1989.', 'The largest addition, most of it far from the sea. Pier 6 was completed in 1989.'],
    ['2021', 'השכבה האחרונה', 'The latest layer', 'העיר ממשיכה לגדול הרחק מהמים. הטיילת החדשה מוסדרת (2006–2014). מצב הייחוס של הפרויקט הוא 2024.', 'The city keeps growing away from the water. The new promenade is laid out (2006–2014). The project’s reference state is 2024.']
  ];
  const CONT4 = [
    ['eye', 'רציפות חזותית', 'Visual', 'האם ניתן לראות את הים מתוך הרחוב?', 'Can you see the sea from inside the street?'],
    ['str', 'רציפות פיזית', 'Physical', 'האם הרחוב ממשיך מרחבית עד לחזית הים?', 'Does the street continue as a space up to the waterfront?'],
    ['wlk', 'רציפות הליכתית', 'Walking', 'האם הולך הרגל יכול להגיע לטיילת במסלול ישיר, נגיש ובטוח?', 'Can a pedestrian reach the promenade by a direct, accessible and safe route?'],
    ['pub', 'רציפות המרחב הציבורי', 'Public space', 'האם המרחב הציבורי של הרחוב ממשיך באופן טבעי אל הטיילת?', 'Does the street’s public space continue naturally into the promenade?']
  ];
  const IC4 = { eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', str: '<path d="M6 21L9 3M18 21L15 3M12 5v3M12 11v3M12 17v3"/>', wlk: '<circle cx="13" cy="4" r="1.8"/><path d="M13 8l-2 6 4 3 1 5M11 14l-3 7M9 10l4-2 3 3 3 1"/>', pub: '<circle cx="8" cy="8" r="4.5"/><path d="M8 12.5V21M13 16h8M15 16v5M19 16v5"/>' };
  const ic4 = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC4[k]}</svg>`;
  // 2 = מתקיים · 1 = חלקי · 0 = לא מתקיים. מצב 2024: OpenStreetMap ‏1.1.2025 ומיפויי המחקר
  const ST5 = {
    dragoumi: { v: [0, 1, 2, 0], he: ['קו המבט נחסם במחסני רציף 1, כ־115 מ׳ אחרי ניקיס', 'מגיע לניקיס. בהמשך הציר נמצא הנמל, והמים רחוקים 221 מ׳', 'יש מעבר מרומזר בקצה הרחוב', 'מדרכות לצד שני נתיבי נסיעה, בלי המשך מעבר לכביש'], en: ['The sight line is blocked by the Pier 1 warehouses, about 115 m past Nikis', 'Reaches Nikis. Beyond it on the axis is the port, and the water is 221 m away', 'A signalised crossing at the end of the street', 'Pavements beside two traffic lanes, with nothing continuing past the road'], w: ['מבט חסום', 'Blocked view'] },
    venizelou: { v: [2, 1, 0, 0], he: ['הים נראה בהמשך הישר, בקטע שמצימיסקי ומטה', 'מגיע לניקיס, והכביש מפריד בינו לבין הטיילת', 'אין מעבר חצייה בהמשך הרחוב. עוקפים 85 מ׳ מערבה או 93 מ׳ מזרחה', 'נפתח אל כיכר אלפתריאס, ששימשה ב־2024 כחניון'], en: ['The sea is visible straight ahead, from Tsimiski down', 'Reaches Nikis, and the road separates it from the promenade', 'No crossing in line with the street. The detour is 85 m west or 93 m east', 'Opens onto Eleftherias Square, a car park in 2024'], w: ['אין מעבר בציר', 'No crossing on axis'] },
    aristotelous: { v: [2, 1, 2, 1], he: ['הים נראה בהמשך הישר, בקטע שמצימיסקי ומטה', 'הכיכר נפתחת עד ניקיס, והכביש חוצה בינה לבין הטיילת', 'יש מעבר מרומזר, כ־6 מ׳ מהציר', 'מרחב הליכה רחב עד ניקיס. הרצף נפסק בכביש ומתחדש בטיילת'], en: ['The sea is visible straight ahead, from Tsimiski down', 'The square opens up to Nikis, and the road cuts between it and the promenade', 'A signalised crossing, about 6 m off the axis', 'A wide walking space up to Nikis. It stops at the road and resumes on the promenade'], w: ['הכביש חוצה', 'Road cuts across'] },
    agiassofias: { v: [2, 1, 2, 1], he: ['הים נראה בהמשך הישר, בקטע שמצימיסקי ומטה', 'מגיע לניקיס, והכביש מפריד בינו לבין הטיילת', 'יש מעבר מרומזר סמוך לציר', 'מדרחוב בחלק העליון. בקטע הקרוב לים הרחוב פתוח לכלי רכב'], en: ['The sea is visible straight ahead, from Tsimiski down', 'Reaches Nikis, and the road separates it from the promenade', 'A signalised crossing close to the axis', 'Pedestrianised in its upper part. Near the sea it is open to vehicles'], w: ['הכביש חוצה', 'Road cuts across'] },
    ethnikisamynis: { v: [0, 1, 1, 1], he: ['המבט מסתיים בגן המגדל הלבן, לא במים', 'מסתיים בצומת רחב ליד המגדל הלבן, כ־150 מ׳ מהמים', 'אין מעבר בהמשך הישר. שני מעברים מרומזרים, כ־20–35 מ׳ מהציר', 'אחרי הצומת מתחיל גן המגדל הלבן, ורק אחריו הטיילת'], en: ['The view ends in the White Tower garden, not at the water', 'Ends at a wide junction by the White Tower, about 150 m from the water', 'No crossing straight ahead. Two signalised crossings, about 20–35 m off the axis', 'Past the junction the White Tower garden begins, and only then the promenade'], w: ['צומת רחב', 'Wide junction'] }
  };
  const V4 = [['לא מתקיים', 'No'], ['חלקי', 'Partly'], ['מתקיים', 'Yes']];
  const SYS9 = [['ax', 'רחובות', 'Streets', '#4D80B4'], ['transport', 'תחבורה', 'Transport', '#263F59'], ['economy_commerce', 'מסחר', 'Commerce', '#D2A63C'], ['culture_heritage', 'תרבות ומורשת', 'Culture and heritage', '#A7452F'], ['open_green', 'שטחים פתוחים', 'Open spaces', '#6F8450'], ['public_civic', 'מבני ציבור', 'Public buildings', '#34383C'], ['waterfront', 'חזית המים', 'Waterfront', '#4D80B4']];
  const num9 = (n) => Math.round(n / 100) * 100;
  const L10 = (n) => n.toLocaleString('en-US');

  function layers9() {
    if (!U9) return; const w = (a, b) => ['interpolate', ['linear'], ['zoom'], 12.5, a, 17, b];
    gj('u9-fill', U9.fill); gj('u9-gr', U9.gr); gj('u9-coast', U9.coast); gj('u9-wf', U9.wf); gj('u9-nk', U9.nikis); gj('u9-go', U9.go); gj('u9-sight', U9.sight); gj('u9-meet', U9.meet);
    const off = { visibility: 'none' }, rnd = { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' };
    [2, 3, 5, 6, 7].forEach((i) => addLayer({ id: 'u9-w' + i, type: 'fill', source: 'u9-fill', filter: ['==', ['get', 'i'], i], layout: off, paint: { 'fill-color': SEA9, 'fill-opacity': 1, 'fill-antialias': false, 'fill-opacity-transition': { duration: 0 } } }));
    addLayer({ id: 'u9-veil', type: 'fill', source: 'u4-veil', layout: off, paint: { 'fill-color': PAP, 'fill-opacity': 0.5 } });
    GRW.forEach((g, i) => addLayer({ id: 'u9-g' + i, type: 'fill', source: 'u9-gr', filter: ['==', ['get', 'i'], i], layout: off, paint: { 'fill-color': NEW9, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 0 }, 'fill-color-transition': { duration: 0 } } }));
    [2, 3, 5, 6, 7].forEach((i) => addLayer({ id: 'u9-n' + i, type: 'fill', source: 'u9-fill', filter: ['==', ['get', 'i'], i], layout: off, paint: { 'fill-color': BUT, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 0 } } }));
    addLayer({ id: 'u9-coast', type: 'line', source: 'u9-coast', filter: ['==', ['get', 'i'], 0], layout: rnd, paint: { 'line-color': AEG, 'line-width': w(1.8, 4) } });
    [['port', CON], ['old', NAVY], ['new', AEG]].forEach(([k, c]) => {
      addLayer({ id: 'u9-wfc-' + k, type: 'line', source: 'u9-wf', filter: ['==', ['get', 'k'], k], layout: rnd, paint: { 'line-color': PAP, 'line-width': w(11, 20), 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, PAP, 1, PAP] } });
      addLayer({ id: 'u9-wf-' + k, type: 'line', source: 'u9-wf', filter: ['==', ['get', 'k'], k], layout: rnd, paint: { 'line-color': c, 'line-width': w(6.5, 13), 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, c, 1, c] } });
    });
    addLayer({ id: 'u9-nk', type: 'line', source: 'u9-nk', layout: rnd, paint: { 'line-color': CHA, 'line-width': w(7, 26), 'line-gradient': ['interpolate', ['linear'], ['line-progress'], 0, CHA, 1, CHA] } });
    addLayer({ id: 'u9-sight', type: 'line', source: 'u9-sight', filter: ['!', ['in', ['get', 'key'], ['literal', ['dragoumi', 'ethnikisamynis']]]], layout: { visibility: 'none', 'line-cap': 'butt' }, paint: { 'line-color': AEG, 'line-width': w(3, 7), 'line-dasharray': [0.6, 0.6] } });
    addLayer({ id: 'u9-goc', type: 'line', source: 'u9-go', layout: rnd, paint: { 'line-color': PAP, 'line-width': w(7, 15) } });
    addLayer({ id: 'u9-go', type: 'line', source: 'u9-go', filter: ['!=', ['get', 'key'], 'venizelou'], layout: rnd, paint: { 'line-color': '#5D6C30', 'line-width': w(4, 8) } });
    addLayer({ id: 'u9-det', type: 'line', source: 'u9-go', filter: ['==', ['get', 'key'], 'venizelou'], layout: { visibility: 'none', 'line-cap': 'butt', 'line-join': 'round' }, paint: { 'line-color': '#A7452F', 'line-width': w(4, 8), 'line-dasharray': [1.4, 0.8] } });
    addLayer({ id: 'u9-meet', type: 'circle', source: 'u9-meet', layout: off, paint: { 'circle-radius': w(16, 46), 'circle-color': BUT, 'circle-opacity': 0.55, 'circle-stroke-color': NAVY, 'circle-stroke-width': 2.5 } });
  }
  const ORD9 = [2, 3, 5, 6, 7].map((i) => 'u9-w' + i).concat('u9-veil', GRW.map((g, i) => 'u9-g' + i), [2, 3, 5, 6, 7].map((i) => 'u9-n' + i), 'u9-coast');
  const ORD9b = ['u9-wfc-port', 'u9-wfc-old', 'u9-wfc-new', 'u9-wf-port', 'u9-wf-old', 'u9-wf-new', 'u9-nk', 'u9-sight', 'u9-goc', 'u9-go', 'u9-det', 'u9-meet'];
  const sp = (id, k, v) => { try { map.setPaintProperty(id, k, v); } catch (e) { } };
  const mix9 = (a, b, q) => { const h = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return 'rgb(' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * q)).join(',') + ')'; };

  // צמיחת העיר: הגלילה היא השעון. pos = 0..9, קדימה ואחורה באותה דרך, בלי טיימרים
  let grI = -1, grOn = false, seaC = null;
  function growShow(on) {
    if (on === grOn || !U9) return; grOn = on; grI = -1;
    ORD9.forEach((id) => setVis(id, on));
    if (map.getLayer('basemap-water')) { if (on) { seaC = seaC || map.getPaintProperty('basemap-water', 'fill-color'); sp('basemap-water', 'fill-color', SEA9); } else if (seaC) sp('basemap-water', 'fill-color', seaC); }
    document.body.classList.toggle('u9-grow', on);
  }
  function growTo(pos) {
    if (!grOn) return; const N = GRW.length; pos = clamp(pos, 0, N - 0.001);
    const i = Math.floor(pos), q = reduced() ? 1 : EASE(clamp((pos - i) / 0.55, 0, 1));
    for (let j = 0; j < N; j++) { sp('u9-g' + j, 'fill-opacity', j > i ? 0 : j === i ? +(0.94 * q).toFixed(3) : 0.94); sp('u9-g' + j, 'fill-color', j < i - 1 ? OLD9 : j === i - 1 ? mix9(NEW9, OLD9, q) : NEW9); }
    [2, 3, 5, 6, 7].forEach((j) => { sp('u9-w' + j, 'fill-opacity', j < i ? 0 : j === i ? +(1 - q).toFixed(3) : 1); sp('u9-n' + j, 'fill-opacity', j === i ? +q.toFixed(3) : j === i - 1 ? +(1 - q).toFixed(3) : 0); });
    if (i === grI) return; grI = i;
    const c = [7, 6, 5, 3, 2, 0].find((x) => x <= i); try { map.setFilter('u9-coast', ['==', ['get', 'i'], c]); } catch (e) { }
    growCard();
  }
  function growCard() {
    const i = Math.max(0, grI), g = GRW[i], s = U9.grs[i], mx = U9.grs[U9.grs.length - 1][1];
    const box = $('.u9-gr'); if (!box) return;
    $('.y bdi', box).textContent = g[0]; $('.n', box).textContent = t(g[1], g[2]); $('.x', box).textContent = t(g[3], g[4]);
    $('.a b', box).textContent = L10(num9(s[1])) + ' ' + t('דונם', 'dunams'); $('.a i', box).style.transform = `scaleX(${(s[1] / mx).toFixed(3)})`;
    $('.d b', box).textContent = t('כ־', '~') + (Math.round(s[2] / 100) / 10).toFixed(1) + ' ' + t('ק״מ', 'km'); $('.d i', box).style.transform = `scaleX(${(s[2] / 4300).toFixed(3)})`;
    $$('[data-gr]', box).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.gr === i)));
    let h = $('#u9-hud'); if (!h) { h = document.createElement('div'); h.id = 'u9-hud'; h.setAttribute('aria-hidden', 'true'); document.body.appendChild(h); } h.innerHTML = `<b dir="ltr">${esc(g[0])}</b><span>${esc(t(g[1], g[2]))}</span>`;
  }
  const growHtml = () => `<div class="u9-gr"><p class="y"><bdi dir="ltr"></bdi></p><p class="n"></p><p class="x" aria-live="polite"></p><div class="u9-tl" role="group" aria-label="${t('בחירת תקופה', 'Choose a period')}">${GRW.map((g, i) => `<button type="button" data-gr="${i}" aria-pressed="false" aria-label="${esc(g[0] + ' · ' + t(g[1], g[2]))}" title="${esc(g[0])}"></button>`).join('')}</div><div class="u9-ms"><p class="a"><span>${t('שטח בנוי מצטבר', 'Built area so far')}</span><b></b><u><i></i></u></p><p class="d"><span>${t('מרחק השטח שנוסף מהים (חציון)', 'Distance of the added area from the sea (median)')}</span><b></b><u><i></i></u></p></div><ul class="u4-lg"><li><i class="solid" style="--c:${NEW9}"></i>${t('נוסף בתקופה', 'Added in the period')}</li><li><i class="solid" style="--c:${OLD9}"></i>${t('נבנה קודם', 'Built earlier')}</li><li><i class="solid" style="--c:${BUT}"></i>${t('קרקע שנוספה במים', 'Land reclaimed from the sea')}</li></ul></div>`;

  // חזית המים כולה: הנמל, הטיילת הישנה, הטיילת החדשה, בזו אחר זו
  function wfTo(v, dim) {
    const LN = U9.wf.features.map((f) => f.properties.len), T = LN.reduce((a, b) => a + b, 0); let acc = 0;
    ['port', 'old', 'new'].forEach((k, i) => { const q = clamp((v * T - acc) / LN[i], 0, 1); acc += LN[i]; ['u9-wfc-', 'u9-wf-'].forEach((p) => { setVis(p + k, q > 0); if (q > 0) { grad(p + k, q, p === 'u9-wfc-' ? PAP : { port: CON, old: NAVY, new: AEG }[k]); sp(p + k, 'line-opacity', dim || 1); } }); });
  }
  const MK9 = { wport: [22.9316, 40.6302, 'הנמל הישן', 'Old port'], wt: [22.9512, 40.6283, 'המגדל הלבן', 'White Tower'], hall: [22.9525, 40.5962, 'היכל הקונצרטים', 'Concert hall'], wold: [22.9408, 40.6277, 'הטיילת הישנה', 'Old promenade'], wnew: [22.9445, 40.6135, 'הטיילת החדשה', 'New promenade'] };
  function apply9(st, p) {
    if (!U9) return; const r = (v) => (v == null ? 0 : reduced() && v ? 1 : p(v));
    growShow(!!st.grow);
    wfTo(r(st.wf), st.wfDim);
    const nm = st.names || []; Object.entries(MK9).forEach(([k, [x, y, he, en]]) => { const on = nm.includes(k); if (!on && !MK['n9-' + k]) return; marker('n9-' + k, [x, y], `<span class="u4-name ${k}" data-he="${he}" data-en="${en}"></span>`, 'u4-namemk'); showMk('n9-' + k, on && r(st.wf) > { wport: 0, wold: 0.15, wt: 0.3, wnew: 0.6, hall: 0.95 }[k]); });
    const nk = r(st.nk); setVis('u9-nk', nk > 0); if (nk > 0) { grad('u9-nk', nk, CHA); sp('u9-nk', 'line-opacity', st.nkDim ? 0.28 : 0.92); }
    if (nk > 0 || MK['n9-nk']) { marker('n9-nk', [22.9437, 40.6291], `<span class="u4-name nk" data-he="שדרות ניקיס" data-en="Nikis Avenue"></span>`, 'u4-namemk'); showMk('n9-nk', nk > 0.5 && !st.nkDim); }
    const go = r(st.go), sel = st.sel || ''; ['u9-goc', 'u9-go', 'u9-det'].forEach((id) => { setVis(id, go > 0); if (go > 0) sp(id, 'line-opacity', sel ? ['case', ['==', ['get', 'key'], sel], go, 0.15] : go); });
    setVis('u9-sight', !!st.sight); if (st.sight) sp('u9-sight', 'line-opacity', sel ? ['case', ['==', ['get', 'key'], sel], 1, 0.15] : 1);
    if (st.ax5) { sp('u5-ax5', 'line-opacity', sel ? ['case', ['==', ['get', 'key'], sel], 1, 0.25] : st.ax5dim ? 0.35 : 1); }
    (U9.blk || []).forEach((b) => { const on = !!st.brk; if (!on && !MK['brk-' + b.key]) return; const s = ST5[b.key]; const m = marker('brk-' + b.key, b.ll, `<span class="u9-brk"><i>✕</i><span data-he="${s.w[0]}" data-en="${s.w[1]}"></span></span>`, 'u9-brkmk k-' + b.key); m.getElement().classList.toggle('dim', !!sel && sel !== b.key); showMk('brk-' + b.key, on); });
    [['dw', [22.93779, 40.63312], '85 מ׳', '85 m'], ['de', [22.9395, 40.6322], '93 מ׳', '93 m']].forEach(([k, ll, he, en]) => { if (!st.det && !MK[k]) return; marker(k, ll, `<span class="u9-det" data-he="${he}" data-en="${en}"></span>`, 'u9-detmk'); showMk(k, !!st.det); });
    const mt = r(st.meet); setVis('u9-meet', mt > 0); if (mt > 0) { sp('u9-meet', 'circle-opacity', 0.55 * mt); sp('u9-meet', 'circle-stroke-opacity', mt); }
    if (map.getLayer('u8-pt')) { const s = st.sys || null; try { map.setFilter('u8-pt', s ? ['in', ['get', 's'], ['literal', s]] : null); } catch (e) { } if (s) setVis('u8-ax', s.includes('ax')); }
  }
  // ---- רכיבי כרטיס
  const contHtml = () => `<ul class="u9-c4">${CONT4.map((c) => `<li>${ic4(c[0])}<b>${esc(t(c[1], c[2]))}</b><span>${esc(t(c[3], c[4]))}</span></li>`).join('')}</ul>`;
  const dot9 = (v) => `<i class="d${v}" role="img" aria-label="${esc(t(V4[v][0], V4[v][1]))}"></i>`;
  const matHtml = () => `<div class="u9-mt"><p class="h"><span></span>${CONT4.map((c) => `<span title="${esc(t(c[1], c[2]))}">${ic4(c[0])}<small>${esc(t(c[1].replace('רציפות ', '').replace('המרחב הציבורי', 'ציבורית'), c[2]))}</small></span>`).join('')}</p>${D.u5.ax5.features.map((f) => `<button type="button" data-st5="${f.properties.key}" aria-pressed="false"><b><em>${f.properties.n}</em>${esc(t(f.properties.he, f.properties.en))}</b>${ST5[f.properties.key].v.map((v) => `<span>${dot9(v)}</span>`).join('')}</button>`).join('')}<p class="k">${[2, 1, 0].map((v) => `<span>${dot9(v)}${esc(t(V4[v][0], V4[v][1]))}</span>`).join('')}</p><div class="u9-why" aria-live="polite"><p>${t('לחצו על רחוב כדי לראות את הסיבה.', 'Click a street to see the reason.')}</p></div></div>`;
  const lv3Html = () => `<ol class="u9-lv">${[['לראות', 'See', 'ב־3 מ־5 הרחובות רואים את הים בקטע שמצימיסקי ומטה', 'On 3 of 5 streets the sea is visible, from Tsimiski down', 3], ['להגיע', 'Reach', 'ב־3 מ־5 יש מעבר מרומזר בהמשך הרחוב', '3 of 5 have a signalised crossing in line with the street', 3], ['לשהות', 'Stay', 'באף אחד לא מופתה ירידה אל מפלס המים', 'On none is a way down to the water level mapped', 0]].map((x) => `<li><b>${esc(t(x[0], x[1]))}</b><span class="n">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < x[4] ? 'd2' : 'd0'}"></i>`).join('')}</span><span>${esc(t(x[2], x[3]))}</span></li>`).join('')}</ol>`;
  const sysHtml = () => `<div class="u4-chips u9-sys" role="group" aria-label="${t('מערכות במפה', 'Systems on the map')}">${SYS9.map(([k, he, en, c]) => `<button type="button" class="u4-chip" data-sys="${k}" aria-pressed="true"><i style="background:${c}"></i>${esc(t(he, en))}</button>`).join('')}</div>`;
  const KD = { f: ['עובדה', 'Fact'], m: ['ממצא מהמחקר', 'Research finding'], i: ['פרשנות', 'Interpretation'], d: ['החלטה תכנונית', 'Planning decision'] };
  const kdHtml = (k) => (k ? `<span class="u9-kd k-${k}">${esc(t(KD[k][0], KD[k][1]))}</span>` : '');
  function ui9(b) {
    let h = ''; if (b.ui === 'grow') h += growHtml(); if (b.ui === 'cont4') h += contHtml(); if (b.ui === 'mat') h += matHtml(); if (b.ui === 'lv3') h += lv3Html(); if (b.ui === 'sys') h += sysHtml();
    if (b.lg9) h += `<ul class="u4-lg">${b.lg9.map(([ty, c, he, en]) => `<li><i class="${ty}" style="--c:${c}"></i>${esc(t(he, en))}</li>`).join('')}</ul>`; return h;
  }
  function wire9(col) {
    $$('[data-gr]', col).forEach((x) => x.addEventListener('click', () => goFrac(+x.closest('.u4-step').dataset.k, (+x.dataset.gr + 0.62) / GRW.length, true)));
    if (grOn) growCard();
    $$('[data-st5]', col).forEach((x) => x.addEventListener('click', () => {
      const k = x.dataset.st5, on = x.getAttribute('aria-pressed') !== 'true', box = x.closest('.u9-mt'), st = STEPS[+x.closest('.u4-step').dataset.k].b;
      $$('[data-st5]', box).forEach((y) => y.setAttribute('aria-pressed', String(on && y === x)));
      const s = ST5[k], ri = t(s.he, s.en); $('.u9-why', box).innerHTML = on ? `<ul>${s.v.map((v, i) => `<li>${dot9(v)}<span><b>${esc(t(CONT4[i][1], CONT4[i][2]))}.</b> ${esc(ri[i])}</span></li>`).join('')}</ul>` : `<p>${t('לחצו על רחוב כדי לראות את הסיבה.', 'Click a street to see the reason.')}</p>`;
      S.over = on ? 'st5' : null; S.camOver = true; apply(Object.assign({}, st.st, on ? { sel: k } : {}), true, 1);
      const c = camFor(st); if (on) { const f = U9.blk.find((y) => y.key === k); c.center = f.ll; c.zoom = isPhone() ? 15.6 : 16.6; } map.stop(); reduced() ? map.jumpTo(c) : map.easeTo(Object.assign(c, { duration: 700 }));
    }));
    $$('[data-sys]', col).forEach((x) => x.addEventListener('click', () => {
      x.setAttribute('aria-pressed', String(x.getAttribute('aria-pressed') !== 'true')); const st = STEPS[+x.closest('.u4-step').dataset.k].b.st;
      S.over = 'sys'; apply(Object.assign({}, st, { sys: $$('[data-sys][aria-pressed=true]', x.parentNode).map((y) => y.dataset.sys) }), true, 1);
    }));
    $$('[data-axs]', col).forEach((x) => x.addEventListener('input', () => goFrac(+x.closest('.u4-step').dataset.k, invEx(x.value / 100), false)));
  }
  // צעד גבוה: ההתקדמות בו היא 0–1, מהרגע שהכרטיס הגיע למקומו ועד שהוא משתחרר
  function tallSpan(k) { const col = $('#u4-col'), el = $$('.u4-step', col)[k], c = $('.u4-stepc', el), H = col.clientHeight, h = el.offsetHeight; const a = (LINE - ARR) * H, b = h - Math.max(0, c.offsetHeight + ARR * H - LINE * H) - 12; return { el, H, h, a, b: Math.max(a + 40, b) }; }
  function tallQ(k, px) { const s = tallSpan(k); return clamp((px - s.a) / (s.b - s.a), 0, 1); }
  function goFrac(k, q, smooth) { const s = tallSpan(k), col = $('#u4-col'); col.scrollTo({ top: s.el.offsetTop - s.H * LINE + s.a + q * (s.b - s.a), behavior: smooth && !reduced() ? 'smooth' : 'auto' }); }

  // ---- אקסונומטריה: מנוע אחד, מיקום אחד. הגלילה קובעת יעד, וציור אחד לכל פריים מתקרב אליו. הגאומטריה עולה למעבד הגרפי פעם אחת
  const SEP9 = 150, PIT9 = 57 * Math.PI / 180, exV = (q) => { const x = clamp(q / 0.72, 0, 1); return x * x * (3 - 2 * x); };
  const invEx = (v) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; exV(m) < v ? a = m : b = m; } return a; };
  const AX = { on: false, v: 0, to: 0, yaw: 0, yawTo: 0, z: 1, zTo: 1, iso: null, al: [], raf: 0, dirty: true, last: 0, n: 0, ms: [] };
  const YAW0 = B_FRONT - 28;
  function axBytes(s) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  function axMesh() {
    const X = U9.axo, P = new Int16Array(axBytes(X.v)), I = new Uint16Array(axBytes(X.i)), F = new Int32Array(axBytes(X.f)), nf = F.length / 7;
    const col = X.col.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))), lx = -0.55, ly = 0.83;
    let nv = 0, ni = 0; for (let k = 0; k < nf; k++) { const h = F[k * 7 + 4] - F[k * 7 + 3], n = F[k * 7 + 5]; nv += n; ni += F[k * 7 + 6]; if (h > 15) { nv += 4 * n; ni += 6 * n; } }
    const buf = new ArrayBuffer(nv * 12), i16 = new Int16Array(buf), u8 = new Uint8Array(buf), ix = new Uint32Array(ni); let v = 0, q = 0, pv = 0, pi = 0; const R = [];
    const put = (x, y, z, c, s) => { i16[v * 6] = x; i16[v * 6 + 1] = y; i16[v * 6 + 2] = z; for (let a = 0; a < 3; a++) u8[v * 12 + 8 + a] = Math.min(255, c[a] * s); u8[v * 12 + 11] = 255; return v++; };
    for (let k = 0; k < nf; k++) {
      const [L_, plate, ci, b, h, n, nt] = F.subarray(k * 7, k * 7 + 7), c = col[ci], q0 = q, v0 = v;
      for (let i = 0; i < n; i++) put(P[(pv + i) * 2], P[(pv + i) * 2 + 1], h, c, 1);
      for (let i = 0; i < nt; i++) ix[q++] = v0 + I[pi + i];
      if (h - b > 15) { const ends = X.h[k] || [n]; let s = 0; ends.forEach((e) => { for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, ax = P[(pv + i) * 2], ay = P[(pv + i) * 2 + 1], bx = P[(pv + j) * 2], by = P[(pv + j) * 2 + 1], d = Math.hypot(bx - ax, by - ay) || 1, sh = 0.76 + 0.14 * Math.abs(((by - ay) * lx - (bx - ax) * ly) / d); const o = put(ax, ay, b, c, sh); put(bx, by, b, c, sh); put(bx, by, h, c, sh); put(ax, ay, h, c, sh); ix[q++] = o; ix[q++] = o + 1; ix[q++] = o + 2; ix[q++] = o; ix[q++] = o + 2; ix[q++] = o + 3; } s = e; }); }
      const r = R[R.length - 1]; if (r && r.L === L_ && r.p === plate) r.n = q - r.o; else R.push({ L: L_, p: plate, o: q0, n: q - q0 });
      if (L_ === 0 && plate) AX.hull = Array.from({ length: n }, (_, i) => [P[(pv + i) * 2] / 10, P[(pv + i) * 2 + 1] / 10]);
      pv += n; pi += nt;
    }
    return { buf, ix, R };
  }
  function axInit(host) {
    if (AX.gl || AX.fail) return; const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); host.appendChild(cv);
    const o = { antialias: true, alpha: false, powerPreference: 'low-power' }; let gl = cv.getContext('webgl2', o); if (!gl) { gl = cv.getContext('webgl', o); if (!gl || !gl.getExtension('OES_element_index_uint')) { AX.fail = true; return; } }
    AX.cv = cv; AX.gl = gl;
    const up = () => {
      const m = AX.m || (AX.m = axMesh()); const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec4 r;uniform vec4 s;uniform float d;varying vec3 k;void main(){vec3 q=p*.1;float X=q.x*r.x-q.y*r.y,Y=q.x*r.y+q.y*r.x,Z=q.z+d;gl_Position=vec4(X*s.x+s.z,(Y*r.z+Z*r.w)*s.y+s.w,(Y*r.w-Z*r.z)*.0002,1.);k=c.rgb;}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 k;uniform float a;void main(){gl_FragColor=vec4(k*a,a);}')); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix, gl.STATIC_DRAW);
      const p = gl.getAttribLocation(pr, 'p'), c = gl.getAttribLocation(pr, 'c'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 3, gl.SHORT, false, 12, 0); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 4, gl.UNSIGNED_BYTE, true, 12, 8);
      AX.u = {}; ['r', 's', 'd', 'a'].forEach((n) => { AX.u[n] = gl.getUniformLocation(pr, n); }); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(247 / 255, 245 / 255, 240 / 255, 1); AX.dirty = true;
    };
    up(); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); AX.lost = true; }); cv.addEventListener('webglcontextrestored', () => { AX.lost = false; up(); axKick(); });
    new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); AX.w = w; AX.h = h; AX.dirty = true; axKick(); }).observe(host);
    let g = null; host.addEventListener('pointerdown', (e) => { g = { x: e.clientX, y: AX.yawTo }; EXP.classList.add('drag'); try { host.setPointerCapture(e.pointerId); } catch (er) { } });
    host.addEventListener('pointermove', (e) => { if (g) { AX.yawTo = g.y - (e.clientX - g.x) * 0.35; axKick(); } }); const end = () => { g = null; EXP.classList.remove('drag'); }; host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
    host.addEventListener('dblclick', () => { AX.yaw = ((AX.yaw + 180) % 360 + 360) % 360 - 180; AX.yawTo = 0; AX.zTo = 1; axKick(); });
  }
  function axFit(yaw) {   // קנה מידה והיסט שמכילים את כל הלוחות במצב המפורק. הבסיס לא זז
    const a = (YAW0 + yaw) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    AX.hull.forEach(([x, y]) => { const X = x * c - y * s, Y = (x * s + y * c) * Math.cos(PIT9); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); });
    y1 += (4 * SEP9 + 45) * Math.sin(PIT9); const ph = isPhone(), mx = ph ? 12 : 26, my = ph ? 14 : 40, k = Math.min((AX.w - 2 * mx) / (x1 - x0), (AX.h - 2 * my) / (y1 - y0)); return { c, s, k, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }
  function axDraw() {
    const gl = AX.gl; if (!gl || AX.lost || !AX.w) return; const t0 = performance.now(), f = axFit(AX.yaw), k = f.k * AX.z; gl.viewport(0, 0, AX.cv.width, AX.cv.height); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(AX.u.r, f.c, f.s, Math.cos(PIT9), Math.sin(PIT9)); gl.uniform4f(AX.u.s, 2 * k / AX.w, 2 * k / AX.h, -f.cx * 2 * k / AX.w, -f.cy * 2 * k / AX.h);
    AX.m.R.forEach((r) => {
      const a = AX.al[r.L], al = r.p ? (r.L ? 0.34 * a : 1) : a; if (r.p) gl.clear(gl.DEPTH_BUFFER_BIT); if (al < 0.01) return;
      gl.uniform1f(AX.u.d, r.L * SEP9 * AX.v); gl.uniform1f(AX.u.a, al);
      if (al < 0.99 && !r.p) { gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_INT, r.o * 4); gl.colorMask(true, true, true, true); }
      gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_INT, r.o * 4);
    }); AX.n++; AX.ms.push(performance.now() - t0); if (AX.ms.length > 400) AX.ms.shift();
  }
  function axTick(now) {
    AX.raf = 0; if (!AX.on) return; const dt = Math.min(50, now - (AX.last || now - 16)); AX.last = now; const e = reduced() ? 1 : 1 - Math.exp(-dt / 85); let mv = false;
    const go = (o, k, to, eps) => { const d = to - o[k]; if (Math.abs(d) < eps) { if (d) { o[k] = to; mv = true; } } else { o[k] += d * e; mv = true; } };
    go(AX, 'v', AX.to, 0.0005); go(AX, 'yaw', AX.yawTo, 0.02); go(AX, 'z', AX.zTo, 0.002);
    D.u9.axo.planes.forEach((p, i) => { if (AX.al[i] == null) AX.al[i] = 1; go(AX.al, i, AX.iso && p.k !== AX.iso ? (i ? 0.05 : 0.5) : 1, 0.004); });
    if (mv || AX.dirty) { AX.dirty = false; axDraw(); } if (mv) axKick(); else AX.last = 0;
  }
  const axKick = () => { if (AX.on && !AX.raf) AX.raf = requestAnimationFrame(axTick); };
  function axTo(v) { v = clamp(v, 0, 1); if (v !== AX.to) { AX.to = v; axKick(); } const r = $('[data-axs]'); if (r && document.activeElement !== r) r.value = Math.round(v * 100); }
  function buildExp() {
    if (EXP || !U9) return EXP; const el = document.createElement('div'); el.id = 'u4-exp';
    el.innerHTML = `<div class="u4-exp-map"></div><ol class="u4-exp-lg">${U9.axo.planes.slice().reverse().map((p) => `<li data-k="${p.k}"><i style="background:${p.c}"></i><span data-he="${esc(p.he)}" data-en="${esc(p.en)}"></span></li>`).join('')}</ol><div class="u4-exp-z"><button type="button" data-z="1" aria-label="+">+</button><button type="button" data-z="-1" aria-label="-">−</button></div><p class="u4-exp-hint" data-he="גררו לצדדים כדי לסובב · לחיצה כפולה מאפסת" data-en="Drag sideways to rotate · double-click resets"></p>`;
    document.body.appendChild(el); mkText(el); EXP = el; axInit($('.u4-exp-map', el));
    $$('.u4-exp-z button', el).forEach((b) => b.addEventListener('click', () => { AX.zTo = clamp(AX.zTo * (b.dataset.z === '1' ? 1.35 : 1 / 1.35), 0.7, 3.4); axKick(); })); return el;
  }
  function explode(on) {
    if (!on) { if (AX.on) { AX.on = false; if (AX.raf) cancelAnimationFrame(AX.raf); AX.raf = 0; AX.last = 0; EXP.classList.remove('on'); document.body.classList.remove('u4-expon'); } return; }
    if (AX.on) return; const el = buildExp(); if (!el) return; AX.on = true; AX.dirty = true; el.classList.add('on'); document.body.classList.add('u4-expon'); expPlace(); axKick();
  }
  function expPlace() {
    if (!AX.on) return; EXP.style.top = Math.max(0, map.getContainer().getBoundingClientRect().top) + 'px'; const col = $('#u4-col');
    if (col && !isPhone()) { const r = col.getBoundingClientRect(); if (r.left > innerWidth / 2) { EXP.style.right = (innerWidth - r.left) + 'px'; EXP.style.left = '0'; } else { EXP.style.left = r.right + 'px'; EXP.style.right = '0'; } } else { EXP.style.left = '0'; EXP.style.right = '0'; }
  }
  addEventListener('resize', () => requestAnimationFrame(expPlace));
  function setExpIso(k) {
    expIso = AX.iso = k || null; axKick(); if (EXP) $$('.u4-exp-lg li', EXP).forEach((p) => p.classList.toggle('hi', p.dataset.k === expIso)); $$('[data-exp]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.exp === expIso)));
  }
  const ORD10 = ['w10-ringp', 'w10-set', 'w10-garden', 'w10-covef', 'w10-grass', 'w10-brkc', 'w10-brk', 'w10-musc', 'w10-mus', 'w10-steps', 'w10-cove', 'w10-gang', 'w10-barge', 'w10-pool', 'w10-tank', 'w10-pipe', 'w10-box', 'w10-treat', 'w10-out', 'w10-cso', 'w10-samp', 'c10-case', 'c10-line', 'c10-onc', 'c10-on', 'c10-hit'];
  const W10 = ORD10.filter((x) => x[0] === 'w');
  function layers10() {
    if (!X10) return; const w = (a, b) => ['interpolate', ['exponential', 2], ['zoom'], 14, a, 18, b];
    gj('w10', X10.water); const off = { visibility: 'none' }, rnd = { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' };
    const L = (id, ks, type, paint, layout) => { const tr = type === 'circle' ? { 'circle-opacity-transition': { duration: 0 } } : type === 'fill' ? { 'fill-opacity-transition': { duration: 0 } } : { 'line-opacity-transition': { duration: 0 } }; addLayer({ id: 'w10-' + id, type, source: 'w10', filter: ['==', ['get', 'k'], ks], layout: layout || (type === 'line' ? rnd : off), paint: Object.assign(paint, tr) }); };
    L('set', 'set', 'fill', { 'fill-color': ['get', 'c'] }); L('garden', 'garden', 'fill', { 'fill-color': '#8FA869' }); L('covef', 'covef', 'fill', { 'fill-color': AEG });
    addLayer({ id: 'w10-ringp', type: 'circle', source: 'w10', filter: ['==', ['get', 'k'], 'samp'], layout: off, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 16, 17, 60], 'circle-color': BUT, 'circle-stroke-color': NAVY, 'circle-stroke-width': 2, 'circle-opacity-transition': { duration: 0 } } });
    L('grass', 'grass', 'circle', { 'circle-color': '#6F8B52', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 1.4, 18, 5] });
    L('brkc', 'brk', 'line', { 'line-color': '#6B655A', 'line-width': w(3.6, 26) }); L('brk', 'brk', 'line', { 'line-color': '#C9C4B8', 'line-width': w(1.8, 19) });
    L('musc', 'mus', 'line', { 'line-color': '#6E5A22', 'line-width': w(1.8, 9) }); L('mus', 'mus', 'line', { 'line-color': '#E3BE5A', 'line-width': w(1, 6) });
    L('steps', 'steps', 'line', { 'line-color': '#B9A06A', 'line-width': w(3.4, 18) }); L('cove', 'cove', 'line', { 'line-color': '#F3E3A3', 'line-width': w(2.6, 17) });
    L('gang', 'gang', 'fill', { 'fill-color': '#FFFFFF', 'fill-outline-color': CHA }); L('barge', 'barge', 'fill', { 'fill-color': BUT, 'fill-outline-color': CHA }); L('pool', 'pool', 'fill', { 'fill-color': AEG });
    L('tank', 'tank', 'line', { 'line-color': NAVY, 'line-width': 2.2, 'line-dasharray': [2, 1.2] }, { visibility: 'none' }); L('pipe', 'pipe', 'line', { 'line-color': '#2F6296', 'line-width': 2.6, 'line-dasharray': [1.6, 1] }, { visibility: 'none' });
    L('box', 'box', 'line', { 'line-color': NAVY, 'line-width': 2.4 }); L('treat', 'treat', 'fill', { 'fill-color': NAVY });
    L('out', 'out', 'circle', { 'circle-color': '#2F6296', 'circle-radius': 5 }); L('cso', 'cso', 'circle', { 'circle-color': NAVY, 'circle-radius': 5.5, 'circle-stroke-color': PAP, 'circle-stroke-width': 1.5 }); L('samp', 'samp', 'circle', { 'circle-color': '#FFFFFF', 'circle-radius': 5, 'circle-stroke-color': AEG, 'circle-stroke-width': 3 });
    gj('c10', { type: 'FeatureCollection', features: Object.entries(X10.cuts).map(([id, c]) => ({ type: 'Feature', properties: { id }, geometry: { type: 'LineString', coordinates: [c.a, c.b] } })) });
    const lc = { visibility: 'none', 'line-cap': 'round' };
    addLayer({ id: 'c10-case', type: 'line', source: 'c10', layout: lc, paint: { 'line-color': PAP, 'line-width': 8, 'line-opacity': 0 } });
    addLayer({ id: 'c10-line', type: 'line', source: 'c10', layout: lc, paint: { 'line-color': NAVY, 'line-width': 4, 'line-opacity': 0 } });
    addLayer({ id: 'c10-onc', type: 'line', source: 'c10', filter: ['==', ['get', 'id'], ''], layout: lc, paint: { 'line-color': NAVY, 'line-width': 13 } });
    addLayer({ id: 'c10-on', type: 'line', source: 'c10', filter: ['==', ['get', 'id'], ''], layout: lc, paint: { 'line-color': BUT, 'line-width': 7.5 } });
    if (!map.getLayer('c10-hit')) {
      addLayer({ id: 'c10-hit', type: 'line', source: 'c10', layout: lc, paint: { 'line-color': '#000', 'line-width': 24, 'line-opacity': 0.001 } });
      map.on('click', 'c10-hit', (e) => { const f = e.features && e.features[0]; if (f && S.mode === 'story') goCut(f.properties.id); });
      map.on('mousemove', 'c10-hit', () => { map.getCanvas().style.cursor = 'pointer'; }); map.on('mouseleave', 'c10-hit', () => { map.getCanvas().style.cursor = ''; });
    }
  }
  const nit = (b) => (b.ui === 'wq' ? 5 : b.c10 ? b.c10.length : 0);
  const camB = (k, last) => { const b = STEPS[k].b; return b.cams ? Object.assign({}, b, { cam: b.cams[last ? b.cams.length - 1 : (IT10[k] || 0)] }) : b; };

  // ---- מים
  let wqOn = false, wqC = null, wqLast = '';
  function wqShow(on) {
    if (on === wqOn || !X10) return; wqOn = on; wqLast = ''; W10.forEach((id) => setVis(id, on));
    if (map.getLayer('basemap-water')) { if (on) { wqC = wqC || map.getPaintProperty('basemap-water', 'fill-color'); sp('basemap-water', 'fill-color-transition', { duration: 0 }); } else if (wqC) sp('basemap-water', 'fill-color', wqC); }
    if (!on) wqLab(0);
  }
  function wqLab(i) {
    Object.entries(WLB).forEach(([s, a]) => a.forEach(([k, he, en, dx, dy]) => { const id = 'w10-' + k, on = +s === i; if (!on && !MK[id]) return; const m = marker(id, X10.lb[k], `<span class="u4-name w10" style="transform:translate(${dx}px,${dy}px)" data-he="${he}" data-en="${en}"></span>`, 'u4-namemk w10mk'); showMk(id, on); }));
  }
  // pos: 0 = היום · 1–4 השלבים · 5 = התוצאה. השלב החדש מודגש, הקודמים ברקע
  function wqTo(i, q) {
    if (!wqOn) return; q = reduced() ? 1 : q; const key = i + '|' + q.toFixed(2); if (key === wqLast) return; wqLast = key;
    const dim = 0.42, op = ['case', ['>', ['get', 's'], i], 0, ['==', ['get', 's'], i], +q.toFixed(2), i === 1 ? 1 : +(1 - (1 - dim) * q).toFixed(2)];
    W10.forEach((id) => {
      const k = id.slice(4); let v = op;
      if (/^(barge|pool|gang)$/.test(k)) v = i < 1 ? 0 : i === 1 ? +q.toFixed(2) : i < 5 ? 0.7 : +(0.7 * (1 - q)).toFixed(2);
      if (k === 'ringp') { v = i === 1 ? +(0.75 * q).toFixed(2) : 0; }
      if (k === 'cso') v = i === 4 ? 1 : 0.8;
      if (k === 'covef') v = i === 5 ? +(0.35 * q).toFixed(2) : 0;
      const ty = map.getLayer(id) && map.getLayer(id).type; sp(id, ty + '-opacity', v); if (ty === 'circle' && k !== 'grass') sp(id, 'circle-stroke-opacity', v);
    });
    const a = WQ[Math.max(0, i - 1)].sea; sp('basemap-water', 'fill-color', i ? mix9(a, WQ[i].sea, q) : WQ[0].sea);
    wqLab(q > 0.45 ? i : 0);
  }
  const lg10 = (a, cl) => a.map(([ty, c, he, en]) => `<li${cl ? ` class="${cl}"` : ''}><i class="${ty}" style="--c:${c}"></i>${esc(t(he, en))}</li>`).join('');
  const wqHtml = () => `<div class="w10-c"><div class="w10-tl" role="group" aria-label="${t('בחירת שלב', 'Choose a stage')}">${WQ.slice(1).map((s, i) => `<button type="button" data-wq="${i + 1}" aria-pressed="false" aria-label="${esc((s.out ? '' : t('שלב ', 'Stage ') + (i + 1) + ' · ') + t(s.he, s.en))}">${s.out ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9q2.5-3 5 0t5 0 5 0 5 0M2 16q2.5-3 5 0t5 0 5 0 5 0"/></svg>' : i + 1}</button>`).join('')}</div><h3 aria-live="polite"></h3><button type="button" class="w10-im" aria-label="${t('הגדלה', 'Enlarge')}">${WQ.slice(1).map((s) => { const d = docById(s.doc); return d ? `<img alt="${esc(t(d.he, d.en))}" src="${d.thumb}" data-full="${d.id}">` : ''; }).join('')}</button><ol class="w10-u" aria-label="${t('מה אפשר לעשות במים', 'What the water allows')}">${USE10.map((u) => `<li>${esc(t(u[0], u[1]))}</li>`).join('')}</ol><dl></dl><p class="w10-nx"></p><ul class="u4-lg"></ul></div>`;
  function wqCard(k, i) {
    const box = $(`.u4-step[data-k="${k}"] .w10-c`); if (!box) return; const s = WQ[i];
    $$('[data-wq]', box).forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.wq === i)); b.classList.toggle('dn', +b.dataset.wq < i); });
    $('h3', box).innerHTML = `${s.out ? '' : `<b>${i}</b>`}${esc(t(s.he, s.en))}<small>${t('שנים', 'Years')} <bdi dir="ltr">${s.yr}</bdi>, ${t('הערכה', 'estimate')}</small>`;
    $$('.w10-im img', box).forEach((im, j) => { im.classList.toggle('on', j === i - 1); if (Math.abs(j - i + 1) < 2) loadFull(im); });
    $$('.w10-u li', box).forEach((l, j) => l.classList.toggle('on', j < s.use));
    $('dl', box).innerHTML = [['מה עושים', 'Action'], ['למה', 'Purpose'], ['מה צפוי', 'Expected']].map((h, j) => `<div><dt>${esc(t(h[0], h[1]))}</dt><dd>${esc(t(s.r[j][0], s.r[j][1]))}</dd></div>`).join('');
    const nx = $('.w10-nx', box); nx.hidden = !s.nx; nx.innerHTML = s.nx ? `<b>${t('ממשיכים הלאה כש:', 'Moving on when:')}</b> ${esc(t(s.nx[0], s.nx[1]))}` : '';
    let old = [CSOLG]; for (let j = 1; j < i; j++) old = old.concat(i === 5 && j === 1 ? WQ[1].lg.slice(1) : WQ[j].lg);
    $('.u4-lg', box).innerHTML = lg10(s.lg, 'new') + lg10(old, 'old');
  }

  // ---- חתכים
  const AR10 = (id) => `<svg viewBox="0 0 24 60" aria-hidden="true"><path d="M12 48V20" stroke="${NAVY}" stroke-width="5"/><path d="M12 2l10 20H2z" fill="${NAVY}"/></svg>`;
  let ctAct = null; const CMK = {};
  function cutShow(set, act) {
    if (!X10) return; const on = !!(set && set.length);
    ['c10-case', 'c10-line', 'c10-hit'].forEach((x) => setVis(x, on)); ['c10-onc', 'c10-on'].forEach((x) => setVis(x, !!act));
    if (on) { const f = ['in', ['get', 'id'], ['literal', set]]; ['c10-case', 'c10-line', 'c10-hit'].forEach((x) => { try { map.setFilter(x, f); } catch (e) { } }); sp('c10-line', 'line-opacity', act ? 0.35 : 1); sp('c10-case', 'line-opacity', act ? 0.3 : 1); }
    if (act) ['c10-onc', 'c10-on'].forEach((x) => { try { map.setFilter(x, ['==', ['get', 'id'], act]); } catch (e) { } });
    ALL10.forEach((id) => {
      const vis = on && set.includes(id) && id !== act; if (!vis && !MK['c10-' + id]) return;
      const c = X10.cuts[id], o = OFF10[id], T0 = CT[id];
      const fresh = !MK['c10-' + id], m = marker('c10-' + id, c[o[0]], `<button type="button" class="c10-n" style="transform:translate(${o[1]}px,${o[2]}px)" data-cut="${id}"><span data-he="${T0.m}" data-en="${T0.me}"></span></button>`, 'c10-nmk');
      const b = m.getElement().querySelector('button'); if (fresh) b.addEventListener('click', (e) => { e.stopPropagation(); goCut(id); });
      b.setAttribute('aria-label', t('חתך ', 'Section ') + t(T0.m, T0.me) + ', ' + t(...STN[T0.n])); m.getElement().classList.toggle('dim', !!act); showMk('c10-' + id, vis);
    });
    if (act !== ctAct) {
      Object.keys(CMK).forEach((k) => { CMK[k].remove(); delete CMK[k]; }); ctAct = act || null;
      if (act) {
        const c = X10.cuts[act], T0 = CT[act];
        ['a', 'b'].forEach((e) => {
          const r = document.createElement('div'); r.className = 'c10-ar'; r.innerHTML = AR10(act); CMK['r' + e] = new maplibregl.Marker({ element: r, anchor: 'bottom', rotationAlignment: 'map', pitchAlignment: 'map', rotation: 0 }).setLngLat(c[e]).addTo(map);
          r.firstChild.style.transform = `rotate(${c.dir}deg)`;
          const l = document.createElement('div'); l.className = 'c10-e'; l.innerHTML = `<span data-he="${T0.m}" data-en="${T0.me}"></span>`; mkText(l); CMK['l' + e] = new maplibregl.Marker({ element: l, anchor: 'center' }).setLngLat(c[e]).addTo(map);
        });
        c.st.forEach(([k, x, y], i) => { const l = document.createElement('div'); l.className = 'c10-s'; l.innerHTML = `<span data-he="${STN[k][0]}" data-en="${STN[k][1]}"></span>`; mkText(l); CMK['s' + i] = new maplibregl.Marker({ element: l, anchor: 'center' }).setLngLat([x, y]).addTo(map); });
        if (c.wl) { const l = document.createElement('div'); l.className = 'c10-s w'; l.innerHTML = `<span data-he="קו המים" data-en="Waterline"></span>`; mkText(l); CMK.w = new maplibregl.Marker({ element: l, anchor: 'top', offset: [0, 8] }).setLngLat(c.wl).addTo(map); }
      }
    }
    cutHud(act);
  }
  function cutHud(act) {
    let h = $('#c10-hud'); if (!act) { if (h) h.hidden = true; return; }
    if (!h) { h = document.createElement('div'); h.id = 'c10-hud'; h.setAttribute('aria-hidden', 'true'); document.body.appendChild(h); map.on('rotate', () => { const s = $('#c10-hud svg'); if (s && ctAct) s.style.transform = `rotate(${X10.cuts[ctAct].dir - map.getBearing()}deg)`; }); }
    const T0 = CT[act], m = t(T0.m, T0.me); h.hidden = false;
    h.innerHTML = `<i><svg viewBox="0 0 24 24"><path d="M12 2l7 17-7-4-7 4z" fill="${NAVY}"/></svg></i><p><b>${t('חתך', 'Section')} <bdi>${esc(m)}–${esc(m)}</bdi> · ${esc(t(...STN[T0.n]))}</b><span>${t('מבט: ', 'Looking ')}${esc(t(...T0.l))}</span></p>`;
    $('svg', h).style.transform = `rotate(${X10.cuts[act].dir - map.getBearing()}deg)`;
  }
  const cutKey = (id) => { for (let k = 0; k < STEPS.length; k++) { const a = STEPS[k].b.c10; if (a && a.includes(id)) return [k, a.indexOf(id), a.length]; } return null; };
  function goCut(id) { const r = cutKey(id); if (!r) return; if (r[2] > 1) goFrac(r[0], (r[1] + 0.5) / r[2], true); else goStep(r[0], true); }
  const cutInfo = (id) => { const c = CT[id]; return `<dl class="c10-i" data-ci="${id}">${[['איפה', 'Where', c.w], ['מבט', 'Looking', c.l], ['רואים', 'You see', c.s], ['בדרך לים', 'On the way', c.y]].map((x) => `<div><dt>${esc(t(x[0], x[1]))}</dt><dd>${esc(t(...x[2]))}</dd></div>`).join('')}</dl><p class="u4-src">${t('סימון במפה: חתך ', 'Mark on the map: section ')}<bdi>${esc(t(c.m, c.me))}–${esc(t(c.m, c.me))}</bdi>. ${t('קנה מידה במקור: ', 'Scale of the original: ')}<bdi dir="ltr">${c.sc}</bdi></p>`; };
  const cutsHtml = () => `<div class="c10-ls">${[['שישה טיפוסי רחוב, קיים', 'Six street types, existing', T10], ['צימיסקי, היום ובהצעה', 'Tsimiski, today and proposed', ['ts']], ['אגיה סופיה, מוצע', 'Agia Sofia, proposed', G10]].map((g) => `<p>${esc(t(g[0], g[1]))}</p><div>${g[2].map((id) => `<button type="button" data-cut="${id}"><b>${esc(t(CT[id].m, CT[id].me))}</b><span>${esc(t(...STN[CT[id].n]))}</span></button>`).join('')}</div>`).join('')}</div><ul class="u4-lg"><li><i class="solid" style="--c:${NAVY}"></i>${t('קו חתך', 'Section line')}</li><li><i class="solid" style="--c:${BUT}"></i>${t('החתך שמוצג עכשיו', 'The section now shown')}</li><li><i class="arr"></i>${t('לאן מסתכלים', 'Direction of view')}</li></ul>`;

  // הגלילה בתוך הצעד בוחרת פריט, המפה מתקרבת אליו, והחתך נחשף יחד איתה
  function item10(k, q, changed) {
    const b = STEPS[k].b, n = nit(b), p = clamp(q, 0, 0.9999) * n, i = Math.floor(p), nw = IT10[k] !== i || changed; IT10[k] = i;
    if (b.ui === 'wq') { wqTo(i + 1, EASE(clamp((p - i) / 0.4, 0, 1))); if (nw) wqCard(k, i + 1); }
    else if (nw) {
      cutShow(ALL10, b.c10[i]); const box = $(`.u4-step[data-k="${k}"] .u8-gal`);
      if (box) { galSet(box, i); const d = docById($$('img', box)[i].dataset.full); $('.u8-gal-b', box).style.aspectRatio = b.gal.typ ? '' + $('.u8-gal-b', box).dataset.ar : Math.max(1, d.w / d.h).toFixed(3); $('.c10-w', box.parentNode).innerHTML = cutInfo(b.c10[i]); const h = $(`[data-gali="${i}"]`, box), pr = h && h.parentNode; if (pr && pr.scrollWidth > pr.clientWidth) { const x = h.getBoundingClientRect(), y = pr.getBoundingClientRect(); pr.scrollLeft += (x.left + x.right - y.left - y.right) / 2; } }
      if (b.st.skTyp) try { map.setFilter('u8-axt', ['==', ['get', 't'], i + 1]); } catch (e) { }
    }
    if (nw && !changed && b.cams && (S.fp == null || S.fp >= 1 || reduced())) { const c = camFor(camB(k)); map.stop(); reduced() ? map.jumpTo(c) : map.easeTo(Object.assign(c, { duration: 900, essential: true })); }
  }
  function apply10(st) {
    if (!X10) return; const wq = st.wq != null; wqShow(wq); if (st.wq === 0) wqTo(0, 1);
    const k = curStep(), b = STEPS[k] && STEPS[k].b;
    const cs = (st.cuts || []).filter((x) => x !== 'eye');
    if (st.cutAll) cutShow(ALL10, null); else if (b && b.c10 && b.st.c10) cutShow(ALL10, b.c10[IT10[k] || 0]); else cutShow(cs.length ? [cs[0]] : null, cs[0] || null);
  }
  function ui10(b, k) {
    let h = ''; if (b.ui === 'wq') h += wqHtml(); if (b.ui === 'cuts') h += cutsHtml();
    if (b.wq0) h += `<ul class="u4-lg">${lg10([CSOLG])}</ul>`; return h;
  }
  function wire10(col) {
    $$('[data-cut]', col).forEach((x) => x.addEventListener('click', () => goCut(x.dataset.cut)));
    $$('[data-wq]', col).forEach((x) => x.addEventListener('click', () => goFrac(+x.closest('.u4-step').dataset.k, (+x.dataset.wq - 0.4) / 5, true)));
    $$('.w10-im', col).forEach((x) => x.addEventListener('click', () => { const im = $('img.on', x); im && openDoc(im.dataset.full, x); }));
    STEPS.forEach((s, k) => { if (s.b.ui === 'wq') wqCard(k, (IT10[k] || 0) + 1); });
    // בשינוי שפה: הסימנים נבנים מחדש
    const a = ctAct; if (a) { ctAct = '-'; cutShow(ALL10.includes(a) ? ALL10 : [a], a); }
  }

  function clearStory() { apply({}, false, 1); Object.keys(MK).forEach((k) => showMk(k, false)); document.body.classList.remove('u4-quiet'); }

  // ---------------------------------------------------------------- מצלמה
  function camOf(b) { return typeof b.cam === 'string' ? camAt(b.cam) : Object.assign({}, b.cam); }
  function moveCam(b, animate, remain) {
    const c = camOf(b); if (!c) return;
    if (isPhone()) c.zoom = (c.zoom || 15) - (c.zoom === 13.5 ? 1.15 : (c.zoom || 15) < 15.7 && c.center[1] > 40.625 ? 1.25 : 0.7);
    try { map.stop(); } catch (e) { }
    const cw = ($('#u4-col') && !isPhone()) ? $('#u4-col').offsetWidth : 0;
    c.padding = isPhone() ? { top: 0, bottom: Math.round(innerHeight * 0.48), left: 0, right: 0 } : (document.documentElement.dir === 'ltr' ? { left: cw, right: 0, top: 0, bottom: 0 } : { right: cw, left: 0, top: 0, bottom: 0 });
    if (!animate || reduced()) { map.jumpTo(c); return; }
    const dur = clamp((remain || 3) * 1000 * 0.6, 900, 2600);
    map.flyTo(Object.assign(c, { duration: dur, curve: 1.25, essential: true }));
  }
  // ---------------------------------------------------------------- כניסה לרגע
  function enter(animate) {
    const loc = locate(S.t); const { si, bi, b } = loc;
    S.si = si; S.bi = bi; S.token++; S.over = null;
    if (animate !== 'scroll') moveCam(b, animate, 4);
    apply(b.st, animate, reduced() ? 1 : (S.fp == null ? 1 : S.fp));
    $$('.u4-step').forEach((x) => x.classList.toggle('cur', +x.dataset.k === stepIndex(si, bi)));
    $$('.u4-chip[data-p]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    syncProg();
    if (S.mode === 'story') try { history.replaceState(null, '', '#chapter=' + SC[si].id); } catch (e) { }
  }
  const stepIndex = (si, bi) => STEPS.findIndex((x) => x.si === si && x.bi === bi);

  // ---------------------------------------------------------------- גלילה
  let scRaf = 0;
  const LINE = 0.5, ARR = 0.16;   // צעד נכנס כשהוא חוצה את אמצע העמודה, ומגיע למקומו ב־16% מלמעלה
  function onScroll() { if (scRaf) return; scRaf = requestAnimationFrame(() => { scRaf = 0; fromScroll(); }); }
  function fromScroll() {
    if (S.mode !== 'story') return;
    const col = $('#u4-col'); const cr = col.getBoundingClientRect();
    const line = cr.top + cr.height * LINE;
    const els = $$('.u4-step', col); let k = 0;
    els.forEach((el, i) => { if (el.getBoundingClientRect().top <= line) k = i; });
    const r = els[k].getBoundingClientRect();
    const frac = clamp((line - r.top) / Math.max(1, r.height), 0, 0.999);
    S.fp = clamp((line - r.top) / (cr.height * (LINE - ARR)), 0, 1);
    const st = STEPS[k];
    const time = st.s.t0 + st.b.at + frac * 10;
    S.t = time;
    const loc = locate(time);
    const changed = loc.si !== S.si || loc.bi !== S.bi;
    if (S.camOver && !changed) { S.camOver = false; S.over = null; $$('[data-st5]').forEach((y) => y.setAttribute('aria-pressed', 'false')); const c = camFor(st.b); map.stop(); reduced() ? map.jumpTo(c) : map.easeTo(Object.assign(c, { duration: 500 })); S.fpL = -1; }
    if (changed) { S.camOver = false; enter('scroll'); }
    else if (!S.over && S.fp !== S.fpL) apply(loc.b.st, true, reduced() ? 1 : S.fp);
    S.fpL = S.fp;
    if (st.b.tall) { const q = tallQ(k, line - r.top); if (st.b.ui === 'grow') growTo(q * GRW.length); else if (st.b.ui === 'exp') axTo(exV(q)); else if (st.b.ui === 'six') { const box = $(`.u4-step[data-k="${k}"] .u5-six`); if (box) sixSet(box, Math.floor(clamp(q, 0, 0.999) * 6)); } else if (nit(st.b)) item10(k, q, changed); }
    scrollCam(k, changed);

    const bk = $('#u5-back'); if (bk && !bk.hidden && k !== PRINC_K) bk.hidden = true;
    syncProg(frac);
  }
  // UI5: שישה מיפויים, אחד בכל פעם. הגלילה בתוך הצעד בוחרת מיפוי (חוזר לאחור כשגוללים למעלה)
  function sixSet(box, i) {
    const ims = $$('img[data-six]', box); if (!ims.length) return; i = clamp(i, 0, ims.length - 1);
    if (box._i === i) return; box._i = i;
    ims.forEach((im, j) => { im.classList.toggle('on', j === i); if (j === i) loadFull(im); });
    $$('[data-sixi]', box).forEach((y) => y.setAttribute('aria-pressed', String(+y.dataset.sixi === i)));
    const d = docById(ims[i].dataset.full); $('.u5-six-n b', box).textContent = (i + 1) + ' / ' + ims.length; $('.u5-six-n span', box).textContent = d ? t(d.he, d.en) : '';
  }
  // UI5: מעיקרון בפרק 05 אל אותו עיקרון בתכנית (07), עם דרך חזרה
  function whereGo(key) {
    S.whereBack = curStep();
    const k = PRINC_K; goStep(k, false);
    requestAnimationFrame(() => { const b = $(`.u4-step[data-k="${k}"] [data-p="${key}"]`); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
    let bk = $('#u5-back');
    if (!bk) {
      bk = document.createElement('button'); bk.type = 'button'; bk.id = 'u5-back'; bk.className = 'ui2-noi18n'; document.body.appendChild(bk);
      bk.addEventListener('click', () => { const r = S.whereBack, kk = bk.dataset.key; bk.hidden = true; S.whereBack = null; S.over = null; if (r != null) { goStep(r, false); requestAnimationFrame(() => { const w = $(`.u4-step[data-k="${r}"] [data-where="${kk}"]`) || $(`.u4-step[data-k="${r}"] [data-where]`); w && w.focus({ preventScroll: true }); }); } });
    }
    bk.dataset.key = key; bk.innerHTML = `<span aria-hidden="true">›</span> ${t('חזרה לעקרונות', 'Back to the principles')}`; bk.hidden = false;
    setTimeout(() => bk.focus({ preventScroll: true }), 50);
  }
  // UI5: המצלמה צמודה לגלילה. בין צעד לצעד המבט עובר לפי ההתקדמות 0–1, ונעצר כשהצעד הגיע למקומו
  let camLast = -1;
  function scrollCam(k, changed) {
    const fp = reduced() ? 1 : clamp(S.fp == null ? 1 : S.fp, 0, 1);
    if (!changed && fp >= 1 && camLast >= 1) return;   // הצעד במקומו: לא מפריעים לגרירה של המשתמש
    camLast = fp;
    const cur = camFor(camB(k)); if (!cur) return;
    const prev = k > 0 ? camFor(camB(k - 1, true)) : null;
    try { map.stop(); map.jumpTo(prev && fp < 1 ? lerpCam(prev, cur, EIO(fp)) : cur); } catch (e) { }
  }
  function goStep(k, smooth) {
    k = clamp(k, 0, STEPS.length - 1);
    const col = $('#u4-col'), el = $$('.u4-step', col)[k]; if (!el) return;
    const top = el.offsetTop - col.clientHeight * ARR + 1;
    col.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduced() ? 'smooth' : 'auto' });
    if (!smooth || reduced()) fromScroll();
  }
  const goChapter = (i, smooth) => goStep(stepIndex(clamp(i, 0, SC.length - 1), 0), smooth);
  const curStep = () => Math.max(0, stepIndex(S.si, S.bi));
  function syncProg(frac) {
    const k = curStep(); const f = (k + (frac == null ? 0.5 : frac)) / STEPS.length;
    const bar = $('#u4-prog i'); if (bar) bar.style.width = (f * 100) + '%';
    const nn = $('#u4-nav-n'); if (nn) nn.textContent = (k + 1) + ' / ' + STEPS.length;
    const s = SC[Math.max(0, S.si)] || SC[0];
    const lab = $('#u4-prog-l'); if (lab) lab.textContent = s.n + ' · ' + t(s.he, s.en);
    $$('#u4-prog-dots button').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.i === S.si)));
  }

  // ---------------------------------------------------------------- הצעדים בעמודה
  function docById(id) { return D.docs.find((d) => d.id === id); }
  const statusLabel = (s) => ({ 'מחקר': t('מחקר', 'Research'), 'ניסוי': t('ניסוי', 'Test'), 'חלופה': t('חלופה', 'Alternative'), 'החלטה': t('החלטה', 'Decision'), 'תכנון עדכני': t('תכנון עדכני', 'Current plan') }[s] || s);
  function figHtml(doc, k) {
    if (!doc) return '';
    return `<figure class="u4-fig"><button type="button" class="u4-fig-b" data-doc="${doc.id}" aria-label="${esc(t('הגדלה: ', 'Enlarge: ') + t(doc.he, doc.en))}"><img alt="" src="${doc.thumb}" data-full="${doc.id}" data-k="${k}"></button>
      <figcaption><b>${esc(t(doc.he, doc.en))}</b><span>${esc(statusLabel(doc.status))}</span></figcaption></figure>`;
  }
  // ---- פרקים 1–8: רכיבים חדשים
  const LG8 = {
    ax: [['l', '#263F59', 6, 'צירים ראשיים (6)', 'Main axes (6)'], ['l', '#4D80B4', 4, 'צירים משניים (13)', 'Secondary axes (13)'], ['l', '#9A9B98', 2, 'רחובות מקומיים (6)', 'Local streets (6)']],
    pt: [['d', '#A7452F', 10, 'תרבות ומורשת', 'Culture and heritage'], ['d', '#6F8450', 10, 'שטחים פתוחים', 'Open spaces'], ['d', '#D2A63C', 10, 'מסחר', 'Commerce'], ['d', '#34383C', 10, 'מבני ציבור', 'Public buildings'], ['d', '#263F59', 10, 'תחבורה', 'Transport'], ['d', '#4D80B4', 10, 'חזית המים', 'Waterfront']],
    jn: [['d', '#263F59', 14, 'מפגש ראשי (6)', 'Main junction (6)'], ['d', '#4D80B4', 10, 'מפגש משני (27)', 'Secondary junction (27)'], ['d', '#9A9B98', 7, 'מפגש מקומי (29)', 'Local junction (29)'], ['o', '#263F59', 9, 'מעבר חצייה בניקיס', 'Crossing on Nikis']]
  };
  const lg8Html = (k) => `<ul class="u4-lg u8-lg">${LG8[k].map(([ty, c, w, he, en]) => `<li><i class="${ty}" style="--c:${c};--w:${w}px"></i>${esc(t(he, en))}</li>`).join('')}</ul>`;
  const CONCL = [
    ['רק ב־4 מ־13 הרחובות שיורדים אל החזית הישנה גם רואים את הים וגם יש מעבר חצייה בהמשך הישר', 'On only 4 of the 13 streets running down to the old front can you both see the sea and cross straight ahead', 'לחבר את הצירים עד המים', 'Connect the axes to the water'],
    ['המרחק קצר: ברוב הרחובות המים נמצאים כמה מטרים אחרי ניקיס. מה שמפריד הוא הכביש', 'The distance is short: on most streets the water is a few metres past Nikis. What separates is the road', 'להחזיר את החזית להולכים', 'Give the front back to people on foot'],
    ['אין ירידה ממופה אל מפלס המים, והים לא נקי', 'No mapped way down to the water, and the sea is not clean', 'לשקם את הים ולפתוח את הקצה', 'Restore the sea and open the edge'],
    ['קו חומת הים והזיכרון של הכיכר לא נראים ברחוב', 'The sea-wall line and the memory of the square cannot be seen in the street', 'לסמן את המורשת במרחב', 'Mark the heritage in the space']
  ];
  CONCL.push(['רוחב הרחוב לא קובע כמה מסחר יש בו', 'Street width does not decide how much commerce it has', 'לפתוח את קומת הקרקע ולערב שימושים', 'Open the ground floor and mix uses']);
  const conclHtml = () => `<ol class="u8-concl">${CONCL.map((c) => `<li><span>${esc(t(c[0], c[1]))}</span><b>${esc(t(c[2], c[3]))}</b></li>`).join('')}</ol>`;
  const JUN = [['אגנטיה', 'Egnatia', 19, 'ללא שינוי', 'No change'], ['ארמו', 'Ermou', 6, 'חצייה מוגבהת', 'Raised crossing'], ['ירקליו', 'Irakleiou', 4, 'חצייה מוגבהת', 'Raised crossing'], ['צימיסקי', 'Tsimiski', 12, 'חצייה מוגבהת', 'Raised crossing'], ['מיטרופולאוס', 'Mitropoleos', 6, 'רחוב משולב', 'Shared street'], ['ניקיס', 'Nikis', 10, 'פארק חוף', 'Coastal park']];
  const junHtml = () => `<div class="u8-jun"><p class="h"><span>${t('הרחוב', 'Street')}</span><span>${t('כביש היום', 'Road today')}</span><span>${t('בהצעה', 'Proposal')}</span></p>${JUN.map((j, i) => `<p><b>${esc(t(j[0], j[1]))}</b><span class="w"><i style="width:${j[2] * 4}px"></i>~${j[2]} ${t('מ׳', 'm')}</span><em${i ? '' : ' class="no"'}>${esc(t(j[3], j[4]))}</em></p>`).join('')}<p class="sea">${t('המפרץ', 'The gulf')}</p></div><p class="u4-src">${t('רוחבי הכבישים משוערים לפי מספר נתיבים ב־OpenStreetMap.', 'Road widths estimated from lane counts in OpenStreetMap.')}</p>`;
  const mcmpHtml = () => `<div class="u4-ab" role="group" aria-label="${t('המפה: היום מול ההצעה', 'Map: today vs proposal')}"><span>${t('במפה:', 'On the map:')}</span><button type="button" data-mcmp="ref" aria-pressed="false">${t('היום', 'Today')}</button><button type="button" data-mcmp="prop" aria-pressed="true">${t('בהצעה', 'Proposal')}</button></div>`;
  const moreHtml = (ids) => { const ds = (ids || []).map(docById).filter(Boolean); return ds.length ? `<div class="u4-chips u8-more" role="group" aria-label="${t('מסמכים נוספים', 'More documents')}">${ds.map((d) => `<button type="button" class="u4-chip" data-doc="${d.id}">${esc(t(d.he, d.en))}</button>`).join('')}</div>` : ''; };
  function cmpHtml(c, k) {
    const a = docById(c[0]), b = docById(c[1]); if (!a || !b) return '';
    return `<figure class="u8-cmp" style="--v:50%"><div class="u8-cmp-b" style="aspect-ratio:${a.w}/${a.h}"><img alt="${esc(t(a.he, a.en))}" src="${a.thumb}" data-full="${a.id}" data-k="${k}"><img class="b" alt="${esc(t(b.he, b.en))}" src="${b.thumb}" data-full="${b.id}" data-k="${k}"><i class="ln" aria-hidden="true"></i><input type="range" dir="ltr" min="0" max="100" value="50" aria-label="${t('השוואה: היום מול ההצעה', 'Compare: today vs proposal')}"></div><figcaption><button type="button" class="u4-lnk" data-doc="${b.id}">${t('בהצעה', 'Proposal')}</button><button type="button" class="u4-lnk" data-doc="${a.id}">${t('היום', 'Today')}</button></figcaption></figure>`;
  }
  function galHtml(g, k) {
    const it = g.items.filter((x) => docById(x[0])); if (!it.length) return ''; const d0 = docById(it[0][0]);
    const pick = g.range ? `<div class="u8-yrs"><input type="range" min="0" max="${it.length - 1}" step="1" value="0" data-galr aria-label="${t('שנים', 'Years')}"><p class="u8-yr">${esc(t(it[0][1], it[0][2]))}</p></div>` : `<div class="u4-chips" role="group" aria-label="${t('בחירת מסמך', 'Choose a document')}">${it.map((x, i) => `<button type="button" class="u4-chip" data-gali="${i}" aria-pressed="${i === 0}">${esc(t(x[1], x[2]))}</button>`).join('')}</div>`;
    return `<div class="u8-gal" data-typ="${g.typ ? 1 : ''}" data-pool="${g.pool ? 1 : ''}">${pick}<button type="button" class="u8-gal-b" data-ar="${Math.max(1, d0.w / d0.h).toFixed(3)}" style="aspect-ratio:${Math.max(1, d0.w / d0.h).toFixed(3)}" aria-label="${t('הגדלה', 'Enlarge')}">${it.map((x, i) => { const d = docById(x[0]); return `<img alt="${esc(t(d.he, d.en))}" src="${d.thumb}" data-full="${d.id}" data-lab="${esc(t(x[1], x[2]))}"${i ? '' : ' class="on"'}>`; }).join('')}</button><p class="u8-gal-c">${g.range ? '' : esc(t(d0.he, d0.en))}</p></div>`;
  }
  function walkHtml(w, s, k) {
    const after = !!s.end; const tw = STEPS.findIndex((x) => x.b.walk === w && x.s !== s);
    return `<div class="u8-walk${after ? ' after' : ''}"><ol aria-label="${t('תחנות המסלול', 'Stops of the walk')}">${WALK.map((x, i) => `<li class="${i === w ? 'on' : i < w ? 'dn' : ''}"><button type="button" data-go="${STEPS.findIndex((y) => y.s === s && y.b.walk === i)}"${i === w ? ' aria-current="step"' : ''}>${esc(t(x[0], x[1]))}</button></li>`).join('')}</ol><button type="button" class="u4-lnk" data-go="${tw}">${after ? t('אותה נקודה היום', 'The same point today') : t('אותה נקודה אחרי ההתערבות', 'The same point after the intervention')}</button></div>`;
  }
  function galSet(box, i) {
    const ims = $$('img', box); i = clamp(i, 0, ims.length - 1);
    ims.forEach((im, j) => { im.classList.toggle('on', j === i); if (Math.abs(j - i) < 2) loadFull(im); });
    $$('[data-gali]', box).forEach((y) => y.setAttribute('aria-pressed', String(+y.dataset.gali === i)));
    const d = docById(ims[i].dataset.full); $('.u8-gal-c', box).textContent = d ? t(d.he, d.en) : ''; const y = $('.u8-yr', box); if (y) { y.textContent = ims[i].dataset.lab; $('.u8-gal-c', box).textContent = ''; }
    const st = STEPS[+box.closest('.u4-step').dataset.k].b.st, live = +box.closest('.u4-step').dataset.k === curStep();
    if (live && box.dataset.typ && !STEPS[+box.closest('.u4-step').dataset.k].b.c10) { S.over = 'gal'; apply(Object.assign({}, st, { skTyp: i + 1 }), true, 1); }
    if (live && box.dataset.pool) { S.over = 'gal'; apply(Object.assign({}, st, { pools: i + 1 }), true, 1); }
  }
  // הסרטון "סלוניקי מן הים": נטען רק בלחיצה, מהכתובת הקיימת של דף הסרטון
  function openFilm(trig) {
    let d = $('#u8-film');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'u8-film'; document.body.appendChild(d);
      d.addEventListener('close', () => { const v = $('video', d); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } d.innerHTML = ''; if (d._t && d._t.isConnected) d._t.focus({ preventScroll: true }); });
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      ['keydown', 'wheel', 'touchmove'].forEach((n) => d.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
    }
    const l = t('he', 'en'), base = 'https://thessaloniki-urbanstudio.github.io/FromTheSea/'; d._t = trig;
    d.setAttribute('aria-label', t('סלוניקי מן הים', 'Thessaloniki from the Sea'));
    d.innerHTML = `<header><b>${t('סלוניקי מן הים · 2,300 שנה', 'Thessaloniki from the Sea · 2,300 years')}</b><button type="button" aria-label="${t('סגירה', 'Close')}">✕</button></header><video controls playsinline preload="auto" poster="${D.film[l]}" src="${base}film_${l}.mp4"></video><p hidden>${t('הסרטון לא נטען. צריך חיבור לאינטרנט. ', 'The film did not load. An internet connection is needed. ')}<a href="${base}#${l}" target="_blank" rel="noopener">${t('לדף הסרטון', 'Film page')}</a></p>`;
    $('button', d).addEventListener('click', () => d.close());
    const v = $('video', d); v.addEventListener('error', () => { if (v.getAttribute('src')) $('p', d).hidden = false; });
    d.showModal(); v.focus({ preventScroll: true }); const p = v.play(); if (p) p.catch(() => {});
  }
  function wire8(col) {
    $$('[data-film]', col).forEach((x) => x.addEventListener('click', () => openFilm(x)));
    $$('.u8-cmp', col).forEach((f) => { const r = $('input', f); const set = () => f.style.setProperty('--v', r.value + '%'); r.addEventListener('input', set); set(); });
    $$('.u8-gal', col).forEach((g) => {
      $$('[data-gali]', g).forEach((y) => y.addEventListener('click', () => { const k = +g.closest('.u4-step').dataset.k, b = STEPS[k].b; if (b.tall && b.c10) goFrac(k, (+y.dataset.gali + 0.5) / b.c10.length, true); else galSet(g, +y.dataset.gali); }));
      const r = $('[data-galr]', g); if (r) r.addEventListener('input', () => galSet(g, +r.value));
      $('.u8-gal-b', g).addEventListener('click', (e) => { const im = $('img.on', g); im && openDoc(im.dataset.full, e.currentTarget); });
    });
    $$('[data-mcmp]', col).forEach((x) => x.addEventListener('click', () => {
      $$('[data-mcmp]', x.parentNode).forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
      const st = STEPS[+x.closest('.u4-step').dataset.k].b.st; S.over = 'mcmp'; apply(x.dataset.mcmp === 'ref' ? Object.assign({}, st, { plan: null }) : st, true, 1);
    }));
  }
  function stepHtml(st, k) {
    const { s, b, bi } = st;
    const head = bi === 0 ? `<p class="u4-num"><b>${s.n}</b></p><h2>${esc(t(s.he, s.en))}</h2>` : '';
    const yr = b.st.year ? `<span class="u4-year" aria-hidden="true">${b.st.year}</span>` : '';
    const ref = b.st.ref ? `<p class="u4-refnote">${t('מצב קיים לצורכי הפרויקט - טרם תחילת העבודות בכיכר אלפתריאס', 'Existing state for the project - before works began in Eleftherias Square')}</p>` : '';
    const ver = (b.ver || b.st.plan || b.cmp) ? `<p class="u4-ver">${t('הצעת הסטודיו, לא מצב מאושר', 'Studio proposal, not an approved state')}</p>` : '';
    let ui = '';
    if (s.years && (b.st.year )) ui += `<div class="u4-chips yrs" role="group" aria-label="${t('שנים', 'Years')}">${s.beats.map((x, i) => (x.st.year ) ? `<button type="button" class="u4-chip" data-go="${stepIndex(st.si, i)}" aria-pressed="${i === bi}">${x.st.year || esc(t('כל התקופות', 'All periods'))}</button>` : '').join('')}</div>`;
    if (b.ui === 'exp' && U9) ui += `<label class="u4-exp-sl"><span>${t('מאוחד', 'Merged')}</span><input type="range" data-axs min="0" max="100" value="${Math.round(AX.to * 100)}" aria-label="${t('פירוק האקסונומטריה', 'Explode the axonometric')}"><span>${t('מפורק', 'Exploded')}</span></label>`;
    if (b.ui === 'exp' && U9) ui += `<div class="u4-chips col" role="group" aria-label="${t('ארבע הרשתות', 'The four networks')}">${U9.axo.planes.slice(1).reverse().map((p) => `<button type="button" class="u4-chip pr" data-exp="${p.k}" aria-pressed="false"><i style="background:${p.c}"></i>${esc(t(p.he, p.en))}</button>`).join('')}</div>`;
    if (b.st.lg) { const LG = { wall: ['#A7452F', 'solid', 'חומת הים (משוחזרת, ±15–25 מ׳)', 'Sea wall (reconstructed, ±15–25 m)'], ghost: ['#A7452F', 'dash', 'קו החומה שנהרסה', 'Line of the demolished wall'], quay: ['#263F59', 'solid', 'הרציף של 1882 (ממפה מעוגנת, ±30–55 מ׳)', 'The 1882 quay (georeferenced map, ±30–55 m)'], quayM: ['#D8C8AD', 'solid', 'הרציף של 1882, מודל (ממפה מעוגנת, ±30–55 מ׳)', 'The 1882 quay, modelled (georeferenced map, ±30–55 m)'], fire: ['#C0582F', 'solid', 'אזור השריפה הגדולה, 18–19.8.1917 (ממפה מעוגנת)', 'Area of the Great Fire, 18–19.8.1917 (georeferenced map)'], quayOld: ['#34383C', 'dash', 'הרציף של 1882', 'The 1882 quay'], now: ['#263F59', 'solid', 'קו החוף היום (OSM)', 'Shoreline today (OSM)'] };
      ui += `<ul class="u4-lg">${b.st.lg.map((k) => { const [c, ty, he, en] = LG[k]; return `<li><i class="${ty}" style="--c:${c}"></i>${esc(t(he, en))}</li>`; }).join('')}</ul>`; }
    ui += ui9(b); ui += ui10(b, k);
    if (b.film) ui += `<button type="button" class="u8-film" data-film><img alt="" src="${D.film[t('he', 'en')]}"><i aria-hidden="true"></i><span><b>${t('צפייה בסרטון', 'Watch the film')}</b> · ${t('100 שניות, ללא קול', '100 seconds, no sound')}</span></button>`;
    if (b.lg8) ui += lg8Html(b.lg8);
    if (b.ui === 'concl') ui += conclHtml();
    if (b.ui === 'jun') ui += junHtml();
    if (b.ui === 'mcmp') ui += mcmpHtml();
    if (b.cmp) ui += cmpHtml(b.cmp, k);
    if (b.gal) ui += galHtml(b.gal, k);
    if (b.c10) ui += `<div class="c10-w">${cutInfo(b.c10[IT10[k] || 0])}</div>`;
    if (b.walk != null) ui = walkHtml(b.walk, s, k) + ui;
    if (b.note) ui += `<p class="u4-src">${esc(t(b.note[0], b.note[1]))}</p>`;
    if (b.princ || b.ui === 'princ') ui += `<div class="u4-chips col" role="group" aria-label="${t('חמשת העקרונות', 'The five principles')}">${PR.map(([n, key, he, en, c]) => `<button type="button" class="u4-chip pr" ${b.ui === 'princ' ? `data-p="${key}" aria-pressed="false"` : 'disabled'}><i style="background:${c}"></i><b>${n}</b> ${esc(t(he, en))}</button>`).join('')}</div>`;
    if (b.ui === 'ab') ui += `<div class="u4-ab" role="group" aria-label="${t('מעבר בין חלופות', 'Switch alternatives')}"><button type="button" data-abi="ALT-A" aria-pressed="true">${t('א׳ · הים כעמוד השדרה', 'A · the sea as the spine')}</button><button type="button" data-abi="ALT-B" aria-pressed="false">${t('ב׳ · העיר יורדת אל הים', 'B · the city descends to the sea')}</button></div>`;
    if (b.ui === 'anchors') ui += `<div class="u4-chips" role="group" aria-label="${t('חמשת העוגנים', 'The five anchors')}">${ANCH.map(([n, , he, en, doc]) => `<button type="button" class="u4-chip" data-doc="${doc}"><b>${n}</b> ${esc(t(he, en))}</button>`).join('')}</div>`;
    if (b.ui === 'arc') ui += `<div class="u5-arc" role="group" aria-label="${t('חמשת העוגנים', 'The five anchors')}"><div class="u5-arc-r">${ANCH.map(([n, , he, en, doc], i) => { const d = docById(doc); return `<button type="button" class="u5-arc-b" data-arc="${i}" style="--i:${i}" aria-pressed="${i === 2}" aria-label="${esc(n + ' · ' + t(he, en))}">${d ? `<img alt="" src="${d.thumb}" data-full="${doc}">` : ''}<b>${n}</b></button>`; }).join('')}</div><p class="u5-arc-c"><b></b><button type="button" class="u4-lnk" data-arcdoc>${t('פתיחת המסמך', 'Open the document')}</button></p><div class="u9-arcx" aria-live="polite"></div></div>`;
    if (b.ui === 'six') { const SIX = ['L-02-DEN', 'L-02-BLT', 'L-02-BAR', 'L-02-PED', 'L-02-BUS', 'L-02-TMP'].map(docById).filter(Boolean);
      ui += `<div class="u5-six" role="group" aria-label="${t('שישה מיפויים', 'Six mappings')}"><button type="button" class="u5-six-l" data-sixdoc aria-label="${t('הגדלת המיפוי', 'Enlarge the mapping')}">${SIX.map((d, i) => `<img alt="" src="${d.thumb}" data-full="${d.id}" data-six="${i}"${i ? '' : ' class="on"'}>`).join('')}</button><div class="u5-six-r"><p class="u5-six-n"><b>1 / ${SIX.length}</b><span></span></p><div class="u5-six-d">${SIX.map((d, i) => `<button type="button" data-sixi="${i}" aria-pressed="${i === 0}" aria-label="${esc(t(d.he, d.en))}"></button>`).join('')}</div><p class="u5-six-h">${t('הגלילה מחליפה מיפוי', 'Scrolling changes the mapping')}</p></div></div>`; }
    if (b.ui === 'ax5' && D.u5 && D.u5.ax5) ui += `<ol class="u5-ax5l">${D.u5.ax5.features.map((f) => `<li><b>${f.properties.n}</b>${esc(t(f.properties.he, f.properties.en))}<span>${f.properties.len} ${t('מ׳', 'm')}</span></li>`).join('')}</ol>`;
    if (b.ui === 'where') ui += `<p class="u5-where-q">${t('איפה זה בתכנית? בחרו עיקרון', 'Where is it in the plan? Choose a principle')}</p><div class="u4-chips col" role="group" aria-label="${t('איפה זה בתכנית?', 'Where is it in the plan?')}">${PR.map(([n, key, he, en, c]) => `<button type="button" class="u4-chip pr" data-where="${key}"><i style="background:${c}"></i><b>${n}</b> ${esc(t(he, en))}<span class="u5-go" aria-hidden="true">${t('בתוכנית', 'In the plan')} ‹</span></button>`).join('')}</div>`;
    if (b.ui === 'end') ui += `<div class="u4-ab" role="group" aria-label="${t('היום מול ההצעה', 'Today vs proposal')}"><button type="button" data-cmp="ref" aria-pressed="false">${t('היום', 'Today')}</button><button type="button" data-cmp="prop" aria-pressed="true">${t('בהצעה', 'Proposal')}</button></div>
      <div class="u4-endacts"><button type="button" class="u4-btn pri" data-act="explore">${t('לשכבות המידע', 'To the data layers')}</button><button type="button" class="u4-btn" data-act="idx">${t('אינדקס הפרויקט', 'Project index')}</button><button type="button" class="u4-btn" data-act="top">${t('מההתחלה', 'From the start')}</button><button type="button" class="u4-btn" data-act="entry">${t('לדף הכניסה', 'To the entry page')}</button></div>`;
    const hint = b.hint ? `<p class="u4-hint" aria-hidden="true"><span>${t('גללו כדי להתקדם', 'Scroll to continue')}</span><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></p>` : '';
    return `<section class="u4-step${bi === 0 ? ' first' : ''}${s.end ? ' last' : ''}${b.tall ? ' tall' : ''}${b.wq0 ? ' wq0' : ''}"${b.tall ? ` style="--tall:${b.tall}"` : ''} data-k="${k}" aria-label="${esc(s.n + ' · ' + t(s.he, s.en))}"><div class="u4-stepc">${head}${kdHtml(b.kd)}${yr}<p class="u4-line${b.q ? ' u8-q' : ''}">${b.q ? `<small>${t('שאלת המחקר', 'The research question')}</small>` : ''}${esc(t(b.he, b.en)).split('|').join('</p><p class="u4-line">')}</p>${ref}${ver}${ui}${figHtml(b.doc && docById(b.doc), k)}${moreHtml(b.more)}${hint}</div></section>`;
  }
  function renderSteps() {
    const col = $('#u4-col'); const keep = col.scrollTop;
    $('#u4-steps').innerHTML = STEPS.map((st, k) => stepHtml(st, k)).join('');
    wireSteps(col); col.scrollTop = keep; lazyFull();
    $$('.u4-step').forEach((x) => x.classList.toggle('cur', +x.dataset.k === curStep()));
  }
  function wireSteps(col) {
    $$('[data-doc]', col).forEach((x) => x.addEventListener('click', () => openDoc(x.dataset.doc, x)));
    $$('[data-exp]', col).forEach((x) => x.addEventListener('click', () => setExpIso(expIso === x.dataset.exp ? null : x.dataset.exp)));
    wire8(col); wire9(col); wire10(col);
    $$('[data-go]', col).forEach((x) => x.addEventListener('click', () => goStep(+x.dataset.go, true)));
    $$('[data-p]', col).forEach((x) => x.addEventListener('click', () => {
      const on = x.getAttribute('aria-pressed') !== 'true';
      $$('[data-p]', col).forEach((y) => y.setAttribute('aria-pressed', 'false'));
      if (on) { x.setAttribute('aria-pressed', 'true'); S.over = x.dataset.p; apply({ plan: [x.dataset.p], base: true, iso: true }, true, 1); }
      else { S.over = null; apply(STEPS[curStep()].b.st, true, 1); }
    }));
    $$('[data-abi]', col).forEach((x) => x.addEventListener('click', () => {
      const box = x.closest('.u4-stepc'); $$('[data-abi]', box).forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
      const d = docById(x.dataset.abi); const fig = $('.u4-fig', box); if (!fig || !d) return;
      fig.outerHTML = figHtml(d, box.parentNode.dataset.k);
      const nf = $('.u4-fig', box); $('[data-doc]', nf).addEventListener('click', (e) => openDoc(d.id, e.currentTarget)); loadFull($('img', nf));
    }));
    // UI5: גלריית הקשת של חמשת העוגנים. סיבוב של 20° לכל עוגן, 0.9 ש׳
    $$('.u5-arc', col).forEach((box) => {
      const set = (i) => { box.style.setProperty('--sel', i); $$('[data-arc]', box).forEach((y) => y.setAttribute('aria-pressed', String(+y.dataset.arc === i))); const a = ANCH[i]; $('.u5-arc-c b', box).textContent = a[0] + ' · ' + (a[5] ? t(a[5][0], a[5][1]) : t(a[2], a[3])); $('.u9-arcx', box).innerHTML = a[5] ? `<p>${esc(t(a[5][2], a[5][3]))}</p><p class="u4-src">${esc(t(a[5][4], a[5][5]))}</p>` : ''; $('[data-arcdoc]', box).dataset.d = a[4]; ANCH.forEach(([n]) => { const m = MK['anc-' + n]; if (m) m.getElement().classList.toggle('hi', n === a[0]); }); };
      $$('[data-arc]', box).forEach((y) => y.addEventListener('click', () => { const i = +y.dataset.arc; if (y.getAttribute('aria-pressed') === 'true') openDoc(ANCH[i][4], y); else set(i); }));
      $('[data-arcdoc]', box).addEventListener('click', (e) => openDoc(e.currentTarget.dataset.d, e.currentTarget));
      box.addEventListener('keydown', (e) => { const cur = +(box.style.getPropertyValue('--sel') || 2); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); const d = (e.key === 'ArrowLeft') === (document.documentElement.dir !== 'ltr') ? 1 : -1; const n = clamp(cur + d, 0, ANCH.length - 1); set(n); $(`[data-arc="${n}"]`, box).focus(); } });
      set(2);
    });
    $$('.u5-six', col).forEach((box) => { $$('[data-sixi]', box).forEach((y) => y.addEventListener('click', () => goFrac(+box.closest('.u4-step').dataset.k, (+y.dataset.sixi + 0.5) / 6, true))); $('[data-sixdoc]', box).addEventListener('click', (e) => { const im = $('img.on', box); im && openDoc(im.dataset.full, e.currentTarget); }); box._i = -1; sixSet(box, 0); });
    $$('[data-where]', col).forEach((x) => x.addEventListener('click', () => whereGo(x.dataset.where, x)));
    $$('[data-cmp]', col).forEach((x) => x.addEventListener('click', () => {
      const box = x.closest('.u4-stepc'); $$('[data-cmp]', box).forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
      S.over = x.dataset.cmp; apply(x.dataset.cmp === 'ref' ? { shore: 1, rt: 'venizelou', rtEnd: 'vis' } : { shore: 1, rt: 'venizelou', rtEnd: 'cont', plan: ['full'] }, true, 1);
    }));
    $$('[data-act]', col).forEach((x) => x.addEventListener('click', () => {
      const a = x.dataset.act; if (a === 'explore') setMode('explore'); else if (a === 'idx') openIndex(x); else if (a === 'top') goStep(0, true); else if (a === 'entry') showEntry();
    }));
  }
  // תמונות מלאות נטענות רק כשהצעד מתקרב
  let io = null;
  function loadFull(img) { if (!img || img.dataset.done) return; const d = docById(img.dataset.full); if (!d) return; img.dataset.done = '1'; docURL(d).then((u) => { img.src = u; }).catch(() => { img.closest('figure') && img.closest('figure').classList.add('miss'); }); }
  function lazyFull() {
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { loadFull(e.target); io.unobserve(e.target); } }), { root: $('#u4-col'), rootMargin: '600px 0px' });
    $$('img[data-full]', $('#u4-col')).forEach((x) => io.observe(x));
  }

  // ---------------------------------------------------------------- דף הכניסה
  function buildEntry() {
    const e = document.createElement('section'); e.id = 'u4-entry'; e.className = 'ui2-noi18n'; e.tabIndex = -1; e.setAttribute('aria-labelledby', 'u4-e-t');
    document.body.appendChild(e); renderEntry();
  }
  function renderEntry() { const e = $('#u4-entry'); if (e) buildGate(e); }
  function renderEntryV4() {
    const e = $('#u4-entry'); if (!e) return;
    e.innerHTML = `<section id="u4-hero" aria-label="${t('פתיחה', 'Opening')}"><div class="h-sl"></div><div class="h-sh"></div><div class="h-logos"><img src="data:image/png;base64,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" alt="NSOA · Negev School of Architecture" class="l-nsoa"><i aria-hidden="true"></i><img src="data:image/png;base64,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" alt="${t('המכללה האקדמית להנדסה ע״ש סמי שמעון', 'SCE Shamoon College of Engineering')}" class="l-sce"></div>
      <div class="h-lock"><svg class="h-mark" viewBox="0 0 240 110" aria-hidden="true"><line x1="20.0" y1="10" x2="20.0" y2="86" style="--d:0"></line><line x1="35.8" y1="16" x2="35.8" y2="83" style="--d:1"></line><line x1="51.6" y1="22" x2="51.6" y2="86" style="--d:2"></line><line x1="67.4" y1="10" x2="67.4" y2="83" style="--d:3"></line><line x1="83.2" y1="16" x2="83.2" y2="86" style="--d:4"></line><line x1="99.0" y1="22" x2="99.0" y2="83" style="--d:5"></line><line x1="114.8" y1="10" x2="114.8" y2="86" style="--d:6"></line><line x1="130.6" y1="16" x2="130.6" y2="83" style="--d:7"></line><line x1="146.4" y1="22" x2="146.4" y2="86" style="--d:8"></line><line x1="162.2" y1="10" x2="162.2" y2="83" style="--d:9"></line><line x1="178.0" y1="16" x2="178.0" y2="86" style="--d:10"></line><line x1="193.8" y1="22" x2="193.8" y2="83" style="--d:11"></line><line x1="209.6" y1="10" x2="209.6" y2="86" style="--d:12"></line><path class="p" pathLength="1" d="M4 92 C 30 88, 52 96, 78 91 S 120 86, 146 93 S 196 97, 236 89"></path><path class="w" pathLength="1" d="M4 101 C 40 99, 90 104, 140 100 S 210 98, 236 101"></path></svg>
      <h1 id="u4-e-t" class="h-t">${t('סלוניקי · בין העיר לים', 'Thessaloniki · Between City and Sea')}</h1></div>
      <p class="h-tag">${t('עיר שצמחה מהים, והתנתקה ממנו', 'A city that grew from the sea, and was cut off from it')}<span class="h-names">${t('שירה לוי ושקד ליאני', 'Shira Levy & Shaked Liani')}</span><small>${t('סטודיו 5 · תכנון עירוני · שנה ג׳', 'Studio 5 · Urban Design · Year 3')}</small></p>
      <p class="h-cap"><b></b></p><div class="h-ticks" aria-hidden="true"></div>
      <button type="button" class="h-scroll" data-he="גללו" data-en="Scroll"><span></span></button></section>
    <div class="u4-e-in">
      <p class="u4-e-lead u4-a" style="--d:2">${t('סלוניקי צמחה מהים, והתנתקה ממנו בהדרגה.', 'Thessaloniki grew from the sea, and gradually became disconnected from it.')}</p>
      <div class="u4-e-q u4-a" style="--d:3"><span>${t('שאלת המחקר', 'Research question')}</span><p>${t('כיצד התכנון והשימוש בחזית הים משפיעים על הקשר היומיומי עם הים, ואילו מהלכים יכולים לחדש אותו?', 'How do the planning and use of the waterfront shape the everyday connection with the sea, and which interventions could renew it?')}</p></div>
      <div class="u4-e-go">
        <button type="button" class="u4-e-card u4-a" style="--d:4" data-e="story"><b>${t('הסיפור על העיר', 'The story of the city')}</b><span>${t('מהחומה הימית ועד התכנון החדש, בגלילה', 'From the sea wall to the new plan, by scrolling')}</span><em>9 ${t('פרקים קצרים', 'short chapters')}</em></button>
        <button type="button" class="u4-e-card u4-a" style="--d:5" data-e="explore"><b>${t('שכבות מידע', 'Data layers')}</b><span>${t('האטלס המלא: אקלים, מורשת, תנועה, צפיפות ועוד', 'The full atlas: climate, heritage, movement, density and more')}</span><em>${t('חקירה חופשית במפה', 'Free exploration')}</em></button>
        <button type="button" class="u4-e-card u4-a" style="--d:6" data-e="plan"><b>${t('התכנון החדש', 'The new plan')}</b><span>${t('"הים נכנס לעיר": חמישה עקרונות, תוכנית אחת', '"The sea enters the city": five principles, one plan')}</span><em>${t('הצעת הסטודיו', 'Studio proposal')}</em></button>
      </div>
      <button type="button" class="u4-lnk u4-a" style="--d:7" data-e="idx">${t('אינדקס הפרויקט: כל המסמכים', 'Project index: all documents')}</button>
    </div>`;
    $$('[data-e]', e).forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.e;
      if (a === 'idx') { openIndex(b); return; }
      hideEntry();
      if (a === 'explore') { setMode('explore', true); return; }
      setMode('story'); if (a === 'plan') goStep(STEP_PLAN, false); else goChapter(0, false);
      setTimeout(() => { const c = $('#u4-col'); c && c.focus({ preventScroll: true }); }, 60);
    }));
    heroRun(e);
  }
  const HERO = ['F-01', 'R-AXO', 'F-03', 'N-EXP', 'N-AS-AX'];
  let heroT = null;
  function heroRun(e) {
    const h = $('#u4-hero', e); if (!h) return; mkText(h);
    clearTimeout(heroT);
    const docs = HERO.map((id) => D.docs.find((d) => d.id === id)).filter(Boolean);
    const sl = $('.h-sl', h), tk = $('.h-ticks', h), cap = $('.h-cap b', h);
    tk.innerHTML = docs.map(() => '<i></i>').join('');
    $('.h-scroll', h).addEventListener('click', () => { const n = $('.u4-e-in', e); n && n.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); });
    if (!docs.length) return;
    const els = docs.map(() => { const d = document.createElement('div'); d.className = 'h-s'; sl.appendChild(d); return d; });
    docs.forEach((d, k) => docURL(d).then((u) => { els[k].style.backgroundImage = `url("${u}")`; }).catch(() => { }));
    let k = -1; const DUR = 6500;
    const next = () => {
      if (!document.body.contains(h)) return;
      k = (k + 1) % docs.length;
      els.forEach((x, i) => { x.classList.toggle('on', i === k); if (i === k) { x.style.setProperty('--dx', (k % 2 ? -2 : 2) + '%'); x.style.setProperty('--dy', (k % 3 ? 1.5 : -1.5) + '%'); x.classList.remove('mv'); void x.offsetWidth; x.classList.add('mv'); } });
      $$('i', tk).forEach((x, i) => { x.className = i < k ? 'done' : i === k ? 'on' : ''; });
      cap.textContent = t(docs[k].he, docs[k].en); cap.parentNode.classList.add('on');
      h.classList.add('play');
      heroT = setTimeout(next, DUR);
    };
    heroT = setTimeout(next, reduced() ? 0 : 2600);
  }

  const LOGOS5 = `<img src="data:image/png;base64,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" alt="NSOA · Negev School of Architecture" class="l-nsoa"><i aria-hidden="true"></i><img src="data:image/png;base64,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" alt="${t('המכללה האקדמית להנדסה ע״ש סמי שמעון', 'SCE Shamoon College of Engineering')}" class="l-sce">`;
  // ---------------------------------------------------------------- UI5 · שער הפתיחה לפי גלילה (29.12)
  // כל מה שעל המסך נגזר מערך אחד p בין 0 ל־1 (מיקום הגלילה בשער). אין טיימרים, חוץ מציור הסמל בכניסה (עד שנייה).
  const G5 = { p: 0, raf: 0, built: false, done: false, K: null, ret: false };
  const U5 = D.u5 || {};
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const EIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function lerpCam(a, b, k) {
    let db = ((b.bearing || 0) - (a.bearing || 0)) % 360; if (db > 180) db -= 360; if (db < -180) db += 360;
    const pad = (x, y) => { x = x || {}; y = y || {}; const o = {}; ['top', 'bottom', 'left', 'right'].forEach((s) => { o[s] = lerp(x[s] || 0, y[s] || 0, k); }); return o; };
    return { center: [lerp(a.center[0], b.center[0], k), lerp(a.center[1], b.center[1], k)], zoom: lerp(a.zoom, b.zoom, k), bearing: (a.bearing || 0) + db * k, pitch: lerp(a.pitch || 0, b.pitch || 0, k), padding: pad(a.padding, b.padding) };
  }
  // מצלמה סופית של צעד בסיפור, כולל ריווח לעמודה (אותה פונקציה בשער ובסיפור, כדי שלא תהיה קפיצה)
  function camFor(b) {
    const c = camOf(b); if (!c || !c.center) return null;
    if (isPhone()) c.zoom = (c.zoom || 15) - (c.zoom === 13.5 ? 1.15 : (c.zoom || 15) < 15.7 && c.center[1] > 40.625 ? 1.25 : 0.7);
    const cw = ($('#u4-col') && !isPhone()) ? ($('#u4-col').offsetWidth || Math.min(440, innerWidth * 0.36)) : 0;
    c.padding = isPhone() ? { top: 0, bottom: Math.round(innerHeight * 0.48), left: 0, right: 0 } : (document.documentElement.dir === 'ltr' ? { left: cw, right: 0, top: 0, bottom: 0 } : { right: cw, left: 0, top: 0, bottom: 0 });
    c.pitch = c.pitch || 0; c.bearing = c.bearing || 0;
    return c;
  }
  function gateCams() {
    const ph = isPhone();
    const K0 = { center: [22.9412, 40.6312], zoom: ph ? 13.75 : 14.65, bearing: B_FRONT, pitch: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } };
    const drf = AXK().find((f) => f.properties.key === 'dragoumi'); const cut = drf ? drf.geometry.coordinates[drf.geometry.coordinates.length - 1] : [22.9373, 40.6338];
    const K1 = { center: [cut[0] + 0.0012, cut[1] + 0.0004], zoom: ph ? 15.6 : 16.35, bearing: B_FRONT, pitch: 0, padding: { top: 0, bottom: ph ? Math.round(innerHeight * 0.25) : 0, left: 0, right: 0 } };
    const K2 = camFor(STEPS[0].b) || K0;
    return { K0, K1, K2 };
  }
  const AXK = () => ((U5.ax5 || U5.ax1) && (U5.ax5 || U5.ax1).features) || [];
  const LOGO_I = [2, 4, 6, 8, 11];   // אילו מ־13 קווי הסמל הופכים לחמשת הצירים
  function rsPts(pts, n) {   // דגימה מחדש לפי אורך, במסך
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = L[L.length - 1] || 1, out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = T * k / (n - 1); while (j < L.length - 2 && L[j + 1] < d) j++; const f = (d - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); out.push([lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]); }
    return out;
  }
  const path = (pts) => pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
  function gateLogo(W, H) {   // הסמל: גל צהוב ו־13 קווי רחוב שיורדים אליו
    const ph = isPhone(), w = ph ? 200 : 280, x0 = W / 2 - w / 2, y0 = H * (ph ? 0.3 : 0.33);
    const wave = []; for (let i = 0; i <= 60; i++) { const x = x0 + w * i / 60; wave.push([x, y0 + Math.sin(i / 60 * Math.PI * 2.2 + 0.6) * 4.5 - (i / 60) * 2]); }
    const n = 13, tops = [0.62, 0.7, 0.55, 0.66, 0.5, 0.74, 0.6, 0.68, 0.52, 0.72, 0.58, 0.64, 0.56];
    const lines = []; for (let i = 0; i < n; i++) { const x = x0 + 12 + (w - 24) * i / (n - 1); const yb = y0 + Math.sin((x - x0) / w * Math.PI * 2.2 + 0.6) * 4.5 - ((x - x0) / w) * 2 - 3; lines.push([[x, yb - (ph ? 62 : 86) * tops[i % tops.length]], [x, yb]]); }
    return { wave, lines };
  }
  function buildGate(e) {
    const T5 = (he, en) => esc(t(he, en));
    e.innerHTML = `<div class="g5-stage">
      <div class="g5-veil" aria-hidden="true"></div>
      <svg class="g5-svg" aria-hidden="true"><g class="g5-sts"></g><path class="g5-rt"></path><path class="g5-shore"></path><g class="g5-ring"><circle r="17"></circle><circle r="4.5" class="c"></circle></g><path class="g5-lead"></path></svg>
      <div class="g5-lbl" aria-hidden="true"><b data-he="רחוב איונוס דרגומי" data-en="Ionos Dragoumi St."></b><span data-he="הים בסוף הדרך, מעבר לשדרות ניקיס" data-en="The sea at the end of the way, across Nikis Avenue"></span></div>
      <div class="g5-pl" aria-hidden="true"><span class="g5-port" data-he="הנמל הישן" data-en="Old port"></span><span class="g5-tower" data-he="המגדל הלבן" data-en="White Tower"></span></div>
      <div class="g5-title"><h1 id="u4-e-t">${T5('סלוניקי · בין העיר לים', 'Thessaloniki · Between City and Sea')}</h1><p>${T5('שירה לוי ושקד ליאני', 'Shira Levy & Shaked Liani')}</p></div>
      <p class="g5-say" aria-hidden="true"><span class="a">${T5('רואים את הים.', 'You can see the sea.')}</span><span class="b">${T5('איך מגיעים אליו?', 'How do you get to it?')}</span></p>
      <nav class="g5-doors" aria-label="${T5('בחירת מסלול', 'Choose a route')}">
        <button type="button" data-e="story"><b>${T5('הסיפור על העיר', 'The story of the city')}</b><span>${T5('ממשיכים בגלילה', 'Continue by scrolling')}</span></button>
        <button type="button" data-e="explore"><b>${T5('שכבות מידע', 'Data layers')}</b><span>${T5('חקירה חופשית במפה', 'Free exploration')}</span></button>
        <button type="button" data-e="plan"><b>${T5('התכנון החדש', 'The new plan')}</b><span>${T5('ישר לתוכנית המשולבת', 'Straight to the combined plan')}</span></button>
        <span class="g5-more"><button type="button" class="u4-lnk" data-e="skip">${T5('דלג לפתיחת הסיפור', 'Skip to the start of the story')}</button><button type="button" class="u4-lnk" data-e="idx">${T5('כל חומרי הפרויקט', 'All project materials')}</button></span>
      </nav>
      <p class="g5-hint" aria-hidden="true"><i></i>${T5('גללו', 'Scroll')}</p>
      <div class="h-logos g5-logos">${LOGOS5}</div>
      <p class="g5-sr" role="status" aria-live="polite"></p>
    </div><div class="g5-run" aria-hidden="true"></div>`;
    mkText(e);
    $$('[data-e]', e).forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.e;
      if (a === 'idx') { openIndex(b); return; }
      if (a === 'story') { const mx = e.scrollHeight - e.clientHeight; e.scrollTo({ top: Math.max(e.scrollTop + 2, mx * 0.34), behavior: reduced() ? 'auto' : 'smooth' }); return; }
      gateLeave();
      if (a === 'explore') { setMode('explore', true); return; }
      setMode('story'); if (a === 'plan') goStep(STEP_PLAN, false); else goChapter(0, false);
      setTimeout(() => { const c = $('#u4-col'); c && c.focus({ preventScroll: true }); }, 60);
    }));
    e.addEventListener('scroll', () => { if (!G5.raf) G5.raf = requestAnimationFrame(() => { G5.raf = 0; gateDraw(); }); }, { passive: true });
    G5.built = true; G5.done = false;
    // ציור הסמל בכניסה (עד שנייה, פעם אחת)
    e.classList.remove('g5-in'); void e.offsetWidth; if (!reduced()) e.classList.add('g5-in');
    requestAnimationFrame(gateDraw);
  }
  function gateLeave() { G5.done = true; document.body.classList.remove('u5-gate'); try { $('.maplibregl-canvas').style.filter = ''; } catch (er) { } hideEntry(); }
  // גוון נייבי למפה: בהירות → נייבי, כהה → נייבי בהיר (מסנן SVG, k בין 0 ל־1 מעבר רציף למפה הרגילה)
  const NV0 = [0.58, 0.67, 0.76], NV1 = [0.149, 0.247, 0.349];
  function navyFx() {
    let f = document.getElementById('g5-fx'); if (f) return f;
    const d = document.createElement('div'); d.innerHTML = '<svg id="g5-fx" aria-hidden="true" focusable="false"><filter id="g5navy" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1"/><feComponentTransfer><feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="0 1"/><feFuncB type="table" tableValues="0 1"/></feComponentTransfer></filter></svg>';
    document.body.appendChild(f = d.firstChild); return f;
  }
  function NAVYF(k) {
    if (k <= 0.001) return '';
    const f = navyFx(); f.querySelector('feColorMatrix').setAttribute('values', (1 - k).toFixed(3));
    ['R', 'G', 'B'].forEach((c, i) => f.querySelector('feFunc' + c).setAttribute('tableValues', lerp(0, NV0[i], k).toFixed(3) + ' ' + lerp(1, NV1[i], k).toFixed(3)));
    return 'url(#g5navy)';
  }
  let gLastSay = '';
  function gateDraw() {
    const e = $('#u4-entry'); if (!e || S.mode !== 'entry' || !G5.built) return;
    const mx = Math.max(1, e.scrollHeight - e.clientHeight), p = clamp(e.scrollTop / mx, 0, 1); G5.p = p;
    const R = reduced(), W = innerWidth, H = innerHeight;
    if (!G5.K) G5.K = gateCams();
    const { K0, K1, K2 } = G5.K;
    // מצלמה: תנועה אחת בכל פעם. 0–0.3 קבוע, 0.3–0.6 אל הרחוב, 0.6–0.8 עוצרים, 0.8–1 יוצאים אל פרק 00
    let cam;
    if (R) cam = p < 0.3 ? K0 : p < 0.8 ? K1 : K2;
    else if (p < 0.3) cam = K0; else if (p < 0.6) cam = lerpCam(K0, K1, EIO(seg(p, 0.3, 0.6))); else if (p < 0.8) cam = K1; else cam = lerpCam(K1, K2, EIO(seg(p, 0.8, 0.99)));
    try { map.jumpTo(cam); } catch (er) { }
    // רקע: נייבי נקי → מפה בגוון נייבי → נייר
    const veil = R ? (p < 0.25 ? 1 : 0) : 1 - seg(p, 0.2, 0.32);
    $('.g5-veil', e).style.opacity = veil.toFixed(3);
    const nf = R ? (p < 0.8 ? 1 : 0) : 1 - seg(p, 0.82, 0.97);
    try { $('.maplibregl-canvas').style.filter = NAVYF(nf); } catch (er) { }
    e.style.setProperty('--ink', nf > 0.5 ? '#F7F5F0' : '#263F59');
    document.body.classList.toggle('u5-gate-dark', nf > 0.5);
    // גאומטריה במסך
    const pr = (ll) => { const q = map.project(ll); return [q.x, q.y]; };
    const logo = gateLogo(W, H), m = R ? (p < 0.3 ? 0 : 1) : EIO(seg(p, 0.06, 0.3));
    const N = 90, shoreS = rsPts((U5.shore || []).map(pr), N), waveS = rsPts(logo.wave, N);
    const sp = shoreS.length === N ? waveS.map((q, i) => [lerp(q[0], shoreS[i][0], m), lerp(q[1], shoreS[i][1], m)]) : waveS;
    $('.g5-shore', e).setAttribute('d', path(sp));
    const sts = $('.g5-sts', e), ax = AXK();
    if (sts.childElementCount !== 13) sts.innerHTML = Array.from({ length: 13 }, () => '<path></path>').join('');
    for (let i = 0; i < 13; i++) { if (LOGO_I.includes(i) && ax.length === 5) continue; const el = sts.children[i]; el.setAttribute('d', path(rsPts(logo.lines[i], 4))); el.style.opacity = (0.9 * (1 - m)).toFixed(3); }
    const fade = 1 - seg(p, 0.84, 0.96);
    ax.forEach((f, i) => {
      const li = ax.length === 5 ? LOGO_I[i] : i;
      const real = rsPts(f.geometry.coordinates.map(pr), 16), lg = rsPts(logo.lines[li] || logo.lines[0], 16);
      const q = lg.map((a, k) => [lerp(a[0], real[k][0], m), lerp(a[1], real[k][1], m)]);
      const el = sts.children[li]; el.setAttribute('d', path(q));
      el.style.opacity = (f.properties.key === 'dragoumi' && p > 0.34 ? 0.35 : 0.9 * fade).toFixed(3);
    });
    $('.g5-shore', e).style.opacity = fade.toFixed(3);
    // המסלול: מהעיר לכיוון הים, נעצר בחסם
    const dr = ax.find((f) => f.properties.key === 'dragoumi');
    const rp = R ? (p >= 0.38 ? 1 : 0) : seg(p, 0.38, 0.6);
    const rt = $('.g5-rt', e);
    if (dr && rp > 0) {
      const pts = rsPts(dr.geometry.coordinates.map(pr), 60), n = Math.max(2, Math.round(60 * rp));
      rt.setAttribute('d', path(pts.slice(0, n))); rt.style.opacity = fade.toFixed(3);
      const end = pts[59], ring = $('.g5-ring', e), ro = R ? (p >= 0.6 ? 1 : 0) : seg(p, 0.58, 0.64) * fade;
      ring.setAttribute('transform', `translate(${end[0].toFixed(1)} ${end[1].toFixed(1)})`); ring.style.opacity = ro.toFixed(3);
      const lo = R ? (p >= 0.65 && p < 0.84 ? 1 : 0) : seg(p, 0.64, 0.68) * (1 - seg(p, 0.8, 0.86));
      const lb = $('.g5-lbl', e), lx = end[0] + (isPhone() ? -40 : 70), ly = end[1] - (isPhone() ? 120 : 90);
      lb.style.transform = `translate(${lx.toFixed(0)}px, ${ly.toFixed(0)}px)`; lb.style.opacity = lo.toFixed(3);
      $('.g5-lead', e).setAttribute('d', `M${(end[0]).toFixed(1)} ${(end[1] - 17).toFixed(1)} L${lx.toFixed(1)} ${(ly + 34).toFixed(1)}`); $('.g5-lead', e).style.opacity = lo.toFixed(3);
    } else { rt.setAttribute('d', ''); $('.g5-ring', e).style.opacity = 0; $('.g5-lbl', e).style.opacity = 0; $('.g5-lead', e).style.opacity = 0; }
    // טקסטים
    const ta = R ? (p >= 0.32 && p < 0.84 ? 1 : 0) : seg(p, 0.32, 0.37) * (1 - seg(p, 0.8, 0.86));
    const tb = R ? (p >= 0.48 && p < 0.84 ? 1 : 0) : seg(p, 0.48, 0.53) * (1 - seg(p, 0.8, 0.86));
    $('.g5-say .a', e).style.opacity = ta.toFixed(3); $('.g5-say .b', e).style.opacity = tb.toFixed(3);
    const title = $('.g5-title', e), tk = R ? (p < 0.3 ? 0 : 1) : EIO(seg(p, 0.12, 0.3));
    title.style.opacity = (1 - tk).toFixed(3); title.style.transform = `translateY(${(-tk * H * 0.22).toFixed(0)}px) scale(${(1 - 0.45 * tk).toFixed(3)})`;
    const dk = R ? (p < 0.3 ? 1 : 0) : 1 - seg(p, 0.1, 0.24); const doors = $('.g5-doors', e); doors.style.opacity = dk.toFixed(3); doors.style.visibility = dk < 0.02 ? 'hidden' : '';
    $('.g5-hint', e).style.opacity = (1 - seg(p, 0.02, 0.08)).toFixed(3); $('.g5-logos', e).style.opacity = (1 - seg(p, 0.06, 0.2)).toFixed(3);
    // שמות הנמל והמגדל בסוף
    const po = R ? (p >= 0.84 ? 1 : 0) : seg(p, 0.86, 0.95);
    const pl = $('.g5-pl', e), a = pr([22.9353, 40.6318]), b = pr([22.9486, 40.6266]);
    pl.children[0].style.transform = `translate(${a[0].toFixed(0)}px, ${a[1].toFixed(0)}px)`; pl.children[1].style.transform = `translate(${b[0].toFixed(0)}px, ${b[1].toFixed(0)}px)`; pl.style.opacity = po.toFixed(3);
    // קורא מסך: הודעה אחת לכל שלב, לא לכל פריים
    const say = p < 0.3 ? '' : p < 0.65 ? t('רואים את הים. איך מגיעים אליו? רחוב איונוס דרגומי מגיע עד שדרות ניקיס, והים נמצא מעבר להן.', 'You can see the sea. How do you get to it? Ionos Dragoumi Street reaches Nikis Avenue, and the sea lies beyond it.') : p < 0.85 ? '' : t('פרק 1: העיר שנולדה מהים.', 'Chapter 1: the city born of the sea.');
    if (say && say !== gLastSay) { $('.g5-sr', e).textContent = say; } gLastSay = say;
    // סוף השער: ממשיכים ישר אל הסיפור באותו מבט
    if (p >= 0.995 && !G5.done) { G5.done = true; gateLeave(); setMode('story'); goStep(0, false); G5.ret = true; setTimeout(() => { const c = $('#u4-col'); c && c.focus({ preventScroll: true }); }, 60); }
  }
  // מראש הסיפור, גלילה למעלה מחזירה לשער (באותה נקודה, ממשיכים לאחור)
  function gateBack() {
    if (S.mode !== 'story') return false;
    const col = $('#u4-col'); if (!col || col.scrollTop > 2) return false;
    showEntry(true); return true;
  }
  addEventListener('resize', () => { G5.K = null; if (S.mode === 'entry') gateDraw(); });

  function showEntry(back) {
    if (S.mode === 'explore') saveExplore();
    S.mode = 'entry'; document.body.classList.remove('u4-story', 'u4-explore'); document.body.classList.add('u4-entry', 'u5-gate');
    hideUI3Layers(true); clearStory();
    try { map.stop(); } catch (e) { }
    G5.K = null; renderEntry(); syncSwitch();
    const e = $('#u4-entry');
    if (e) { e.style.scrollBehavior = 'auto'; const mx = e.scrollHeight - e.clientHeight; e.scrollTop = back === true ? Math.round(mx * 0.965) : 0; e.style.scrollBehavior = ''; gateDraw(); }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (er) { }
    setTimeout(() => { const el = $('#u4-entry'); el && el.focus({ preventScroll: true }); }, 80);
  }
  function hideEntry() { document.body.classList.remove('u4-entry', 'u5-gate', 'u5-gate-dark'); try { $('.maplibregl-canvas').style.filter = ''; } catch (e) { } }

  // ---------------------------------------------------------------- מעבר בין המצבים
  function saveExplore() {
    if (S.mode !== 'explore') return;
    try {
      const c = map.getCenter();
      const st = { cam: { center: [c.lng, c.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() }, layers: U3.researchBtns().filter(U3.isActive).map((b) => (b.textContent || '').trim().slice(0, 60)), at: Date.now() };
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch (e) { }
  }
  let storyOverlaysOn = false;
  function setMode(m, silent) {
    if (S.mode === m) { syncSwitch(); return; }
    hideEntry();
    if (m === 'explore') {
      const fromStory = S.mode === 'story';
      S.mode = 'explore'; document.body.classList.remove('u4-story', 'u4-entry'); document.body.classList.add('u4-explore');
      hideUI3Layers(false);
      try { map.scrollZoom.enable(); map.dragPan.enable(); map.touchZoomRotate.enable(); } catch (e) { }
      storyOverlaysOn = fromStory;
      if (!fromStory) { clearStory(); U3.openingView(true); }
      document.body.classList.remove('u3-menu-hidden');
      if (innerWidth < 1180 && !isPhone()) document.body.classList.add('u3-menu-hidden');
      renderExploreBar();
      if (!silent && fromStory) toast(t('שכבות מידע: המפה נשארה במקום שבו עצרת, עם שכבות הסיפור.', 'Data layers: the map stays where you stopped, with the story layers.'));
      try { history.replaceState(null, '', '#explore'); } catch (e) { }
    } else {
      saveExplore();
      try { U3.researchBtns().filter(U3.isActive).reverse().forEach((b) => b.click()); } catch (e) { }
      S.mode = 'story'; document.body.classList.remove('u4-explore', 'u4-entry'); document.body.classList.add('u4-story');
      hideUI3Layers(true); U3.closeCompare && U3.closeCompare();
      try { map.scrollZoom.disable(); if (isPhone()) { map.dragPan.disable(); map.touchZoomRotate.disable(); } } catch (e) { }
      if (!isPhone()) document.body.classList.add('u3-menu-hidden');
      S.si = -1; S.bi = -1; requestAnimationFrame(fromScroll);
    }
    syncSwitch();
    setTimeout(() => { try { map.resize(); } catch (e) { } }, 300);
  }
  function syncSwitch() { $$('#u4-sw button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === S.mode))); }
  function renderExploreBar() {
    const bar = $('#u4-xbar'); if (!bar) return;
    let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    bar.innerHTML = `${storyOverlaysOn ? `<span>${t('שכבות הסיפור מוצגות', 'Story layers shown')}</span><button type="button" class="u4-lnk" id="u4-x-hide">${t('הסתרה', 'Hide')}</button>` : ''}
      ${saved && saved.layers && saved.layers.length ? `<button type="button" class="u4-lnk" id="u4-x-restore">${t('שחזור החקירה האישית', 'Restore my exploration')}</button>` : ''}
      <button type="button" class="u4-lnk" id="u4-x-back">${t('חזרה לסיפור', 'Back to the story')}</button>`;
    const h = $('#u4-x-hide'); if (h) h.addEventListener('click', () => { clearStory(); storyOverlaysOn = false; renderExploreBar(); });
    const rs = $('#u4-x-restore'); if (rs) rs.addEventListener('click', () => restoreExplore(saved));
    $('#u4-x-back').addEventListener('click', () => setMode('story'));
  }
  function restoreExplore(st) {
    if (!st) return; clearStory(); storyOverlaysOn = false;
    const want = new Set(st.layers || []);
    U3.researchBtns().filter(U3.isActive).forEach((b) => { if (!want.has((b.textContent || '').trim().slice(0, 60))) b.click(); });
    U3.researchBtns().forEach((b) => { const k = (b.textContent || '').trim().slice(0, 60); if (want.has(k) && !U3.isActive(b)) b.click(); });
    if (st.cam) { if (reduced()) map.jumpTo(st.cam); else map.flyTo(Object.assign({}, st.cam, { duration: 900 })); }
    renderExploreBar(); toast(t('מצב החקירה האישי שוחזר.', 'Your exploration was restored.'));
  }
  function toast(msg) { const x = $('#u3-toast'); if (!x) return; x.textContent = msg; x.hidden = false; clearTimeout(toast.k); toast.k = setTimeout(() => { x.hidden = true; }, 3600); }

  // ---------------------------------------------------------------- פרקים
  function openChapters(trigger) {
    const pop = $('#u4-chap'); if (!pop.hidden) { closeChapters(); return; }
    pop.innerHTML = `<h2>${t('כל הפרקים', 'All chapters')}</h2><ol>${SC.map((s, i) => `<li><button type="button" data-i="${i}" aria-current="${i === S.si && S.mode === 'story'}"><b>${s.n}</b><span>${esc(t(s.he, s.en))}</span><i>${s.beats.length}</i></button></li>`).join('')}</ol><div class="u4-chap-acts"><button type="button" class="u4-btn" data-act="idx">${t('אינדקס הפרויקט', 'Project index')}</button><button type="button" class="u4-btn" data-act="entry">${t('דף הכניסה', 'Entry page')}</button></div>`;
    pop.hidden = false; pop._trig = trigger; trigger && trigger.setAttribute('aria-expanded', 'true');
    $$('button[data-i]', pop).forEach((b) => b.addEventListener('click', () => { closeChapters(true); setMode('story'); goChapter(+b.dataset.i, true); }));
    $('[data-act=idx]', pop).addEventListener('click', () => { const tr = pop._trig; closeChapters(true); openIndex(tr); });
    $('[data-act=entry]', pop).addEventListener('click', () => { closeChapters(true); showEntry(); });
    const cur = $('button[aria-current=true]', pop) || $('button', pop); cur && cur.focus();
  }
  // UI5: תפריט הפרקים נסגר בלחיצה מחוץ לו (וגם בכפתור וב־Esc)
  document.addEventListener('pointerdown', (e) => { const pop = $('#u4-chap'); if (!pop || pop.hidden) return; if (e.target.closest && e.target.closest('#u4-chap, #u4-chap-btn')) return; closeChapters(true); }, true);
  function closeChapters(noFocus) { const pop = $('#u4-chap'); if (!pop || pop.hidden) return false; pop.hidden = true; if (pop._trig) { pop._trig.setAttribute('aria-expanded', 'false'); if (!noFocus) pop._trig.focus(); } return true; }

  // ---------------------------------------------------------------- מציג המסמכים
  const URLS = {};
  function docURL(d) {
    if (URLS[d.id]) return Promise.resolve(URLS[d.id]);
    if (window.U4_DOCBASE) { const ext = { 'image/webp': 'webp', 'image/gif': 'gif', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/svg+xml': 'svg' }[d.mime] || 'bin'; return fetch(window.U4_DOCBASE + encodeURIComponent(d.id) + '.' + ext).then((r) => { if (!r.ok) throw new Error('missing'); return r.blob(); }).then((b) => (URLS[d.id] = URL.createObjectURL(b))); }
    const el = document.getElementById('u4d-' + d.id); if (!el) return Promise.reject(new Error('missing'));
    const data = 'data:' + d.mime + ';base64,' + el.textContent.trim();
    return fetch(data).then((r) => r.blob()).then((b) => (URLS[d.id] = URL.createObjectURL(b)));
  }
  const V = { id: null, z: 1, x: 0, y: 0, list: null, trig: null, ab: false };
  function openDoc(id, trig, opt) {
    const d = docById(id); if (!d) { toast(t('המסמך לא נמצא.', 'Document not found.')); return; }
    if (S.playing) pause('user');
    const dlg = $('#u4-view'); V.id = id; V.trig = V.trig && dlg.open ? V.trig : (trig || document.activeElement); V.ab = !!(opt && opt.ab);
    V.z = 1; V.x = 0; V.y = 0;
    const ch = SC.find((s) => s.id === d.ch);
    const rel = D.docs.filter((x) => x.id !== d.id && (x.ch === d.ch || (d.rel || []).includes(x.id)) && x.story !== 'archive').slice(0, 8);
    const isAB = d.id === 'ALT-A' || d.id === 'ALT-B';
    dlg.innerHTML = `
      <div class="u4-v-h">
        <div><p class="u4-v-tag">${esc(statusLabel(d.status))} · ${esc(stageLabel(d.stage))}</p><h2 id="u4-v-t">${esc(t(d.he, d.en))}</h2>
        <p class="u4-v-m">${[d.date, d.ver && t('גרסה', 'version') + ' ' + d.ver, d.scale, d.area].filter(Boolean).map(esc).join(' · ')}</p></div>
        <button type="button" class="u4-x" id="u4-v-x" aria-label="${t('סגירה', 'Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      ${isAB ? `<div class="u4-ab in" role="group" aria-label="${t('מעבר א׳/ב׳ באותו מסגור', 'A/B in one frame')}"><button type="button" data-ab="ALT-A" aria-pressed="${d.id === 'ALT-A'}">${t('חלופה א׳', 'Alt. A')}</button><button type="button" data-ab="ALT-B" aria-pressed="${d.id === 'ALT-B'}">${t('חלופה ב׳', 'Alt. B')}</button><span>${t('אותו תחום, קנה מידה וכיוון: 1:1,500', 'Same extent, scale and orientation: 1:1,500')}</span></div>` : ''}
      <div class="u4-v-stage" id="u4-v-stage" tabindex="0" aria-label="${t('המסמך. גלילה או צביטה להגדלה, גרירה להזזה', 'The document. Scroll or pinch to zoom, drag to pan')}"><img id="u4-v-img" alt="${esc(t(d.he, d.en))}" src="${d.thumb}" class="lo" draggable="false"></div>
      <div class="u4-v-tools"><button type="button" class="u4-ib" data-z="1.4" aria-label="${t('הגדלה', 'Zoom in')}">+</button><button type="button" class="u4-ib" data-z="0.71" aria-label="${t('הקטנה', 'Zoom out')}">−</button><button type="button" class="u4-ib" data-z="0" aria-label="${t('התאמה לחלון', 'Fit')}">⤢</button>
        <span class="u4-v-src">${esc(t('מקור', 'Source'))}: ${esc(d.origin)}${d.verify ? ' · ' + esc(d.verify) : ''}</span></div>
      <div class="u4-v-acts">
        ${d.place ? `<button type="button" class="u4-btn" id="u4-v-map">${t('למיקום במפה', 'Show on the map')}</button>` : ''}
        ${ch ? `<button type="button" class="u4-btn" id="u4-v-story">${t('לפרק בסיפור', 'Go to the chapter')} · ${ch.n}</button>` : ''}
        <button type="button" class="u4-btn" id="u4-v-idx">${t('לאינדקס הפרויקט', 'Project index')}</button>
        <a class="u4-btn" id="u4-v-link" href="#doc=${encodeURIComponent(d.id)}">${t('קישור ישיר', 'Direct link')}</a>
      </div>
      ${rel.length ? `<div class="u4-v-rel"><h3>${t('מסמכים קשורים', 'Related documents')}</h3><ul>${rel.map((x) => `<li><button type="button" data-doc="${x.id}"><img alt="" src="${x.thumb}"><span>${esc(t(x.he, x.en))}</span><i>${esc(x.date)}</i></button></li>`).join('')}</ul></div>` : ''}`;
    if (!dlg.open) { dlg.showModal(); }
    try { history.replaceState(null, '', '#doc=' + encodeURIComponent(d.id)); } catch (e) { }
    const img = $('#u4-v-img');
    docURL(d).then((u) => { if (V.id !== d.id) return; img.src = u; img.classList.remove('lo'); }).catch(() => { img.classList.add('miss'); $('#u4-v-stage').insertAdjacentHTML('beforeend', `<p class="u4-v-miss">${t('הקובץ המלא אינו זמין. מוצגת תמונה מוקטנת.', 'The full file is not available. Showing a preview.')}</p>`); });
    $('#u4-v-x').addEventListener('click', closeDoc);
    $$('[data-doc]', dlg).forEach((b) => b.addEventListener('click', () => openDoc(b.dataset.doc, V.trig)));
    $$('[data-ab]', dlg).forEach((b) => b.addEventListener('click', () => { const keep = { z: V.z, x: V.x, y: V.y }; openDoc(b.dataset.ab, V.trig, { ab: true }); Object.assign(V, keep); xf(); }));
    $$('[data-z]', dlg).forEach((b) => b.addEventListener('click', () => { const z = +b.dataset.z; if (!z) { V.z = 1; V.x = 0; V.y = 0; } else V.z = clamp(V.z * z, 1, 8); xf(); }));
    const mp = $('#u4-v-map'); if (mp) mp.addEventListener('click', () => { closeDoc(); if (S.mode !== 'explore') setMode('explore', true); const c = { center: d.place, zoom: d.scale === '1:5,000' ? 14 : 16.4, bearing: B_FRONT, pitch: 0 }; reduced() ? map.jumpTo(c) : map.flyTo(Object.assign(c, { duration: 1000 })); pulse(d.place); });
    const sb = $('#u4-v-story'); if (sb) sb.addEventListener('click', () => { closeDoc(); setMode('story'); goChapter(SC.indexOf(ch), false); });
    $('#u4-v-idx').addEventListener('click', () => { closeDoc(true); openIndex(); });
    $('#u4-v-link').addEventListener('click', (e) => { e.preventDefault(); try { navigator.clipboard.writeText(location.href.split('#')[0] + '#doc=' + encodeURIComponent(d.id)); toast(t('הקישור הועתק.', 'Link copied.')); } catch (er) { } });
    panzoom($('#u4-v-stage'), img); xf();
    setTimeout(() => $('#u4-v-x').focus(), 30);
  }
  function xf() { const img = $('#u4-v-img'); if (img) img.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.z})`; }
  function panzoom(st, img) {
    let p = null, pts = new Map(), d0 = 0, z0 = 1;
    st.addEventListener('wheel', (e) => { e.preventDefault(); V.z = clamp(V.z * (e.deltaY < 0 ? 1.15 : 0.87), 1, 8); if (V.z === 1) { V.x = 0; V.y = 0; } xf(); }, { passive: false });
    st.addEventListener('pointerdown', (e) => { st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) p = [e.clientX - V.x, e.clientY - V.y]; if (pts.size === 2) { const a = [...pts.values()]; d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); z0 = V.z; } });
    st.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const a = [...pts.values()]; V.z = clamp(z0 * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / (d0 || 1), 1, 8); xf(); } else if (p && V.z > 1) { V.x = e.clientX - p[0]; V.y = e.clientY - p[1]; xf(); } });
    const end = (e) => { pts.delete(e.pointerId); if (pts.size === 0) p = null; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('keydown', (e) => { const k = { '+': 1.25, '=': 1.25, '-': 0.8 }[e.key]; if (k) { V.z = clamp(V.z * k, 1, 8); xf(); } const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (m && V.z > 1) { e.preventDefault(); V.x += m[0]; V.y += m[1]; xf(); } });
  }
  function closeDoc(noFocus) {
    const dlg = $('#u4-view'); if (!dlg.open) return false; dlg.close(); V.id = null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    if (!noFocus && V.trig && document.contains(V.trig)) try { V.trig.focus({ preventScroll: true }); } catch (e) { }
    V.trig = null; return true;
  }
  function pulse(ll) { const m = marker('pulse', ll, '<span class="u4-pulse"></span>', 'u4-pulsemk'); m.setLngLat(ll); showMk('pulse', true); clearTimeout(pulse.k); pulse.k = setTimeout(() => showMk('pulse', false), 4000); }
  const stageLabel = (s) => ({ 'מחקר': t('מחקר', 'Research'), 'עקרונות': t('עקרונות', 'Principles'), 'התפתחות התכנון': t('התפתחות התכנון', 'Plan development'), 'תכנון עדכני': t('תכנון עדכני', 'Current plan') }[s] || s);

  // ---------------------------------------------------------------- אינדקס הפרויקט
  const F = { stage: '', ch: '', type: '', q: '', arch: false };
  function openIndex(trig) {
    if (S.playing) pause('user');
    const dlg = $('#u4-idx'); dlg._trig = trig || document.activeElement;
    const types = [...new Set(D.docs.map((d) => d.type))];
    const stages = ['מחקר', 'עקרונות', 'התפתחות התכנון', 'תכנון עדכני'];
    dlg.innerHTML = `<div class="u4-v-h"><div><p class="u4-v-tag">${D.docs.length} ${t('מסמכים', 'documents')}</p><h2 id="u4-i-t">${t('אינדקס הפרויקט', 'Project index')}</h2></div><button type="button" class="u4-x" id="u4-i-x" aria-label="${t('סגירה', 'Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="u4-i-f">
        <label><span>${t('שלב', 'Stage')}</span><select id="u4-f-stage"><option value="">${t('הכול', 'All')}</option>${stages.map((s) => `<option value="${s}">${esc(stageLabel(s))}</option>`).join('')}</select></label>
        <label><span>${t('פרק ומקום', 'Chapter and place')}</span><select id="u4-f-ch"><option value="">${t('הכול', 'All')}</option>${SC.map((s) => `<option value="${s.id}">${s.n} · ${esc(t(s.he, s.en))}</option>`).join('')}</select></label>
        <label><span>${t('סוג מסמך', 'Type')}</span><select id="u4-f-type"><option value="">${t('הכול', 'All')}</option>${types.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label>
        <label class="q"><span>${t('חיפוש', 'Search')}</span><input id="u4-f-q" type="search" autocomplete="off"></label>
        <label class="ck"><input id="u4-f-arch" type="checkbox"> <span>${t('כולל גרסאות קודמות (ארכיון)', 'Include earlier versions (archive)')}</span></label>
      </div><div id="u4-i-list" class="u4-i-list" aria-live="polite"></div>`;
    if (!dlg.open) dlg.showModal();
    $('#u4-f-stage').value = F.stage; $('#u4-f-ch').value = F.ch; $('#u4-f-type').value = F.type; $('#u4-f-q').value = F.q; $('#u4-f-arch').checked = F.arch;
    ['stage', 'ch', 'type'].forEach((k) => $('#u4-f-' + k).addEventListener('change', (e) => { F[k] = e.target.value; renderIndex(); }));
    $('#u4-f-q').addEventListener('input', (e) => { F.q = e.target.value; renderIndex(); });
    $('#u4-f-arch').addEventListener('change', (e) => { F.arch = e.target.checked; renderIndex(); });
    $('#u4-i-x').addEventListener('click', () => closeIndex());
    renderIndex(); setTimeout(() => $('#u4-f-stage').focus(), 30);
  }
  function renderIndex() {
    const q = F.q.trim().toLowerCase();
    const list = D.docs.filter((d) => (!F.stage || d.stage === F.stage) && (!F.ch || d.ch === F.ch) && (!F.type || d.type === F.type) && (F.arch || d.story !== 'archive') && (!q || (d.he + ' ' + d.en + ' ' + d.date + ' ' + d.origin).toLowerCase().includes(q)));
    const groups = [['תכנון עדכני'], ['התפתחות התכנון'], ['עקרונות'], ['מחקר']];
    const host = $('#u4-i-list');
    host.innerHTML = groups.map(([g]) => { const xs = list.filter((d) => d.stage === g); if (!xs.length) return ''; if (g === 'התפתחות התכנון') xs.sort((a, b) => dkey(a.date) - dkey(b.date)); return `<section><h3>${esc(stageLabel(g))} <span>${xs.length}</span></h3>${g === 'התפתחות התכנון' ? `<p class="u4-i-note">${t('לפי סדר הזמן. גרסאות קודמות מסומנות, ואינן התוכנית הסופית.', 'In time order. Earlier versions are marked and are not the final plan.')}</p>` : ''}<ul>${xs.map((d) => `<li><button type="button" data-doc="${d.id}"><img alt="" src="${d.thumb}" loading="lazy"><span class="tt">${esc(t(d.he, d.en))}</span><span class="mm">${esc(d.date)} · ${esc(statusLabel(d.status))}${d.story === 'archive' ? ' · ' + t('ארכיון', 'archive') : ''}</span></button></li>`).join('')}</ul></section>`; }).join('') || `<p class="u4-i-none">${t('אין מסמכים שמתאימים לסינון.', 'No documents match the filter.')}</p>`;
    $$('[data-doc]', host).forEach((b) => b.addEventListener('click', () => { closeIndex(true); openDoc(b.dataset.doc, $('#u4-idx-btn')); }));
  }
  const dkey = (s) => { const m = /(\d+)\.(\d+)\.(\d+)/.exec(s || ''); return m ? +m[3] * 400 + +m[2] * 32 + +m[1] : 0; };
  function closeIndex(noFocus) { const dlg = $('#u4-idx'); if (!dlg.open) return false; dlg.close(); if (!noFocus && dlg._trig && document.contains(dlg._trig)) try { dlg._trig.focus(); } catch (e) { } return true; }

  // ---------------------------------------------------------------- סרגל עליון
  const ICO = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7M6 10v10h12V10"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    idx: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>'
  };
  function buildTop() {
    const top = $('#u3-top'); if (!top) return;
    const box = document.createElement('div'); box.id = 'u4-topbox'; box.className = 'ui2-noi18n';
    box.innerHTML = `<button type="button" class="u4-tb" id="u4-home-btn"></button><div id="u4-sw" role="group"><button type="button" data-m="story"></button><button type="button" data-m="explore"></button></div>
      <button type="button" class="u4-tb" id="u4-chap-btn" aria-haspopup="true" aria-expanded="false" aria-controls="u4-chap"></button>
      <button type="button" class="u4-tb" id="u4-idx-btn" aria-haspopup="dialog"></button>`;
    top.insertBefore(box, $('.u3-menus', top));
    $('#u4-home-btn').addEventListener('click', showEntry);
    $$('#u4-sw button').forEach((b) => b.addEventListener('click', () => { setMode(b.dataset.m); if (b.dataset.m === 'story' && S.si < 0) goStep(0, false); }));
    $('#u4-chap-btn').addEventListener('click', (e) => openChapters(e.currentTarget));
    const nav = document.createElement('div'); nav.id = 'u4-nav'; nav.className = 'ui2-noi18n';
    nav.innerHTML = `<button type="button" data-d="-1"><span aria-hidden="true">&#8250;</span><b data-he="הקודם" data-en="Back"></b></button><span id="u4-nav-n"></span><button type="button" data-d="1" class="nx"><b data-he="הבא" data-en="Next"></b><span aria-hidden="true">&#8249;</span></button>`;
    document.body.appendChild(nav); mkText(nav);
    nav.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => goStep(clamp(curStep() + Number(b.dataset.d), 0, STEPS.length - 1), true)));
    $('#u4-idx-btn').addEventListener('click', (e) => openIndex(e.currentTarget));
    const chap = document.createElement('div'); chap.id = 'u4-chap'; chap.hidden = true; chap.setAttribute('role', 'dialog'); chap.className = 'ui2-noi18n'; document.body.appendChild(chap);
    retextTop();
  }
  function retextTop() {
    const sw = $('#u4-sw'); if (!sw) return; sw.setAttribute('aria-label', t('מצב שימוש', 'Mode'));
    const [a, b] = $$('#u4-sw button'); a.innerHTML = ICO.book + `<span>${t('הסיפור', 'The story')}</span>`; b.innerHTML = ICO.map + `<span>${t('שכבות מידע', 'Data layers')}</span>`;
    const lab = (id, ic, he, en) => { const x = $(id); x.innerHTML = ic + `<span class="u4-tl2">${t(he, en)}</span>`; x.setAttribute('aria-label', t(he, en)); x.title = t(he, en); };
    lab('#u4-home-btn', ICO.home, 'כניסה', 'Entry'); lab('#u4-chap-btn', ICO.list, 'פרקים', 'Chapters'); lab('#u4-idx-btn', ICO.idx, 'אינדקס הפרויקט', 'Project index');
    syncSwitch();
  }
  function buildCol() {
    const col = document.createElement('aside'); col.id = 'u4-col'; col.className = 'ui2-noi18n'; col.tabIndex = 0;
    col.innerHTML = `<div id="u4-prog"><div class="u4-prog-r"><span id="u4-prog-l"></span><span id="u4-prog-dots"></span></div><div class="u4-prog-b"><i></i></div></div><div id="u4-steps"></div>`;
    document.body.appendChild(col);
    col.addEventListener('scroll', onScroll, { passive: true });
    // 29.12: גלילה בכל מקום במסך מקדמת את הסיפור, לא רק בעמודה
    const fwdOk = (el) => S.mode === 'story' && !(el && el.closest && el.closest('#u4-col, dialog, #u4-chap, #u4-idx, #u4-view, .u4-exp-lg, input, textarea, select'));
    window.addEventListener('wheel', (e) => { if (S.mode === 'story' && e.deltaY < -1 && col.scrollTop <= 0 && !(e.target && e.target.closest && e.target.closest('dialog, #u4-chap, #u4-idx, #u4-view, .u4-exp-lg, #u3-side, #menu'))) { e.preventDefault(); gateBack(); return; }
      if (!fwdOk(e.target)) return; e.preventDefault(); col.scrollBy({ top: e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY, behavior: 'auto' }); }, { passive: false });
    let ty = null;
    window.addEventListener('touchstart', (e) => { ty = fwdOk(e.target) && e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    let tb = null; window.addEventListener('touchstart', (e) => { tb = S.mode === 'story' && col.scrollTop <= 0 && e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    window.addEventListener('touchmove', (e) => { if (tb != null && e.touches[0].clientY - tb > 70) { tb = null; ty = null; gateBack(); return; } if (ty == null || e.touches.length !== 1) return; const y = e.touches[0].clientY; col.scrollBy({ top: (ty - y) * 1.2, behavior: 'auto' }); ty = y; }, { passive: true });
    window.addEventListener('touchend', () => { ty = null; }, { passive: true });
    renderDots(); renderSteps();
    col.addEventListener('keydown', (e) => {
      if (e.target !== col) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); goStep(curStep() + 1, true); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); if (curStep() === 0 && col.scrollTop <= 2) gateBack(); else goStep(curStep() - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); goStep(0, true); } else if (e.key === 'End') { e.preventDefault(); goStep(STEPS.length - 1, true); }
    });
    // גלגלת מעל המפה מקדמת את הסיפור (זום בכפתורים)
    map.getCanvasContainer().addEventListener('wheel', (e) => { if (S.mode !== 'story') return; e.preventDefault(); col.scrollBy({ top: e.deltaY, behavior: 'auto' }); }, { passive: false });
  }
  function renderDots() {
    const d = $('#u4-prog-dots'); if (!d) return;
    d.innerHTML = SC.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(s.n + ' · ' + t(s.he, s.en))}" title="${esc(s.n + ' · ' + t(s.he, s.en))}"></button>`).join('');
    $$('button', d).forEach((b) => b.addEventListener('click', () => goChapter(+b.dataset.i, true)));
  }
  function retextCol() { const col = $('#u4-col'); if (col) col.setAttribute('aria-label', t('הסיפור. גללו או השתמשו בחצים', 'The story. Scroll or use the arrow keys')); }
  function relang() { const safe = (f) => { try { f(); } catch (e) { console.error(e); } }; safe(() => mkText($('#u4-nav'))); safe(retextTop); safe(() => { const e = $("#u4-exp"); if (e) mkText(e); }); safe(() => Object.values(MK).forEach((m) => mkText(m.getElement()))); if (S.mode === 'story') safe(() => enter(false)); safe(retextCol); safe(renderDots); safe(renderSteps); safe(syncProg); safe(renderEntry); safe(renderExploreBar); safe(() => { const b = $('#u4-secbtn'); if (b) mkText(b); if (CUT.res && $('#u4-secp') && !$('#u4-secp').hidden) secRender(); }); if ($('#u4-idx').open) openIndex(); if ($('#u4-view').open && V.id) openDoc(V.id, V.trig); }

  function wireKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.body.classList.contains('gl-print-open')) return;
      if (closeDoc() || closeIndex() || closeChapters()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    ['u4-view', 'u4-idx'].forEach((id) => $('#' + id).addEventListener('cancel', (e) => { e.preventDefault(); id === 'u4-view' ? closeDoc() : closeIndex(); }));
  }

  // ---------------------------------------------------------------- אתחול
  // ---------------------------------------------------------------- כלי חתך A–B (29.12, בהשראת אטלס גרנדה)
  const CUT = { on: false, pts: [], dem: null, ve: 2, mk: [], res: null };
  async function secDem() {
    if (CUT.dem) return CUT.dem; const Z = D.cut && D.cut.dem; if (!Z) return null;
    const bin = Uint8Array.from(atob(Z.z), (c) => c.charCodeAt(0));
    let buf;
    try { buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch (e) { return null; }
    CUT.dem = Object.assign({}, Z, { a: new Int16Array(buf) }); return CUT.dem;
  }
  function demAt(Z, lon, lat) {
    const c = (lon - Z.lon0) / Z.dx, r = (Z.lat1 - lat) / Z.dy;
    if (c < 0 || r < 0 || c > Z.w - 1 || r > Z.h - 1) return null;
    const c0 = Math.min(Z.w - 2, Math.floor(c)), r0 = Math.min(Z.h - 2, Math.floor(r)), fc = c - c0, fr = r - r0, a = Z.a, w = Z.w;
    return (a[r0 * w + c0] * (1 - fc) * (1 - fr) + a[r0 * w + c0 + 1] * fc * (1 - fr) + a[(r0 + 1) * w + c0] * (1 - fc) * fr + a[(r0 + 1) * w + c0 + 1] * fc * fr) / 10;
  }
  function inRing(p, R) { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { if ((R[i][1] > p[1]) !== (R[j][1] > p[1]) && p[0] < (R[j][0] - R[i][0]) * (p[1] - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; } return c; }
  async function secCompute(A, B) {
    const Z = await secDem(); const k = Math.cos(A[1] * Math.PI / 180) * 111320, kl = 110540;
    const P = (q) => [(q[0] - A[0]) * k, (q[1] - A[1]) * kl];
    const b = P(B), L = Math.hypot(b[0], b[1]); if (L < 10) return null;
    const ux = b[0] / L, uy = b[1] / L, nx = -uy, ny = ux; // left normal
    const step = Math.max(1, L / 700), n = Math.ceil(L / step) + 1;
    const g = [], sea = [];
    for (let i = 0; i < n; i++) { const d = Math.min(L, i * step); const lon = A[0] + (ux * d) / k, lat = A[1] + (uy * d) / kl;
      let e = Z ? demAt(Z, lon, lat) : null; const w = (D.cut.sea || []).some((R) => inRing([lon, lat], R)); if (w) e = Math.min(e == null ? 0 : e, 0); g.push([d, e == null ? 0 : Math.max(e, w ? -1 : 0)]); sea.push(w); }
    const gAt = (d) => { const i = Math.max(0, Math.min(n - 1, Math.round(d / step))); return g[i][1]; };
    const cut = [], back = [];
    const bx0 = Math.min(0, b[0]) - 80, bx1 = Math.max(0, b[0]) + 80, by0 = Math.min(0, b[1]) - 80, by1 = Math.max(0, b[1]) + 80;
    (D.cut.bld || []).forEach(([H, est, use, ring]) => {
      const R = ring.map(P); if (R.every((q) => q[0] < bx0 || q[0] > bx1 || q[1] < by0 || q[1] > by1)) return;
      const ts = [];
      for (let i = 1; i < R.length; i++) { const c = R[i - 1], dd = R[i]; const sx = dd[0] - c[0], sy = dd[1] - c[1]; const den = b[0] * sy - b[1] * sx; if (Math.abs(den) < 1e-9) continue;
        const tt = (c[0] * sy - c[1] * sx) / den, u = (c[0] * b[1] - c[1] * b[0]) / den; if (tt >= 0 && tt <= 1 && u >= 0 && u <= 1) ts.push(tt * L); }
      ts.sort((x, y) => x - y);
      const startIn = inRing([0, 0], R), endIn = inRing(b, R); if (startIn) ts.unshift(0); if (endIn) ts.push(L);
      if (ts.length >= 2) { for (let i = 0; i + 1 < ts.length; i += 2) if (ts[i + 1] - ts[i] > 0.3) cut.push({ d0: ts[i], d1: ts[i + 1], H, est, use }); return; }
      const ds = R.map((q) => q[0] * ux + q[1] * uy), off = R.map((q) => q[0] * nx + q[1] * ny);
      const mo = Math.min(...off); if (mo <= 0 || mo > 60) return;
      const d0 = Math.max(0, Math.min(...ds)), d1 = Math.min(L, Math.max(...ds)); if (d1 - d0 < 0.5) return;
      back.push({ d0, d1, H, est, use, off: mo });
    });
    cut.forEach((c) => { c.g = gAt((c.d0 + c.d1) / 2); }); back.forEach((c) => { c.g = gAt((c.d0 + c.d1) / 2); });
    return { L, g, sea, cut, back, step };
  }
  function secSVG(r, W, Hh0) { let Hh = Hh0;
    const ve = CUT.ve, padL = 44, padR = 16, padT = 18, padB = 26;
    const maxH = Math.max(10, ...r.cut.map((c) => c.g + c.H), ...r.back.map((c) => c.g + c.H), ...r.g.map((q) => q[1]));
    const minE = Math.min(-6, ...r.g.map((q) => q[1]));
    let sx = (W - padL - padR) / r.L; let sy = sx * ve; const avail = Hh - padT - padB;
    if ((maxH - minE) * sy > avail) { sy = avail / (maxH - minE); }
    Hh = Math.max(150, Math.min(Hh, Math.round(padT + padB + (maxH - minE) * sy + 4)));
    const X = (d) => padL + d * sx, Y = (e) => padT + (maxH - e) * sy, base = Y(minE);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" role="img" aria-label="${esc(t('חתך A–B', 'Section A–B'))}">`;
    s += `<defs><pattern id="u4hx" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#E9E7E1"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9A9B98" stroke-width="1.2"/></pattern></defs>`;
    // background buildings
    r.back.sort((a, b) => b.off - a.off).forEach((c) => { const op = 0.35 + 0.45 * (1 - c.off / 60); s += `<rect x="${X(c.d0)}" y="${Y(c.g + c.H)}" width="${X(c.d1) - X(c.d0)}" height="${Y(c.g) - Y(c.g + c.H)}" fill="#D6D9DC" fill-opacity="${op.toFixed(2)}" stroke="#B9BDC1" stroke-width=".6"${c.est ? ' stroke-dasharray="3 2"' : ''}/>`; });
    // ground
    s += `<path d="M${X(0)} ${base} ${r.g.map(([d, e]) => `L${X(d).toFixed(1)} ${Y(e).toFixed(1)}`).join(' ')} L${X(r.L)} ${base} Z" fill="#D8C8AD"/>`;
    s += `<path d="${r.g.map(([d, e], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(e).toFixed(1)}`).join(' ')}" fill="none" stroke="#34383C" stroke-width="2.2"/>`;
    // water
    let wseg = null; const wr = [];
    r.g.forEach(([d], i) => { if (r.sea[i] && wseg == null) wseg = d; if ((!r.sea[i] || i === r.g.length - 1) && wseg != null) { wr.push([wseg, d]); wseg = null; } });
    wr.forEach(([a, bb]) => { s += `<rect x="${X(a)}" y="${Y(0)}" width="${Math.max(1, X(bb) - X(a))}" height="${Math.max(8, base - Y(0))}" fill="#BFD0E4"/><line x1="${X(a)}" x2="${X(bb)}" y1="${Y(0)}" y2="${Y(0)}" stroke="#4D80B4" stroke-width="2"/>`; });
    // cut buildings
    r.cut.forEach((c) => { const her = c.use === 'heritage' || c.use === 'religious'; s += `<rect x="${X(c.d0)}" y="${Y(c.g + c.H)}" width="${Math.max(1, X(c.d1) - X(c.d0))}" height="${Y(c.g) - Y(c.g + c.H)}" fill="${c.est ? 'url(#u4hx)' : her ? '#A7452F' : '#34383C'}" stroke="${her ? '#A7452F' : '#34383C'}" stroke-width="1.2"${c.est ? ' stroke-dasharray="4 2"' : ''}/>`; });
    // axes
    const tick = r.L > 1500 ? 250 : r.L > 600 ? 100 : 50;
    for (let d = 0; d <= r.L + 0.1; d += tick) s += `<line x1="${X(d)}" x2="${X(d)}" y1="${base}" y2="${base + 5}" stroke="#34383C"/><text x="${X(d)}" y="${base + 17}" font-size="11" text-anchor="middle" fill="#34383C">${Math.round(d)}</text>`;
    [0, 10, 20, 30, 40, 50, 60, 80, 100].filter((e) => e <= maxH).forEach((e) => { s += `<line x1="${padL - 5}" x2="${padL}" y1="${Y(e)}" y2="${Y(e)}" stroke="#34383C"/><text x="${padL - 8}" y="${Y(e) + 4}" font-size="11" text-anchor="end" fill="#34383C">${e}</text>`; });
    s += `<text x="${X(0)}" y="${padT - 4}" font-size="15" font-weight="700" fill="#263F59" text-anchor="middle">A</text><text x="${X(r.L)}" y="${padT - 4}" font-size="15" font-weight="700" fill="#263F59" text-anchor="middle">B</text>`;
    return s + '</svg>';
  }
  function secPanel() {
    let p = $('#u4-secp'); if (p) return p;
    p = document.createElement('section'); p.id = 'u4-secp'; p.className = 'ui2-noi18n'; p.hidden = true; p.setAttribute('aria-label', t('חתך', 'Section'));
    document.body.appendChild(p); return p;
  }
  function secRender() {
    const p = secPanel(), r = CUT.res; if (!r) return; p.hidden = false;
    const W = Math.max(320, p.clientWidth - 24), Hh = Math.max(170, Math.min(300, Math.round(innerHeight * 0.3)));
    const nc = r.cut.length, ne = r.cut.filter((c) => c.est).length, mx = r.cut.length ? Math.max(...r.cut.map((c) => c.H)) : 0;
    p.innerHTML = `<header><b>${t('חתך A–B', 'Section A–B')}</b><span>${t('אורך', 'Length')} ${Math.round(r.L).toLocaleString('en-US')} ${t('מ׳', 'm')} · ${t('בניינים בחתך', 'Buildings cut')} ${nc}${mx ? ` · ${t('הגבוה', 'tallest')} ${Math.round(mx)} ${t('מ׳', 'm')}` : ''}</span>
      <div class="sp-ve" role="group" aria-label="${t('הגבהה', 'Vertical exaggeration')}">${[1, 2, 4].map((v) => `<button type="button" data-ve="${v}" aria-pressed="${CUT.ve === v}">×${v}</button>`).join('')}</div>
      <button type="button" class="sp-new">${t('חתך חדש', 'New section')}</button><button type="button" class="sp-x" aria-label="${t('סגירה', 'Close')}">×</button></header>
      <div class="sp-fig">${secSVG(r, W, Hh)}</div>
      <p class="sp-lg"><i class="c"></i>${t('בניין בחתך', 'Cut building')} <i class="h"></i>${t('מורשת', 'Heritage')} <i class="e"></i>${t('גובה משוער (6 קומות)', 'Estimated height (6 storeys)')}${ne ? ` (${ne} ${t('בחתך', 'cut')})` : ''} <i class="b"></i>${t('מאחורי החתך, עד 60 מ׳', 'Behind the cut, up to 60 m')} <i class="s"></i>${t('ים', 'Sea')}</p>
      <p class="sp-src">${t('קרקע: Copernicus GLO-30 (מודל פני שטח), הוחלק להסרת הבניינים. בקירוב: במרכז הצפוף הקרקע עלולה לצאת גבוהה בכמה מטרים. בניינים: תוכנית הבסיס ו־OSM, בתחום מיפוי הבסיס בלבד. הגבהה ×' + CUT.ve + ' לקריאות.', 'Ground: Copernicus GLO-30 (surface model), smoothed to remove buildings. Approximate: in the dense centre the ground may read a few metres high. Buildings: base plan and OSM, within the base-map extent only. Vertical ×' + CUT.ve + ' for legibility.')}</p>`;
    p.hidden = false; document.body.classList.add('u4-secon');
    $$('[data-ve]', p).forEach((b) => b.addEventListener('click', () => { CUT.ve = +b.dataset.ve; secRender(); }));
    $('.sp-new', p).addEventListener('click', () => secStart());
    $('.sp-x', p).addEventListener('click', () => secClose());
  }
  function secLine(pts) {
    const src = map.getSource('u4-secd'); const gj = { type: 'FeatureCollection', features: pts.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts } }] : [] };
    if (src) src.setData(gj); else { map.addSource('u4-secd', { type: 'geojson', data: gj }); map.addLayer({ id: 'u4-secd-c', type: 'line', source: 'u4-secd', paint: { 'line-color': '#F7F5F0', 'line-width': 7 } }); map.addLayer({ id: 'u4-secd', type: 'line', source: 'u4-secd', paint: { 'line-color': '#A7452F', 'line-width': 3, 'line-dasharray': [2, 1] } }); }
    CUT.mk.forEach((m) => m.remove()); CUT.mk = pts.map((q, i) => { const el = document.createElement('div'); el.className = 'u4-cutmk'; el.textContent = i ? 'B' : 'A'; return new maplibregl.Marker({ element: el }).setLngLat(q).addTo(map); });
  }
  function secStart() {
    CUT.on = true; CUT.pts = []; secLine([]); document.body.classList.add('u4-secdraw'); const p = secPanel(); p.hidden = true; document.body.classList.remove('u4-secon');
    const b = $('#u4-secbtn'); if (b) b.setAttribute('aria-pressed', 'true');
    toast(t('לחצו על המפה בנקודה A, ואז בנקודה B', 'Click the map at point A, then at point B'));
  }
  function secClose() { CUT.on = false; CUT.pts = []; CUT.res = null; secLine([]); const p = $('#u4-secp'); if (p) p.hidden = true; document.body.classList.remove('u4-secon', 'u4-secdraw'); const b = $('#u4-secbtn'); if (b) b.setAttribute('aria-pressed', 'false'); }
  function secInit() {
    if ($('#u4-secbtn') || !D.cut) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'u4-secbtn'; b.className = 'ui2-noi18n'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<span aria-hidden="true">A–B</span><b data-he="חתך" data-en="Section"></b>`; document.body.appendChild(b); mkText(b);
    b.addEventListener('click', () => (CUT.on || CUT.res ? secClose() : secStart()));
    const onPick = async (ll) => {
      CUT.pts.push([ll.lng, ll.lat]); secLine(CUT.pts);
      if (CUT.pts.length === 2) { CUT.on = false; document.body.classList.remove('u4-secdraw'); CUT.res = await secCompute(CUT.pts[0], CUT.pts[1]); if (CUT.res) secRender(); else { toast(t('החתך קצר מדי', 'The section is too short')); secClose(); } }
    };
    CUT.pick = onPick;
    // בזמן סימון החתך הלחיצה לא מגיעה לשכבות האחרות (חלונות מידע)
    map.getContainer().addEventListener('click', (e) => {
      if (!CUT.on || !e.target.closest('.maplibregl-canvas-container')) return;
      e.stopPropagation(); e.preventDefault();
      const r = map.getCanvas().getBoundingClientRect(); onPick(map.unproject([e.clientX - r.left, e.clientY - r.top]));
    }, true);
    addEventListener('resize', () => { if (CUT.res && !$('#u4-secp').hidden) secRender(); });
  }
  function init() {
    map = window.thessalonikiMap; U3 = window.U3;
    D.docs.forEach((d) => { if (d.n8) return; const r = CHDOC.find((x) => x[0].test(d.id)); d.ch = r ? r[1] : (CHMAP[d.ch] || d.ch); });
    const xb = document.createElement('div'); xb.id = 'u4-xbar'; xb.className = 'ui2-noi18n'; xb.setAttribute('role', 'group'); document.body.appendChild(xb);
    ['u4-view', 'u4-idx'].forEach((id) => { const d = document.createElement('dialog'); d.id = id; d.className = 'u4-dlg ui2-noi18n'; d.setAttribute('aria-labelledby', id === 'u4-view' ? 'u4-v-t' : 'u4-i-t'); document.body.appendChild(d); });
    buildTop(); ensureLayers(); buildMarkers(); buildCol(); retextCol(); buildEntry(); wireKeys(); try { secInit(); } catch (e) { console.error('sec', e); } try { if (window.heritage3d && !window.heritage3d.state.on) window.heritage3d.toggle(true); } catch (e) { console.error('hm', e); }
    new MutationObserver(() => relang()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('beforeunload', saveExplore); map.on('moveend', () => { if (S.mode === 'explore') { clearTimeout(init.k); init.k = setTimeout(saveExplore, 600); } });
    addEventListener('resize', () => { if (S.mode === 'story') onScroll(); });
    const h = decodeURIComponent(location.hash || '');
    const mDoc = /#doc=([\w-]+)/.exec(h), mSc = /#(?:scene|chapter)=(c\d\d)/.exec(h), mEx = /#explore/.test(h), mView = /#view=/.test(h);
    document.body.classList.add('u4-ready');
    if (mEx || mView) { S.mode = 'entry'; setMode('explore', true); if (!mView) U3.openingView(false); return; }
    if (mDoc && docById(mDoc[1])) { const d = docById(mDoc[1]); const i = SC.findIndex((s) => s.id === d.ch); S.mode = 'entry'; setMode('story'); goChapter(i >= 0 ? i : 0, false); openDoc(d.id); return; }
    if (mSc) { const i = SC.findIndex((s) => s.id === mSc[1]); S.mode = 'entry'; setMode('story'); goChapter(i >= 0 ? i : 0, false); return; }
    S.mode = 'none'; showEntry();
  }
  window.U4 = { goFrac, goCut, ax: AX, showEntry, story: () => setMode('story'), enterExplore: () => setMode('explore'), goStep, goChapter, next: () => goStep(curStep() + 1, true), previous: () => goStep(curStep() - 1, true), state: () => ({ mode: S.mode, step: curStep(), steps: STEPS.length, scene: SC[S.si] && SC[S.si].id, beat: S.bi, over: S.over }), SC, STEPS, openDoc, openIndex, destroy: () => { clearStory(); hideUI3Layers(false); ['u4-col', 'u4-xbar', 'u4-chap', 'u4-topbox', 'u4-entry'].forEach((id) => { const x = document.getElementById(id); if (x) x.remove(); }); document.body.classList.remove('u4-story', 'u4-explore', 'u4-entry'); } };
  const wait = setInterval(() => {
    if (window.U3 && window.thessalonikiMap && document.body.classList.contains('u3-ready')) { clearInterval(wait); try { init(); } catch (e) { console.error('U4 init', e); document.body.classList.remove('u4-story', 'u4-entry'); document.body.classList.add('u4-explore', 'u4-ready'); } }
  }, 120);
  setTimeout(() => { if (!document.body.classList.contains('u4-ready')) { console.warn('U4 fallback'); document.body.classList.add('u4-ready'); } }, 60000);
})();
