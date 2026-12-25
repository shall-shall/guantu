// Educational implementations. Not predictions; solar positions are approximate.
'use strict';
const mod=(n,m)=>((n%m)+m)%m;
const stems='甲乙丙丁戊己庚辛壬癸', branches='子丑寅卯辰巳午未申酉戌亥';
const elements=['木','木','火','火','土','土','金','金','水','水'];
const branchElements=['水','土','木','木','土','火','火','土','金','金','土','水'];
const terms=['春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至','小寒','大寒','立春','雨水','惊蛰'];
const signs=['白羊座','金牛座','双子座','巨蟹座','狮子座','处女座','天秤座','天蝎座','射手座','摩羯座','水瓶座','双鱼座'];
const palaces=['','坎一','坤二','震三','巽四','中五','乾六','兑七','艮八','离九'];
const stars=['','天蓬','天芮','天冲','天辅','天禽','天心','天柱','天任','天英'];
const doors=['','休门','死门','伤门','杜门','','开门','惊门','生门','景门'];
const gods=['值符','螣蛇','太阴','六合','白虎','玄武','九地','九天'];
const ring=[1,8,3,4,9,2,7,6], instruments='戊己庚辛壬癸丁丙乙';
const juTable=[[3,9,6],[4,1,7],[5,2,8],[4,1,7],[5,2,8],[6,3,9],[9,3,6],[8,2,5],[7,1,4],[2,5,8],[1,4,7],[9,3,6],[7,1,4],[6,9,3],[5,8,2],[6,9,3],[5,8,2],[4,7,1],[1,7,4],[2,8,5],[3,9,6],[8,5,2],[9,6,3],[1,7,4]];
function longitude(ms){const D=ms/86400000+2440587.5-2451545;const g=mod(357.529+0.98560028*D,360)*Math.PI/180;return mod(280.459+0.98564736*D+1.915*Math.sin(g)+0.020*Math.sin(2*g),360)}
function cycle(i){return stems[mod(i,10)]+branches[mod(i,12)]}
function fromPair(s,b){for(let i=0;i<60;i++)if(i%10===s&&i%12===b)return i;throw Error('invalid sexagenary pair')}
function compute(date,time,offset,roll23=false){
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))throw Error('请输入完整日期与时刻。');
const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number);
if(y<1900||y>2100||!Number.isFinite(offset)||offset< -12||offset>14||h>23||min>59)throw Error('仅支持1900—2100年及 UTC−12 至 UTC+14。');
const civil=Date.UTC(y,m-1,d,h,min);if(new Date(civil).getUTCDate()!==d||new Date(civil).getUTCMonth()!==m-1)throw Error('日期无效。');
const L=longitude(civil-offset*3600000);
const effectiveYear=y-((m<=2&&L>=270&&L<315)?1:0);
const year=mod(effectiveYear-1984,60),monthNo=Math.floor(mod(L-315,360)/30);
const month=fromPair(mod((year%10%5)*2+2+monthNo,10),mod(monthNo+2,12));
const jdn=Math.floor(Date.UTC(y,m-1,d)/86400000)+2440588+(roll23&&h===23?1:0);
const day=mod(jdn+49,60),hourBranch=Math.floor((h+1)/2)%12,hour=fromPair(mod((day%10%5)*2+hourBranch,10),hourBranch);
const termIndex=Math.floor(L/15),signIndex=Math.floor(L/30),nearBoundary=Math.min(mod(L,15),15-mod(L,15))<.08;
return {L,year,month,day,hour,jdn,monthNo,effectiveYear,termIndex,signIndex,nearBoundary};
}
function qimen(c){
const yang=c.termIndex<6||c.termIndex>=18,step=yang?1:-1;
const headDay=mod(c.day-c.day%5,60),headBranch=headDay%12;
const yuan=[0,3,6,9].includes(headBranch)?0:[2,5,8,11].includes(headBranch)?1:2;
const ju=juTable[c.termIndex][yuan], earth=Array(10).fill('');
for(let i=0;i<9;i++)earth[1+mod(ju-1+step*i,9)]=instruments[i];
const xun=Math.floor(c.hour/10),hidden=instruments[xun],headPalace=earth.indexOf(hidden);
const hourStem=stems[c.hour%10],targetPalace=earth.indexOf(hourStem==='甲'?hidden:hourStem);
const doorTarget=1+mod(headPalace-1+step*(c.hour%10),9);
const lodge=p=>p===5?2:p, rotate=(from,to)=>mod(ring.indexOf(lodge(to))-ring.indexOf(lodge(from)),8);
const shiftStar=rotate(headPalace,targetPalace),shiftDoor=rotate(headPalace,doorTarget);
const cells=palaces.map((name,p)=>({p,name,earth:earth[p],sky:'',star:'',door:'',god:''}));
for(let i=0;i<8;i++){const origin=ring[i], p=ring[mod(i+shiftStar,8)], q=ring[mod(i+shiftDoor,8)];cells[p].star=stars[origin]+(origin===2?'·天禽':'');cells[p].sky=earth[origin]+(origin===2?earth[5]:'');cells[q].door=doors[origin];cells[ring[mod(ring.indexOf(lodge(targetPalace))+step*i,8)]].god=gods[i];}
return {yang,yuan,ju,headDay,xun,headPalace,targetPalace,doorTarget,hidden,cells,headHour:cycle(xun*10),chiefStar:stars[headPalace],chiefDoor:doors[lodge(headPalace)]};
}
const calc={mod,longitude,compute,qimen,cycle,stems,branches,terms,signs,elements,branchElements,palaces,stars,doors};
if(typeof module!=='undefined')module.exports=calc;
