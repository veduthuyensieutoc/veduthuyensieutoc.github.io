function seed(){
 return ['Tham quan trong ngày','Oriental Type 1','Oriental Type 2','Royal Palace','Majestic','Royal King'].map((name,i)=>({name,time:i?'12:00':'08:00',price:[850000,3500000,4200000,5500000,6800000,9000000][i],child:i?0:550000,cap:i?4:260}))
}
function todayVN(){return new Date(Date.now()+25200000).toISOString().slice(0,10)}
function check(ok,msg){if(!ok)throw Error(msg)}
function left(s,i,date){return s.trips[i].cap-s.orders.filter(o=>o.i===i&&o.date===date&&o.status!=='Đã hủy').reduce((n,o)=>n+o.qty,0)}
function run(s,p,admin,id){
 let {i,date,a,c,rooms,name,phone}=p
 let t=s.trips[i]
 if(p.op==='availability'||p.op==='book'){
 check(/^\d{4}-\d\d-\d\d$/.test(date)&&date>=todayVN()&&new Date(date).toISOString().slice(0,10)===date,'Ngày đi không hợp lệ')
 let trips=s.trips.map((v,k)=>({...v,left:left(s,k,date)}))
 if(p.op==='availability')return trips
 check(Number.isInteger(i)&&t&&[a,c,rooms].every(n=>Number.isInteger(n)&&n>=0&&n<=260)&&a>0,'Kiểm tra số khách')
 check(!i||(rooms>0&&a>=rooms&&a+c<=rooms*2),'Mỗi phòng cần ít nhất 1 người lớn và tối đa 2 khách')
 check(typeof name==='string'&&name.trim().length>=2&&name.length<=70&&/^0\d{9}$/.test(phone),'Kiểm tra họ tên và số điện thoại 10 chữ số')
 let qty=i?rooms:a+c
 check(qty<=trips[i].left,'Không đủ chỗ. Vui lòng chọn lại.')
 let o={id,i,date,a,c,qty,name:name.trim(),phone,trip:t.name,time:t.time,total:i?rooms*t.price:a*t.price+c*t.child,status:'Chờ xác nhận',created:new Date().toISOString()}
 s.orders.unshift(o);return o
 }
 check(admin,'Mật khẩu không đúng')
 if(p.op==='save'){
 check(Number.isInteger(i)&&t&&[p.price,p.child,p.cap].every(n=>Number.isInteger(n)&&n>=0&&n<=1e9)&&p.price>0&&p.cap<=260&&/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time),'Kiểm tra giá, giờ và sức chứa')
 check(!s.orders.some(o=>o.i===i&&o.date>=todayVN()&&t.cap-left(s,i,o.date)>p.cap),'Sức chứa thấp hơn số đã đặt')
 Object.assign(t,{price:p.price,child:p.child,cap:p.cap,time:p.time})
 }else if(p.op==='status'){
 let o=s.orders.find(v=>v.id===p.id)
 check(o&&o.status!=='Đã hủy'&&['Đã xác nhận','Đã hủy'].includes(p.status),'Đơn không còn khả dụng')
 o.status=p.status
 }else check(p.op==='list','Yêu cầu không hợp lệ')
 return s
}
