# Builds index.html from src/. Run from the repo root: python3 build.py
t=open('src/template.html').read()
def sub(a,b):
    global t
    assert t.count(a)==1,a
    t=t.replace(a,b)
sub('<script src="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js"></script>','<script>\n/*CHESSLIB*/\n</script>')
sub('<script type="text/plain" id="engine">','<script id="engine">')
a=t.index('let worker=null;'); b=t.index('function ask(level,done){')
t=t[:a]+'''let worker=null,noWorker=false,lastJob=null;const pending={};
function answer(id,move){const f=pending[id];delete pending[id];if(f)f(move);}
function runHere(job){setTimeout(()=>{if(job.id===reqId)answer(job.id,bestMove(job.fen,job.level,job.seen));},60);}
function startWorker(){
  if(noWorker)return;
  try{
    worker=new Worker(URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'})));
    worker.onmessage=e=>answer(e.data.id,e.data.move);
    worker.onerror=e=>{e.preventDefault();noWorker=true;worker=null;if(thinking)runHere(lastJob);};
  }catch(e){noWorker=true;worker=null;}
}
function cancel(){reqId++;if(thinking&&worker){worker.terminate();startWorker();}thinking=false;hint=null;}
'''+t[b:]
sub('worker.postMessage({id,fen:game.fen(),level,seen:past});','lastJob={id,fen:game.fen(),level,seen:past};\n  if(worker)worker.postMessage(lastJob);else runHere(lastJob);')
# show any remaining error on screen
sub("<script id=\"engine\">","<script>window.addEventListener('error',e=>{const s=document.getElementById('say');if(s)s.textContent='Error: '+e.message;});</script>\n<script id=\"engine\">")
t=t.replace('/*ENGINE*/',open('src/engine.js').read()).replace('/*CHESSLIB*/',open('src/chess.js').read())
open('index.html','w').write(t)
