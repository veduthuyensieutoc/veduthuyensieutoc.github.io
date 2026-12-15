
const $=id=>document.getElementById(id),money=n=>n.toLocaleString('vi-VN')+' ₫',admin=location.pathname.endsWith('admin.html')||location.hash==='#admin'
let trips=[],data,key='',seq=0
$('demo').hidden=!!API
async function api(p){
 if(API){
 const res=await fetch(API,{method:'POST',body:JSON.stringify({...p,key})})
 const out=await res.json()
 if(out.error)throw Error(out.error)
 return out.value
 }
 const s=JSON.parse(localStorage.lamourV1||'null')||{trips:seed(),orders:[]}
 const result=run(s,p,admin,'LA-'+crypto.randomUUID().slice(0,12).toUpperCase())
 localStorage.lamourV1=JSON.stringify(s)
 return result
}
function options(id,ts){
 let el=$(id),i=el.selectedIndex
 el.replaceChildren(...ts.map((t,k)=>new Option((k?'Nghỉ đêm · ':'')+t.name,k)))
 el.selectedIndex=Math.max(0,i)
}
function calc(){
 const i=+$('trip').value,t=trips[i]
 if(!t)return
 $('roomLabel').hidden=!i
 $('hour').value=t.time
 $('detail').textContent='Còn '+t.left+(i?' phòng · '+money(t.price)+'/phòng · 1–2 khách, tối thiểu 1 người lớn/phòng':' chỗ · '+money(t.price)+'/người lớn · '+money(t.child)+'/trẻ em')
 $('total').textContent=money(i?t.price*$('rooms').value:t.price*$('adult').value+t.child*$('child').value)
}
async function load(){
 let n=++seq
 $('send').disabled=true
 try{
 let ts=await api({op:'availability',date:$('day').value})
 if(n!==seq)return
 trips=ts;options('trip',ts);calc();$('err').textContent='';$('send').disabled=false
 }catch(e){$('err').textContent=e.message}
}
if(!admin){
 $('day').min=todayVN();$('day').value=new Date(Date.now()+111600000).toISOString().slice(0,10)
 $('day').onchange=load;$('booking').oninput=calc;load()
 $('booking').onsubmit=async e=>{
 e.preventDefault();$('send').disabled=true;$('err').textContent='Đang ghi nhận…'
 try{
 let o=await api({op:'book',i:+$('trip').value,date:$('day').value,a:+$('adult').value,c:+$('child').value,rooms:+$('rooms').value,name:$('customer').value,phone:$('phone').value})
 $('booking').hidden=true;$('receipt').hidden=false
 $('receipt').innerHTML='<h2>'+(API?'Đã nhận yêu cầu':'Đã lưu đơn thử')+'</h2><b>'+o.id+'</b><p>'+o.trip+' · '+o.date+' · '+o.time+'</p><p>'+o.a+' người lớn, '+o.c+' trẻ em · '+money(o.total)+'</p><p>Chờ xác nhận · Đây chưa phải vé lên tàu.</p><button onclick="location.reload()">Đặt thêm vé</button>'
 }catch(x){$('err').textContent=x.message;$('send').disabled=false}
 }
}else{
 $('guest').hidden=true;$('login').hidden=false;$('nav').href='index.html';$('nav').textContent='← Đặt vé'
 if(!API){$('passlabel').hidden=true;$('enter').textContent='Mở quản lý bản thử'}
}
function fields(){
 let i=+$('product').value,t=data.trips[i]
 $('fare').value=t.price;$('kid').value=t.child;$('cap').value=t.cap;$('start').value=t.time;$('cl').hidden=!!i
}
function render(){
 let list=data.orders.filter(o=>(!$('filter').value||o.date===$('filter').value)&&(!$('state').value||o.status===$('state').value)&&(o.name+o.phone+o.id).toLowerCase().includes($('query').value.trim().toLowerCase()))
 $('stats').textContent=list.length+' đơn · Tổng giá trị đã xác nhận '+money(list.reduce((n,o)=>n+(o.status==='Đã xác nhận'?o.total:0),0))
 $('orders').replaceChildren()
 for(let o of list){
 let el=document.createElement('article')
 el.innerHTML='<strong></strong><h3></h3><div></div><p></p>'
 el.children[0].textContent=o.id+' · '+o.status
 el.children[1].textContent=o.name+' · '+o.phone
 el.children[2].textContent=o.trip+' · '+o.date+' lúc '+o.time
 el.children[3].textContent=o.a+' người lớn, '+o.c+' trẻ em'+(o.i?' · '+o.qty+' phòng':'')+' · '+money(o.total)
 if(o.status!=='Đã hủy')for(let status of ['Đã xác nhận','Đã hủy']){
 if(o.status===status)continue
 let b=document.createElement('button');b.textContent=status==='Đã hủy'?'Hủy đơn':'Xác nhận';if(status==='Đã hủy')b.className='sub'
 b.onclick=()=>{if(confirm(b.textContent+' '+o.id+'?'))manage({op:'status',id:o.id,status})};el.append(b,' ')
 }
 $('orders').append(el)
 }
}
async function manage(p={op:'list'}){
 try{data=await api(p);$('login').hidden=true;$('desk').hidden=false;options('product',data.trips);fields();render();if(p.op==='save')alert('Đã lưu cấu hình')}
 catch(e){alert(e.message)}
}
$('auth').onsubmit=e=>{e.preventDefault();key=$('pass').value;$('pass').value='';manage()}
$('product').onchange=fields;$('refresh').onclick=()=>manage()
for(let id of ['query','filter','state'])$(id).oninput=render
$('edit').onsubmit=e=>{e.preventDefault();manage({op:'save',i:+$('product').value,time:$('start').value,price:+$('fare').value,child:+$('kid').value,cap:+$('cap').value})}
