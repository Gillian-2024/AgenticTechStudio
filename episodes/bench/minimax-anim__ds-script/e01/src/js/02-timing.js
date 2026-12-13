/* Every time below is derived from timeline.json (shot windows + word timestamps). No literal seconds. */
const T = {};

/* --- hook: the net --- */
T.netNode = W(2, '均匀');          // one node lights up yellow
T.netCover = W(2, '大网');         // the mesh has closed over the islands
T.shatter = S(3).start;            // hard cut + the net breaks into pieces
T.bridgesRise = W(3, '小岛');      // bridges rise between the islands
T.gatesPop = W(3, '拼');           // gates stand at the bridge heads

/* --- hook: bit reacts --- */
T.peekIn = S(4).start + 0.05;
T.freeze = S(4).start + 0.36;
T.blink1 = S(4).start + 0.55;
T.earTwitch = S(4).start + 0.72;
T.bitTurn = W(5, '靠');            // bit turns to the nearest bridge
T.gateFlash5 = W(5, '连成');       // that gate flashes yellow

/* --- body: islands --- */
T.homeCastles = [S(6).start + 0.1, S(6).start + 0.26, S(6).start + 0.42];
T.homeSign = W(6, '家');
T.schoolIn = W(7, '学校');
T.companyIn = W(7, '公司');
T.fenceGlow = W(9, '自己');        // the home island's fence lights up
T.bridge1 = W(10, '之间');         // two bridges light up in turn
T.bridge2 = W(10, '桥');
T.gatePoint = W(11, '门');         // point at the gate first (yellow flash)
T.labRouter = W(11, '路由器');     // label card 「路由器 router」
T.gateOpen = S(12).start + 0.08;
T.bitRun0 = S(12).start + 0.34;
T.bitRun1 = S(12).end - 0.12;
T.gateFlash13 = W(13, '岛');
T.gateOpen13 = W(13, '只能');
T.bitThrough13 = W(13, '过门');

/* --- body: the archipelago grows --- */
T.isl = { n1: W(14, '门'), n2: W(14, '接门'), n3: W(14, '岛'), site: W(14, '连') };
T.fill0 = W(14, '岛');           // the islands start multiplying here
T.fill1 = S(14).end - 0.08;
T.cardNet = W(15, '互联网');
T.qIn = W(16, '总岛主');           // the grey question-mark island surfaces
T.qCross = S(17).start + 0.1;
T.qBreak = S(17).start + 0.5;

/* --- body: every gate reads its own signpost --- */
T.signTurn = W(18, '每');
T.signLines = [W(18, '查'), W(18, '自己的路'), W(18, '标牌')];
T.bitIn19 = W(19, '信使');
T.arrowTurn = W(19, '交给');
T.farGate = W(19, '门');
T.hops = [W(20, '扇', 0), W(20, '扇', 1), W(20, '站')];

/* --- recap + closing question --- */
T.recapOn = W(22, '很多');
T.recapCard = W(22, '用门');
T.recapOff = W(22, '大网');
T.hug = W(23, '东西');
T.lookSite = W(23, '怎么');
