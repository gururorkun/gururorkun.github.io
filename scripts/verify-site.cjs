#!/usr/bin/env node
"use strict";
// No dependencies, no network calls. Run from any directory with Node.js.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const paths = new Set();
const files = {};
function scan(dir = "") { for (const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})) { if (entry.name.startsWith(".")) continue; const p = dir ? dir+"/"+entry.name : entry.name; paths.add(p); if(entry.isDirectory())scan(p);else if(p.endsWith(".html")||p==="assets/home.css"||p==="assets/product.css"||p==="README.md"||p==="chess-cards/README.md")files[p]=fs.readFileSync(path.join(root,p),"utf8"); } }
function verify(files,paths){
 const problems=[],fail=(p,m)=>problems.push(p+": "+m);
 const slugs=["fossor","velora","varlik-takip","borc-takip","chess-cards","kids-art","paperarc"];
 const pages=["index.html",...slugs.flatMap(s=>["index.html","support.html","privacy.html"].map(p=>s+"/"+p))];
 const ids={};
 const get=(s,k)=>s.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"','i'))?.[1];
 for(const p of pages){let c=files[p];if(!c){fail(p,"missing page");continue;}let a=[...c.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);ids[p]=new Set(a);if(a.length!==ids[p].size)fail(p,"duplicate id");}
 for(const p of pages){
  const c=files[p];if(!c)continue;
  if(!/assets\/site-icon\.svg\?v=\d+/.test(c)||!/assets\/site\.css\?v=[^"]+/.test(c)||!/assets\/language\.js/.test(c))fail(p,"shared assets missing");
  if(!c.includes('id="main"')||!c.includes('href="#main"')||!c.includes('data-language="tr"')||!c.includes('data-language="en"'))fail(p,"main, skip link, or language control missing");
  for(const tag of c.matchAll(/<[a-z][a-z0-9:-]*\b([^<>]*)>/gi)){
   let attrs=tag[1];
   for(const suffix of ["","-aria","-alt"])if((get(attrs,"data-tr"+suffix)!==undefined)!==(get(attrs,"data-en"+suffix)!==undefined))fail(p,"unpaired localization: "+tag[0].slice(0,100));
   for(const k of ["href","src"]){let v=get(attrs,k);if(!v||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(v))continue;
    let [withoutHash,hash]=v.split("#"),clean=withoutHash.split("?")[0],dest=p;
    if(clean){let dir=p.includes("/")?p.slice(0,p.lastIndexOf("/")+1):"";let pieces=(clean.startsWith("/")?clean.slice(1):dir+clean).split("/"),out=[];for(let x of pieces){if(x==="..")out.pop();else if(x&&x!==".")out.push(x);}dest=out.join("/");if(clean.endsWith("/")||clean===".")dest+=(dest?"/":"")+"index.html";if(!paths.has(dest))fail(p,"missing local resource "+v);}
    if(hash&&ids[dest]&&!ids[dest].has(hash)&&hash!=="english")fail(p,"missing fragment "+v);
   }
  }
 }
 const home=files["index.html"]||"";
 const homeCSS=files["assets/home.css"]||"", productCSS=files["assets/product.css"]||"";
 if(!/\.home \.product-help\{display:flex;justify-content:flex-start;align-items:center;flex-wrap:wrap;column-gap:18px/.test(homeCSS)||! /\.product-footer-links\{display:flex;justify-content:flex-start;align-items:center;flex-wrap:wrap;column-gap:18px/.test(productCSS))fail("assets","help links must remain compact and grouped");
 const cards=[...home.matchAll(/<article class="product-card">([\s\S]*?)<\/article>/g)];
 const storeIds={"varlik-takip":"6814716446","borc-takip":"6830702159","chess-cards":"6821103331","velora":"6834114782","fossor":"6834523577","kids-art":"6845559807"};
 if(cards.length!==slugs.length||home.includes("support-directory")||/<section[^>]*id="support"/.test(home))fail("index.html","duplicate directory or incorrect card count");
 for(const slug of slugs){
  const required=[slug+"/",slug+"/support.html",slug+"/privacy.html",...(storeIds[slug]?["https://apps.apple.com/app/id"+storeIds[slug]]:[])];
  const matches=cards.filter(m=>m[1].includes('href="'+slug+'/"'));
  if(matches.length!==1)fail("index.html","expected one card for "+slug);
  const help=matches[0]?.[1].match(/<nav class="product-help"[^>]*>([\s\S]*?)<\/nav>\s*$/)?.[1]||"";
  const helpLinks=[...help.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  const helpExpected=[["product-support",slug+"/support.html","Destek","Support"],["product-privacy",slug+"/privacy.html","Gizlilik politikası","Privacy policy"]];
  if(helpLinks.length!==2||helpExpected.some(([cls,href,tr,en],i)=>{const a=helpLinks[i];return !a||get(a[1],"class")!==cls||get(a[1],"href")!==href||!a[2].includes('data-tr="'+tr+'" data-en="'+en+'"')||!get(a[1],"data-tr-aria")||!get(a[1],"data-en-aria");}))fail("index.html","inconsistent support/privacy footer: "+slug);
  for(const href of required){
   if(home.split('href="'+href+'"').length!==2||!matches[0]?.[1].includes('href="'+href+'"'))fail("index.html","expected one link per app action: "+href);
  }
 }
 if(!home.includes('id="support" class="legacy-anchor"'))fail("index.html","legacy support anchor missing");
 // Product layout regressions: shared identity, single primary download, section navigation and active page.
 for(const slug of slugs){
  const landing=slug+"/index.html", c=files[landing]||"";
  if(!c.includes('class="product-identity"')||!c.includes('class="wrap product-jump"')||!c.includes('assets/product.css?'))fail(landing,"product layout missing");
  if([...c.matchAll(/href="#help"/g)].length!==1||c.includes("product-help-section"))fail(landing,"landing help navigation must target the shared footer");
  const downloads=[...c.matchAll(/<div class="actions product-download">([\s\S]*?)<\/div>/g)];
  if(storeIds[slug]){if(downloads.length!==1||!downloads[0]?.[1].includes('href="https://apps.apple.com/app/id'+storeIds[slug]+'"'))fail(landing,"expected one primary download");}else if(downloads.length||c.includes("https://apps.apple.com/"))fail(landing,"unverified download link");
  for(const type of ["index","support","privacy"]){
   const p=slug+"/"+type+".html",s=files[p]||"",nav=s.match(/<header\b[\s\S]*?<\/header>/)?.[0]||"";
   if(!nav.includes('class="gou-wordmark"')||!nav.includes('href="'+(type==="index"?"./":type+".html")+'" aria-current="page"'))fail(p,"shared header or active navigation missing");
   if(!s.includes('assets/product.css?'))fail(p,"shared product stylesheet missing");
   if(s.match(/<footer\b[\s\S]*?<\/footer>/)?.[0]!=="<footer class=\"wrap product-footer\" id=\"help\"><nav class=\"product-footer-links\" aria-label=\"Yardım ve iletişim\" data-tr-aria=\"Yardım ve iletişim\" data-en-aria=\"Help and contact\"><a href=\"support.html\"><span data-tr=\"Destek\" data-en=\"Support\">Destek</span></a><a href=\"privacy.html\"><span data-tr=\"Gizlilik politikası\" data-en=\"Privacy policy\">Gizlilik politikası</span></a><a href=\"mailto:g.o.urensel@hotmail.com\"><span data-tr=\"İletişim\" data-en=\"Contact\">İletişim</span></a></nav><p>© 2026 Gurur Orkun Ürensel</p></footer>")fail(p,"shared footer differs");
   if(type!=="index"&&!/<main id="main" class="document-page">\s*<article class="paper">/.test(s))fail(p,"shared document layout differs");
   if(type!=="index"&&!s.includes('class="document-identity"'))fail(p,"document identity missing");
   if(type==="privacy"&&!s.includes('class="document-toc"'))fail(p,"privacy document contents missing");
  }
 }
 if(home.includes("assets/product.css"))fail("index.html","product stylesheet must not change the approved homepage");
 const market=["index.html","chess-cards/index.html","chess-cards/support.html","README.md","chess-cards/README.md"];
 for(const p of market)if(files[p]&&/rastgele\s+(?:rakip|eşleşme)|random\s+(?:opponent|match)/i.test(files[p]))fail(p,"disabled ChessCards matchmaking promoted");
 const requirements={
  "index.html":["gou-wordmark","GOU","site-icon.png","apple-touch-icon.png","assets/home.css"],
  "chess-cards/index.html":["Kodla arkadaşınla oyna","Play a friend by code","private game","6821103331"],
  "fossor/index.html":["Dağ Madeni","Mountain Mine","Ay Madeni","Moon Mine","tüm madenlerde geçerlidir","completed research applies across mines","Prestij","Prestige"],
  "velora/index.html":["25. seviyeye","level 25","ele geçirilen kolonileri","reclaim occupied colonies"],
  "varlik-takip/index.html":["Menkul kıymetler, diğer varlıklar","Securities, other assets","önceki kayıtlı kurlar","previously saved rates"],
  "borc-takip/index.html":["Projeksiyon banka bakiyesi değildir","It is not a bank balance","Excel dışa aktarımı geri yüklenebilir bir yedek değildir","Excel export is not a restorable backup"]
 };
 for(const [p,terms] of Object.entries(requirements))for(const term of terms)if(!files[p]?.includes(term))fail(p,"required product statement missing: "+term);
 for(const p of ["assets/site-icon.svg","assets/site-icon.png","assets/apple-touch-icon.png","app-ads.txt"])if(!paths.has(p))fail(p,"required file missing");
 return problems;
}
scan();
const errors=verify(files,paths);
if(errors.length){console.error(errors.join("\n"));process.exitCode=1;}else console.log("PASS: 22 pages, local assets and anchors, bilingual attribute pairs and product claim guards.");
