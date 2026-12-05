"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Blocks,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Fuel,
  Layers3,
  Sparkles,
  Wallet,
} from "lucide-react";

export interface Web3Allocation {
  symbol: string;
  value: number;
}

export interface Web3Activity {
  id: string;
  kind: "swap" | "bridge" | "stake" | "mint" | "receive";
  title: string;
  detail: string;
  amount: string;
  status: "confirmed" | "pending" | "failed";
  time: string;
}

export interface Web3Card {
  id: string;
  label: string;
  last4: string;
  holder: string;
  balance: string;
  color: string;
}

export interface Web3BentoProps {
  account?: string;
  network?: string;
  history?: number[];
  benchmark?: number[];
  allocation?: Web3Allocation[];
  staking?: { asset: string; staked: number; apy: number; rewards: number; usdPrice: number };
  liquidity?: { pair: string; fee: string; min: number; max: number; price: number; fees: number };
  activity?: Web3Activity[];
  cards?: Web3Card[];
  className?: string;
}

const makeHistory = (start: number, drift: number, seed: number) =>
  Array.from({ length: 30 }, (_, i) =>
    Math.round(start * (1 + drift * i + Math.sin((i + seed) / 3) * 0.035 + Math.cos(i / 5) * 0.018))
  );

export const DEMO = {
  account: "kiran.eth",
  network: "Ethereum",
  history: makeHistory(61000, 0.0021, 2),
  benchmark: makeHistory(61000, 0.0013, 5),
  allocation: [
    { symbol: "ETH", value: 58200 },
    { symbol: "USDC", value: 21400 },
    { symbol: "ARB", value: 9800 },
    { symbol: "OP", value: 6100 },
    { symbol: "Other", value: 4300 },
  ],
  staking: { asset: "ETH", staked: 12.5, apy: 3.42, rewards: 0.04183721, usdPrice: 3368.5 },
  liquidity: { pair: "ETH / USDC", fee: "0.05%", min: 3120, max: 3640, price: 3368.5, fees: 112.8 },
  activity: [
    { id: "a1", kind: "bridge" as const, title: "Bridge to Base", detail: "via Across", amount: "−0.20 ETH", status: "pending" as const, time: "now" },
    { id: "a2", kind: "swap" as const, title: "Swap ETH → USDC", detail: "Uniswap", amount: "+420 USDC", status: "confirmed" as const, time: "12m" },
    { id: "a3", kind: "stake" as const, title: "Stake ETH", detail: "Lido", amount: "−0.50 ETH", status: "confirmed" as const, time: "2h" },
    { id: "a4", kind: "receive" as const, title: "Received USDC", detail: "from 0x8f…21c4", amount: "+50 USDC", status: "confirmed" as const, time: "1d" },
  ],
  cards: [
    { id: "c1", label: "Main wallet", last4: "6902", holder: "Kiran Yadav", balance: "$8,316", color: "from-emerald-300 to-teal-700" },
    { id: "c2", label: "Savings", last4: "3368", holder: "Kiran Yadav", balance: "$2,480", color: "from-amber-200 to-orange-500" },
    { id: "c3", label: "Virtual", last4: "4352", holder: "Kiran Yadav", balance: "$910", color: "from-violet-300 to-indigo-700" },
  ],
};

const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

function Tile({ title, icon, children, className = "" }: { title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl ${className}`}>
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white/55">
        <span className="text-amber-200">{icon}</span>{title}
      </div>
      {children}
    </section>
  );
}

export function Web3Bento({
  account = DEMO.account,
  network = DEMO.network,
  history = DEMO.history,
  benchmark = DEMO.benchmark,
  allocation = DEMO.allocation,
  staking = DEMO.staking,
  liquidity = DEMO.liquidity,
  activity = DEMO.activity,
  cards = DEMO.cards,
  className = "",
}: Web3BentoProps) {
  const [range, setRange] = React.useState<"1W" | "1M" | "1Y">("1M");
  const [selectedCard, setSelectedCard] = React.useState(cards[0]?.id ?? "");
  const total = allocation.reduce((sum, item) => sum + item.value, 0);
  const currentValue = history[history.length - 1] ?? 0;
  const startValue = history[0] ?? 0;
  const change = currentValue - startValue;
  const percent = startValue ? (change / startValue) * 100 : 0;
  const chosenCard = cards.find((card) => card.id === selectedCard) ?? cards[0];
  const colors = ["bg-amber-200", "bg-violet-300", "bg-cyan-300", "bg-emerald-300", "bg-white/40"];
  const chartHistory = range === "1W" ? history.slice(-7) : range === "1M" ? history.slice(-30) : history;
  const chartBenchmark = range === "1W" ? benchmark.slice(-7) : range === "1M" ? benchmark.slice(-30) : benchmark;
  const max = Math.max(...chartHistory, ...chartBenchmark, 1);
  const min = Math.min(...chartHistory, ...chartBenchmark, 0);
  const points = (values: number[]) => values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${100 - ((v - min) / (max - min || 1)) * 88 - 6}`).join(" ");
  const inRange = liquidity.price >= liquidity.min && liquidity.price <= liquidity.max;

  return (
    <main className={`mx-auto w-full max-w-7xl text-white ${className}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200/70">Personal finance · Web3</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your Web3, at a glance.</h1>
          <p className="mt-2 text-sm text-white/45">A visual demo dashboard using sample portfolio data.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
          <span className="size-2 rounded-full bg-emerald-300" />{network}<span className="text-white/25">·</span>{account}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Tile title="Portfolio value" icon={<Wallet size={16} />} className="md:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-semibold tracking-tight sm:text-5xl">{money(currentValue)}</p>
              <p className={`mt-2 flex items-center gap-1 text-sm ${change >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                {change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                {money(Math.abs(change))} ({percent.toFixed(2)}%) <span className="text-white/35">· demo period</span>
              </p>
            </div>
            <span className="rounded-full bg-amber-200/10 px-3 py-1 text-xs text-amber-100">Sample portfolio</span>
          </div>
          <div className="mt-7 flex h-24 items-end gap-1">
            {history.slice(-30).map((v, i) => (
              <span key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-amber-300/20 to-amber-200" style={{ height: `${Math.max(8, (v / Math.max(...history)) * 100)}%`, opacity: 0.35 + (i / 30) * 0.65 }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-white/35"><span>30 days ago</span><span>Today</span></div>
        </Tile>

        <Tile title="Wallet cards" icon={<CreditCard size={16} />} className="xl:row-span-2">
          <div className="space-y-3">
            {cards.map((card) => (
              <button key={card.id} type="button" onClick={() => setSelectedCard(card.id)} className={`w-full rounded-2xl bg-gradient-to-br ${card.color} p-4 text-left text-slate-950 transition outline-none ring-offset-2 ring-offset-slate-950 focus-visible:ring-2 focus-visible:ring-amber-200 ${selectedCard === card.id ? "ring-2 ring-white/80" : "opacity-75 hover:opacity-100"}`}>
                <div className="flex items-center justify-between text-xs font-semibold"><span>{card.label}</span><Sparkles size={15} /></div>
                <p className="mt-6 font-mono text-sm tracking-widest">•••• •••• •••• {card.last4}</p>
                <div className="mt-3 flex justify-between text-xs"><span>{card.holder}</span><strong>{card.balance}</strong></div>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-white/35">Select a card to preview it.</p>
          {chosenCard && <p className="mt-1 text-xs text-amber-100">Selected: {chosenCard.label}</p>}
        </Tile>

        <Tile title="Network gas" icon={<Fuel size={16} />}>
          <p className="text-3xl font-semibold">14.2 <span className="text-base font-normal text-white/40">gwei</span></p>
          <p className="mt-2 text-xs text-white/40">Illustrative network fee estimate</p>
          <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-white/10"><span className="w-1/4 bg-emerald-300" /><span className="w-1/2 bg-amber-200" /><span className="w-1/4 bg-rose-300" /></div>
          <div className="mt-2 flex justify-between text-[10px] text-white/35"><span>Slow</span><span>Normal</span><span>Fast</span></div>
        </Tile>

        <Tile title="Portfolio vs ETH" icon={<ArrowLeftRight size={16} />} className="md:col-span-2 xl:row-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-2xl font-semibold">{money(chartHistory[chartHistory.length - 1] ?? 0)}</p><p className="text-xs text-white/40">Portfolio value</p></div>
            <div className="flex rounded-full border border-white/10 p-1">
              {(["1W", "1M", "1Y"] as const).map((item) => <button key={item} type="button" onClick={() => setRange(item)} className={`rounded-full px-3 py-1 text-xs ${range === item ? "bg-amber-200 text-slate-950" : "text-white/50 hover:text-white"}`}>{item}</button>)}
            </div>
          </div>
          <div className="relative h-52 w-full">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="white" strokeOpacity=".1" strokeDasharray="1 2" />)}
              <polyline points={points(chartBenchmark)} fill="none" stroke="#a78bfa" strokeWidth="1.4" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
              <polyline points={points(chartHistory)} fill="none" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className="mt-3 flex gap-5 text-xs text-white/45"><span className="flex items-center gap-2"><i className="h-0.5 w-4 bg-amber-200" />Portfolio</span><span className="flex items-center gap-2"><i className="h-0.5 w-4 bg-violet-300" />ETH benchmark</span></div>
        </Tile>

        <Tile title="Asset allocation" icon={<Layers3 size={16} />}>
          <p className="text-2xl font-semibold">{money(total)}</p>
          <div className="mt-4 flex h-3 gap-1 overflow-hidden rounded-full">{allocation.map((item, i) => <span key={item.symbol} className={`${colors[i % colors.length]} rounded-full`} style={{ width: `${(item.value / total) * 100}%` }} />)}</div>
          <div className="mt-4 space-y-2">{allocation.map((item, i) => <div key={item.symbol} className="flex justify-between text-xs"><span className="flex items-center gap-2 text-white/65"><i className={`size-2 rounded-full ${colors[i % colors.length]}`} />{item.symbol}</span><span className="font-mono text-white/45">{((item.value / total) * 100).toFixed(1)}%</span></div>)}</div>
        </Tile>

        <Tile title="Staking" icon={<Sparkles size={16} />} className="bg-gradient-to-br from-amber-200 to-lime-200 !text-slate-950">
          <p className="text-4xl font-semibold">{staking.apy.toFixed(2)}<span className="text-xl">%</span></p>
          <p className="mt-1 text-sm text-slate-900/60">APY on {staking.staked} {staking.asset}</p>
          <div className="mt-5 rounded-2xl bg-black/5 p-3"><p className="text-xs text-slate-900/55">Rewards earned (sample)</p><p className="mt-1 font-mono text-lg font-semibold">{staking.rewards.toFixed(8)} {staking.asset}</p><p className="text-xs text-slate-900/55">≈ {money(staking.rewards * staking.usdPrice, 2)}</p></div>
          <p className="mt-4 text-xs text-slate-900/55">Demo display only. No staking transaction is performed.</p>
        </Tile>

        <Tile title={`${liquidity.pair} · ${liquidity.fee}`} icon={<CircleDollarSign size={16} />}>
          <div className="flex items-center justify-between"><p className="text-2xl font-semibold">{money(liquidity.price, 2)}</p><span className={`rounded-full px-2 py-1 text-[10px] ${inRange ? "bg-emerald-300/15 text-emerald-200" : "bg-rose-300/15 text-rose-200"}`}>{inRange ? "In range" : "Out of range"}</span></div>
          <div className="relative mt-7 h-2 rounded-full bg-white/10"><span className="absolute left-[20%] right-[20%] h-2 rounded-full bg-amber-200/60" /><span className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950 bg-amber-200" /></div>
          <div className="mt-3 flex justify-between text-[10px] text-white/40"><span>{money(liquidity.min)}</span><span>{money(liquidity.max)}</span></div>
          <p className="mt-5 text-xs text-white/40">Fees earned <strong className="ml-1 text-white">{money(liquidity.fees, 2)}</strong></p>
        </Tile>

        <Tile title="Latest activity" icon={<Clock3 size={16} />} className="md:col-span-2">
          <div className="space-y-1">{activity.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-white/5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-amber-100">{item.kind === "receive" ? <ArrowDownLeft size={17} /> : item.kind === "swap" ? <ArrowLeftRight size={17} /> : item.kind === "bridge" ? <Blocks size={17} /> : <Sparkles size={17} />}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.title}</p><p className="truncate text-xs text-white/40">{item.detail} · {item.time}</p></div>
            <div className="text-right"><p className="text-sm font-medium">{item.amount}</p><p className={`text-[10px] capitalize ${item.status === "pending" ? "text-amber-200" : item.status === "failed" ? "text-rose-300" : "text-emerald-300"}`}>{item.status}</p></div>
          </div>)}</div>
        </Tile>

        <Tile title="Block stream" icon={<Blocks size={16} />}>
          <p className="text-3xl font-semibold">#21,094,290</p>
          <p className="mt-1 text-xs text-white/40">Example latest block · not live data</p>
          <div className="mt-5 flex h-12 items-end gap-1">{Array.from({ length: 28 }, (_, i) => <span key={i} className="flex-1 rounded-t-sm bg-cyan-200/70" style={{ height: `${20 + ((i * 37) % 80)}%`, opacity: 0.25 + (i / 28) * 0.65 }} />)}</div>
          <p className="mt-3 text-xs text-white/40">Average block time <strong className="text-white/75">12.1s</strong></p>
        </Tile>
      </div>
      <p className="mt-5 text-center text-xs text-white/30">Demo interface · All figures are illustrative and are not connected to a wallet, exchange, or blockchain.</p>
    </main>
  );
}

export default Web3Bento;
