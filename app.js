/* المدرجات — Arabic live scores PWA
   Data: ESPN public scoreboard API (no key). No betting content. */
'use strict';

var TTL = 45000;          // fresh cache window
var REFRESH_MS = 60000;   // auto refresh floor

/* ------------------------------------------------------------------ config */
var ESPN = 'https://site.api.espn.com/apis/site/v2/sports/';

var ICO = {
  football:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6l3.3 2.4-1.3 3.9H10L8.7 10z"/><path d="M12 3.4v4.2M5.1 9.6l4.3 1.3M18.9 9.6l-4.3 1.3M8.6 19.4l1.4-4M15.4 19.4l-1.4-4"/>',
  basketball:'<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4v17.2"/><path d="M5.9 5.9c3.4 2.3 3.4 9.9 0 12.2M18.1 5.9c-3.4 2.3-3.4 9.9 0 12.2"/>',
  tennis:'<circle cx="12" cy="12" r="8.6"/><path d="M5.4 5.6c4.4 2.1 4.4 10.7 0 12.8M18.6 5.6c-4.4 2.1-4.4 10.7 0 12.8"/>',
  nfl:'<ellipse cx="12" cy="12" rx="9" ry="5.8" transform="rotate(-22 12 12)"/><path d="M9.4 10.6l5.2 2.8M10.6 11.6l.9.5M11.8 12.2l.9.5"/>',
  hockey:'<path d="M5.6 4.2l6.6 11.4h5.8"/><ellipse cx="5.4" cy="18.4" rx="3" ry="1.7"/>',
  baseball:'<circle cx="12" cy="12" r="8.6"/><path d="M6.6 6.3a9 9 0 0 1 0 11.4M17.4 6.3a9 9 0 0 0 0 11.4"/>'
};
function svgIcon(id){
  return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICO[id] || '') + '</svg>';
}

var SPORTS = {
  football:   { label:'كرة القدم',        src:[{p:'soccer/all'}] },
  basketball: { label:'كرة السلة',        src:[{p:'basketball/nba'},{p:'basketball/mens-college-basketball'}] },
  tennis:     { label:'التنس',            src:[{p:'tennis/atp'},{p:'tennis/wta'}] },
  nfl:        { label:'أمريكان فوتبول',   src:[{p:'football/nfl'}] },
  hockey:     { label:'هوكي الجليد',      src:[{p:'hockey/nhl'}] },
  baseball:   { label:'البيسبول',         src:[{p:'baseball/mlb'}] }
};
var SPORT_ORDER = ['football','basketball','tennis','nfl','hockey','baseball'];

var COMP_AR = {
  'English Premier League':'الدوري الإنجليزي الممتاز',
  'Premier League':'الدوري الإنجليزي الممتاز',
  'LALIGA':'الدوري الإسباني',
  'Spanish LALIGA':'الدوري الإسباني',
  'Serie A':'الدوري الإيطالي',
  'Bundesliga':'الدوري الألماني',
  'Ligue 1':'الدوري الفرنسي',
  'Première Ligue':'الدوري الفرنسي',
  'UEFA Champions League':'دوري أبطال أوروبا',
  'UEFA Europa League':'الدوري الأوروبي',
  'UEFA Conference League':'دوري المؤتمر الأوروبي',
  'CAF Champions League':'دوري أبطال أفريقيا',
  'CAF Confederation Cup':'كأس الكونفدرالية الأفريقية',
  'Saudi Pro League':'الدوري السعودي للمحترفين',
  'Turkish Super Lig':'الدوري التركي',
  'Eredivisie':'الدوري الهولندي',
  'Liga Portugal':'الدوري البرتغالي',
  'Belgian Pro League':'الدوري البلجيكي',
  'Liga BBVA MX':'الدوري المكسيكي',
  'Liga MX':'الدوري المكسيكي',
  'MLS':'الدوري الأمريكي',
  'EFL Championship':'دوري البطولة الإنجليزي',
  'EFL League One':'دوري الدرجة الأولى الإنجليزي',
  'EFL League Two':'دوري الدرجة الثانية الإنجليزي',
  'Coupe de France':'كأس فرنسا',
  'Copa del Rey':'كأس ملك إسبانيا',
  'Carabao Cup':'كأس الرابطة الإنجليزية',
  'FA Cup':'كأس إنجلترا',
  '2. Bundesliga':'دوري الدرجة الثانية الألماني',
  'Italian Serie B':'دوري الدرجة الثانية الإيطالي',
  'LALIGA 2':'دوري الدرجة الثانية الإسباني',
  'National Basketball Association':'الدوري الأمريكي للمحترفين',
  'Men\'s College Basketball':'الدوري الجامعي الأمريكي',
  'Women\'s College Basketball':'الدوري الجامعي الأمريكي (سيدات)',
  'NCAA':'الدوري الجامعي الأمريكي',
  'NCAA Men\'s Basketball':'الدوري الجامعي الأمريكي',
  'NCAA Women\'s Basketball':'الدوري الجامعي الأمريكي (سيدات)',
  'NBA':'الدوري الأمريكي للمحترفين',
  'Euroleague':'الدوري الأوروبي لكرة السلة',
  'National Football League':'الدوري الأمريكي لكرة القدم الأمريكية',
  'National Hockey League':'دوري الهوكي الوطني',
  'Major League Baseball':'دوري البيسبول الأمريكي',
  'Next Gen ATP Finals':'نهائيات الجيل القادم',
  'ATP':'رابطة محترفي التنس',
  'WTA':'رابطة محترفات التنس',
  'Club Friendly':'مباراة ودية',
  'Men\'s Singles':'فردي رجال',
  'Women\'s Singles':'فردي سيدات'
};

var GROUPING_AR = {
  'mens-singles':'فردي رجال','womens-singles':'فردي سيدات',
  'mens-doubles':'زوجي رجال','womens-doubles':'زوجي سيدات',
  'mixed-doubles':'زوجي مختلط'
};

var REST_AR = [
  [/^Round of (\d+)$/i, function(m){ return 'دور الـ' + m[1]; }],
  [/^(\d+)(?:st|nd|rd|th) Round$/i, function(m){ return 'الدور ' + m[1]; }],
  [/^Quarterfinals?$/i, function(){ return 'ربع النهائي'; }],
  [/^Semifinals?$/i, function(){ return 'نصف النهائي'; }],
  [/^Finals?$/i, function(){ return 'النهائي'; }],
  [/^League Phase$/i, function(){ return 'دور الدوري'; }],
  [/^Group ([A-Z])$/i, function(m){ return 'المجموعة ' + m[1]; }],
  [/^Second Round$/i, function(){ return 'الدور الثاني'; }],
  [/^Third Round$/i, function(){ return 'الدور الثالث'; }],
  [/^Playoffs?$/i, function(){ return 'الملحق'; }],
  [/^Regular Season$/i, function(){ return 'الدوري المنتظم'; }]
];

/* leagues a football fan looks for first; everything else keeps its time order */
var COMP_PRIORITY = [
  'دوري أبطال أوروبا','الدوري الإنجليزي الممتاز','الدوري الإسباني','الدوري الإيطالي',
  'الدوري الألماني','الدوري الفرنسي','الدوري الأوروبي','دوري أبطال أفريقيا',
  'كأس الكونفدرالية الأفريقية','الدوري السعودي للمحترفين','الدوري التركي','الدوري الهولندي',
  'الدوري البرتغالي','الدوري البلجيكي','الدوري الأمريكي','الدوري المكسيكي'
];
function compRank(name){
  var base = String(name).split(' — ')[0];
  if (base.indexOf('مباراة ودية') === 0) return 900;
  var i = COMP_PRIORITY.indexOf(base);
  return i >= 0 ? i : 500;
}
function pluralAr(n, one, two, few, many){
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return few;
  return many;
}

var STAT_AR = {
  /* soccer */
  possessionPct:'الاستحواذ (%)', totalShots:'التسديدات', shotsOnTarget:'تسديدات على المرمى',
  saves:'تصديات', wonCorners:'ركنيات', foulsCommitted:'أخطاء', yellowCards:'بطاقات صفراء',
  redCards:'بطاقات حمراء', offsides:'تسلل', totalPasses:'تمريرات', accuratePasses:'تمريرات صحيحة',
  passPct:'دقة التمرير (%)', totalCrosses:'عرضيات', accurateCrosses:'عرضيات صحيحة',
  crossPct:'دقة العرضيات (%)', totalTackles:'تدخلات', effectiveTackles:'تدخلات ناجحة',
  interceptions:'اعتراضات', blockedShots:'تسديدات مصدودة', effectiveClearance:'تشتيت',
  totalClearance:'تشتيت الكرة', totalLongBalls:'كرات طويلة', accurateLongBalls:'كرات طويلة صحيحة',
  longballPct:'دقة الكرات الطويلة (%)', tacklePct:'دقة التدخلات (%)',
  penaltyKickGoals:'أهداف ركلات الجزاء', penaltyKickShots:'ركلات جزاء',
  goalDifference:'فارق الأهداف', totalGoals:'الأهداف المسجلة', goalsConceded:'الأهداف المستقبلة',
  goalAssists:'التمريرات الحاسمة', appearances:'المشاركات', cleanSheet:'شباك نظيفة',
  goals:'الأهداف', assistsTotal:'التمريرات الحاسمة', shots:'التسديدات',
  /* basketball */
  'fieldGoalsMade-fieldGoalsAttempted':'تسديد ميداني (ناجح/محاول)',
  fieldGoalPct:'نسبة التسديد الميداني (%)',
  'threePointFieldGoalsMade-threePointFieldGoalsAttempted':'ثلاثيات (ناجح/محاول)',
  threePointFieldGoalPct:'نسبة الثلاثيات (%)',
  'freeThrowsMade-freeThrowsAttempted':'رميات حرة (ناجح/محاول)',
  freeThrowPct:'نسبة الرميات الحرة (%)',
  totalRebounds:'المتابعات', offensiveRebounds:'متابعات هجومية', defensiveRebounds:'متابعات دفاعية',
  assists:'التمريرات الحاسمة', steals:'سرقات', blocks:'صدّات', turnovers:'فقدان الكرة',
  pointsInPaint:'نقاط المنطقة', fastBreakPoints:'نقاط الهجمات المرتدة', fouls:'أخطاء',
  largestLead:'أكبر فارق', leadChanges:'تبدّل التقدم', technicalFouls:'أخطاء فنية',
  /* nfl */
  firstDowns:'أول داون', firstDownsPassing:'أول داون تمرير', firstDownsRushing:'أول داون جري',
  thirdDownEff:'نجاح الثالث داون', fourthDownEff:'نجاح الرابع داون',
  totalOffensivePlays:'عدد الهجمات', totalYards:'مجموع الياردات', yardsPerPlay:'ياردات للهجمة',
  netPassingYards:'ياردات التمرير', completionAttempts:'تمريرات (ناجح/محاول)',
  rushingYards:'ياردات الجري', rushingAttempts:'محاولات الجري',
  redZoneAttempts:'محاولات المنطقة الحمراء', totalPenaltiesYards:'عقوبات (ياردات)',
  fumblesLost:'كرة ضائعة', sacksYardsLost:'ساكس (ياردات)', possessionTime:'الاستحواذ',
  /* hockey */
  shotsTotal:'التسديدات', powerPlayGoals:'أهداف القوة', powerPlayOpportunities:'فرص القوة',
  powerPlayPct:'نسبة القوة (%)', faceoffsWon:'مواجهات مكسوبة', faceoffPercent:'نسبة المواجهات (%)',
  hits:'اصطدامات', blockedShotsHockey:'تسديدات مصدودة', giveaways:'كرات ضائعة',
  takeaways:'كرات مسترجعة', penaltyMinutes:'دقائق العقوبة', shortHandedGoals:'أهداف نقص',
  /* baseball */
  hits:'ضربات', runs:'نقاط', errors:'أخطاء', homeRuns:'هوم رن', strikeOuts:'سترايك أوت',
  walks:'قواعد', earnedRunAverage:'معدل النقاط المكتسبة'
};

var PERIOD_AR = {
  football:['الشوط الأول','الشوط الثاني','إضافي 1','إضافي 2','ركلات'],
  basketball:['الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع','إضافي','إضافي 2'],
  nfl:['الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع','إضافي'],
  hockey:['الفترة الأولى','الفترة الثانية','الفترة الثالثة','إضافي','ركلات'],
  baseball:['1','2','3','4','5','6','7','8','9','إضافي'],
  tennis:['المجموعة 1','المجموعة 2','المجموعة 3','المجموعة 4','المجموعة 5']
};
var PERIOD_SHORT = {
  football:['ش1','ش2','إ1','إ2','ر'],
  basketball:['ر1','ر2','ر3','ر4','إ','إ2'],
  nfl:['ر1','ر2','ر3','ر4','إ'],
  hockey:['ف1','ف2','ف3','إ','ر'],
  baseball:['1','2','3','4','5','6','7','8','9'],
  tennis:['1','2','3','4','5']
};

/* curated stat order for the detail view */
var STAT_ORDER = {
  football:['possessionPct','totalShots','shotsOnTarget','saves','wonCorners','foulsCommitted','offsides','yellowCards','redCards','totalPasses','passPct','totalTackles','interceptions','blockedShots','totalCrosses','longballPct'],
  basketball:['fieldGoalsMade-fieldGoalsAttempted','fieldGoalPct','threePointFieldGoalsMade-threePointFieldGoalsAttempted','threePointFieldGoalPct','freeThrowsMade-freeThrowsAttempted','freeThrowPct','totalRebounds','assists','steals','blocks','turnovers','pointsInPaint','fastBreakPoints','fouls'],
  nfl:['firstDowns','totalYards','netPassingYards','rushingYards','thirdDownEff','turnovers','sacksYardsLost','totalPenaltiesYards','possessionTime'],
  hockey:['shotsTotal','powerPlayGoals','powerPlayOpportunities','faceoffPercent','hits','blockedShots','takeaways','giveaways','penaltyMinutes'],
  baseball:['hits','runs','errors','homeRuns','strikeOuts','walks']
};

/* ------------------------------------------------------------------ utils */
function esc(s){
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function pad2(n){ return n < 10 ? '0' + n : '' + n; }

/* Kickoff times are shown in the viewer's own timezone, so a phone in Morocco
   reads Casablanca time and a client abroad reads theirs. */
var TZF = new Intl.DateTimeFormat('en-GB', {
  year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hour12:false
});
function tzParts(d){
  var o = {};
  TZF.formatToParts(d).forEach(function(p){ if (p.type !== 'literal') o[p.type] = p.value; });
  return { y:+o.year, m:+o.month, d:+o.day, hh:+o.hour % 24, mm:+o.minute };
}
function localDayKey(iso){
  var p = tzParts(new Date(iso));
  return p.y + '-' + pad2(p.m) + '-' + pad2(p.d);
}
function fmtTime(iso){
  var p = tzParts(new Date(iso));
  return pad2(p.hh) + ':' + pad2(p.mm);
}
function dayFromKey(key){
  var a = key.split('-');
  return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2]));
}
function keyFromDate(dt){
  return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
}
function shiftKey(key, n){
  var dt = dayFromKey(key); dt.setUTCDate(dt.getUTCDate() + n); return keyFromDate(dt);
}
function bucketOf(key){ return key.replace(/-/g, ''); }
function todayKey(){ return localDayKey(new Date().toISOString()); }

function weekdayAr(key){
  return ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][dayFromKey(key).getUTCDay()];
}
function shortDate(key){
  var a = key.split('-');
  return a[2] + '/' + a[1];
}

/* ------------------------------------------------------------------ cache */
function cget(k, maxAge){
  try{
    var raw = localStorage.getItem('md:' + k);
    if (!raw) return null;
    var v = JSON.parse(raw);
    if (!v || !v.t || !v.d) return null;
    if (Date.now() - v.t > maxAge) return null;
    return v.d;
  }catch(e){ return null; }
}
function cset(k, d){
  try{ localStorage.setItem('md:' + k, JSON.stringify({ t: Date.now(), d: d })); }catch(e){ /* quota */ }
}

/* ------------------------------------------------------------------ fetch */
function jget(url, ms){
  var ctrl = new AbortController();
  var timer = setTimeout(function(){ ctrl.abort(); }, ms || 12000);
  return fetch(url, { signal: ctrl.signal, headers: { 'Accept':'application/json' }, cache:'default' })
    .then(function(r){
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function(j){ clearTimeout(timer); return j; },
          function(e){ clearTimeout(timer); throw e; });
}

async function getBucket(path, bucket, force){
  var k = path + '|' + bucket;
  if (!force){
    var fresh = cget(k, TTL);
    if (fresh) return { data: fresh, stale: false };
  }
  try{
    var raw = await jget(ESPN + path + '/scoreboard?dates=' + bucket + '&limit=200');
    var out = normalize(raw, path);
    cset(k, out);
    return { data: out, stale: false };
  }catch(e){
    var old = cget(k, 1e12);
    if (old) return { data: old, stale: true };
    throw e;
  }
}

/* ------------------------------------------------------------------ parse */
function compLabel(comp, ev, fallback){
  var raw = (comp && comp.altGameNote) ||
            (comp && comp.notes && comp.notes[0] && comp.notes[0].headline) ||
            (ev && ev.leagues && ev.leagues[0] && ev.leagues[0].name) ||
            fallback || '';
  return arComp(raw);
}
function arComp(raw){
  if (!raw) return '';
  var parts = String(raw).split(',');
  var base = parts[0].trim();
  var rest = parts.slice(1).join(',').trim();
  var out = COMP_AR[base] || base;
  if (rest){
    var arRest = null;
    for (var i = 0; i < REST_AR.length; i++){
      var m = rest.match(REST_AR[i][0]);
      if (m){ arRest = REST_AR[i][1](m); break; }
    }
    if (arRest) out += ' — ' + arRest;
  }
  return out;
}

function teamOf(c){
  var t = c.team || {};
  return {
    id: t.id || '',
    name: t.displayName || t.name || t.shortDisplayName || '',
    short: t.shortDisplayName || t.name || t.displayName || '',
    abbr: t.abbreviation || '',
    logo: t.logo || (t.logos && t.logos[0] && t.logos[0].href) || '',
    score: c.score != null && c.score !== '' ? String(c.score) : '',
    winner: !!c.winner
  };
}
function lsOf(c){
  var ls = c.linescores || [];
  return ls.map(function(l){
    if (l == null) return '';
    if (typeof l === 'number') return String(l);
    return l.displayValue != null ? String(l.displayValue) : (l.value != null ? String(l.value) : '');
  });
}

function normalize(data, path){
  var sportKey = path.split('/')[0];
  var events = (data && data.events) || [];
  var lgFallback = (data && data.leagues && data.leagues[0] && data.leagues[0].name) || '';
  var out = [];

  if (sportKey === 'tennis'){
    events.forEach(function(ev){
      var groupings = ev.groupings || [];
      groupings.forEach(function(g){
        var gLabel = GROUPING_AR[(g.grouping && g.grouping.slug) || ''] || '';
        (g.competitions || []).forEach(function(c){
          var st = c.status || {};
          var ty = st.type || {};
          var cs = c.competitors || [];
          if (cs.length < 2) return;
          var a = cs.filter(function(x){ return x.homeAway === 'home'; })[0] || cs[0];
          var b = cs.filter(function(x){ return x.homeAway === 'away'; })[0] || cs[1];
          function pl(x){
            var at = x.athlete || {};
            var ro = x.roster || {};
            var tm = x.team || {};
            var isDoubles = !!(ro.displayName && !at.displayName);
            var name = at.displayName || at.fullName || ro.displayName || tm.displayName || '';
            var short = at.shortName || ro.shortDisplayName || name;
            return {
              id: at.id || x.id || '',
              name: name,
              short: short,
              abbr: '',
              /* a doubles pair has two countries, so no single flag */
              logo: isDoubles ? '' : ((at.flag && at.flag.href) || ''),
              score: x.score != null ? String(x.score) : '',
              winner: !!x.winner
            };
          }
          var tour = arComp(ev.name || '');
          out.push({
            id: String(c.id), path: path, sport:'tennis', lg: path.split('/')[1],
            date: c.date || ev.date,
            state: ty.state || 'pre',
            stName: ty.name || '',
            statusDetail: ty.shortDetail || ty.detail || '',
            clock: '',
            period: st.period || 0,
            comp: gLabel ? (tour + ' — ' + gLabel) : tour,
            venue: (c.venue && c.venue.fullName) || '',
            home: pl(a), away: pl(b),
            hls: lsOf(a), als: lsOf(b)
          });
        });
      });
    });
    return out;
  }

  events.forEach(function(ev){
    var comp = ev.competitions && ev.competitions[0];
    if (!comp) return;
    var st = comp.status || ev.status || {};
    var ty = st.type || {};
    var cs = comp.competitors || [];
    if (cs.length < 2) return;
    var home = cs.filter(function(c){ return c.homeAway === 'home'; })[0] || cs[0];
    var away = cs.filter(function(c){ return c.homeAway === 'away'; })[0] || cs[1];
    out.push({
      id: String(ev.id), path: path, sport: sportKey, lg: path.split('/')[1],
      date: comp.date || ev.date,
      state: ty.state || 'pre',
      stName: ty.name || '',
      statusDetail: ty.shortDetail || ty.detail || '',
      clock: st.displayClock || '',
      period: st.period || 0,
      comp: compLabel(comp, ev, lgFallback),
      venue: (comp.venue && comp.venue.fullName) || '',
      home: teamOf(home), away: teamOf(away),
      hls: lsOf(home), als: lsOf(away),
      tv: ''
    });
  });
  return out;
}

/* ------------------------------------------------------------------ state */
var MATCHES = {};                 // path|id -> match
var S = {
  sport: 'football',
  day: 'today',                   // yesterday | today | tomorrow
  loading: false,
  error: false,
  lastLoad: 0,
  stale: false
};

/* ------------------------------------------------------------------ router */
function parseHash(){
  var h = (location.hash || '').replace(/^#\/?/, '');
  var seg = h.split('/').filter(Boolean);
  if (seg[0] === 'm' && seg.length >= 4){
    return { view:'match', sport: seg[1], path: decodeURIComponent(seg[2]), id: decodeURIComponent(seg[3]) };
  }
  if (seg[0] === 's') seg = seg.slice(1);
  var sport = seg[0] && SPORTS[seg[0]] ? seg[0] : 'football';
  var day = (seg[1] === 'yesterday' || seg[1] === 'tomorrow') ? seg[1] : 'today';
  return { view:'list', sport: sport, day: day };
}
function go(hash){ location.hash = hash; }

/* ------------------------------------------------------------------ shell */
function renderSportBar(active){
  var bar = document.getElementById('sportBar');
  bar.innerHTML = SPORT_ORDER.map(function(id){
    var s = SPORTS[id];
    return '<button class="chip" role="tab" data-sport="' + id + '" aria-selected="' +
      (id === active ? 'true' : 'false') + '">' + svgIcon(id) + '<span class="lb">' + esc(s.label) + '</span></button>';
  }).join('');
}
function renderDayBar(active){
  var t = todayKey();
  var defs = [
    { id:'yesterday', label:'أمس',     key: shiftKey(t, -1) },
    { id:'today',     label:'اليوم',   key: t },
    { id:'tomorrow',  label:'غداً',    key: shiftKey(t, 1) }
  ];
  document.getElementById('dayBar').innerHTML = defs.map(function(d){
    return '<button class="day" data-day="' + d.id + '" aria-selected="' +
      (d.id === active ? 'true' : 'false') + '">' + d.label +
      '<span class="d">' + weekdayAr(d.key) + ' ' + shortDate(d.key) + '</span></button>';
  }).join('');
}

/* ------------------------------------------------------------------ list */
var ST_AR = {
  STATUS_POSTPONED:'مؤجلة', STATUS_CANCELED:'ملغاة', STATUS_CANCELLED:'ملغاة',
  STATUS_SUSPENDED:'موقوفة', STATUS_DELAYED:'مؤخرة', STATUS_FORFEIT:'انسحاب',
  STATUS_ABANDONED:'متوقفة'
};
function notPlayed(m){ return !!ST_AR[m.stName]; }

function statusBits(m){
  var sport = m.sport;
  if (notPlayed(m)) return { live:false, ar:true, time: ST_AR[m.stName], sub:'' };
  if (m.state === 'in'){
    var pl = PERIOD_AR[sport] && PERIOD_AR[sport][(m.period || 1) - 1] || '';
    return { live:true, ar:false, time: m.clock || 'مباشر', sub: pl };
  }
  if (m.state === 'post'){
    var d = m.statusDetail || '';
    var sub = (d && d !== 'FT' && d !== 'Final' && d !== 'Full Time') ? d : '';
    return { live:false, ar:true, time:'انتهت', sub: sub };
  }
  return { live:false, ar:false, time: fmtTime(m.date), sub:'' };
}

function matchRow(m){
  var s = statusBits(m);
  var showScore = m.state !== 'pre' && !notPlayed(m);
  var homeWin = m.state === 'post' && m.home.winner;
  var awayWin = m.state === 'post' && m.away.winner;
  var nm = function(t){ return t.short || t.name || ''; };

  function team(t, win, other){
    var cls = 't' + (m.state === 'post' && other && other.winner ? ' lose' : '');
    var logo = t.logo
      ? '<img class="t-logo" src="' + esc(t.logo) + '" alt="" loading="lazy" width="18" height="18">'
      : '<span class="t-logo ph"></span>';
    var sc = showScore && t.score !== ''
      ? '<span class="t-sc">' + esc(t.score) + '</span>' : '';
    return '<div class="' + cls + '">' + logo +
      '<span class="t-name">' + esc(nm(t)) + '</span>' + sc + '</div>';
  }

  var sub = s.sub ? '<span class="m-sub' + (s.live ? ' live' : '') + '">' + esc(s.sub) + '</span>' : '';
  var timeHtml = s.ar ? esc(s.time) : '<span dir="ltr">' + esc(s.time) + '</span>';
  return '<div class="m" data-key="' + esc(m.path + '|' + m.id) + '">' +
    '<div class="m-side"><span class="m-time' + (s.live ? ' live' : '') + '">' + timeHtml + '</span>' + sub + '</div>' +
    '<div class="m-teams">' + team(m.home, homeWin, m.away) + team(m.away, awayWin, m.home) + '</div>' +
  '</div>';
}

function sortMatches(arr){
  var w = { in:0, pre:1, post:2 };
  return arr.sort(function(a, b){
    var d = w[a.state] - w[b.state];
    if (d) return d;
    if (a.state === 'post') return new Date(b.date) - new Date(a.date);
    return new Date(a.date) - new Date(b.date);
  });
}

function renderList(matches){
  var view = document.getElementById('view');
  if (!matches.length){
    view.innerHTML = '<div class="empty">' +
      '<svg class="big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3.2" y="4.8" width="17.6" height="15.4" rx="2.6"/>' +
      '<path d="M3.2 9.4h17.6M8 3v3.4M16 3v3.4"/>' +
      '<path d="M8.4 13.6h2.2M13.4 13.6h2.2M8.4 17h2.2M13.4 17h2.2"/></svg>' +
      'لا توجد مباريات في هذا اليوم' +
      '<span class="hint">جرّب «أمس» أو «غداً»</span></div>' +
      '<div class="foot">المصدر: ESPN</div>';
    return;
  }

  var groups = {}, order = [];
  matches.forEach(function(m){
    var k = m.comp || 'مباريات';
    if (!groups[k]){ groups[k] = []; order.push(k); }
    groups[k].push(m);
  });

  order.sort(function(a, b){
    var ga = groups[a], gb = groups[b];
    var la = ga.some(function(m){ return m.state === 'in'; }) ? 0 : 1;
    var lb = gb.some(function(m){ return m.state === 'in'; }) ? 0 : 1;
    if (la !== lb) return la - lb;
    var ra = compRank(a), rb = compRank(b);
    if (ra !== rb) return ra - rb;
    var da = Math.min.apply(null, ga.map(function(m){ return new Date(m.date).getTime(); }));
    var db = Math.min.apply(null, gb.map(function(m){ return new Date(m.date).getTime(); }));
    return da - db;
  });

  var html = order.map(function(k){
    var arr = sortMatches(groups[k]);
    var liveN = arr.filter(function(m){ return m.state === 'in'; }).length;
    return '<section class="sec">' +
      '<div class="sec-h"><span class="dot' + (liveN ? '' : ' off') + '"></span>' +
      '<span class="lg">' + esc(k) + '</span>' +
      '<span class="n">' + arr.length + '</span></div>' +
      '<div class="card">' + arr.map(matchRow).join('') + '</div>' +
    '</section>';
  }).join('');

  var live = matches.filter(function(m){ return m.state === 'in'; }).length;
  var head = live
    ? '<div class="livehead">' + pluralAr(live, 'مباراة واحدة مباشرة الآن', 'مباراتان مباشرتان الآن',
        live + ' مباريات مباشرة الآن', live + ' مباراة مباشرة الآن') + '</div>'
    : '';
  view.innerHTML = head + html + '<div class="foot">المصدر: ESPN · التوقيت المحلي لجهازك</div>';
}

function skeletons(n){
  var s = '';
  for (var i = 0; i < n; i++){
    s += '<div class="sk"><i style="width:38%"></i><i style="width:88%"></i><i style="width:72%"></i></div>';
  }
  return s;
}

/* ------------------------------------------------------------------ load */
async function loadList(force){
  var view = document.getElementById('view');
  var sport = SPORTS[S.sport];
  var key = S.day === 'today' ? todayKey() : (S.day === 'yesterday' ? shiftKey(todayKey(), -1) : shiftKey(todayKey(), 1));
  var buckets = [bucketOf(key), bucketOf(shiftKey(key, -1))];

  S.loading = true;
  if (!view.querySelector('.m')) view.innerHTML = skeletons(3);

  var jobs = [];
  sport.src.forEach(function(s){
    buckets.forEach(function(b){ jobs.push(getBucket(s.p, b, !!force)); });
  });

  var results, failed = 0;
  try{
    results = await Promise.all(jobs.map(function(p){
      return p.catch(function(){ failed++; return { data: [], stale:false }; });
    }));
  }catch(e){ failed = jobs.length; results = []; }

  S.loading = false;
  S.lastLoad = Date.now();

  if (failed === jobs.length){
    S.error = true;
    view.innerHTML = '<div class="err"><p>تعذّر تحميل النتائج. تحقّق من الاتصال ثم أعد المحاولة.</p>' +
      '<button class="btn primary" id="retry">إعادة المحاولة</button></div>';
    var b = document.getElementById('retry');
    if (b) b.onclick = function(){ loadList(true); };
    return;
  }

  var all = [];
  var seen = {};
  var stale = false;
  results.forEach(function(r){
    if (r.stale) stale = true;
    r.data.forEach(function(m){
      if (localDayKey(m.date) !== key) return;
      var k = m.path + '|' + m.id;
      if (seen[k]) return;
      seen[k] = 1;
      MATCHES[k] = m;
      all.push(m);
    });
  });

  S.stale = stale;
  renderList(all);
}

/* ------------------------------------------------------------------ detail */
function periodHeads(sport, n){
  var arr = PERIOD_SHORT[sport] || [];
  var out = [];
  for (var i = 0; i < n; i++) out.push(arr[i] || String(i + 1));
  return out;
}

function renderDetailHead(m){
  var s = statusBits(m);
  var logo = function(t){
    return t.logo
      ? '<img src="' + esc(t.logo) + '" alt="" width="46" height="46">'
      : '<span class="ph"></span>';
  };
  var mid;
  if (notPlayed(m)){
    mid = '<div class="vs">' + fmtTime(m.date) + '</div><div class="st">' + esc(ST_AR[m.stName]) + '</div>';
  }else if (m.state === 'pre'){
    mid = '<div class="vs">' + fmtTime(m.date) + '</div><div class="st">' + weekdayAr(localDayKey(m.date)) + '</div>';
  }else{
    mid = '<div class="sc"><span>' + esc(m.home.score || '0') + '</span>' +
      '<span class="sep">–</span><span>' + esc(m.away.score || '0') + '</span></div>' +
      '<div class="st' + (s.live ? ' live' : '') + '">' +
        (s.live ? '<span dir="ltr">' + esc(m.clock || '') + '</span>' : 'انتهت') + '</div>';
  }
  return '<div class="dhead">' +
    '<div class="comp">' + esc(m.comp || '') + '</div>' +
    '<div class="dscore">' +
      '<div class="dteam">' + logo(m.home) + '<span class="nm">' + esc(m.home.name) + '</span></div>' +
      '<div class="dmid">' + mid + '</div>' +
      '<div class="dteam">' + logo(m.away) + '<span class="nm">' + esc(m.away.name) + '</span></div>' +
    '</div>' +
    (m.venue ? '<div class="dmeta">' + esc(m.venue) + '</div>' : '') +
  '</div>';
}

function periodTable(m, hls, als, sport){
  var n = Math.max(hls.length, als.length);
  if (!n) return '';
  var heads = periodHeads(sport, n);
  var row = function(name, ls, total, win){
    var cells = '';
    for (var i = 0; i < n; i++) cells += '<td>' + esc(ls[i] != null ? ls[i] : '-') + '</td>';
    return '<tr><td class="tn">' + esc(name) + '</td>' + cells +
      '<td class="tot' + (win ? ' w' : '') + '">' + esc(total) + '</td></tr>';
  };
  return '<div class="panel"><div class="panel-h">النتيجة حسب الفترة</div>' +
    '<table class="periods"><thead><tr><th></th>' +
      heads.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join('') +
      '<th>المجموع</th></tr></thead><tbody>' +
      row(m.home.short || m.home.name, hls, m.home.score || sum(hls), m.home.winner) +
      row(m.away.short || m.away.name, als, m.away.score || sum(als), m.away.winner) +
    '</tbody></table></div>';
}
function sum(arr){
  var t = 0, ok = false;
  arr.forEach(function(v){ var n = parseFloat(v); if (!isNaN(n)){ t += n; ok = true; } });
  return ok ? String(t) : '-';
}

function statRows(sport, sumJson, m){
  var teams = (sumJson.boxscore && sumJson.boxscore.teams) || [];
  if (teams.length < 2) return '';
  var byId = {};
  teams.forEach(function(t){ byId[(t.team && t.team.id) || ''] = t; });
  var A = byId[m.home.id] || teams[0];
  var B = byId[m.away.id] || teams[1];

  function map(t){
    var o = {};
    (t.statistics || []).forEach(function(s){ o[s.name] = s.displayValue != null ? String(s.displayValue) : ''; });
    return o;
  }
  var a = map(A), b = map(B);
  var order = (STAT_ORDER[sport] || []).filter(function(n){ return a[n] != null || b[n] != null; });
  if (!order.length){
    order = Object.keys(a).filter(function(n){ return b[n] != null && STAT_AR[n]; }).slice(0, 12);
  }
  if (!order.length) return '';

  var rows = order.map(function(n){
    var va = a[n] != null ? a[n] : '-';
    var vb = b[n] != null ? b[n] : '-';
    var label = STAT_AR[n];
    var fa = parseFloat(va), fb = parseFloat(vb);
    var bar = '';
    if (!isNaN(fa) && !isNaN(fb) && (fa + fb) > 0 && va.indexOf('-') === -1 && vb.indexOf('-') === -1){
      var pa = Math.max(2, Math.round(fa / (fa + fb) * 100));
      bar = '<div class="bar"><i class="x" style="width:' + pa + '%"></i><i class="y" style="width:' + (100 - pa) + '%"></i></div>';
    }
    return '<div class="stat"><div class="stat-r">' +
      '<span class="a">' + esc(va) + '</span>' +
      '<span class="l">' + esc(label) + '</span>' +
      '<span class="b">' + esc(vb) + '</span>' +
    '</div>' + bar + '</div>';
  }).join('');

  var ab = function(t){ return t.abbr || (t.short || t.name || '').slice(0, 3); };
  var head = '<div class="stat-h"><span>' + esc(ab(m.home)) + '</span><span></span><span>' +
    esc(ab(m.away)) + '</span></div>';
  return '<div class="panel"><div class="panel-h">أرقام المباراة</div>' + head + rows + '</div>';
}

/* look for one match id across the days around today */
async function findMatch(path, id){
  var k = path + '|' + id;
  var t = todayKey();
  var buckets = [shiftKey(t, -2), shiftKey(t, -1), t, shiftKey(t, 1)].map(bucketOf);
  var res = await Promise.all(buckets.map(function(b){
    return getBucket(path, b, false).catch(function(){ return { data: [] }; });
  }));
  res.forEach(function(r){
    (r.data || []).forEach(function(m){ MATCHES[m.path + '|' + m.id] = m; });
  });
  return MATCHES[k] || null;
}

async function renderMatch(route){
  var view = document.getElementById('view');
  var k = route.path + '|' + route.id;
  var m = MATCHES[k];

  view.innerHTML = '<button class="back" id="back">→ رجوع</button>' + skeletons(2);
  var back = document.getElementById('back');
  if (back) back.onclick = function(){ history.length > 1 ? history.back() : go('#/s/' + route.sport + '/today'); };

  if (!m){
    // direct link or reload: search the sport around today for that match id
    try{ m = await findMatch(route.path, route.id); }catch(e){}
  }
  if (!m){
    view.innerHTML = '<button class="back" id="back">→ رجوع</button>' +
      '<div class="empty">لم يتم العثور على هذه المباراة</div>';
    document.getElementById('back').onclick = function(){ history.back(); };
    return;
  }

  var sport = m.sport;
  var html = '<button class="back" id="back">→ رجوع</button>' + renderDetailHead(m);

  if (sport === 'tennis'){
    html += periodTable(m, m.hls || [], m.als || [], 'tennis');
    view.innerHTML = html + '<div class="foot">المصدر: ESPN</div>';
    document.getElementById('back').onclick = function(){ history.back(); };
    return;
  }

  // scoreboard linescores first (fast), then summary for periods + stats
  if (m.hls && m.hls.length){
    html += periodTable(m, m.hls, m.als, sport);
  }
  view.innerHTML = html + '<div id="sumSlot"></div><div class="foot">المصدر: ESPN</div>';
  document.getElementById('back').onclick = function(){ history.back(); };

  try{
    var s = await jget(ESPN + m.path + '/summary?event=' + encodeURIComponent(m.id), 12000);
    var slot = document.getElementById('sumSlot');
    if (!slot) return;

    var extra = '';
    var hc = s.header && s.header.competitions && s.header.competitions[0];
    if (hc && hc.competitors && hc.competitors.length === 2){
      var pick = function(id){
        var c = hc.competitors.filter(function(x){ return x.team && x.team.id === id; })[0];
        return c || null;
      };
      var ch = pick(m.home.id), ca = pick(m.away.id);
      if (ch && ca){
        var hls = (ch.linescores || []).map(function(l){ return l.displayValue != null ? l.displayValue : l.value; });
        var als = (ca.linescores || []).map(function(l){ return l.displayValue != null ? l.displayValue : l.value; });
        if (hls.length && (!m.hls || !m.hls.length)){
          var p = periodTable(m, hls, als, sport);
          extra += p;
        }
      }
    }
    extra += statRows(sport, s, m);
    slot.innerHTML = extra;
  }catch(e){
    /* keep the scoreboard data we already have */
  }
}

/* ------------------------------------------------------------------ render */
function render(){
  var r = parseHash();
  renderSportBar(r.sport);
  renderDayBar(S.day);
  var dayBar = document.getElementById('dayBar');

  if (r.view === 'match'){
    dayBar.style.display = 'none';
    if (SPORTS[r.sport]) S.sport = r.sport;
    renderMatch(r);
    return;
  }

  dayBar.style.display = 'flex';
  var changed = (S.sport !== r.sport) || (S.day !== r.day);
  S.sport = r.sport;
  S.day = r.day;
  renderDayBar(S.day);

  if (changed || !document.getElementById('view').querySelector('.m')){
    loadList(changed && !S.lastLoad ? false : false);
  }
}

/* ------------------------------------------------------------------ events */
document.addEventListener('click', function(e){
  var chip = e.target.closest('[data-sport]');
  if (chip){
    go('#/s/' + chip.getAttribute('data-sport') + '/' + S.day);
    return;
  }
  var day = e.target.closest('[data-day]');
  if (day){
    go('#/s/' + S.sport + '/' + day.getAttribute('data-day'));
    return;
  }
  var row = e.target.closest('.m');
  if (row){
    var key = row.getAttribute('data-key');
    var m = MATCHES[key];
    if (m) go('#/m/' + m.sport + '/' + encodeURIComponent(m.path) + '/' + encodeURIComponent(m.id));
    return;
  }
});

window.addEventListener('hashchange', render);

document.getElementById('refreshBtn').addEventListener('click', function(){
  var b = this;
  b.classList.add('spin');
  var r = parseHash();
  var done = function(){ b.classList.remove('spin'); };
  if (r.view === 'match'){ renderMatch(r).then(done, done); }
  else { loadList(true).then(done, done); }
});

/* auto refresh: only while visible, never faster than 60s */
setInterval(function(){
  if (document.visibilityState !== 'visible') return;
  if (S.loading) return;
  var r = parseHash();
  if (r.view !== 'list') return;
  if (S.day !== 'today') return;
  if (Date.now() - S.lastLoad < REFRESH_MS - 1000) return;
  loadList(false);
}, REFRESH_MS);

document.addEventListener('visibilitychange', function(){
  if (document.visibilityState === 'visible' && Date.now() - S.lastLoad > REFRESH_MS){
    var r = parseHash();
    if (r.view === 'list') loadList(false);
  }
});

/* pull to refresh */
(function(){
  var startY = null, pull = 0, hint = document.getElementById('pullHint');
  document.addEventListener('touchstart', function(e){
    if (window.scrollY <= 0 && e.touches.length === 1) startY = e.touches[0].clientY;
  }, { passive:true });
  document.addEventListener('touchmove', function(e){
    if (startY == null) return;
    pull = e.touches[0].clientY - startY;
    if (pull > 60 && hint) hint.classList.add('on');
  }, { passive:true });
  document.addEventListener('touchend', function(){
    if (pull > 70){
      var r = parseHash();
      if (r.view === 'list') loadList(true);
      else renderMatch(r);
    }
    if (hint) hint.classList.remove('on');
    startY = null; pull = 0;
  }, { passive:true });
})();

/* offline notice */
function netState(){ document.getElementById('net').hidden = navigator.onLine !== false; }
window.addEventListener('online', function(){ netState(); loadList(false); });
window.addEventListener('offline', netState);

/* service worker */
if ('serviceWorker' in navigator){
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('./sw.js').catch(function(){});
  });
}

/* boot */
netState();
if (!location.hash) location.replace('#/s/football/today');
render();
