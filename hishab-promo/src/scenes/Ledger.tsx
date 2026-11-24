// 升降臂拉升揭示（crane-rise-reveal）——crane shot：焦点 → 全局。
//
// 第二轮重设计（瓷白 SaaS · video-shotcraft 渲染队列）：
// - look = porcelain（冷白 + 钴蓝，青绿点缀）。世界 = 一扇为镜头设计的产品窗口：顶栏 + 「Render queue」页头
//   （右侧 104px 的今日渲染帧数 KPI）+ 12 行镜头渲染任务表。开场相机 3.0× 怼在第 10 行任务上——镜头号 / 转场 / 配方卡
//   在画面里是 63px 的大字，行首一枚钴蓝"正在追踪"标，观众先看清"这是一个具体的镜头"。
// - 拉升：translate = 屏幕中心 − 对准点×scale，对准点与 scale 共用一条 bezier(0.2,0,0.25,1)（零速起步、
//   ~19% 处峰速、长尾临顶缓停 = 升降臂手感）。视野上缘每越过一行，该行一道钴蓝洗光从行首掠过（越线触发、
//   与运镜逐帧同步）——"一行行涌入"；页头 KPI（今日渲染帧数）同步从 0 数到 48,210（体量感），窗口最后整体脱离画框、
//   落成瓷白舞台上的一件实物（背景点阵按 0.35 视差慢移，读出纵深）。
// - 余波：落定后被追踪的那一行状态胶囊由「Rendering」翻成青绿「Rendered」+ 对勾——hold 段里唯一的小事件，
//   结尾帧 = 「你盯着的这一行，只是这面墙的一格」。
//
// 时间表（30fps，共 165f）：
//   0–24    特写 hold：相机 +1.5% 预备推近（吸一口气），行首追踪点呼吸
//   24–126  拉升 102f：前 ~40f 快速段包 CameraMotionBlur；行洗光越线触发；KPI 计数（expo-out，与运镜同期收）
//   126–138 落定：窗口阴影收到静置高度、KPI 末位落定
//   134–148 余波：追踪行状态翻 Rendered（弹簧 damping 16）
//   148–165 hold 干净落定
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { bezier, ramp, mix, EASE, FONT, softShadow } from '../fx/Polish';
import { LOOKS, Stage, alpha, springAt, Look } from '../fx/Look';
import { HB, HishabMark } from '../brand';

export const LEDGER_DURATION = 165; // 特写 hold 24f + 拉升 102f + 落定/余波/hold 39f

// hishab look: porcelain stage geometry, product tokens for colour
const L: Look = {
  ...LOOKS.porcelain,
  bg: ['#f8f9f5', HB.paper, '#e9ece4'],
  surface: HB.surface, surface2: HB.surface2, line: 'rgba(20,32,27,0.10)',
  ink: HB.ink, ink2: HB.ink2, ink3: HB.ink3, accent: HB.green, accent2: HB.green, shadow: '#13261d',
};
const HOLD = 24;
const MOVE_END = 126;
const BLUR_END = 64; // 速度降到峰值 ~35% 以下即撤运动模糊（慢段包了会抹软文字）
const FLIP = 134; // 追踪行状态翻 Rendered（数据层仍叫 delivered）
const crane = bezier(0.2, 0, 0.25, 1);

// ───────────── 世界几何（终帧 = 世界 1:1）─────────────
const WX = 120, WY = 90, WW = 1680, WH = 900; // 产品窗口
const PAD = 48;
const CX = WX + PAD; // 内容左缘
const BAR_H = 72;
const HEAD_Y = WY + BAR_H; // 页头顶
const THEAD_Y = WY + 262; // 表头
const ROW0 = WY + 302;
const ROW_H = 48;
const ROWS = 12;
const TRACK = 9; // tracked row: Rahim Store (Due → Paid)
const rowTop = (i: number) => ROW0 + i * ROW_H;

// 列（相对内容左缘）：id = 镜头号、route = 转场（上一镜 → 下一镜）、carrier = 配方卡、kg = 帧数
const COL = { id: 0, route: 172, carrier: 560, eta: 790, status: 930, prog: 1150, kg: 1480 };

// ───────────── 相机 ─────────────
const S0 = 3.0;
const BREATH = 0.015;
const F0X = 441; // 特写对准点 x：追踪点落在画面左缘 ~60px，窗口左边框刚好出画
const F1 = { x: 960, y: 540 };
const camAt = (frame: number) => {
  const breath = ramp(frame, 0, HOLD, EASE.smooth);
  const e = crane(Math.min(1, Math.max(0, (frame - HOLD) / (MOVE_END - HOLD))));
  const s0 = S0 * (1 + BREATH * breath);
  const s = mix(s0, 1, e);
  // 特写取景下缘停在窗口底边上方 30px（圆角之上，不露窗外），推近时对准点同步下移保持贴底
  const fy0 = WY + WH - 30 - 540 / s0;
  const fx = mix(F0X, F1.x, e);
  const fy = mix(fy0, F1.y, e);
  return { s, e, tx: 960 - fx * s, ty: 540 - fy * s, visTop: fy - 540 / s };
};

// 每行洗光触发帧：视野上缘首次越过该行顶边（开场已在画内的行不触发）
const ROW_TRIG = Array.from({ length: ROWS }, (_, i) => {
  if (camAt(HOLD).visTop <= rowTop(i)) return -1;
  for (let f = HOLD; f <= MOVE_END; f++) if (camAt(f).visTop <= rowTop(i) + 2) return f;
  return MOVE_END;
});
const HEAD_TRIG = (() => {
  for (let f = HOLD; f <= MOVE_END; f++) if (camAt(f).visTop <= HEAD_Y + 60) return f;
  return MOVE_END;
})();

// ───────────── 数据（虚构的 video-shotcraft 渲染队列；配方卡名取自本库）─────────────
type Row = { id: string; from: string; to: string; carrier: string; eta: string; status: 'transit' | 'customs' | 'delivered' | 'loading'; prog: number; kg: string };
// Fictional sales for the fictional Karim General Store (no real people / numbers)
const DATA: Row[] = [
  { id: 'HB-1032', from: 'Nasima Begum', to: 'Rice 5kg, oil', carrier: 'Cash', eta: '08:12', status: 'delivered', prog: 1, kg: '1,250' },
  { id: 'HB-1033', from: 'Jamal Traders', to: 'Sugar 10kg', carrier: 'Mobile pay', eta: '08:40', status: 'delivered', prog: 1, kg: '1,180' },
  { id: 'HB-1034', from: 'Shila Akter', to: 'Lentils, salt', carrier: 'Credit', eta: '09:05', status: 'customs', prog: 0, kg: '480' },
  { id: 'HB-1035', from: 'Rafiq Hossain', to: 'Tea, biscuits', carrier: 'Cash', eta: '09:31', status: 'delivered', prog: 1, kg: '360' },
  { id: 'HB-1036', from: 'Tania Rahman', to: 'Flour 2kg, eggs', carrier: 'Credit', eta: '10:02', status: 'transit', prog: 0.5, kg: '2,100' },
  { id: 'HB-1037', from: 'Bilal Mia', to: 'Soap, detergent', carrier: 'Card', eta: '10:26', status: 'delivered', prog: 1, kg: '540' },
  { id: 'HB-1038', from: 'Moyna Khatun', to: 'Milk powder', carrier: 'Credit', eta: '10:58', status: 'customs', prog: 0, kg: '760' },
  { id: 'HB-1039', from: 'Sohel Rana', to: 'Onion 3kg', carrier: 'Mobile pay', eta: '11:20', status: 'loading', prog: 0, kg: '270' },
  { id: 'HB-1040', from: 'Farzana Islam', to: 'Oil 5L, spices', carrier: 'Credit', eta: '11:47', status: 'transit', prog: 0.35, kg: '3,400' },
  { id: 'HB-1041', from: 'Rahim Store', to: 'Rice 25kg sack', carrier: 'Credit', eta: '12:05', status: 'customs', prog: 0, kg: '2,450' },
  { id: 'HB-1042', from: 'Ruma Sarkar', to: 'Biscuits, juice', carrier: 'Cash', eta: '12:31', status: 'loading', prog: 0, kg: '920' },
  { id: 'HB-1043', from: 'Kamal Uddin', to: 'Potato 5kg', carrier: 'Cash', eta: '12:52', status: 'delivered', prog: 1, kg: '310' },
];

const STATUS = {
  transit: { label: 'Part paid', fg: '#2F6FDE', bg: 'rgba(47,111,222,0.10)' },
  customs: { label: 'Due', fg: HB.amber, bg: 'rgba(214,140,30,0.13)' },
  delivered: { label: 'Paid', fg: HB.greenD, bg: alpha(HB.green, 0.12) },
  loading: { label: 'Pending', fg: L.ink2, bg: 'rgba(76,86,80,0.09)' },
} as const;

const text = (size: number, weight: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute', fontFamily: FONT.sans, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap',
  letterSpacing: size >= 40 ? '-0.03em' : '-0.01em', lineHeight: 1, fontVariantNumeric: 'tabular-nums', ...extra,
});

const Pill: React.FC<{ kind: keyof typeof STATUS; x: number; y: number; scale?: number; check?: number }> = ({ kind, x, y, scale = 1, check = 0 }) => {
  const s = STATUS[kind];
  return (
    <div style={{
      position: 'absolute', left: x, top: y, height: 28, padding: '0 13px 0 10px', borderRadius: 14, background: s.bg,
      display: 'flex', alignItems: 'center', gap: 7, transform: `scale(${scale})`, transformOrigin: '0% 50%',
    }}>
      {kind === 'delivered' && check > 0 ? (
        <svg width={14} height={14} viewBox="0 0 14 14">
          <path d="M2.5 7.4 L5.6 10.2 L11.5 3.8" fill="none" stroke={s.fg} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
        </svg>
      ) : (
        <div style={{ width: 7, height: 7, borderRadius: 4, background: s.fg }} />
      )}
      <span style={{ fontFamily: FONT.sans, fontSize: 17, fontWeight: 600, color: s.fg, letterSpacing: '-0.005em' }}>{s.label}</span>
    </div>
  );
};

// 一行运单
const RowView: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const r = DATA[i];
  const top = rowTop(i);
  const tracked = i === TRACK;
  const flip = tracked ? springAt(frame, FLIP, { damping: 16, stiffness: 190 }) : 0;
  const kind = tracked && frame >= FLIP + 2 ? 'delivered' : r.status;
  const prog = tracked ? mix(r.prog, 1, ramp(frame, FLIP - 4, 16, EASE.out)) : r.prog;
  const pillPop = tracked && frame >= FLIP ? 0.86 + 0.14 * flip : 1;
  const check = tracked ? ramp(frame, FLIP + 4, 10, EASE.out) : 0;
  // 追踪点呼吸（特写 hold 段最明显，之后保持轻呼吸）
  const beat = 0.5 + 0.5 * Math.sin(frame / 5.5);
  const ty = top + ROW_H / 2;
  const fg = L.ink;
  // 对焦：特写 hold 时只有追踪行是实的，其余行压到 38%，起吊后 ~26f 内回满（"先看这一票，再看全部"）
  const focus = tracked ? 1 : mix(0.38, 1, ramp(frame, HOLD - 2, 28, EASE.out));
  return (
    <div style={{ opacity: focus }}>
      {tracked && (
        <div style={{
          position: 'absolute', left: WX + 10, top: top + 3, width: WW - 20, height: ROW_H - 6, borderRadius: 12,
          background: `linear-gradient(90deg, ${alpha(L.accent, 0.11)} 0%, ${alpha(L.accent, 0.05)} 60%, ${alpha(L.accent, 0.03)} 100%)`,
          boxShadow: `inset 0 0 0 1px ${alpha(L.accent, 0.22)}`,
        }} />
      )}
      {!tracked && i < ROWS - 1 && i !== TRACK - 1 && (
        <div style={{ position: 'absolute', left: CX, top: top + ROW_H - 0.5, width: WW - PAD * 2, height: 1, background: L.line }} />
      )}
      {tracked && (
        <>
          <div style={{ position: 'absolute', left: CX - 26, top: ty - 5, width: 10, height: 10, borderRadius: 5, background: L.accent }} />
          <div style={{
            position: 'absolute', left: CX - 26 - 6 * beat, top: ty - 5 - 6 * beat, width: 10 + 12 * beat, height: 10 + 12 * beat,
            borderRadius: 20, border: `1.5px solid ${alpha(L.accent, 0.5 * (1 - beat))}`,
          }} />
        </>
      )}
      <span style={text(20, 600, tracked ? L.accent : L.ink2, { left: CX + COL.id, top: ty - 10, fontFamily: FONT.mono, letterSpacing: '0em' })}>{r.id}</span>
      <span style={text(21, 600, fg, { left: CX + COL.route, top: ty - 11 })}>
        {r.from}<span style={{ color: L.ink3, fontWeight: 400 }}>{'  ·  '}{r.to}</span>
      </span>
      <span style={text(20, 500, L.ink2, { left: CX + COL.carrier, top: ty - 10 })}>{r.carrier}</span>
      <span style={text(20, 500, L.ink2, { left: CX + COL.eta, top: ty - 10 })}>{r.eta}</span>
      <Pill kind={kind} x={CX + COL.status} y={ty - 14} scale={pillPop} check={check} />
      {/* 进度条 */}
      <div style={{ position: 'absolute', left: CX + COL.prog, top: ty - 3, width: 260, height: 6, borderRadius: 3, background: 'rgba(15,30,60,0.07)' }}>
        <div style={{
          width: `${prog * 100}%`, height: '100%', borderRadius: 3,
          background: kind === 'delivered' ? HB.green : kind === 'customs' ? HB.amber : alpha(L.ink, 0.32),
        }} />
      </div>
      <span style={text(20, 600, L.ink, { left: CX + COL.kg - 60, top: ty - 10, width: 144, textAlign: 'right' })}>
        <span style={{ color: L.ink3, fontWeight: 500 }}>Tk </span>{r.kg}
      </span>
    </div>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// 产品窗口（世界坐标）
const World: React.FC<{ frame: number }> = ({ frame }) => {
  // 窗口阴影：特写时贴近（几乎不可见），拉开后升到悬浮高度——"它是一件放在舞台上的东西"
  const elev = mix(6, 34, ramp(frame, HOLD + 30, MOVE_END - HOLD - 20, EASE.swift));
  const kpi = 48210 * ramp(frame, HOLD + 6, MOVE_END - HOLD + 4, EASE.snappy);
  const headOn = ramp(frame, HEAD_TRIG - 8, 20, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{
        position: 'absolute', left: WX, top: WY, width: WW, height: WH, borderRadius: 28, background: L.surface,
        boxShadow: `inset 0 0 0 1px ${L.line}, ${softShadow(elev, { color: L.shadow, strength: 1.15 })}, 0 ${elev * 2}px ${elev * 4}px -${elev}px ${alpha(L.shadow, 0.14)}`,
      }} />
      {/* 顶栏 */}
      <div style={{ position: 'absolute', left: WX, top: WY, width: WW, height: BAR_H, borderBottom: `1px solid ${L.line}` }} />
      {/* 品牌：镜刻标志 + video-shotcraft 字标（全小写、品牌字体） */}
      <HishabMark size={32} style={{ position: 'absolute', left: CX - 3, top: WY + 20 }} />
      <span style={text(24, 700, HB.ink, { left: CX + 40, top: WY + 24, letterSpacing: '-0.02em' })}>{HB.name}</span>
      <div style={{ position: 'absolute', left: CX + 250, top: WY, height: BAR_H, display: 'flex', gap: 40 }}>
        {['Today', 'Sales ledger', 'Customers', 'Stock', 'Reports'].map((t, k) => (
          <div key={t} style={{ position: 'relative', height: BAR_H, display: 'flex', alignItems: 'center' }}>
            <span style={{ ...text(18, k === 1 ? 600 : 500, k === 1 ? L.ink : L.ink3), position: 'relative' }}>{t}</span>
            {k === 1 && <div style={{ position: 'absolute', left: -2, right: -2, bottom: -1, height: 2, background: L.ink }} />}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: WX + WW - PAD - 330, top: WY + 18, width: 270, height: 36, borderRadius: 10, background: L.surface2, boxShadow: `inset 0 0 0 1px ${L.line}` }}>
        <span style={text(17, 500, L.ink3, { left: 16, top: 10 })}>Search sales…</span>
        <span style={text(14, 600, L.ink3, { left: 228, top: 11, fontFamily: FONT.mono })}>⌘K</span>
      </div>
      <div style={{ position: 'absolute', left: WX + WW - PAD - 40, top: WY + 18, width: 36, height: 36, borderRadius: 18, background: 'linear-gradient(135deg, #7fd6b4, #0B7A55)' }} />

      {/* 页头：标题 + KPI */}
      <div style={{ opacity: 0.35 + 0.65 * headOn }}>
        <span style={text(16, 700, L.accent, { left: CX, top: HEAD_Y + 44, letterSpacing: '0.16em' })}>LIVE · KARIM GENERAL STORE</span>
        <span style={text(64, 700, L.ink, { left: CX - 3, top: HEAD_Y + 76, letterSpacing: '-0.035em' })}>Today’s sales</span>
        <span style={text(20, 500, L.ink3, { left: CX, top: HEAD_Y + 152 })}>Updated live · 32 sales · {frame >= FLIP + 2 ? 8 : 9} customers owe you</span>
        <span style={text(104, 750, L.ink, { left: WX + WW - PAD - 520, top: HEAD_Y + 46, width: 520, textAlign: 'right', letterSpacing: '-0.045em' })}><span style={{ fontSize: 56, color: L.ink3, fontWeight: 600, letterSpacing: '-0.02em' }}>Tk </span>{fmt(kpi)}</span>
        <span style={text(20, 500, L.ink3, { left: WX + WW - PAD - 520, top: HEAD_Y + 158, width: 520, textAlign: 'right' })}>
          sold today<span style={{ color: HB.greenD, fontWeight: 600 }}>{'   ▲ 12.4% vs last week'}</span>
        </span>
      </div>

      {/* 表头 */}
      {[['SALE', COL.id], ['CUSTOMER · ITEMS', COL.route], ['PAID BY', COL.carrier], ['TIME', COL.eta], ['STATUS', COL.status], ['PAID', COL.prog]].map(([t, x]) => (
        <span key={t as string} style={text(14, 700, L.ink3, { left: CX + (x as number), top: THEAD_Y + 14, letterSpacing: '0.14em' })}>{t}</span>
      ))}
      <span style={text(14, 700, L.ink3, { left: CX + COL.kg - 60, top: THEAD_Y + 14, width: 144, textAlign: 'right', letterSpacing: '0.14em' })}>AMOUNT</span>
      <div style={{ position: 'absolute', left: CX, top: ROW0 - 1, width: WW - PAD * 2, height: 1, background: L.line }} />

      {DATA.map((_, i) => <RowView key={i} i={i} frame={frame} />)}
    </div>
  );
};

// 相机层：世界 → 屏幕
const Cam: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => {
  const { s, tx, ty } = camAt(frame);
  return (
    <div style={{ position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
      {children}
    </div>
  );
};

// 舞台背景点阵：按 0.35 视差跟相机（比窗口"更远"）
const DOTS = (() => {
  const out: { x: number; y: number }[] = [];
  for (let y = -600; y <= 1700; y += 48) for (let x = -900; x <= 2800; x += 48) out.push({ x, y });
  return out;
})();
const BackDots: React.FC<{ frame: number }> = ({ frame }) => {
  const { s, tx, ty } = camAt(frame);
  const k = 0.35;
  const sp = 1 + (s - 1) * k;
  const px = 960 + (tx + 960 * s - 960) * k - 960 * sp; // 让视差层与主相机同心
  const py = 540 + (ty + 540 * s - 540) * k - 540 * sp;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${sp.toFixed(4)})`}>
        {DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={1.6} fill={alpha(L.ink, 0.13)} />)}
      </g>
    </svg>
  );
};

// Page 自己读帧：CameraMotionBlur 靠子树内的 useCurrentFrame 做多重采样，外部传 frame 会把采样冻住
const Page: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <Stage look={L} keyLight={{ x: 0.5, y: 0.02 }} fill={{ x: 0.85, y: 1 }} grain={0} vignette={0.14}>
      <BackDots frame={frame} />
    </Stage>
    <Cam frame={frame}>
      <World frame={frame} />
    </Cam>
  </AbsoluteFill>
  );
};

// 行洗光（不进 CameraMotionBlur：半透明色块多重采样会出条带）
const Sweeps: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
    <Cam frame={frame}>
      {ROW_TRIG.map((t, i) => {
        if (t < 0 || i === TRACK) return null;
        const p = ramp(frame, t, 20, EASE.out);
        const op = Math.min(1, ramp(frame, t, 3, EASE.linear)) * (1 - ramp(frame, t + 6, 18, EASE.out));
        if (op <= 0.002) return null;
        const head = mix(-0.2, 1.1, p);
        return (
          <div key={i} style={{
            position: 'absolute', left: WX + 10, top: rowTop(i) + 3, width: WW - 20, height: ROW_H - 6, borderRadius: 12, opacity: op,
            background: `linear-gradient(90deg, ${alpha(L.accent, 0.03)} 0%, ${alpha(L.accent, 0.14)} ${(head * 100).toFixed(1)}%, ${alpha(L.accent, 0)} ${((head + 0.22) * 100).toFixed(1)}%)`,
            boxShadow: `inset 0 0 0 1px ${alpha(L.accent, 0.18)}`,
          }} />
        );
      })}
    </Cam>
  </AbsoluteFill>
);

export const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const fast = frame > HOLD + 1 && frame < BLUR_END;
  // 特写段的取景暗角：压边聚焦那一行，拉开后收掉（舞台自带的极淡暗角接手）
  const vig = 1 - ramp(frame, HOLD, 60, EASE.swift);
  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      {fast ? (
        <CameraMotionBlur shutterAngle={150} samples={10}>
          <Page />
        </CameraMotionBlur>
      ) : (
        <Page />
      )}
      <Sweeps frame={frame} />
      <AbsoluteFill style={{
        pointerEvents: 'none', opacity: vig,
        background: `radial-gradient(ellipse 75% 70% at 45% 58%, ${alpha(L.shadow, 0)} 55%, ${alpha(L.shadow, 0.16)} 100%)`,
      }} />
    </AbsoluteFill>
  );
};
