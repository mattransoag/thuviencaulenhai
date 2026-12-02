/**
 * MTTQ An Giang - public read + anonymous aggregate usage.
 * Administration is exclusively through the owner's private Google Sheet.
 * No public prompt mutation, login, password or administrative token endpoint.
 */
const PROP = PropertiesService.getScriptProperties();
const HEADERS = ['id','nhom','icon','ten','moTa','prompt','fileCanCo','huongDan','tuKhoa','thuTu','noiBat','trangThai'];
const EVENTS = ['visit','open','copy','download','build','ai'];
function setupOwner() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) throw new Error('Mở Apps Script từ Google Sheets riêng của anh.');
  PROP.setProperty('SHEET_ID',ss.getId());
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  ensureSheet_(ss,'Prompts',HEADERS);
  ensureSheet_(ss,'Usage',['date',...EVENTS]);
  ensureSheet_(ss,'PromptUsage',['date','id','open','copy','download']);
}
function ensureSheet_(ss,name,headers) {
  const sh=ss.getSheetByName(name)||ss.insertSheet(name);
  if(sh.getLastRow()===0){sh.appendRow(headers);sh.setFrozenRows(1);}
  return sh;
}
function ss_(){const id=PROP.getProperty('SHEET_ID');if(!id)throw new Error('Not configured');return SpreadsheetApp.openById(id);}
function publicPrompts_(){
  const rows=ss_().getSheetByName('Prompts').getDataRange().getValues().slice(1);
  return rows.filter(r=>r[0]&&r[3]&&r[5]&&String(r[11]).trim().toUpperCase()==='BẬT').map(r=>{
    const o={};HEADERS.forEach((k,i)=>o[k]=r[i]);o.id=String(o.id);o.thuTu=Number(o.thuTu)||999;o.noiBat=o.noiBat===true||['1','true','có','bật'].includes(String(o.noiBat).toLowerCase());return o;
  }).sort((a,b)=>a.thuTu-b.thuTu);
}
function totals_(){
  const rows=ss_().getSheetByName('Usage').getDataRange().getValues().slice(1);
  const total=Object.fromEntries(EVENTS.map(k=>[k,0])),today=Object.assign({},total),day=day_();
  rows.forEach(r=>{const d=r[0] instanceof Date?Utilities.formatDate(r[0],'Asia/Ho_Chi_Minh','yyyy-MM-dd'):String(r[0]);EVENTS.forEach((k,i)=>{const n=Number(r[i+1])||0;total[k]+=n;if(d===day)today[k]+=n;});});
  return {total,today};
}
function day_(){return Utilities.formatDate(new Date(),'Asia/Ho_Chi_Minh','yyyy-MM-dd');}
function json_(value,cb){
  const body=JSON.stringify(value).replace(/</g,'\\u003c');
  if(cb&&/^[A-Za-z_$][A-Za-z0-9_$]{0,100}$/.test(cb))return ContentService.createTextOutput(cb+'('+body+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e){
  const p=e&&e.parameter||{};
  try{if(p.api==='stats')return json_({ok:true,data:totals_()},p.callback);if(p.api==='prompts')return json_({ok:true,data:publicPrompts_()},p.callback);return json_({ok:false,error:'Unknown API'},p.callback);}
  catch(err){return json_({ok:false,error:'Service unavailable'},p.callback);}
}
function doPost(e){
  const p=e&&e.parameter||{};
  if(p.api!=='event'||!EVENTS.includes(p.event)||!(/^[a-zA-Z0-9_-]{12,80}$/).test(p.eventId||''))return json_({ok:false});
  const id=String(p.id||'');
  if(id&&!/^[a-zA-Z0-9_-]{1,80}$/.test(id))return json_({ok:false});
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(4000))return json_({ok:false});
  try{
    const cache=CacheService.getScriptCache(),key='ev_'+p.eventId;
    if(cache.get(key))return json_({ok:true,duplicate:true});
    const ss=ss_(),day=day_(),sh=ss.getSheetByName('Usage');
    increment_(sh,day,'',EVENTS,p.event);
    if(id&&['open','copy','download'].includes(p.event))increment_(ss.getSheetByName('PromptUsage'),day,id,['open','copy','download'],p.event);
    cache.put(key,'1',21600);SpreadsheetApp.flush();return json_({ok:true});
  }catch(err){return json_({ok:false});}finally{lock.releaseLock();}
}
function increment_(sh,day,id,events,event){
  const n=sh.getLastRow(),width=1+(id?1:0)+events.length;
  const values=n>1?sh.getRange(2,1,n-1,width).getValues():[];
  const found=values.findIndex(r=>(r[0] instanceof Date?Utilities.formatDate(r[0],'Asia/Ho_Chi_Minh','yyyy-MM-dd'):String(r[0]))===day&&(!id||String(r[1])===id));
  const col=1+(id?1:0)+events.indexOf(event);
  if(found>=0)sh.getRange(found+2,col+1).setValue((Number(values[found][col])||0)+1);
  else{const row=[day,...(id?[id]:[]),...events.map(k=>k===event?1:0)];sh.appendRow(row);}
}
