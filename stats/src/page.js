const STYLE = `
:root{color-scheme:light;--plane:#f6f8fb;--card:#fff;--ink:#191919;--soft:#666;--line:#e6e9ee;--s1:#257de0;--s2:#f47230;--wash:#eaf2fd;--accent:#1b64be}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--plane:#101112;--card:#191919;--ink:#efefef;--soft:#9c9c9c;--line:#303234;--s1:#338ced;--s2:#e76624;--wash:#20303f;--accent:#84b9f3}}
*{box-sizing:border-box}body{margin:0;background:var(--plane);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}
main{max-width:1080px;margin:0 auto;padding:18px 16px 48px}h1{font-size:22px;margin:0}h2{font-size:17px;margin:0 0 2px}p{margin:0}.soft{color:var(--soft);font-size:14px}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
button,select,input,.btn{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:9px 13px;min-height:44px}
button,.btn{cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}button[aria-pressed=true]{background:var(--wash);border-color:var(--accent);color:var(--accent);font-weight:600}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;align-items:center}.filters label{display:inline-flex;gap:6px;align-items:center}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:12px}.tile,.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.tile b{display:block;font-size:28px;font-weight:600;line-height:1.25}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}.wide{grid-column:1/-1}.card{min-width:0}
.legend{display:flex;gap:16px;font-size:14px;margin:8px 0}.legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px}
.bars{display:grid;grid-template-columns:minmax(76px,max-content) 1fr;gap:9px 12px;align-items:center;margin-top:12px;font-size:15px}.bars div{display:flex;align-items:center;gap:8px;min-width:0}.bars s{display:block;height:16px;background:var(--s1);border-radius:0 4px 4px 0;text-decoration:none;flex:none}
.bars span:first-child{overflow-wrap:anywhere}.bars.long{grid-template-columns:minmax(120px,46%) 1fr}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;margin-top:10px}th,td{text-align:right;padding:8px 6px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}th:first-child,td:first-child{text-align:left}th{color:var(--soft);font-weight:500;font-size:14px}
svg{display:block;width:100%;overflow:visible}svg text{fill:var(--soft);font-size:12px}#tip{position:fixed;pointer-events:none;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 11px;font-size:14px;box-shadow:0 6px 20px #0003;display:none;z-index:9;max-width:240px}
#tip b{font-weight:600}details{margin-top:10px}summary{cursor:pointer;color:var(--accent);padding:8px 0}#all.wait{opacity:.5}.seg{display:flex;gap:6px;margin:10px 0 4px}.seg button{padding:5px 12px;min-height:40px}
.four{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-top:10px}.four h3{font-size:15px;margin:0 0 6px}.four ol{margin:0;padding-left:20px}
.login{max-width:380px;margin:12vh auto 0}.login form{display:grid;gap:12px;margin-top:16px}.login .go{background:#1b64be;color:#fff;border:0;justify-content:center;font-weight:600}.bad{color:#b3261e;margin-top:12px}@media (prefers-color-scheme:dark){.bad{color:#ff9b94}}
`;
const shell = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${STYLE}</style></head><body>${body}</body></html>`;

export const loginPage = (note = '') => shell('Moussa Kids statistics', `<main class="login"><div class="card"><h1>Moussa Kids statistics</h1><p class="soft">This page is only for the owner of the game.</p>
<form method="post" action="/login"><input type="text" name="user" value="owner" autocomplete="username" hidden><label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required autofocus><button class="go">Sign in</button></form>${note ? `<p class="bad" role="alert">${note}</p>` : ''}</div></main>`);

export const page = () => shell('Moussa Kids statistics', `<main><header><h1>Moussa Kids statistics</h1><form method="post" action="/logout"><button>Sign out</button></form></header>
<div class="filters" id="filters"></div><div id="all"><div class="tiles" id="tiles"></div><div class="grid" id="grid"></div></div>
<p class="soft" style="margin-top:16px">These are anonymous totals. They hold no names and no list of players. A player is one phone or browser: the same family on two phones counts twice, and someone who clears their browser counts as new. Families who turned statistics off are not counted, and in the EU, the UK and Switzerland only those who turned them on are.</p>
<div id="tip" role="status"></div></main><script src="/app.js"></script>`);
