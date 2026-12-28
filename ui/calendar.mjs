// ical.js 2.2.1, MPL-2.0. Source: https://github.com/kewisch/ical.js/tree/v2.2.1
import ICAL from './ical.mjs'
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function convert(t,prop){
 const tz=prop?.getParameter('tzid')
 if(t.isDate||!tz||t.zone.tzid!=='floating')return t.toJSDate()
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const target=Date.UTC(t.year,t.month-1,t.day,t.hour,t.minute)
 let val=target
 for(let i=0;i<3;i++){
  const p=Object.fromEntries(fmt.formatToParts(val).map(x=>[x.type,x.value]))
  val+=target-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)
 }
 return new Date(val)
}
export function parseCalendar(raw,from,show){
 if(!/^BEGIN:VCALENDAR/i.test(raw.trim())||!raw.trim().endsWith('END:VCALENDAR'))throw Error()
 const cal=new ICAL.Component(ICAL.parse(raw.trim()))
 for(const tz of cal.getAllSubcomponents('vtimezone'))ICAL.TimezoneService.register(tz)
 const end=new Date(from+'T00:00:00');end.setDate(end.getDate()+91)
 const rows=new Map(),components=cal.getAllSubcomponents('vevent'),exceptions=new Map()
 for(const c of components)if(c.hasProperty('recurrence-id')){
  const uid=c.getFirstPropertyValue('uid')
  if(!exceptions.has(uid))exceptions.set(uid,[])
  exceptions.get(uid).push(c)
 }
 let count=0
 for(const c of components){
  if(c.hasProperty('recurrence-id')||c.getFirstPropertyValue('status')==='CANCELLED')continue
  const ev=new ICAL.Event(c,{exceptions:exceptions.get(c.getFirstPropertyValue('uid'))||[]})
  const iter=ev.isRecurring()?ev.iterator():null
  do{
   if(++count>60000)throw Error()
   const occ=iter?iter.next():ev.startDate
   if(!occ)break
   const info=iter?ev.getOccurrenceDetails(occ):{item:ev,startDate:occ,endDate:ev.endDate}
   const item=info.item.component
   if(item.getFirstPropertyValue('transp')==='TRANSPARENT'||item.getFirstPropertyValue('status')==='CANCELLED')continue
   const prop=item.getFirstProperty('dtstart'),a=convert(info.startDate,prop),b=convert(info.endDate,item.getFirstProperty('dtend')||prop)
   if(a>=end&&item===c)break
   if(b<=a)b.setMinutes(b.getMinutes()+(info.startDate.isDate?1440:30))
   if(key(b)<from)continue
   const cursor=new Date(Math.max(+a,+new Date(from+'T00:00:00')))
   while(cursor<b&&cursor<end){
    const date=key(cursor),start=cursor.getHours()*60+cursor.getMinutes(),finish=key(b)===date?b.getHours()*60+b.getMinutes():1440
    const label=show?String(info.item.summary||'Occupé').slice(0,100):'Occupé'
    if(finish>start)rows.set(JSON.stringify([date,start,finish,label]),{date,start,end:finish,label,type:'Obligatoire',imported:true})
    if(rows.size>3000)throw Error()
    cursor.setHours(24,0,0,0)
   }
  }while(iter)
 }
 return [...rows.values()]
}
if(typeof self!=='undefined')self.onmessage=e=>{try{self.postMessage(parseCalendar(...e.data))}catch{self.postMessage(null)}}
