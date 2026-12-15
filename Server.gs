function doPost(e){
 const lock=LockService.getScriptLock()
 let out
 try{
 const p=JSON.parse(e.postData.contents),env=PropertiesService.getScriptProperties(),key=env.getProperty('ADMIN_KEY')
 if(!key)throw Error('Chưa cấu hình ADMIN_KEY')
 lock.waitLock(15000)
 const db=SpreadsheetApp.getActiveSpreadsheet()
 const sheet=db.getSheetByName('Lamour')||db.insertSheet('Lamour')
 const rows=sheet.getDataRange().getValues().map(r=>r[0])
 const s={trips:rows[0]?JSON.parse(rows[0]):seed(),orders:rows.slice(1).filter(Boolean).map(x=>JSON.parse(x)).reverse()}
 const value=run(s,p,p.key===key,'LA-'+Utilities.getUuid().slice(0,12).toUpperCase())
 if(!rows[0]||p.op==='save')sheet.getRange(1,1).setValue(JSON.stringify(s.trips))
 if(p.op==='book')sheet.appendRow([JSON.stringify(value)])
 if(p.op==='status')sheet.getRange(s.orders.length+1-s.orders.findIndex(o=>o.id===p.id),1).setValue(JSON.stringify(s.orders.find(o=>o.id===p.id)))
 SpreadsheetApp.flush()
 lock.releaseLock()
 out={value}
 if(p.op==='book'){
 try{notifyBot(value)}catch(err){console.warn('Telegram thất bại '+value.id);out.warning=true}
 }
 }catch(err){out={error:err.message}}finally{if(lock.hasLock())lock.releaseLock()}
 return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON)
}
function notifyBot(o){
 const env=PropertiesService.getScriptProperties()
 const text=['⚓ Đơn mới '+o.id,o.trip+' • '+o.date+' '+o.time,o.name+' • '+o.phone,o.a+' người lớn, '+o.c+' trẻ em'+(o.i?' • '+o.qty+' phòng':''),o.total.toLocaleString('vi-VN')+' đ'].join('\n')
 const res=UrlFetchApp.fetch('https://api.telegram.org/bot'+env.getProperty('BOT_TOKEN')+'/sendMessage',{method:'post',contentType:'application/json',payload:JSON.stringify({chat_id:env.getProperty('CHAT_ID'),text}),muteHttpExceptions:true})
 if(!JSON.parse(res.getContentText()).ok)throw Error('Telegram chưa kết nối')
}
function testBot(){SpreadsheetApp.getActiveSpreadsheet().getName();notifyBot({id:'TEST',trip:'Kiểm tra kết nối',date:todayVN(),time:'',name:'L’Amour',phone:'',a:0,c:0,total:0})}
