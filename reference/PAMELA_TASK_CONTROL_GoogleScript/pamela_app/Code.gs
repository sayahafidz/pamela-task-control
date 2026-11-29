const SHEET_NAME = 'Task Register SDM';
const DRIVE_FOLDER_NAME = 'PAMELA TASK CONTROL - Lampiran';
// Columns are compatible with the user's workbook: A ID, B Task, C PIC, D Source, E Deadline, F Status, G Completed date, H Links, I Notes.

function doGet(){
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('PAMELA TASK CONTROL').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function getSheet_(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  let sh=ss.getSheetByName(SHEET_NAME);
  if(!sh) sh=ss.insertSheet(SHEET_NAME);
  if(sh.getLastRow()<2){
    sh.getRange(1,1,2,9).setValues([['ID Tugas','Nama Tugas','PIC','Sumber Tugas','Deadline','Status','Tanggal Selesai','Link Lampiran','Kendala/Keterangan'],['','','','','','','','','']]);
  }
  return sh;
}
function getData(){
  const sh=getSheet_(), last=sh.getLastRow();
  if(last<3) return {tasks:[],dashboard:dashboardFrom_([]),people:[]};
  const rows=sh.getRange(3,1,last-2,9).getValues();
  const tasks=rows.filter(r=>r[0]||r[1]).map(r=>({id:String(r[0]||''),name:String(r[1]||''),pic:String(r[2]||''),source:String(r[3]||''),deadline:dateString_(r[4]),status:String(r[5]||'Belum Mulai'),completed:dateString_(r[6]),links:String(r[7]||''),notes:String(r[8]||''),overdue:isOverdue_(r[4],r[5])}));
  return {tasks,dashboard:dashboardFrom_(tasks),people:[...new Set(tasks.map(t=>t.pic).filter(Boolean))].sort()};
}
function dateString_(v){ if(!v)return ''; if(v instanceof Date)return Utilities.formatDate(v,Session.getScriptTimeZone(),'yyyy-MM-dd'); return String(v); }
function isOverdue_(deadline,status){ if(!deadline||status==='Selesai')return false; const d=new Date(deadline); const today=new Date(); today.setHours(0,0,0,0); d.setHours(0,0,0,0); return d<today; }
function dashboardFrom_(tasks){
 const total=tasks.length, done=tasks.filter(t=>t.status==='Selesai').length;
 const due=tasks.filter(t=>t.deadline && new Date(t.deadline+'T00:00:00')<=new Date(new Date().toDateString()));
 const ontime=tasks.filter(t=>t.status==='Selesai'&&t.completed&&t.deadline&&new Date(t.completed+'T00:00:00')<=new Date(t.deadline+'T00:00:00')).length;
 const overdue=tasks.filter(t=>t.deadline&&((t.status==='Selesai'&&t.completed&&new Date(t.completed+'T00:00:00')>new Date(t.deadline+'T00:00:00'))||(t.status!=='Selesai'&&new Date(t.deadline+'T00:00:00')<new Date()))).length;
 const dueCount=due.length; const percent=dueCount?Math.round(ontime/dueCount*100):0;
 const map={}; tasks.forEach(t=>{if(!t.pic)return; if(!map[t.pic])map[t.pic]={pic:t.pic,total:0,completed:0,ontime:0,late:0}; const p=map[t.pic];p.total++;if(t.status==='Selesai'){p.completed++;if(t.completed&&t.deadline&&new Date(t.completed+'T00:00:00')<=new Date(t.deadline+'T00:00:00'))p.ontime++;else p.late++;}});
 const ranking=Object.values(map).sort((a,b)=>b.ontime-a.ontime||b.total-a.total);
 return {total,done,ontime,overdue,percent,dueCount,ranking};
}
function saveTask(obj){
 const sh=getSheet_(); const last=sh.getLastRow(); let rows=last>=3?sh.getRange(3,1,last-2,9).getValues():[];
 let id=obj.id||('SDM-'+Utilities.formatString('%03d',Math.max(1,rows.length+1))); let rowIndex=-1;
 for(let i=0;i<rows.length;i++)if(String(rows[i][0])===id){rowIndex=i+3;break;}
 const completed=obj.status==='Selesai'?(obj.completed||Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd')):'';
 const row=[id,obj.name,obj.pic,obj.source,obj.deadline?new Date(obj.deadline+'T00:00:00'): '',obj.status,completed,obj.links||'',obj.notes||''];
 if(rowIndex>0)sh.getRange(rowIndex,1,1,9).setValues([row]); else sh.appendRow(row);
 return {ok:true,id};
}
function deleteTask(id){const sh=getSheet_(),last=sh.getLastRow();if(last<3)return false;const vals=sh.getRange(3,1,last-2,1).getValues();for(let i=0;i<vals.length;i++)if(String(vals[i][0])===id){sh.deleteRow(i+3);return true;}return false;}
function uploadAttachment(id,name,mime,data){
 const folder=getFolder_();const bytes=Utilities.base64Decode(data);const blob=Utilities.newBlob(bytes,mime,name);const file=folder.createFile(blob);file.setDescription('Lampiran tugas '+id+' - PAMELA TASK CONTROL');
 const sh=getSheet_(),last=sh.getLastRow();if(last>=3){const ids=sh.getRange(3,1,last-2,1).getValues();for(let i=0;i<ids.length;i++)if(String(ids[i][0])===id){const cell=sh.getRange(i+3,8);const old=String(cell.getValue()||'');cell.setValue(old?old+'\n'+file.getUrl():file.getUrl());break;}}
 return {url:file.getUrl(),name:file.getName()};
}
function getFolder_(){const it=DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);return it.hasNext()?it.next():DriveApp.createFolder(DRIVE_FOLDER_NAME);}
