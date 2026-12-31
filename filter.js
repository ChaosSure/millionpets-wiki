'use strict';
let filterData,activeRule=0,undoStack=[];
const actions={HIGHLIGHT:'高亮',SHOW:'显示',HIDE:'隐藏'},kinds={EQUIPMENT:'装备',SURVIVAL:'生存物品',ANY:'全部',WEAPON:'武器',ARMOR:'防具',STAFF:'法杖',GEM:'宝石',SKILL_BOOK:'技能书',OTHER:'其他'};
function freshRule(n){return {id:'custom_'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)),name:'规则 '+n,enabled:true,action:'HIGHLIGHT',conditions:{categories:['EQUIPMENT']},style:{color:'#FFD700',beam:false,beamHeight:3.5,showNameTag:true,labelPrefix:'',sound:'',soundVolume:.8,soundPitch:1}}}
function initialFilter(){let r=freshRule(1);r.name='高亮秘术法杖';r.conditions.equipmentType='staff';return {version:1,preset:'custom',name:'自定义',description:'按顺序使用第一条匹配的规则',enabled:true,protectUnidentifiedHighLevel:true,protectLegendaryAndAbove:true,autoPickupBlockHidden:true,renderRange:32,rules:[r]}}
function checkData(d){
 let rec=o=>o&&typeof o==='object'&&!Array.isArray(o);
 if(!rec(d)||!Array.isArray(d.rules)||d.version!==1||d.rules.length>1500)throw Error('请选择 version 为 1、含 rules 数组的过滤器文件。');
 let ids=new Set;
 for(let r of d.rules){
 if(!rec(r)||!rec(r.conditions)||!Object.hasOwn(actions,r.action)||typeof r.name!=='string'||typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.enabled!=='boolean'||(r.style!=null&&!rec(r.style)))throw Error('规则名称、开关、动作、条件或唯一 ID 不符合格式。');
 ids.add(r.id);
 for(let k of ['categories','requiredStats','itemIds','nameContains','affixContains'])if(r.conditions[k]!=null&&(!Array.isArray(r.conditions[k])||!r.conditions[k].every(v=>typeof v==='string')))throw Error('条件 '+k+' 需要字符串数组。')
 }
}
function importData(text){
 try{let d=JSON.parse(text.replace(/^\uFEFF/,''));checkData(d);remember();filterData=d;activeRule=0;saveFilter();drawEditor();info('已导入 '+d.rules.length+' 条规则')}catch(e){info('未导入，已保留原配置。'+e.message)}
}
function remember(){if(filterData){undoStack.push([JSON.stringify(filterData),activeRule]);if(undoStack.length>35)undoStack.shift()}}
function saveFilter(){if(!put('filter',filterData))info('草稿无法写入本地，请及时导出。')}
function filterEditor(){
 if(!filterData){filterData=get('filter',null);try{checkData(filterData)}catch{filterData=initialFilter()}}
 main.innerHTML=crumb('战利品过滤器')+pagehead('战利品过滤器','导入游戏 JSON 或从示例开始。草稿仅保存在当前浏览器。',`<div class="flex"><input id="importFile" type="file" accept=".json,application/json" hidden><button class="btn" onclick="$('#importFile').click()">${ic('up')} 导入 JSON</button><button class="btn" onclick="preview()">预览</button><button class="btn primary" onclick="exportFilter()">${ic('down')} 导出 JSON</button></div>`)+`<div class="box mb"><div class="flex spread" id="switches"></div><details class="small mt"><summary>如何导入游戏 · 配置说明</summary><div class="prose"><p>先备份游戏目录 config/millionpets 下的 loot_filter.json 和 loot_filter/custom.json。可导入其中一份，下载时按需要选择文件名。导出不会自动写入游戏。</p><p>自定义档放入 config/millionpets/loot_filter/custom.json，在游戏里点「载入自定义档」，核对后保存并应用。如要两份同步，请退出游戏并备份，再替换两份。当前档路径为 config/millionpets/loot_filter.json。</p><p>规则从上到下，第一条命中生效。未核实的扩展条件会保留在导出文件中。建议先用高亮实测，再开启隐藏。${link('a/loot','查看游戏界面 →','gold')}</p></div></details></div><div id="editor" class="editor"></div>`;
 $('#importFile').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>5000000)return info('文件过大，请选择小于 5 MB 的过滤器配置');try{importData(await f.text())}catch{info('读取失败')}};
 drawEditor()
}
function fcheck(label,k,v){return `<label class="check"><input type="checkbox" data-bind="${k}" ${v?'checked':''}>${label}</label>`}
function fselect(label,k,d,val,any=false){
 let pairs=Array.isArray(d)?d:Object.entries(d);
 if(any)pairs=[['','不限'],...pairs];
 if(val!=null&&!pairs.some(x=>x[0]+''===val+''))pairs.push([val,val]);
 return field(label,`<select data-bind="${k}">${opts(pairs,val??'')}</select>`)
}
function finput(label,k,v,type='text',more=''){return field(label,`<input type="${type}" value="${esc(v)}" data-bind="${k}" ${more}>`)}
function badgeList(r){
 let c=r.conditions,t=c.equipmentType;
 return [actions[r.action],r.enabled?'':'已关',D.slots[t]||t||((c.categories||[]).map(k=>kinds[k]||k).join('、')||'不限'),c.minLevel!=null?'≥'+c.minLevel+'级':'',c.minAffixTier?'T'+c.minAffixTier+'+':'',c.requiredStats?.length?c.requiredStats.length+' 词条':''].filter(Boolean).join(' · ')
}
function ruleList(){
 $('#ruleList').innerHTML=filterData.rules.map((r,i)=>`<button class="rule ${i===activeRule?'on':''}" onclick="activeRule=${i};drawEditor()"><span class="one">${i+1}.　${esc(r.name)}</span><span class="small">${esc(badgeList(r))}</span></button>`).join('')||'<p class="empty">还没有规则</p>';
}
function warnings(){
 let r=filterData.rules[activeRule];if(!r)return;
 let c=r.conditions,w=[],sel=c.requiredStats||[],s=c.equipmentType;
 let names=sel.filter(k=>D.stats[k]?.slots?.length&&s&&!['mainhand','offhand'].includes(s)&&!D.stats[k].slots.includes(s)).map(k=>D.stats[k].name);
 if(names.length)w.push('普通装备词缀池中，该部位未列出「'+names.join('、')+'」。特殊装备可能例外。');
 if(c.defenseArchetype&&['staff','bow','one_hand_sword','ring','necklace','two_hand_axe'].includes(s))w.push('防御底材可能排除当前部位，建议检查底材限制。');
 if(c.identified===false&&sel.length)w.push('未鉴定装备可能无法按属性筛选。');
 if(!filterData.enabled||!r.enabled)w.push(!filterData.enabled?'过滤总开关已关闭。':'本条规则已关闭。');
 if(r.action==='HIDE'&&filterData.autoPickupBlockHidden)w.push('拦截拾取已开启，隐藏的物品也可能无法拾取。');
 $('#summary').innerHTML=`<b>${esc(badgeList(r))}</b>　${esc(sel.map(k=>D.stats[k]?.name||k).join(' ＋ ')||'词条不限')}${c.nameContains?.length?'<div>名称包含　'+esc(c.nameContains.join('、'))+'</div>':''}<div class="small">${esc((c.categories||[]).map(k=>kinds[k]||k).join('、'))} · ${c.implicitOnly?'仅基底词缀':'全部词缀'} · ${c.defenseArchetype==='armor'?'纯护甲':c.defenseArchetype==='shield'?'纯护盾':'底材不限'}</div>${w.length?'<div class="gold mt">'+w.map(esc).join('<br>')+'</div>':''}`;
}
function bindFilter(e){
 let t=e.target,k=t.dataset.bind;if(!k)return;
 let [part,f]=k.split('.'),r=filterData.rules[activeRule],obj=part==='p'?filterData:part==='r'?r:part==='s'?r.style:r.conditions;
 let v=t.type==='checkbox'?t.checked:t.value;
 if(t.type==='number'&&v!==''||f==='minAffixTier'&&v!=='')v=Number(v);
 if(f==='categories')v=v.split('|');
 if(['implicitOnly','identified','requireSpecialEffect'].includes(f)&&v!=='')v=v==='true';
 if(['nameContains','affixContains','itemIds'].includes(f))v=v.split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean);
 remember();
 if(!obj&&part==='s')obj=r.style={};
 if(part==='c'&&(v===''||Array.isArray(v)&&!v.length))delete obj[f];else obj[f]=v;
 saveFilter();ruleList();warnings();$('#undo').disabled=false
}
function drawEditor(){
 let d=filterData,r=d.rules[activeRule],c=r?.conditions||{},s=r?.style||{},n=d.rules.length;
 $('#switches').innerHTML=[['过滤总开关','enabled'],['拦截隐藏物品拾取','autoPickupBlockHidden'],['保护高等级未鉴定','protectUnidentifiedHighLevel'],['保护传说及以上','protectLegendaryAndAbove']].map(([t,k])=>fcheck(t,'p.'+k,d[k])).join('');
 $('#switches').onchange=bindFilter;
 const side=`<div class="side"><div class="box"><div class="flex spread mb"><b>规则顺序　${n}</b><button id="undo" class="mini" onclick="editRule('undo')" ${undoStack.length?'':'disabled'}>撤销</button></div><div id="ruleList" class="scroll"></div><div class="line"></div><div class="flex"><button class="btn" onclick="editRule('add')">＋ 新增</button><button class="btn" onclick="editRule('up')" ${activeRule===0?'disabled':''}>上移</button><button class="btn" onclick="editRule('down')" ${activeRule>=n-1?'disabled':''}>下移</button></div><p class="small mt">从上往下，第一条命中生效。</p></div><button class="link" onclick="editRule('reset')">新建空白配置</button></div>`;
 const flags=[['true','是'],['false','否']],num=(name,k,max=99999)=>finput(name,'c.'+k,c[k],'number',`min="0" max="${max}" placeholder="不限"`);
 $('#editor').innerHTML=side+(r?`<div class="box" style="min-width:0"><div class="flex spread mb"><b>编辑第 ${activeRule+1} 条</b><div class="flex">${fcheck('启用','r.enabled',r.enabled)}<button class="btn" onclick="editRule('copy')">复制</button><button class="btn danger" onclick="editRule('del')">删除</button></div></div>
 <div class="formgrid">${finput('规则名称','r.name',r.name)}${fselect('显示方式','r.action',actions,r.action)}${fselect('物品类别','c.categories',kinds,(c.categories||['ANY']).join('|'))}${fselect('武器或装备部位','c.equipmentType',D.slots,c.equipmentType,true)}
 ${num('最低装备等级','minLevel')}${fselect('最低词缀阶级','c.minAffixTier',[2,3,4,5,6].map(n=>[n,'T'+n+' 及以上']),c.minAffixTier,true)}
 ${fselect('防御底材','c.defenseArchetype',{armor:'纯护甲',shield:'纯护盾'},c.defenseArchetype,true)}${fselect('匹配范围','c.implicitOnly',[['','全部词缀'],['true','仅基底词缀'],['false','全部词缀（显式）']],c.implicitOnly)}</div>
 <div class="line"></div><div class="flex spread"><b>必须同时包含的词条</b><button class="btn" onclick="statOptions()">＋ 添加词条</button></div><div id="chosenStats" class="tags mt"></div><div id="summary" class="notice mt"></div>
 <details class="mt" id="styleopts"><summary>高亮颜色、标签与声音</summary><div class="formgrid">${finput('颜色','s.color',s.color||'#ffd700','color')}${finput('名称前缀','s.labelPrefix',s.labelPrefix)}${fcheck('光柱','s.beam',s.beam)}${fcheck('显示名称','s.showNameTag',s.showNameTag)}${finput('光柱高度','s.beamHeight',s.beamHeight,'number','min="0" step="0.1"')}${finput('音效 ID','s.sound',s.sound)}${finput('音量','s.soundVolume',s.soundVolume,'number','min="0" step="0.1"')}${finput('音高','s.soundPitch',s.soundPitch,'number','min="0" step="0.1"')}</div></details>
 <details class="mt"><summary>扩展条件与兼容字段</summary><p class="small mb">客户端结构中的附加字段，部分旧版功能可能不生效。留空表示不限制。</p><div class="formgrid">${fselect('最低品质','c.minQuality',D.qualities,c.minQuality,true)}${fselect('最高品质','c.maxQuality',D.qualities,c.maxQuality,true)}${num('最高等级','maxLevel')}${fselect('已鉴定','c.identified',flags,c.identified,true)}${num('最少宝石孔','minGemSlots',10)}${num('最低宝石总等级','minTotalGemLevel')}${fselect('特殊效果','c.requireSpecialEffect',flags,c.requireSpecialEffect,true)}${finput('包含名称（逗号分隔）','c.nameContains',c.nameContains?.join(','))}${finput('词缀文字（逗号分隔）','c.affixContains',c.affixContains?.join(','))}${finput('物品 ID（逗号分隔）','c.itemIds',c.itemIds?.join(','))}${finput('显示距离','p.renderRange',d.renderRange,'number','min="0"')}</div></details>
 <div class="line"></div><div class="flex spread"><button class="btn" onclick="editRule('clear')">清除条件</button><div class="flex"><button class="btn" onclick="preview()">预览 JSON</button><button class="btn primary" onclick="exportFilter()">${ic('down')} 导出配置</button></div></div></div>`:'<div class="empty box">点击「新增」添加第一条规则。</div>');
 $('#editor').onchange=bindFilter;ruleList();
 if(r){drawStats();warnings();let item=$('.rule.on');if(item)$('#ruleList').scrollTop=Math.max(0,item.offsetTop-$('#ruleList').offsetTop-210)}
}
function drawStats(){let c=filterData.rules[activeRule].conditions;$('#chosenStats').innerHTML=(c.requiredStats||[]).map((k,i)=>`<button class="pill on" title="移除 ${esc(k)}" onclick="removeStat(${i})">${esc(D.stats[k]?.name||k)} ×</button>`).join('')||'<span class="small">不限词条</span>'}
function removeStat(i){remember();let c=filterData.rules[activeRule].conditions;c.requiredStats.splice(i,1);if(!c.requiredStats.length)delete c.requiredStats;saveFilter();drawEditor()}
function editRule(op){
 let a=filterData.rules,i=activeRule;
 if(op==='undo'){if(!undoStack.length)return;let [s,j]=undoStack.pop();filterData=JSON.parse(s);activeRule=j}
 else{
 if(['reset','del','clear'].includes(op)&&!confirm(({reset:'清空编辑器并新建空白配置？',del:'删除这条规则？',clear:'清除当前规则的筛选条件？'})[op]))return;
 remember();
 if(op==='add'){activeRule=a.length;a.push(freshRule(a.length+1))}
 if(op==='copy'){let r=structuredClone(a[i]);r.id=freshRule(1).id;r.name+=' 副本';a.splice(i+1,0,r);activeRule++}
 if(op==='up'||op==='down'){let j=i+(op==='up'?-1:1);if(a[j]){[a[i],a[j]]=[a[j],a[i]];activeRule=j}}
 if(op==='del'){a.splice(i,1);activeRule=Math.max(0,Math.min(i,a.length-1))}
 if(op==='clear')a[i].conditions={categories:['EQUIPMENT']};
 if(op==='reset'){filterData=initialFilter();filterData.rules=[];activeRule=0}
 }
 saveFilter();drawEditor()
}
function statOptions(){
 let c=filterData.rules[activeRule].conditions,sel=new Set(c.requiredStats||[]),list=Object.entries(D.stats),type=c.equipmentType;
 popup(`<div class="flex spread mb"><h3>选择词条 · ${list.length} 项</h3>${closeBtn()}</div><input id="statSearch" type="search" placeholder="按名称或词条 ID 查找"><div class="flex mt mb"><label class="check"><input type="checkbox" id="only">只看已选</label>${type?'<label class="check"><input type="checkbox" id="slotOnly">只看部位记录</label>':''}</div><div class="options" id="statList"></div><div class="flex spread mt"><span id="selectedN" class="small"></span><button class="btn primary" id="confirmStats">确认选择</button></div>`);
 const refresh=()=>{let q=norm($('#statSearch').value);$('#statList').innerHTML=list.map(([k,v],i)=>!norm(k+v.name).includes(q)||($('#only').checked&&!sel.has(k))||($('#slotOnly')?.checked&&!v.slots.includes(type))?'':`<button class="${sel.has(k)?'on':''}" data-stat="${i}">${sel.has(k)?'✓ ':''}${esc(v.name)}<small>${esc(k)}</small></button>`).join('')||'<p class="empty">没有匹配的词条</p>';$('#selectedN').textContent=sel.size+' 项，必须全部命中'};
 $('#statList').onclick=e=>{let b=e.target.closest('[data-stat]');if(!b)return;let k=list[+b.dataset.stat][0];if(sel.has(k))sel.delete(k);else sel.add(k);refresh()};
 $('#statSearch').oninput=refresh;$('#only').onchange=refresh;if($('#slotOnly'))$('#slotOnly').onchange=refresh;
 $('#confirmStats').onclick=()=>{remember();if(sel.size)c.requiredStats=[...sel];else delete c.requiredStats;saveFilter();dlg.close();drawEditor()};refresh();$('#statSearch').focus();
}
function preview(){popup(`<div class="flex spread mb"><h3>JSON 预览</h3>${closeBtn()}</div><textarea rows="16" readonly id="jsonview">${esc(JSON.stringify(filterData,null,2))}</textarea><button class="btn mt" onclick="$('#jsonview').select();document.execCommand('copy')">复制 JSON</button>`)}
function exportFilter(){
 try{
 checkData(filterData);
 for(let r of filterData.rules){let c=r.conditions;
 if(!r.name.trim())throw Error('请补充规则名称');
 for(let k of ['minLevel','maxLevel','minAffixTier','minGemSlots','minTotalGemLevel'])if(c[k]!=null&&(!Number.isInteger(c[k])||c[k]<0))throw Error('等级和孔数应为非负整数');
 if(c.minLevel!=null&&c.maxLevel!=null&&c.minLevel>c.maxLevel)throw Error('最低等级不能超过最高等级');
 if(c.minGemSlots>10)throw Error('最多 10 个宝石孔');
 if(c.minQuality&&c.maxQuality&&Object.keys(D.qualities).indexOf(c.minQuality)>Object.keys(D.qualities).indexOf(c.maxQuality))throw Error('最低品质不能超过最高品质')
 }
 }catch(e){info(e.message);return}
 popup(`<div class="flex spread mb"><h3>导出 ${filterData.rules.length} 条规则</h3>${closeBtn()}</div><p class="muted mb">两种文件名使用相同的规则内容。请先备份游戏里的原文件。</p><div class="stack"><button class="btn primary" onclick="downloadRules('custom.json')">下载自定义档 custom.json</button><button class="btn" onclick="downloadRules('loot_filter.json')">下载当前档 loot_filter.json</button></div>`)
}
function downloadRules(name){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(filterData,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500);dlg.close()}

