const E=require('../src/engine.js');
function perft(d){if(!d)return 1;let n=0;for(const m of E.legal()){const u=E.make(m);n+=perft(d-1);E.unmake(m,u);}return n;}
for(const [f,d,x] of [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',4,197281],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3,97862],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',4,43238],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',3,62379]]){E.load(f);console.log(perft(d),x);}
console.log('mate in 1',E.bestMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1','hard',[]));
for(const l of ['easy','medium','hard']){const t=Date.now();console.log(l,E.bestMove('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',l,[]),Date.now()-t,'ms');}
