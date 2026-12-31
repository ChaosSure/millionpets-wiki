'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=v=>String(v??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t])),fmt=n=>Number(n).toLocaleString('zh-CN'),main=$('#app'),dlg=$('#modal'),url=encodeURIComponent;
const get=(k,def)=>{try{return JSON.parse(localStorage.getItem('mp3.'+k))??def}catch{return def}},put=(k,v)=>{try{localStorage.setItem('mp3.'+k,JSON.stringify(v));return true}catch{return false}};
const paths={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',arrow:'M4 12h16m-6-6 6 6-6 6',out:'M5 19 19 5M6 5h13v13',star:'M12 2l3.1 6.35 7 1-5.08 4.94 1.2 6.98L12 18 5.78 21.27l1.2-6.98L1.9 9.35l7-1z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',moon:'M21 14A9.2 9.2 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',list:'M9 6h12M9 12h12M9 18h12M2 6l1 1 2-3M2 12l1 1 2-3M2 18l1 1 2-3',menu:'M3 6h18M3 12h18M3 18h18',x:'M5 5l14 14M5 19 19 5',plus:'M12 4v16M4 12h16',edit:'M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4',filter:'M2 5h20l-8 9v5l-4 2v-7Z',calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2 M8 7h8M8 12h.5m3.2 0h.5m3.2 0h.5M8 17h.5m3.2 0h.5m3.2 0h.5',chest:'M3 6l3-3h12l3 3v14H3V6ZM3 10h7m4 0h7m-11-2h4v5h-4Z M7 14v6m10-6v6',compare:'M3 8h17l-4-4M21 16H4l4 4',down:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',up:'M12 16V3M7 8l5-5 5 5M3 16v5h18v-5',check:'M4 12l5 5L20 6',folder:'M2 5H9l3 3h10v12H2Z',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',copy:'M9 8h12v13H9z M4 16H3V3h12v1'};
const ic=(k,fill=false)=>`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="${fill?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
let D,A,C,S,route,prefs=get('saved',[]),light=get('light',false),tmsg,searchIndex,navPage;
const art=(n,cls='pic')=>`<img alt="" class="${cls}" src="${D.art[n]||D.art.book}">`;
const link=(h,t,cls='')=>`<a class="${cls}" href="#${h}">${t}</a>`, tag=t=>`<span class="tag">${esc(t)}</span>`;
const section=(t,r='')=>`<div class="sect"><h2><i class="diamond"></i>${t}</h2>${r}</div>`;
const pagehead=(title,d='',buttons='')=>`<div class="pagehead flex spread"><div><h1>${title}</h1>${d?`<p>${d}</p>`:''}</div>${buttons}</div>`;
const crumb=(...parts)=>`<div class="breadcrumb">${[link('home','首页'),...parts].join(ic('next'))}</div>`;
const opts=(arr,v)=>arr.map(e=>{let [k,t]=Array.isArray(e)?e:[e,e];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`}).join('');
function info(s){$('#toast').textContent=s;clearTimeout(tmsg);tmsg=setTimeout(()=>$('#toast').textContent='',3200)}
function setTheme(){document.documentElement.classList.toggle('light',light)}
function head(k){
const tabs=[['home','首页'],['guide','玩法百科'],['db','资源图鉴'],['filter','过滤器'],['tools','实用工具'],['patch','版本档案']];
$('#header').innerHTML=`<div class="bar">${link('home','<img src="mark.svg" alt=""><span class="brandcopy">未尽之境<small>MILLIONPETS WIKI</small></span>','brand')}<nav class="nav">${tabs.map(([u,t])=>link(u,t,u===k?'on':'')).join('')}</nav><div class="actions">${link('patch','v'+D.version,'ver')}<span class="sep"></span><button class="ico" aria-label="搜索" title="搜索 /" onclick="find()">${ic('search')}</button><a href="#saved" class="ico ${k==='saved'?'on':''}" aria-label="我的收藏" title="我的收藏">${ic('star',k==='saved')}</a><button aria-label="切换主题" class="ico" onclick="light=!light;put('light',light);setTheme();head(navPage)" title="切换主题">${ic(light?'moon':'sun')}</button><button class="ico menu" aria-label="菜单" onclick="$('.nav').classList.toggle('open')">${ic('menu')}</button></div></div>`;
}
const scene=(id,kind='')=>{let s=S[id],x=id==='006'?43:46,y=id==='006'?128:(Number(id)>9?142:135),windowW=569;
return `<div aria-hidden="true" class="crop ${kind}"><img src="${s.path}" alt="" style="width:${s.width/windowW*100}%;left:-${100*x/windowW}%;top:${kind?'51':'46'}%;transform:translateY(-${100*(y+(kind?183:178))/s.height}%)"></div>`};
function block(id,sub='',i=0){const t=C[id],glow=['#8561e6','#308fd0','#e16345','#855cfd','#cc7cca','#e8a245','#47ac8c','#c27a3f'];
return link('guide/'+id,art(t.icon)+`<span><strong>${t.name}</strong><small>${sub||t.description}</small></span>`+ic('next'),'card').replace('class="card"','class="card" style="--glow:'+glow[i%8]+'"')}
const toolset=[['filter','filter','过滤器编辑器','编排战利品规则'],['a/atlas','calc','异界收益','估算经验与掉落'],['a/potentials','compare','宠物潜力','对比各品种上限'],['a/vault','chest','仓库费用','计算开页与扩行']];
const tools=()=>`<div class="grid tools">${toolset.map(([h,i,t,d])=>link(h,`<div class="ico">${ic(i)}</div><span><strong>${t}</strong><small>${d}</small></span>`,'navtile')).join('')}</div>`;
function home(){
let stars=Array.from({length:45},(_,i)=>`<i style="left:${(i*67.75)%100}%;top:${(i*97.33)%98}%;font-size:${i%7?6:13}px;opacity:${.25+i%5*.12}">${i%6?'·':'✦'}</i>`).join('');
main.innerHTML=`<section class="hero">${scene('006','heroart')}<div class="constellation">${stars}</div><div class="eyebrow">✦ MILLIONPETS</div><h1>未尽之境 <b>Wiki</b></h1><button class="inputbar" onclick="find()">${ic('search')}<span>搜索物品、技能、首领、配方…</span><kbd>/</kbd></button><div class="quick">热门搜索 ${[['a/first','开荒指南'],['a/magic','魔法冲击'],['db/暗金装备','暗金装备'],['a/tower-reward','星穹塔']].map(([h,t])=>link(h,t)).join('')}</div>${link('a/tower-entry','星穹塔 '+ic('out'),'hero-link')}</section>
${section('探索百科',link('guide','全部分类 '+ic('next'),'link'))}<div class="grid">${D.categories.slice(0,8).map((t,i)=>block(t.id,'',i)).join('')}</div>
${section('实用工具',link('check',ic('list')+' 日周清单 '+ic('next'),'link'))}${tools()}
<div class="two"><div>${section('资源图鉴',link('db','查看全部 '+ic('next'),'link'))}<div class="cols">${['物品图鉴','职业技能','暗金装备','宠物技能','制作配方','异界天赋'].map((g,i)=>link('db/'+g,art(['book','sword2','crown','paw','potion','map'][i])+`<span><b>${g}</b><small>${fmt(count(g))} 条记录</small></span>`+ic('next'),'row')).join('')}</div></div><div>${section('版本动态',link('patch','版本档案 '+ic('next'),'link'))}${link('patch/0.9.3',scene('010')+'<small>v0.9.3　·　2027 年 1 月</small><strong>新春启程 · 佣兵同行</strong>','archive')}<div class="mt">${link('a/tower-reward',tag('星穹塔')+'第 15 层结算每日奖励','entry')}${link('a/weapon',tag('装备')+'主手武器的三类局部词条','entry')}</div></div></div>`;
}
const entry=t=>link('a/'+t.id,art(C[t.category].icon)+`<span><b>${esc(t.title)} ${t.status?tag(t.status):''}</b><small>${esc(t.summary)}</small></span>`+ic('next'),'row');
const dbLinks={class:'职业技能',gear:'暗金装备',trade:'制作配方',map:'地图词缀',camp:'玩法指南',pets:'宠物技能',boss:'怪物图鉴',tower:'异界遗物',daily:'周常任务',start:'新手课堂'};
function guide(id){
let c=C[id];
if(!c){main.innerHTML=crumb('玩法百科')+pagehead('玩法百科','从角色创建到每周挑战，按主题查找公告规则与实测记录。')+`<div class="grid">${D.categories.map((t,i)=>block(t.id,'',i)).join('')}</div>`+'<p><a class="btn primary" href="fire.html">焰星火法开荒攻略 · 下载过滤器</a></p>'+section('入门推荐')+`<div class="cols">${['first','choose','lesson','controls','atlas','loot'].map(k=>entry(A[k])).join('')}</div>`;return}
let list=D.articles.filter(x=>x.category===id);if(id==='pets')list=list.slice(10).concat(list.slice(0,10));
main.innerHTML=crumb(link('guide','玩法百科'),c.name)+pagehead(art(c.icon)+c.name,c.description,link('db/'+dbLinks[id],dbLinks[id]+'图鉴 '+ic('arrow'),'btn'))+`<div class="tags mb">${D.categories.map(t=>link('guide/'+t.id,t.name,'tab '+(id===t.id?'on':''))).join('')}</div><div class="cols">${list.map(entry).join('')}</div>`;
}
function saveBtn(id){return `<button class="btn" data-save="${esc(id)}">${ic('star',prefs.includes(id))} ${prefs.includes(id)?'已收藏':'收藏'}</button>`}
const labels={criticalChance:'暴击率',criticalMultiplier:'暴击倍率',requiredLevel:'需求等级',maxLevel:'最高等级',requiredPoints:'前置点数',parent:'前置',parents:'前置',exclusiveGroup:'互斥组',itemLevel:'物品等级',level:'等级',damageMin:'最低伤害',damageMax:'最高伤害',attackSpeed:'攻速',armor:'护甲',shield:'护盾',spellPower:'法术强度',block:'格挡',unit:'单位',statId:'词条 ID',valueMin:'最小值',valueMax:'最大值',isPercent:'百分比',skill:'作用',stats:'属性',type:'类型',cost:'代价',timing:'生效时机',rarity:'稀有度',implemented:'客户端实现',limit:'限制',pool:'词缀池',minimumLevel:'最低等级',maximum:'上限',params:'参数',value:'数值',label:'名称',amount:'数量',resource:'资源',delivery:'投放方式',effects:'效果参数',notable:'重要节点',station:'制作台',baseTicks:'基础时长（刻）',baseXp:'基础经验',craftSeconds:'制作秒数',cooldownSeconds:'冷却（秒）',durationSeconds:'持续秒数',nutrition:'营养',saturation:'饱和度',recommendedTemp:'推荐温度',target:'目标数量',requiredItemLevel:'所需物等',allowedSubtypes:'限定部位',enabled:'启用',health:'生命值',attack:'攻击',elementalResistancePercent:'元素抗性（%）',boss:'首领',normal:'普通',magic:'魔法',rare:'稀有',pattern:'布局',key:'材料',result:'产出',count:'数量',positive:'增益',negative:'减益',ALCHEMY_TABLE:'炼药台',AMBIENT:'常温',nameEn:'英文名称',minimumQuality:'最低品质'};
function kv(o,depth=0){
 if(o==null)return '—';
 if(typeof o==='boolean')return o?'是':'否';
 if(typeof o!=='object')return esc(D.qualities[o]||labels[o]||D.slots[o]||o);
 if(Array.isArray(o))return o.map(x=>kv(x,depth+1)).join(typeof o[0]==='object'?'<div class="line"></div>':'、');
 return Object.entries(o).map(([k,v])=>`<div class="kv"><span>${esc(labels[k]||k)}</span><div>${kv(v,depth+1)}</div></div>`).join('')
}
const para=s=>String(s||'').split(/\n+/).filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join('');
function article(id){
let t=A[id];if(!t)return guide();
let cat=C[t.category],call=t.id==='loot'?link('filter',ic('edit')+' 打开过滤器编辑器','btn primary'):link('db/'+dbLinks[t.category],ic('grid')+' 查'+dbLinks[t.category],'btn');
main.innerHTML=crumb(link('guide','玩法百科'),link('guide/'+cat.id,cat.name),esc(t.title))+`<div class="article"><article class="sheet"><div class="tags mb">${tag(cat.name)}${tag(t.status||(t.id==='magic'?'游戏实拍':'玩家整理'))}</div><h1>${esc(t.title)}</h1><p class="desc">${esc(t.summary)}</p><div class="flex mt">${call}${saveBtn('a/'+id)}</div>${t.tool?'<div class="section" id="tool"></div>':''}${t.sections.map((s,i)=>`<section id="s${i}" class="section prose"><h2>${esc(s.title)}</h2>${para(s.body)}</section>`).join('')}
${['magic','choose','loot'].includes(id)?`<button class="mt" onclick="source('${{magic:'018',choose:'013',loot:'016'}[id]}')"><img class="shot" src="${S[{magic:'018',choose:'013',loot:'016'}[id]].path}" alt="游戏截图"></button>`:''}
<div class="section"><h2>来源与版本</h2><div class="stack">${t.sources.slice().reverse().map(sourceLink).join('')}</div></div></article><aside><div class="box"><h3>本页目录</h3>${t.sections.map((s,i)=>`<button class="toc" style="text-align:left" onclick="window.scrollTo({top:$('#s${i}').getBoundingClientRect().top+scrollY-80,behavior:'smooth'})">${esc(s.title)}</button>`).join('')}</div>${t.related.length?`<div class="box"><h3>相关条目</h3>${t.related.map(q=>link('a/'+q,A[q].title+' '+ic('next'),'toc')).join('')}</div>`:''}</aside></div>`;
if(t.tool)tool(t);
}
const sourceLink=id=>`<button class="link" style="text-align:left" onclick="source('${id}')">${ic('out')} ${S[id].version||'实拍'}　${esc(S[id].title)}</button>`;
function popup(html,cls=''){dlg.className=cls;dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const closeBtn=()=>`<button class="ico" aria-label="关闭" onclick="dlg.close()">${ic('x')}</button>`;
function source(id){let s=S[id];popup(`<div class="flex spread mb"><b>${esc(s.title)}</b>${closeBtn()}</div>${s.text?`<div class="box doc">${esc(s.text)}</div>`:`<img src="${s.path}" alt="${esc(s.title)}">`}`,'full')}
function patches(ver){
const details=[['0.9.3','010','新春启程 · 佣兵同行','每日塔奖、200 间房、主手局部词条与仓库价格',['tower-reward','sunken','weapon','vault','newyear']],['0.9.2','009','专精与世界传送','单招增伤、H 键传送、元旦活动与营地支线',['weapon','controls','newyear']],['0.9.1','006','巅峰深渊与集市求购','组队入塔、技能书说明和 41 条修复',['abyss','market','pet-skills']],['0.9.0','006','星穹塔开放','单人或 1～4 人组队、圣盘选宝与拓印',['tower-entry','tablet']],['0.8.7','002','0.8.1A 之后的累计更新','四首领、职业、异界、伙伴与活动，部分规则已有新版本',['boss-guide','choose','atlas','blueprint']]];
let all=details.filter(r=>!ver||r[0]===ver);
main.innerHTML=crumb(link('patch','版本档案'),ver||'全部')+pagehead(ver?'v'+esc(ver):'版本档案','公告按版本倒序收录。旧版原文保留当时规则，当前玩法请优先查看相关条目。')+`<div class="stack">${all.map(([v,id,t,sub,ids])=>`<div class="box two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"><div class="archive">${scene(id)}<small>v${v}</small><strong>${t}</strong></div><div><h3>${sub}</h3><div class="tags mb">${ids.map(i=>link('a/'+i,A[i].title,'pill')).join('')}</div><div class="stack">${D.sources.filter(s=>s.version===v).map(s=>sourceLink(s.id)).join('')}</div></div></div>`).join('')}</div>`+section('游戏界面实拍')+`<div class="cols">${D.sources.filter(t=>!t.version).map(s=>sourceLink(s.id)).join('')}</div>`;
}

const groupIcons={'物品图鉴':'book','暗金装备':'crown','暗金效果':'seal','装备词缀':'hammer','装备基底':'gear','职业技能':'sword2','宠物技能':'cat','制作配方':'potion','玩法指南':'boot','异界天赋':'portal','地图词缀':'map','周常任务':'gift','怪物图鉴':'crown','异界遗物':'gem','术语':'basic','原版方块':'stash','伙伴图鉴':'paw','命运卡牌':'trade','生活图鉴':'tent'};
let groups={},results=[],imageKeys=[],bundles=new Map(),catNow,catSearch='',catSub='',catPage=1;
const count=g=>groups[g]?.length||0, norm=s=>String(s).toLowerCase().replace(/[\s·•：:、_-]/g,'');
function indexes(){
 searchIndex=D.articles.map(t=>[t.title,t.summary,'a/'+t.id,C[t.category].name,norm([t.title,t.summary,...t.keywords,...t.sections.map(s=>s.body)].join(' '))]);
 D.catalog.forEach(([g,b,n,d,e,x,i,k],j)=>{(groups[g]??=[]).push(j);searchIndex.push([n,d||e?.slice(0,88)||b,'r/'+j,g,norm([n,b,d,e,k,JSON.stringify(x)].join(' '))])});
 imageKeys=Object.keys(D.pictures);
 for(let [h,i,t,d] of [...toolset,['check','','日周清单','周常 每日'],['db/图片','','图片资源','图标 材质']])searchIndex.unshift([t,d,h,'工具',norm(t+d)])
}
function find(s=''){
 popup(`<div class="find">${ic('search')}<input type="search" id="query" placeholder="搜物品、技能、攻略、词条…" autocomplete="off" value="${esc(s)}" aria-label="全站搜索">${closeBtn()}</div><div class="line"></div><div id="matches"></div>`,'search');
 let q=$('#query'),match=$('#matches'),idx=0;
 function update(){
 let val=q.value.trim(),terms=val.toLowerCase().split(/\s+/).map(norm).filter(Boolean);idx=0;
 if(!terms.length){match.innerHTML=`<p class="muted mb">常用查询</p><div class="tags">${['开荒','秘术师','冰封','星穹塔','洗图','战利品过滤器','仓库','天雷斩','界主印记'].map(t=>`<button class="tab" onclick="find('${t}')">${t}</button>`).join('')}</div>`;return}
 let hits=searchIndex.filter(t=>terms.every(k=>t[4].includes(k))),rank=t=>{let name=norm(t[0]),p=terms.join('');return (name===p?200:name.startsWith(p)?115:name.includes(p)?80:terms.every(x=>name.includes(x))?60:0)+(t[2].startsWith('r/')?0:25)};
 hits=hits.map(t=>[rank(t),t]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 match.innerHTML=`<p class="small mb">${hits.length?'找到 '+fmt(hits.length)+' 项'+(hits.length>80?'，显示前 80 项':'')+'　↑ ↓ 选择，Enter 打开':'没有找到，请试试缩短关键词'}</p><div class="searchres">${hits.slice(0,80).map(([n,d,h,g],i)=>link(h,`<b>${esc(n)}</b> <span class="small">　${esc(g)}</span><small>${esc(d)}</small>`,i?'':'chosen')).join('')}</div>`
 }
 q.oninput=update;q.onkeydown=e=>{if(e.isComposing)return;let all=$$('.searchres a');if(!all.length)return;if(e.key==='Enter'){all[idx].click();return}if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();all[idx].classList.remove('chosen');idx=(idx+(e.key==='ArrowDown'?1:-1)+all.length)%all.length;all[idx].classList.add('chosen');all[idx].scrollIntoView({block:'nearest'})}};q.focus();update();
}
function loadBundle(i){
 if(!bundles.has(i)){
 let src=document.getElementById('bundle-'+i);
 let p=src?Promise.resolve(JSON.parse(src.textContent)):fetch('gallery/'+i+'.json').then(r=>r.json());
 bundles.set(i,p);if(bundles.size>20)bundles.delete(bundles.keys().next().value);
 }
 return bundles.get(i)
}
async function paint(el){
 const k=el.dataset.picture,v=D.pictures[k];if(!v)return;
 try{let b=await loadBundle(v[2]);if(el.isConnected&&b[k])el.src=b[k]}catch{el.alt='图像暂时无法载入'}
}
let watcher=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){watcher.unobserve(e.target);paint(e.target)}}),{rootMargin:'180px'});
function observe(){watcher.disconnect();$$('[data-picture]').forEach(el=>watcher.observe(el))}
function pic(k,g,c='pic'){return D.pictures[k]?`<img class="${c}" data-picture="${esc(k)}" alt="">`:art(groupIcons[g]||'book',c)}
function db(g){
 let all=['职业技能','物品图鉴','暗金装备','制作配方','装备词缀','宠物技能','玩法指南',...Object.keys(groups).filter(x=>!['职业技能','物品图鉴','暗金装备','制作配方','装备词缀','宠物技能','玩法指南'].includes(x)),'图片','文件'];
 const total=h=>h==='图片'?imageKeys.length:h==='文件'?D.files.length:count(h),display=h=>h==='图片'?'图片资源':h==='文件'?'其他资源索引':h;
 if(!all.includes(g)){
 main.innerHTML=crumb('资源图鉴')+pagehead('资源图鉴',fmt(D.catalog.length)+' 条游戏资料 · '+fmt(imageKeys.length)+' 张图片。客户端记录含历史与设计数据，开放状态以游戏为准。',`<button class="btn primary" onclick="find()">${ic('search')} 全站搜索</button>`)+`<div class="grid">${all.map(h=>link('db/'+h,art(groupIcons[h]||'book')+`<span><strong>${display(h)}</strong><small>${fmt(total(h))} ${h==='图片'?'张图片':'条记录'}</small></span>`+ic('next'),'card')).join('')}</div>`;return}
 if(catNow!==g){catNow=g;catSearch='';catSub='';catPage=1}
 let subs=[...new Set(g==='图片'?imageKeys.map(n=>n.split('/')[0]):g==='文件'?D.files.map(n=>n.split('/')[0]):groups[g].map(i=>D.catalog[i][1]))].filter(Boolean);
 main.innerHTML=crumb(link('db','资源图鉴'),display(g))+`<div class="directory"><aside class="box filters">${all.map(h=>link('db/'+h,display(h)+`<small>${fmt(total(h))}</small>`,'tab '+(h===g?'on':''))).join('')}</aside><div style="min-width:0">${pagehead(display(g),g==='文件'?'只列出模型、声音等资源的文件名，不含程序或音频。':'来自客户端资料，可能包含旧版或未开放内容。')}<select aria-label="图鉴类型" class="mobileonly mb" onchange="location.hash='db/'+this.value">${opts(all.map(h=>[h,display(h)]),g)}</select><div class="flex mb"><input type="search" aria-label="分类搜索" placeholder="在本分类中查找…" id="dbq" style="flex:2;min-width:145px" value="${esc(catSearch)}"><select id="dbsub" aria-label="子分类" style="flex:1;min-width:112px">${opts([['','全部分类'],...subs],catSub)}</select></div><div id="found"></div></div></div>`;
 $('#dbq').oninput=e=>{catSearch=e.target.value;catPage=1;sublist()};$('#dbsub').onchange=e=>{catSub=e.target.value;catPage=1;sublist()};sublist()
}
function tile(i){
 const [g,b,n,d,txt,x,icon]=D.catalog[i];
 return link('r/'+i,pic(icon,g)+`<div><strong>${esc(n)}</strong><small class="one">${esc(b)} · ${esc(d||g)}</small></div>`,'file')
}
function sublist(){
 const file=catNow==='文件',gallery=catNow==='图片',terms=catSearch.toLowerCase().split(/\s+/).filter(Boolean),limit=gallery?48:30;
 results=(gallery?imageKeys:file?D.files:groups[catNow]).filter(n=>{
 let e=gallery||file?null:D.catalog[n],sub=e?e[1]:n.split('/')[0];if(catSub&&sub!==catSub)return false;
 return terms.every(q=>(e?JSON.stringify(e):n).toLowerCase().includes(q))});
 const pages=Math.max(1,Math.ceil(results.length/limit));catPage=Math.min(Math.max(1,Number(catPage)||1),pages);
 const rows=results.slice((catPage-1)*limit,catPage*limit);
 $('#found').innerHTML=`<div class="flex spread mb"><span class="small">共 ${fmt(results.length)} 项　·　第 ${catPage} / ${pages} 页</span><div class="flex"><button class="mini" ${catPage===1?'disabled':''} onclick="jump(catPage-1)">上一页</button><button class="mini" ${catPage===pages?'disabled':''} onclick="jump(catPage+1)">下一页</button></div></div>`+(!rows.length?'<p class="empty">没有符合条件的记录</p>':`<div class="${gallery?'gallery':file?'stack':'resource'}">${rows.map(n=>gallery?`<button class="file" title="${esc(n)}" data-zoom="${esc(n)}">${pic(n)}<small class="one">${esc(n.split('/').pop())}</small></button>`:file?`<div class="notice">${esc(n)}</div>`:tile(n)).join('')}</div>`)+(pages>1?`<div class="pagination"><button class="btn" ${catPage===1?'disabled':''} onclick="jump(catPage-1)">上一页</button><input type="number" aria-label="跳转页码" value="${catPage}" min="1" max="${pages}" onchange="jump(Math.floor(+this.value))"> / ${pages}<button class="btn" ${catPage===pages?'disabled':''} onclick="jump(catPage+1)">下一页</button></div>`:'');
 observe()
}
function jump(n){catPage=n;sublist();scrollTo(0,0)}
function skillLinks(i){
 const families=[3078,3086,3090,3094,3100,3104,3108,3112].map(j=>[j,j+1,j+2,j+3])
 for(let j=0;j<6;j++)families.push([3248+j,3116+j*3,3117+j*3,3118+j*3])
 const id=i>=3258&&i<=3274?i-142:i
 const row=families.find(ids=>ids.includes(id))
 if(!row)return ''
 const names=j=>D.catalog[j][5]['面板名称']||D.catalog[j][2]
 return '<h3>同组技能</h3>'+row.filter(j=>j!==id).map(j=>link('r/'+j,esc(names(j)),'toc')).join('')+'<div class="line"></div>'
}
function detail(i){
 let r=D.catalog[i];if(!r)return db();
 let [g,b,n,d,text,x,p,key,sourceName]=r;
 let same=D.catalog.map((v,j)=>v[2]===n&&j!==+i?j:-1).filter(j=>j>=0).slice(0,8);
 let matches=D.articles.filter(a=>n.length>=2&&(a.title.includes(n)||a.sections.some(s=>s.body.includes(n)))).slice(0,5);
 main.innerHTML=crumb(link('db','资源图鉴'),link('db/'+g,g),esc(n))+`<div class="article"><div class="sheet"><div class="flex spread"><div class="flex"><button ${p?`data-zoom="${esc(p)}"`:'disabled'}>${pic(p,g,'cataloguephoto')}</button><div><div class="tags">${tag(b||g)}</div><h1>${esc(n)}</h1></div></div>${saveBtn('r/'+i)}</div><div class="section prose">${d?`<h3>${esc(d)}</h3>`:''}${para(text)}${Object.keys(x).length?`<div class="mt">${kv(x)}</div>`:''}</div>${!text&&!Object.keys(x).length?'<div class="notice mt">当前资源只有索引信息，未提供更多说明或数值。</div>':''}<div class="section small">客户端记录　·　${esc(sourceName)}${key?'<br>标识　'+esc(key):''}</div></div><aside><div class="box">${g==='职业技能'?skillLinks(Number(i)):''}<h3>查询关联</h3><button class="btn" id="lookup">${ic('search')} 全站查找此名称</button>${same.map(j=>link('r/'+j,esc(D.catalog[j][0]+' · '+D.catalog[j][1]),'toc')).join('')}${matches.map(a=>link('a/'+a.id,esc(a.title),'toc')).join('')}</div><p class="notice">本页按客户端资源整理，包含旧名称、设计值与未开放内容。请以游戏实装和后续公告为准。</p>${g==='装备词缀'?link('filter','进入战利品过滤器','btn primary'):''}</aside></div>`;
 $('#lookup').onclick=()=>find(n);observe()
}
function savepage(){
 main.innerHTML=crumb('我的收藏')+pagehead('我的收藏','保存在本机当前浏览器。')+(prefs.length?`<div class="cols">${prefs.map(k=>k.startsWith('a/')&&A[k.slice(2)]?entry(A[k.slice(2)]):D.catalog[k.slice(2)]?tile(k.slice(2)):'').join('')}</div>`:'<div class="box empty">打开条目，点击星标就能收藏在这里。<br><br>'+link('db','浏览资源图鉴','btn')+'</div>');observe()
}
const table=(header,rows,a=-1)=>`<div class="tablewrap"><table><thead><tr>${header.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${a===i?'active':''}">${r.map(t=>'<td>'+t+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`;
const field=(t,box)=>`<label class="field">${t}${box}</label>`,metric=(t,v)=>`<div class="metric"><span>${t}</span><b>${v}</b></div>`;
function tool(t){
 const p=$('#tool'),f=()=>$('#calc'),range=n=>Array.from({length:n},(_,i)=>i),sel=(id,list,v)=>`<select id="${id}">${opts(list,v)}</select>`;
 let update;
 if(t.tool==='map'){
 p.innerHTML='<h3>通关收益试算</h3><div class="formgrid mb">'+field('普通词缀',sel('normal',range(9),3))+field('异化词缀',sel('rare',range(6),1))+field('个人实际击杀经验','<input type="number" id="exp" min="0" value="10000" max="9999999999">')+field('本次通关',sel('ok',[['yes','已通关'],['no','未通关']],'yes'))+'</div><div id="calc"></div>';
 update=()=>{let n=+$('#normal').value,m=Math.min(+$('#rare').value,8-n);$('#rare').innerHTML=opts(range(9-n),m);let k=n+m,v=Math.min(9999999999,Math.max(0,Number($('#exp').value))),r=$('#ok').value==='yes'?k*5:0;
 f().innerHTML=`<div class="cols cols3">${metric('合计经验（估算）',fmt(v*(100+r)/100))}${metric('通关追加 · '+r+'%','+'+fmt(v*r/100))}${metric('普通击杀掉落量','+'+n*10+'%')}${metric('可带遗物',(1+(k>>1))+' 件')}${metric('个人用币上限',(4-(k>>1))+' 次')}${metric('词缀总数',k+' / 8')}</div><p class="notice mt">怪物基础生命 +${k*20}%，攻击与法术强度 +${k*25}%。额外经验仅适用于普通 T11～T20，游戏取整以结算为准。</p>`}
 }else if(t.tool==='pets'){
 let names=Object.keys(D.pets[0].stats),idx=t.id.match(/^pet(\d)$/)?.[1]||7;
 p.innerHTML='<h3>潜力对照表</h3><div class="formgrid mb">'+field('比较属性',sel('attr',names,names[0]))+field('对照品种',sel('species',D.pets.map((r,i)=>[i,r.name]),idx))+field('输入实测值（可选）','<input type="number" id="pv" placeholder="精确到 0.1" step="0.1">')+'<div id="score" class="notice"></div></div><div id="calc"></div>';
 update=()=>{let k=$('#attr').value,ix=+$('#species').value,pet=D.pets[ix],v=$('#pv').value,[l,h]=pet.stats[k];
 $('#score').textContent=v===''?k+'潜力范围 '+l+'～'+h:v<l||v>h||Math.abs(v*10-Math.round(v*10))>1e-6?'超出基础区间或不符合 0.1 步长':'区间位置 '+((v-l)/(h-l)*100).toFixed(1)+'% · 距满潜 '+(h-v).toFixed(1);
 let list=D.pets.map((x,i)=>[i,x]).sort((a,b)=>b[1].stats[k][1]-a[1].stats[k][1]||b[1].stats[k][0]-a[1].stats[k][0]);
 f().innerHTML=table(['品种',k+'下限',k+'上限','平均值','满值概率'],list.map(([i,x])=>{let [l,h]=x.stats[k];return[link('a/pet'+i,x.name),l,h,(l+h)/2,'1 / '+((h-l)*10+1)]}),list.findIndex(([i])=>i===ix))+'<p class="mt small">按 0.1 步长等概率计算。闪光、商人指定区间及固定预设除外。</p>'+table(['属性',...names.slice(0,4)],[['基础区间',...Object.values(pet.stats).slice(0,4).map(v=>v.join('～'))]])+'<div class="mt">'+table(['属性',...names.slice(4)],[['基础区间',...Object.values(pet.stats).slice(4).map(v=>v.join('～'))]])+'</div>'}
 }else{
 let v=D.vault;
 p.innerHTML='<h3>私人仓库预算</h3><div class="formgrid mb">'+field('已开到第几页',sel('own',range(10).map(i=>i+1),1))+field('目标页',sel('until',range(10).map(i=>i+1),5))+field('目标页已扩行',sel('oldrow',range(6),0))+field('目标页扩至',sel('endrow',range(6),0))+'</div><div id="calc"></div>';
 update=()=>{let a=+$('#own').value,b=Math.max(a,+$('#until').value);$('#until').innerHTML=opts(range(11-a).map(i=>i+a),b);$('#oldrow').disabled=b>a;if(b>a)$('#oldrow').value=0;
 let c=+$('#oldrow').value,d=Math.max(c,+$('#endrow').value),total=[0,0,0],group=i=>i<3?0:i<6?1:2;
 $('#endrow').innerHTML=opts(range(6-c).map(i=>i+c),d);
 for(let i=a+1;i<=b;i++)total[group(i)]+=v.pages[i-1];
 for(let i=c;i<d;i++)total[group(b)]+=v.rows[group(b)][i];
 f().innerHTML='<div class="cols cols3">'+v.currencies.map((t,i)=>metric(t,fmt(total[i]))).join('')+'</div><p class="small mt mb">开页累计至目标页，仅计算目标页本次新增的扩行。下表扩行按第 1 至第 5 次排列。</p>'+table(['页码','币种','开页','各次扩行费用'],v.pages.map((p,i)=>[i+1,v.currencies[group(i+1)],p?fmt(p):'已开',v.rows[group(i+1)].map(fmt).join(' / ')]),b-1)}
 }
 p.oninput=update;update()
}

function checklist(){
 const days=[['星穹塔 · 第 15 层结算','每角色每日一次，各难度共享','tower-reward',1],['活动大厅签到','仅活动开放时','growth',1]],week=[['陨星君王免费场','T60～T80 共享，默认 2 次','meteor',2],['皓月与玄阳','T70 / T80 合并计次','twins',5],['九尾狐','T70 / T80 合并计次','fox',5],['天衡古龙','T70 / T80 合并计次','dragon',5]];
 let char=get('char','默认角色'),now=Date.now()+8*36e5,w=new Date(now),weekId=new Date(now-((w.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10),dayId=new Date(now-4*36e5).toISOString().slice(0,10);
 function render(r,prefix){return r.map(([n,d,id,max])=>{let key='task.'+char+id+(id==='growth'?w.toISOString().slice(0,10):prefix),v=get(key,0);return `<div class="checkline"><div class="flex spread"><div>${link('a/'+id,'<b>'+n+'</b> '+ic('next'))}<div class="small">${d}</div></div><div class="flex">${Array.from({length:max},(_,i)=>`<button class="btn ${i<v?'primary':''}" data-task="${esc(key)}" data-v="${i+1===v?i:i+1}" aria-label="${n} 第 ${i+1} 次">${i<v?ic('check'):i+1}</button>`).join('')}</div></div></div>`}).join('')}
 main.innerHTML=crumb(link('tools','工具'),'日周清单')+pagehead('日周清单','按北京时间记录。角色和次数只保存在本机，重新打开页面自动按日期换期。')+`<div class="cols"><div class="box"><h3>每日 · ${esc(char)}</h3><div class="flex"><input aria-label="角色名" id="role" maxlength="24" style="width:62%" value="${esc(char)}"><button class="btn" onclick="put('char',$('#role').value.trim()||'默认角色');checklist()">切换角色</button></div>${render(days,dayId)}<p class="small mt">星穹塔 04:00 换日。签到按自然日记录，实际开放以活动大厅为准。</p></div><div class="box"><h3>账号周奖 · ${weekId} 起</h3>${render(week,weekId)}<p class="small mt">周一 00:00 重置。周奖按同一账号统计。</p></div></div>`
}
function render(){
 if(dlg.open)dlg.close();
 let [p,k]=location.hash.slice(1).split('/');try{k=decodeURIComponent(k||'')}catch{k=''}
 route=p||'home';navPage=({a:'guide',r:'db',check:'tools'}[route]||route);head(navPage);
 document.title=({home:'首页',a:A[k]?.title,r:D.catalog[k]?.[2],guide:C[k]?.name||'玩法百科',db:k||'资源图鉴',filter:'战利品过滤器',tools:'实用工具',patch:'版本档案',saved:'我的收藏',check:'日周清单'}[route]||'首页')+' · 未尽之境 Wiki';
 scrollTo(0,0);
 switch(route){
 case 'filter':filterEditor();break;case 'db':db(k);break;case 'r':detail(k);break;case 'check':checklist();break;
 case 'guide':guide(k);break;case 'patch':patches(k);break;case 'a':article(k);break;case 'saved':savepage();break;
 case 'tools':main.innerHTML=crumb('实用工具')+pagehead('实用工具','所有输入只在浏览器本地处理。')+tools()+section('日常管理')+link('check',art('gift')+'<span><b>日周清单</b><small>分别记录星穹塔和每周首领奖励</small></span>'+ic('next'),'row');break;
 default:home()
 }
}
document.addEventListener('click',async e=>{
 const x=e.target.closest('a,button');
 if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
 if(!x)return;
 if(x.tagName==='A'&&x.hash){if(dlg.open)dlg.close();if(x.hash===location.hash){e.preventDefault();render()}}
 if(x.dataset.save){let k=x.dataset.save;prefs=prefs.includes(k)?prefs.filter(q=>q!==k):[...prefs,k];let ok=put('saved',prefs);x.outerHTML=saveBtn(k);info(!ok?'浏览器禁用了本地存储':prefs.includes(k)?'已收藏':'已取消收藏')}
 if(x.dataset.task){put(x.dataset.task,+x.dataset.v);checklist()}
 if(x.dataset.zoom){let key=x.dataset.zoom;let [w,h,i]=D.pictures[key];popup(`<div class="flex spread mb"><span style="overflow-wrap:anywhere">${esc(key)} · ${w} × ${h}</span>${closeBtn()}</div><img class="shot" style="image-rendering:pixelated;width:min(100%,${Math.max(230,w)}px)" id="zoom" alt="图片">`);let b=await loadBundle(i);if($('#zoom'))$('#zoom').src=b[key]}
});
document.addEventListener('keydown',e=>{if(dlg.open||e.isComposing||e.target.closest('input,select,textarea'))return;if(e.key==='/'){e.preventDefault();find()}if(e.key==='Escape')$('.nav').classList.remove('open')});
async function init(){
 setTheme();D=window.offlineData||await fetch('data.json').then(r=>r.json());
 A=Object.fromEntries(D.articles.map(r=>[r.id,r]));C=Object.fromEntries(D.categories.map(r=>[r.id,r]));S=Object.fromEntries(D.sources.map(r=>[r.id,r]));
 indexes();window.addEventListener('hashchange',render);render();
 $('#footer').innerHTML=`<span>未尽之境 Wiki　·　玩家整理，非官方站点　/　公告收录至 v${D.version}</span><div class="flex">${link('patch','资料来源')}　${link('db/图片','图片资源')}　<a target="_blank" rel="noopener" href="https://github.com/ChaosSure/millionpets-wiki">GitHub ${ic('out')}</a></div>`
}
init().catch(e=>{main.innerHTML='<div class="notice">载入失败。请刷新页面，或打开完整离线版。<br>'+esc(e.message)+'</div>';console.error(e)})

