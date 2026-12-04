// Chess bot: 0x88 board, alpha-beta with iterative deepening and quiescence
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const OFF={n:[-33,-31,-18,-14,14,18,31,33],b:[-17,-15,15,17],r:[-16,-1,1,16],q:[-17,-16,-15,-1,1,15,16,17],k:[-17,-16,-15,-1,1,15,16,17]};
let B,turn,castle,ep,half,kings,nodes,deadline;
const colorOf=p=>p===''?null:(p<'a'?'w':'b');
function load(fen){
  const [pl,t,c,e,h]=fen.split(' '); B=Array(128).fill(''); kings={};
  pl.split('/').forEach((row,r)=>{let f=0;for(const ch of row){if(ch>='1'&&ch<='8')f+=+ch;else{const s=r*16+f;B[s]=ch;if(ch==='K')kings.w=s;if(ch==='k')kings.b=s;f++;}}});
  turn=t; castle=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);
  ep=e==='-'?-1:(8-+e[1])*16+'abcdefgh'.indexOf(e[0]); half=+h||0;
}
function attacked(s,by){
  const w=by==='w';
  for(const d of (w?[15,17]:[-15,-17])){const x=s+d;if(!(x&0x88)&&B[x]===(w?'P':'p'))return true;}
  for(const d of OFF.n){const x=s+d;if(!(x&0x88)&&B[x]===(w?'N':'n'))return true;}
  for(const d of OFF.k){
    let x=s+d; if(x&0x88)continue;
    if(B[x]===(w?'K':'k'))return true;
    const diag=Math.abs(d)===15||Math.abs(d)===17;
    while(!(x&0x88)){const p=B[x];if(p!==''){if(colorOf(p)===by){const t=p.toLowerCase();if(t==='q'||t===(diag?'b':'r'))return true;}break;}x+=d;}
  }
  return false;
}
function pseudo(capsOnly){
  const out=[],us=turn,add=(f,t,fl)=>out.push({f,t,fl:fl||'',pr:''});
  const pawn=(f,t,fl)=>{if((t>>4)===0||(t>>4)===7){for(const pr of 'qrbn')out.push({f,t,fl:fl||'',pr});}else add(f,t,fl);};
  for(let s=0;s<120;s++){
    if(s&0x88){s+=7;continue;}
    const p=B[s]; if(p===''||colorOf(p)!==us)continue;
    const ty=p.toLowerCase();
    if(ty==='p'){
      const d=us==='w'?-16:16,one=s+d,promo=(one>>4)===0||(one>>4)===7;
      if(B[one]===''&&(!capsOnly||promo)){pawn(s,one);if((s>>4)===(us==='w'?6:1)&&B[one+d]===''&&!capsOnly)add(s,one+d,'big');}
      for(const x of [one-1,one+1]){if(x&0x88)continue;if(B[x]!==''&&colorOf(B[x])!==us)pawn(s,x);else if(x===ep)add(s,x,'ep');}
      continue;
    }
    const slide=ty==='b'||ty==='r'||ty==='q';
    for(const d of OFF[ty]){
      let x=s+d;
      while(!(x&0x88)){
        const q=B[x];
        if(q===''){if(!capsOnly)add(s,x);}else{if(colorOf(q)!==us)add(s,x);break;}
        if(!slide)break; x+=d;
      }
    }
    if(ty==='k'&&!capsOnly){
      const home=us==='w'?116:4,them=us==='w'?'b':'w',R=us==='w'?'R':'r';
      if(s===home&&!attacked(s,them)){
        if((castle&(us==='w'?1:4))&&B[s+1]===''&&B[s+2]===''&&B[s+3]===R&&!attacked(s+1,them))add(s,s+2,'ck');
        if((castle&(us==='w'?2:8))&&B[s-1]===''&&B[s-2]===''&&B[s-3]===''&&B[s-4]===R&&!attacked(s-1,them))add(s,s-2,'cq');
      }
    }
  }
  return out;
}
const RIGHTS={116:~3,119:~1,112:~2,4:~12,7:~4,0:~8};
function make(m){
  const p=B[m.f],u={p,cap:B[m.t],castle,ep,half,capAt:m.t};
  if(m.fl==='ep'){u.capAt=m.t+(turn==='w'?16:-16);u.cap=B[u.capAt];B[u.capAt]='';}
  B[m.t]=m.pr?(turn==='w'?m.pr.toUpperCase():m.pr):p; B[m.f]='';
  if(m.fl==='ck'){B[m.t-1]=B[m.t+1];B[m.t+1]='';}
  if(m.fl==='cq'){B[m.t+1]=B[m.t-2];B[m.t-2]='';}
  if(p==='K')kings.w=m.t; if(p==='k')kings.b=m.t;
  if(m.f in RIGHTS)castle&=RIGHTS[m.f]; if(m.t in RIGHTS)castle&=RIGHTS[m.t];
  ep=m.fl==='big'?(m.f+m.t)/2:-1;
  half=(u.cap!==''||p==='P'||p==='p')?0:half+1;
  turn=turn==='w'?'b':'w';
  return u;
}
function unmake(m,u){
  turn=turn==='w'?'b':'w';
  B[m.f]=u.p; B[m.t]='';
  if(u.cap!=='')B[u.capAt]=u.cap;
  if(m.fl==='ck'){B[m.t+1]=B[m.t-1];B[m.t-1]='';}
  if(m.fl==='cq'){B[m.t-2]=B[m.t+1];B[m.t+1]='';}
  if(u.p==='K')kings.w=m.f; if(u.p==='k')kings.b=m.f;
  castle=u.castle; ep=u.ep; half=u.half;
}
const inCheck=c=>attacked(kings[c],c==='w'?'b':'w');
function legal(capsOnly){
  const us=turn;
  return pseudo(capsOnly).filter(m=>{const u=make(m),ok=!inCheck(us);unmake(m,u);return ok;});
}
// score from the side to move's point of view
function evaluate(){
  let s=0,heavy=0,bw=0,bb=0;
  for(let i=0;i<120;i++){if(i&0x88){i+=7;continue;}const t=B[i].toLowerCase();if(t&&t!=='p'&&t!=='k')heavy+=VAL[t];}
  const end=heavy<2600;
  for(let i=0;i<120;i++){
    if(i&0x88){i+=7;continue;}
    const p=B[i]; if(p==='')continue;
    const w=p<'a',t=p.toLowerCase(),r=i>>4,f=i&7,adv=w?7-r:r;
    const cen=6-(Math.abs(f-3.5)+Math.abs(r-3.5)); // 0 at corners, 5 in centre
    let v=VAL[t];
    if(t==='p'){v+=adv*(end?14:5)+((f===3||f===4)&&adv>=3?18:0);}
    else if(t==='n')v+=cen*10-25;
    else if(t==='b'){v+=cen*5-10;w?bw++:bb++;}
    else if(t==='r')v+=adv===6?25:0;
    else if(t==='q')v+=cen*2;
    else v+=end?cen*10:(adv===0?((f===6||f===2||f===1)?35:0):-adv*20-20);
    if((t==='n'||t==='b')&&adv===0)v-=15;
    s+=w?v:-v;
  }
  if(bw>1)s+=30; if(bb>1)s-=30;
  return turn==='w'?s:-s;
}
function order(ms,first){
  for(const m of ms){const c=m.fl==='ep'?'p':B[m.t].toLowerCase();m.o=(c?10*VAL[c]-VAL[B[m.f].toLowerCase()]/10+1000:0)+(m.pr==='q'?900:0);if(first&&m.f===first.f&&m.t===first.t&&m.pr===first.pr)m.o=1e6;}
  return ms.sort((a,b)=>b.o-a.o);
}
const STOP={};
function tick(){if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;}
function quiet(a,b,d){
  tick();
  const stand=evaluate(); if(stand>=b)return b; if(stand>a)a=stand; if(d<=0)return a;
  for(const m of order(legal(true))){const u=make(m),s=-quiet(-b,-a,d-1);unmake(m,u);if(s>=b)return b;if(s>a)a=s;}
  return a;
}
function search(depth,a,b,ply){
  tick();
  if(half>=100)return 0;
  const check=inCheck(turn); if(check&&ply<12)depth++;
  if(depth<=0)return quiet(a,b,6);
  const ms=legal(); if(!ms.length)return check?-100000+ply:0;
  for(const m of order(ms)){const u=make(m),s=-search(depth-1,-b,-a,ply+1);unmake(m,u);if(s>=b)return b;if(s>a)a=s;}
  return a;
}
const LEVELS={easy:{depth:1,ms:500,noise:180},medium:{depth:3,ms:1500,noise:25},hard:{depth:12,ms:3000,noise:0}};
const key=()=>B.join(',')+turn;
function bestMove(fen,level,seen){
  load(fen);
  const L=LEVELS[level]||LEVELS.medium,old=new Set((seen||[]).map(f=>{const s=[B,turn,castle,ep,half,kings];load(f);const k=key();[B,turn,castle,ep,half,kings]=s;return k;}));
  let moves=order(legal()),best=moves[0]; if(!best)return null;
  const root=[B.slice(),turn,castle,ep,half,{...kings}];
  nodes=0; deadline=Date.now()+L.ms;
  for(let d=1;d<=L.depth;d++){
    try{
      let a=-1e9,top=null,topScore=-1e9;
      for(const m of order(moves,best)){
        const u=make(m);
        let s=old.has(key())?0:-search(d-1,-1e9,L.noise?1e9:-a,1);
        unmake(m,u);
        if(s>a)a=s;
        const n=s+(L.noise?Math.random()*L.noise:0);
        // with a narrowed window, only a strictly better score is trustworthy
        if(n>topScore){topScore=n;top=m;}
      }
      best=top;
      if(topScore>90000)break;
    }catch(e){if(e!==STOP)throw e;[B,turn,castle,ep,half,kings]=[root[0].slice(),root[1],root[2],root[3],root[4],{...root[5]}];break;}
  }
  const sq=s=>'abcdefgh'[s&7]+(8-(s>>4));
  return {from:sq(best.f),to:sq(best.t),promotion:best.pr||undefined};
}
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof module==='undefined')
  self.onmessage=e=>self.postMessage({id:e.data.id,move:bestMove(e.data.fen,e.data.level,e.data.seen)});
if(typeof module!=='undefined')module.exports={load,legal,make,unmake,bestMove};
