import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { formatPKR, formatPKRCompact } from '@/utils/format'

export const CHART_COLORS = ['#254634', '#c9a85c', '#5f8b6d', '#a98c60', '#8fb19a', '#dcc48a']
const axis = { stroke: '#a3a09a', fontSize: 12, tickLine: false, axisLine: false }
const grid = <CartesianGrid strokeDasharray="3 3" stroke="#ece5d8" vertical={false} />

function ChartTooltip({ active, payload, label, money, suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs shadow-lift">
      {label && <p className="mb-1 font-semibold text-ink-800">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey || p.name} className="flex items-center gap-2 text-ink-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
          {p.name}: <span className="font-semibold text-ink-900">{money ? formatPKR(p.value) : `${p.value}${suffix}`}</span>
        </p>
      ))}
    </div>
  )
}

export function RevenueChart({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#254634" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#254634" stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} tickFormatter={(v) => formatPKRCompact(v).replace('PKR ', '')} width={44} />
        <Tooltip content={<ChartTooltip money />} />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#254634" strokeWidth={2.5} fill="url(#rev)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function BookingsTrendChart({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        {grid}
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f3ece1' }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="website" name="Website" stackId="a" fill="#254634" />
        <Bar dataKey="ota" name="Booking.com" stackId="a" fill="#c9a85c" />
        <Bar dataKey="phone" name="Phone & WhatsApp" stackId="a" fill="#8fb19a" />
        <Bar dataKey="walkin" name="Walk-in" stackId="a" fill="#d9c6a5" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function OccupancyChart({ data, dataKey = 'occupancy', xKey = 'month', height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        {grid}
        <XAxis dataKey={xKey} {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
        <Tooltip content={<ChartTooltip suffix="%" />} />
        <Line type="monotone" dataKey={dataKey} name="Occupancy" stroke="#c9a85c" strokeWidth={2.5} dot={{ r: 3, fill: '#c9a85c' }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({ data, height = 260 }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-[200px] w-[200px] shrink-0" style={{ height: Math.min(height, 220) }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="95%" paddingAngle={2} stroke="none">
              {data.map((d, i) => <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-ink-900">{total}</span>
          <span className="text-[11px] text-ink-400">bookings</span>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-ink-600"><span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />{d.name}</span>
            <span className="font-semibold text-ink-800">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HorizontalBars({ data, dataKey = 'bookings', height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ece5d8" horizontal={false} />
        <XAxis type="number" {...axis} />
        <YAxis type="category" dataKey="name" {...axis} width={120} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f3ece1' }} />
        <Bar dataKey={dataKey} name="Bookings" radius={[0, 6, 6, 0]}>
          {data.map((d, i) => <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
