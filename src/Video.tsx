import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';

// g2 tokens (live gaps2gains.com hub.css)
const C = {
  ink: '#16181d',
  soft: '#4f5664',
  bg: '#fbfaf7',
  card: '#ffffff',
  line: '#e8e4dc',
  tint: '#f4f1ea',
  leak: '#d9541a',
  leakDot: '#ef6c2f',
  leakBg: '#fdf0e8',
  fix: '#0e7343',
  fixDot: '#159a5b',
  okBg: '#e7f4ec',
  okInk: '#0b3d25',
  grad: 'linear-gradient(90deg,#ef6c2f,#f2a03a 45%,#159a5b)',
};
const HEAD = "'Inter Tight', Inter, system-ui, sans-serif";
const BODY = "Inter, system-ui, sans-serif";
const SHADOW = '0 24px 60px rgba(22,24,29,.10)';

// Fonts: the site's own self-hosted Inter and Inter Tight
const fontHandle = delayRender('fonts');
Promise.all([
  new FontFace('Inter Tight', `url(${staticFile('inter-tight.woff2')})`, {weight: '100 900'}).load(),
  new FontFace('Inter', `url(${staticFile('inter.woff2')})`, {weight: '100 900'}).load(),
])
  .then((faces) => {
    faces.forEach((f) => (document.fonts as any).add(f));
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

// Scene timing in frames (30 fps)
const S = {
  hook: [0, 150],
  call: [150, 390],
  quote: [390, 630],
  invoice: [630, 870],
  evening: [870, 1020],
  end: [1020, 1200],
} as const;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const usePop = (start: number, damping = 14) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - start, fps, config: {damping, mass: 0.7}});
};
const money = (n: number) => `A$${Math.round(n).toLocaleString('en-AU')}`;

// ---------- small building blocks ----------

const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({at, children, style, from = 30}) => {
  const p = usePop(at);
  return (
    <div style={{opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * from}px) scale(${0.94 + 0.06 * p})`, ...style}}>{children}</div>
  );
};

const Notice: React.FC<{tone: 'fix' | 'leak' | 'plain'; title: string; body: string; icon?: string}> = ({tone, title, body, icon}) => {
  const dot = tone === 'fix' ? C.fixDot : tone === 'leak' ? C.leakDot : C.soft;
  return (
    <div style={{background: C.card, border: `1px solid ${C.line}`, borderRadius: 18, padding: '20px 24px', boxShadow: SHADOW, display: 'flex', gap: 18, alignItems: 'center', width: 520}}>
      <div style={{width: 52, height: 52, borderRadius: 14, background: tone === 'fix' ? C.okBg : tone === 'leak' ? C.leakBg : C.tint, color: dot, display: 'grid', placeItems: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 26, flexShrink: 0}}>{icon ?? '•'}</div>
      <div>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 26, color: C.ink, letterSpacing: '-.01em'}}>{title}</div>
        <div style={{fontFamily: BODY, fontSize: 21, color: C.soft, marginTop: 2}}>{body}</div>
      </div>
    </div>
  );
};

const Chip: React.FC<{tone: 'fix' | 'leak' | 'plain'; children: React.ReactNode}> = ({tone, children}) => (
  <div style={{display: 'inline-block', padding: '10px 18px', borderRadius: 999, fontFamily: HEAD, fontWeight: 800, fontSize: 24, background: tone === 'fix' ? C.okBg : tone === 'leak' ? C.leakBg : C.tint, color: tone === 'fix' ? C.fix : tone === 'leak' ? C.leak : C.soft}}>{children}</div>
);

const Phone: React.FC<{state: 'ringing' | 'missed' | 'answered'; f: number; timer?: string; scale?: number}> = ({state, f, timer, scale = 1}) => {
  const shake = state === 'ringing' ? Math.sin(f * 1.6) * 3 : 0;
  const ring = state === 'ringing' ? 0.5 + 0.5 * Math.sin(f * 0.35) : 0;
  const grey = state === 'missed';
  return (
    <div style={{transform: `scale(${scale}) rotate(${shake}deg)`, transformOrigin: 'center'}}>
      <div style={{width: 250, height: 470, borderRadius: 44, background: C.ink, padding: 12, boxShadow: `0 0 0 ${10 + ring * 18}px rgba(21,154,91,${0.18 * ring}), ${SHADOW}`}}>
        <div style={{width: '100%', height: '100%', borderRadius: 34, background: grey ? '#2a2d33' : '#1f2329', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '44px 18px 30px', boxSizing: 'border-box', filter: grey ? 'grayscale(1)' : 'none'}}>
          <div style={{fontFamily: BODY, fontSize: 18, color: '#a9afba'}}>{state === 'answered' ? 'On call' : state === 'missed' ? 'Missed call' : 'Incoming call'}</div>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: '#fff', marginTop: 10, textAlign: 'center'}}>New customer</div>
          <div style={{fontFamily: BODY, fontSize: 18, color: '#a9afba', marginTop: 6}}>{timer ?? 'Mobile, 9:14 PM'}</div>
          <div style={{flex: 1}} />
          {state === 'ringing' && (
            <div style={{display: 'flex', gap: 40}}>
              <div style={{width: 64, height: 64, borderRadius: 32, background: C.leakDot}} />
              <div style={{width: 64, height: 64, borderRadius: 32, background: C.fixDot}} />
            </div>
          )}
          {state === 'missed' && <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: C.leakDot}}>1 missed call</div>}
          {state === 'answered' && <div style={{width: 64, height: 64, borderRadius: 32, background: C.leakDot}} />}
        </div>
      </div>
    </div>
  );
};

// ---------- split layout ----------

type Side = 'left' | 'right';

const Pane: React.FC<{side: Side; caption: React.ReactNode; captionAt: number; amount: number; owed?: boolean; children: React.ReactNode; tall: boolean}> = ({side, caption, captionAt, amount, owed, children, tall}) => {
  const f = useCurrentFrame();
  const fix = side === 'right';
  const capP = usePop(captionAt, 16);
  return (
    <div style={{flex: 1, background: C.card, border: `1px solid ${C.line}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(22,24,29,.06)', display: 'flex', flexDirection: 'column', padding: tall ? '28px 40px' : '32px 40px', overflow: 'hidden', minHeight: 0}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 16, height: 16, borderRadius: 8, background: fix ? C.fixDot : C.leakDot}} />
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: fix ? C.fix : C.leak, letterSpacing: '-.01em'}}>{fix ? 'With Gaps2Gains' : 'Without A System'}</div>
      </div>
      <div style={{flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0}}>{children}</div>
      <div style={{minHeight: tall ? 120 : 132, display: 'flex', alignItems: 'flex-end'}}>
        <div style={{opacity: capP, transform: `translateY(${(1 - capP) * 20}px)`, fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 50 : 50, lineHeight: 1.06, letterSpacing: '-.03em', color: C.ink}}>{caption}</div>
      </div>
      <div style={{borderTop: `1px solid ${C.line}`, marginTop: 22, paddingTop: 18, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
        <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 22, color: C.soft}}>Cash in the bank</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          {owed && <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 20, color: C.leak}}>A$3,600 still owed</div>}
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 52, letterSpacing: '-.03em', color: fix ? C.fix : C.leak, opacity: !fix ? 0.75 + 0.25 * Math.sin(f * 0.15) : 1}}>{money(amount)}</div>
        </div>
      </div>
    </div>
  );
};

// local frame wrapper: content inside a scene fades out at its end
const TallCtx = React.createContext(false);
const SceneFade: React.FC<{len: number; children: React.ReactNode; fill?: boolean}> = ({len, children, fill}) => {
  const f = useCurrentFrame();
  const tall = React.useContext(TallCtx);
  const o = interpolate(f, [0, 10, len - 12, len], [0, 1, 1, 0], clamp);
  const k = fill ? 1 : tall ? 1.22 : 1.12;
  return <div style={{opacity: o, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', transform: `scale(${k})`}}>{children}</div>;
};

// ---------- scene contents ----------

const CallLeft: React.FC = () => {
  const f = useCurrentFrame();
  const missed = f > 60;
  return (
    <SceneFade len={240}>
      <Phone state={missed ? 'missed' : 'ringing'} f={f} scale={0.92} />
      {missed && (
        <Pop at={64} style={{position: 'absolute', right: '10%', top: '14%'}}>
          <Chip tone="leak">Missed</Chip>
        </Pop>
      )}
      {f > 110 && (
        <Pop at={112} style={{position: 'absolute', left: '8%', bottom: '6%'}}>
          <Chip tone="plain">Called back the next day</Chip>
        </Pop>
      )}
    </SceneFade>
  );
};

const CallRight: React.FC = () => {
  const f = useCurrentFrame();
  const answered = f > 22;
  const secs = interpolate(f, [22, 60], [0, 8.7], clamp);
  return (
    <SceneFade len={240}>
      <Phone state={answered ? 'answered' : 'ringing'} f={f} scale={0.92} timer={answered ? `Answered in ${secs.toFixed(1)}s` : undefined} />
      {answered && (
        <Pop at={26} style={{position: 'absolute', right: '10%', top: '14%'}}>
          <Chip tone="fix">Answered</Chip>
        </Pop>
      )}
      {f > 88 && (
        <Pop at={90} style={{position: 'absolute', left: '50%', bottom: '6%', marginLeft: -260}}>
          <Notice tone="fix" icon="✓" title="Job booked Thu 9 AM" body="Kitchen rewire, added to your calendar" />
        </Pop>
      )}
    </SceneFade>
  );
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Day 9', 'Day 12', 'Day 16'];

const QuoteLeft: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.min(DAYS.length - 1, Math.floor(interpolate(f, [0, 200], [0, DAYS.length], clamp)));
  const sent = idx >= 4;
  return (
    <SceneFade len={240}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
        <div style={{width: 230, borderRadius: 20, overflow: 'hidden', border: `1px solid ${C.line}`, boxShadow: SHADOW}}>
          <div style={{background: C.leakDot, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 24, textAlign: 'center', padding: '10px 0'}}>Waiting</div>
          <div style={{background: C.card, fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.ink, textAlign: 'center', padding: '22px 0', letterSpacing: '-.03em'}}>{DAYS[idx]}</div>
        </div>
        <div style={{opacity: sent ? 1 : 0.25, transition: 'none'}}>
          <Notice tone="plain" icon="✉" title={sent ? 'Quote sent' : 'Quote not started'} body={sent ? (idx >= 6 ? 'No follow-up. No reply.' : 'A$3,600 kitchen rewire') : 'Still on the to-do list'} />
        </div>
      </div>
    </SceneFade>
  );
};

const LINES: [string, number][] = [
  ['Kitchen rewire', 2900],
  ['Switchboard upgrade', 700],
];

const QuoteRight: React.FC = () => {
  const f = useCurrentFrame();
  const tapped = f > 84;
  const tapP = usePop(80, 10);
  return (
    <SceneFade len={240}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: 560}}>
        <div style={{width: 520, background: C.card, border: `1px solid ${C.line}`, borderRadius: 20, padding: '22px 26px', boxShadow: SHADOW}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 28, color: C.ink}}>Quote #1042</div>
            {tapped ? <Chip tone="fix">Sent 9:31 PM</Chip> : <div style={{fontFamily: BODY, fontSize: 20, color: C.soft}}>From your price book</div>}
          </div>
          {LINES.map(([name, amt], i) => {
            const o = fade(f, 12 + i * 14, 24 + i * 14);
            return (
              <div key={name} style={{opacity: o, display: 'flex', justifyContent: 'space-between', fontFamily: BODY, fontSize: 22, color: C.ink, padding: '12px 0', borderBottom: `1px solid ${C.line}`}}>
                <span>{name}</span>
                <span>{money(amt)}</span>
              </div>
            );
          })}
          <div style={{opacity: fade(f, 44, 56), display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14}}>
            <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: C.ink}}>Total {money(3600)}</div>
            {!tapped && (
              <div style={{background: C.fix, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 22, padding: '12px 22px', borderRadius: 10, transform: `scale(${f > 70 ? 1 - 0.08 * Math.sin(Math.min(1, (f - 70) / 14) * Math.PI) : 1})`}}>Your OK?</div>
            )}
          </div>
        </div>
        {f > 120 && (
          <Pop at={122} style={{alignSelf: 'flex-start', marginLeft: 20}}>
            <div style={{background: C.tint, borderRadius: '18px 18px 18px 4px', padding: '14px 20px', fontFamily: BODY, fontSize: 22, color: C.ink}}>Hi Sam, just checking you got the quote?</div>
          </Pop>
        )}
        {f > 160 && (
          <Pop at={162} style={{alignSelf: 'flex-end', marginRight: 20}}>
            <div style={{background: C.fix, borderRadius: '18px 18px 4px 18px', padding: '14px 22px', fontFamily: HEAD, fontWeight: 800, fontSize: 24, color: '#fff'}}>Yes, let's go.</div>
          </Pop>
        )}
        <div style={{opacity: 0 * tapP}} />
      </div>
    </SceneFade>
  );
};

const InvoiceLeft: React.FC = () => {
  const f = useCurrentFrame();
  const days = Math.round(interpolate(f, [20, 170], [0, 90], clamp));
  const receipts = Math.floor(interpolate(f, [10, 200], [0, 9], clamp));
  return (
    <SceneFade len={240}>
      <div style={{position: 'relative', width: 560, height: 360}}>
        {Array.from({length: receipts}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 330 + ((i * 37) % 120), top: 210 - i * 14, width: 120, height: 150, background: C.card, border: `1px solid ${C.line}`, borderRadius: 8, transform: `rotate(${((i * 53) % 30) - 15}deg)`, boxShadow: '0 6px 14px rgba(22,24,29,.08)'}}>
            <div style={{margin: '18px 14px', height: 8, background: C.tint, borderRadius: 4}} />
            <div style={{margin: '0 14px 10px', height: 8, background: C.tint, borderRadius: 4, width: 60}} />
          </div>
        ))}
        <div style={{position: 'absolute', left: 0, top: 30, width: 340, background: C.card, border: `1px solid ${C.line}`, borderRadius: 20, padding: '22px 26px', boxShadow: SHADOW}}>
          <div style={{fontFamily: BODY, fontSize: 20, color: C.soft}}>Invoice #1042</div>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: C.ink, letterSpacing: '-.03em', margin: '6px 0 14px'}}>{money(3600)}</div>
          <Chip tone={days >= 30 ? 'leak' : 'plain'}>{days < 5 ? 'Due' : `${days} days overdue`}</Chip>
        </div>
      </div>
    </SceneFade>
  );
};

const InvoiceRight: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = usePop(70, 9);
  return (
    <SceneFade len={240}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
        <div style={{position: 'relative', width: 400, background: C.card, border: `1px solid ${C.line}`, borderRadius: 20, padding: '22px 26px', boxShadow: SHADOW}}>
          <div style={{fontFamily: BODY, fontSize: 20, color: C.soft}}>Invoice #1042, sent the day the job finished</div>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: C.ink, letterSpacing: '-.03em', margin: '6px 0 14px'}}>{money(3600)}</div>
          <div style={{display: 'inline-block', background: C.fix, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 22, padding: '12px 22px', borderRadius: 10}}>Tap to pay</div>
          {f > 66 && (
            <div style={{position: 'absolute', right: 22, top: 56, transform: `rotate(-10deg) scale(${1.6 - 0.6 * stamp})`, opacity: Math.min(1, stamp * 1.5), border: `4px solid ${C.fix}`, color: C.fix, fontFamily: HEAD, fontWeight: 800, fontSize: 40, padding: '4px 16px', borderRadius: 10, letterSpacing: '.02em'}}>PAID</div>
          )}
        </div>
        {f > 92 && (
          <Pop at={94}>
            <Notice tone="fix" icon="$" title="A$3,600 paid" body="Matched in Xero. Books up to date." />
          </Pop>
        )}
      </div>
    </SceneFade>
  );
};

const EveningLeft: React.FC = () => {
  const f = useCurrentFrame();
  const papers = ['Unpaid invoices', 'Receipts', 'Quotes to chase', 'Missed calls'];
  return (
    <SceneFade len={150}>
      <div style={{position: 'relative', width: 520, height: 380}}>
        <div style={{position: 'absolute', left: 150, top: 0, fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.leak, letterSpacing: '-.03em'}}>11:02 PM</div>
        {papers.map((p, i) => (
          <Pop key={p} at={6 + i * 8} style={{position: 'absolute', left: 30 + i * 100, top: 120 + (i % 2) * 70}}>
            <div style={{width: 210, background: C.card, border: `1px solid ${C.line}`, borderRadius: 14, padding: '16px 18px', boxShadow: SHADOW, transform: `rotate(${[-8, 5, -3, 9][i]}deg)`, fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: C.ink}}>
              {p}
              <div style={{marginTop: 10, height: 8, background: C.tint, borderRadius: 4}} />
              <div style={{marginTop: 8, height: 8, background: C.tint, borderRadius: 4, width: '60%'}} />
            </div>
          </Pop>
        ))}
        <div style={{opacity: 0 * f}} />
      </div>
    </SceneFade>
  );
};

const EveningRight: React.FC = () => {
  const f = useCurrentFrame();
  const img = fade(f, 40, 60);
  return (
    <SceneFade len={150} fill>
      <div style={{position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'absolute', inset: '4% 0', borderRadius: 22, overflow: 'hidden', opacity: img}}>
          <Img src={staticFile('family-dinner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + 0.04 * (f / 150)})`}} />
        </div>
        <div style={{position: 'absolute', top: '8%', left: '50%', marginLeft: -260}}>
          <Pop at={2}>
            <Notice tone="fix" icon="★" title="New 5-star review" body={'"Answered at 9 PM. Legends."'} />
          </Pop>
        </div>
      </div>
    </SceneFade>
  );
};

// ---------- scenes ----------

const Hook: React.FC<{tall: boolean}> = ({tall}) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [126, 150], [1, 0], clamp);
  const zoom = interpolate(f, [0, 150], [1, 1.04]);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <div style={{display: 'flex', flexDirection: tall ? 'column' : 'row', alignItems: 'center', gap: tall ? 70 : 110, transform: `scale(${zoom})`}}>
        <div style={{background: C.ink, borderRadius: 36, padding: '56px 90px', boxShadow: SHADOW}}>
          <Pop at={4}>
            <Phone state="ringing" f={f} />
          </Pop>
        </div>
        <div style={{maxWidth: tall ? 900 : 720, textAlign: tall ? 'center' : 'left'}}>
          <Pop at={14}>
            <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 120, letterSpacing: '-.04em', color: C.leak, lineHeight: 1}}>9:14 PM.</div>
          </Pop>
          <Pop at={30}>
            <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 84, letterSpacing: '-.04em', color: C.ink, lineHeight: 1.04, marginTop: 18}}>A customer needs a quote.</div>
          </Pop>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SPLIT = [
  {at: S.call, L: CallLeft, R: CallRight, lc: 'Missed. Called back the next day.', rc: 'Answered in 8.7 seconds.', la: 70, ra: 60},
  {at: S.quote, L: QuoteLeft, R: QuoteRight, lc: 'Quote sent 4 days later. Never followed up.', rc: "Quote out same day. Chased till it's a yes.", la: 130, ra: 60},
  {at: S.invoice, L: InvoiceLeft, R: InvoiceRight, lc: 'Still waiting to get paid.', rc: 'Paid the same week. Books done.', la: 70, ra: 60},
  {at: S.evening, L: EveningLeft, R: EveningRight, lc: 'Paperwork at 11 PM.', rc: 'Dinner with the family.', la: 20, ra: 64},
];

const Split: React.FC<{tall: boolean}> = ({tall}) => {
  const f = useCurrentFrame(); // global frame
  const {fps} = useVideoConfig();
  const enter = spring({frame: f - (S.call[0] - 16), fps, config: {damping: 18}});
  const exit = interpolate(f, [S.end[0] - 4, S.end[0] + 20], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const scene = SPLIT.find((s) => f >= s.at[0] && f < s.at[1]) ?? SPLIT[SPLIT.length - 1];
  const local = f - scene.at[0];
  const rightAmount = interpolate(f, [S.invoice[0] + 92, S.invoice[0] + 130], [0, 3600], clamp);
  const owed = f > S.invoice[0] + 150;
  const bannerP = spring({frame: f - (S.evening[0] + 70), fps, config: {damping: 12}});
  if (f < S.call[0] - 16 || f > S.end[0] + 22) return null;
  const L = scene.L;
  const R = scene.R;
  const off = (1 - enter) * 120;
  return (
    <AbsoluteFill style={{padding: tall ? 50 : 56, opacity: 1 - exit}}>
      <div style={{display: 'flex', flexDirection: tall ? 'column' : 'row', gap: tall ? 36 : 40, width: '100%', height: '100%'}}>
        <div style={{flex: 1, display: 'flex', transform: tall ? `translateY(${-off}px)` : `translateX(${-off}px)`, opacity: enter, minHeight: 0}}>
          <Sequence from={scene.at[0]} durationInFrames={scene.at[1] - scene.at[0]} layout="none" key={`L${scene.at[0]}`}>
            <Pane side="left" tall={tall} caption={scene.lc} captionAt={scene.la} amount={0} owed={owed}>
              <L />
            </Pane>
          </Sequence>
        </div>
        <div style={{flex: 1, display: 'flex', transform: tall ? `translateY(${off}px)` : `translateX(${off}px)`, opacity: enter, minHeight: 0}}>
          <Sequence from={scene.at[0]} durationInFrames={scene.at[1] - scene.at[0]} layout="none" key={`R${scene.at[0]}`}>
            <Pane side="right" tall={tall} caption={scene.rc} captionAt={scene.ra} amount={rightAmount}>
              <R />
            </Pane>
          </Sequence>
        </div>
      </div>
      {f >= S.evening[0] + 60 && f < S.end[0] + 10 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
          <div style={{transform: `scale(${bannerP})`, background: C.ink, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 60 : 56, letterSpacing: '-.03em', padding: '22px 44px', borderRadius: 999, boxShadow: SHADOW}}>Same job. Same night.</div>
        </AbsoluteFill>
      )}
      <div style={{display: 'none'}}>{local}</div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{tall: boolean}> = ({tall}) => {
  const f = useCurrentFrame(); // local, 0..180
  const out = interpolate(f, [164, 180], [1, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: out, padding: 80}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: tall ? 44 : 30, maxWidth: 1500}}>
        <Pop at={4}>
          <div style={{display: 'flex', gap: tall ? 50 : 90, alignItems: 'flex-end'}}>
            <div>
              <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 110 : 120, color: C.leak, letterSpacing: '-.04em', lineHeight: 1}}>A$0</div>
              <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 26, color: C.soft, marginTop: 8}}>Without A System</div>
            </div>
            <div>
              <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 110 : 120, color: C.fix, letterSpacing: '-.04em', lineHeight: 1}}>A$3,600</div>
              <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 26, color: C.soft, marginTop: 8}}>With Gaps2Gains</div>
            </div>
          </div>
        </Pop>
        <Pop at={28}>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 88 : 80, letterSpacing: '-.04em', lineHeight: 1.02, color: C.ink}}>
            Find where your business is{' '}
            <span style={{background: C.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>leaking.</span>
          </div>
        </Pop>
        <Pop at={50}>
          <div style={{fontFamily: BODY, fontSize: tall ? 38 : 34, color: C.soft, lineHeight: 1.45}}>
            <span style={{color: C.ink, fontWeight: 700}}>14-Day Business Diagnosis. A$749.</span>
            <br />
            90-day roadmap, yours to keep.
          </div>
        </Pop>
        <Pop at={70}>
          <div style={{background: C.fix, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: tall ? 38 : 34, padding: '24px 44px', borderRadius: 14, boxShadow: SHADOW}}>Book A Free 15-Min Discovery Call</div>
        </Pop>
        <Pop at={86}>
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: '-.02em'}}>gaps2gains.com</div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

export const FollowOneJob: React.FC<{tall: boolean}> = ({tall}) => (
  <TallCtx.Provider value={tall}>
  <AbsoluteFill style={{background: C.bg, fontFamily: BODY}}>
    <Sequence from={S.hook[0]} durationInFrames={S.hook[1] - S.hook[0]}>
      <Hook tall={tall} />
    </Sequence>
    <Split tall={tall} />
    <Sequence from={S.end[0]} durationInFrames={S.end[1] - S.end[0]}>
      <EndCard tall={tall} />
    </Sequence>
  </AbsoluteFill>
  </TallCtx.Provider>
);
