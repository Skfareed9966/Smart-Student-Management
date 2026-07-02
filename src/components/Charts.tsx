import React, { useState } from 'react';

// Pie Chart (Donut)
interface PieChartProps {
  data: { status: string; count: number; color: string }[];
}

export function PieChart({ data }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  let accumulatedAngle = 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-around p-4 bg-white/40 backdrop-blur-md rounded-2xl border border-slate-100 shadow-sm">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {total === 0 ? (
            <circle cx="50" cy="50" r="35" fill="transparent" stroke="#e2e8f0" strokeWidth="15" />
          ) : (
            data.map((item, idx) => {
              const percentage = item.count / total;
              const angle = percentage * 360;
              const strokeDasharray = `${percentage * 2 * Math.PI * 35} ${2 * Math.PI * 35}`;
              const strokeDashoffset = `${accumulatedAngle * 2 * Math.PI * 35 / -360}`;
              accumulatedAngle += angle;

              return (
                <circle
                  key={idx}
                  cx="50"
                  cy="50"
                  r="35"
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="14"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-out hover:stroke-[16] cursor-pointer"
                />
              );
            })
          )}
          {/* Inner cutout for Donut */}
          <circle cx="50" cy="50" r="25" fill="#ffffff" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">{total}</span>
          <span className="text-xs text-slate-400 font-medium">Total Logs</span>
        </div>
      </div>

      <div className="mt-4 md:mt-0 flex flex-col gap-2">
        {data.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={idx} className="flex items-center gap-3 text-sm">
              <span className="w-3.5 h-3.5 rounded-full block shadow-sm" style={{ backgroundColor: item.color }} />
              <span className="capitalize font-medium text-slate-600 min-w-[70px]">{item.status}</span>
              <span className="font-semibold text-slate-800">{item.count}</span>
              <span className="text-xs text-slate-400">({pct}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Line Chart (Smooth Path with Area Gradient)
interface LineChartProps {
  data: { date: string; rate: number }[];
}

export function LineChart({ data }: LineChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  if (!data || data.length === 0) return null;

  const width = 500;
  const height = 200;
  const padding = 35;

  const minVal = 60; // clip baseline to 60% for clearer variance
  const maxVal = 100;

  const points = data.map((item, idx) => {
    const x = padding + (idx * (width - padding * 2)) / (data.length - 1);
    const y = height - padding - ((item.rate - minVal) * (height - padding * 2)) / (maxVal - minVal);
    return { x, y, ...item };
  });

  // Create smooth bezier path
  let pathString = '';
  if (points.length > 0) {
    pathString = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      pathString += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
  }

  // Path for closed gradient area under the line
  const fillPathString = points.length > 0 
    ? `${pathString} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : '';

  return (
    <div className="relative p-5 bg-white/40 backdrop-blur-md rounded-2xl border border-slate-100 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-700">Attendance Rate Trend (%)</h4>
        {hoveredIdx !== null && (
          <span className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-600 rounded-full">
            {data[hoveredIdx].date}: {data[hoveredIdx].rate}%
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((val, idx) => {
          const y = padding + val * (height - padding * 2);
          const rateLabel = Math.round(maxVal - val * (maxVal - minVal));
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={padding - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                {rateLabel}%
              </text>
            </g>
          );
        })}

        {/* Closed area with background gradient */}
        <path d={fillPathString} fill="url(#lineGrad)" />

        {/* Smooth Line */}
        <path d={pathString} fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />

        {/* Interactive Data Nodes */}
        {points.map((p, idx) => (
          <g key={idx}>
            {/* Hover Target Area */}
            <circle
              cx={p.x}
              cy={p.y}
              r="14"
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
            {/* Visual Node */}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? "6" : "4"}
              fill="#ffffff"
              stroke="#2563EB"
              strokeWidth={hoveredIdx === idx ? "4" : "2"}
              className="pointer-events-none transition-all duration-200"
            />
            {/* X Axis Labels */}
            <text x={p.x} y={height - 12} textAnchor="middle" className="text-[10px] fill-slate-400 font-medium">
              {p.date}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// Bar Chart (Department Attendance Comparison)
interface BarChartProps {
  data: { name: string; rate: number }[];
}

export function BarChart({ data }: BarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  if (!data || data.length === 0) return null;

  const width = 500;
  const height = 200;
  const padding = 35;
  const chartHeight = height - padding * 2;
  const barWidth = 32;

  return (
    <div className="relative p-5 bg-white/40 backdrop-blur-md rounded-2xl border border-slate-100 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-700">Department Overview</h4>
        {hoveredIdx !== null && (
          <span className="text-xs font-semibold px-2 py-1 bg-teal-50 text-teal-600 rounded-full">
            {data[hoveredIdx].name}: {data[hoveredIdx].rate}% attendance
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {/* Horizontal grid lines */}
        {[0, 25, 50, 75, 100].map((val, idx) => {
          const y = padding + (1 - val / 100) * chartHeight;
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={padding - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                {val}%
              </text>
            </g>
          );
        })}

        {/* Render Bars */}
        {data.map((item, idx) => {
          const x = padding + 20 + idx * ((width - padding * 2) / data.length);
          const barHeight = (item.rate / 100) * chartHeight;
          const y = height - padding - barHeight;

          return (
            <g key={idx}>
              {/* Rounded Background track */}
              <rect
                x={x}
                y={padding}
                width={barWidth}
                height={chartHeight}
                rx="4"
                fill="#f8fafc"
              />
              {/* Actual Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                fill={hoveredIdx === idx ? "#14B8A6" : "#3B82F6"}
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              {/* Text indicator inside or above the bar */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                className="text-[9px] font-bold fill-slate-600"
              >
                {item.rate}%
              </text>
              {/* Label below */}
              <text
                x={x + barWidth / 2}
                y={height - 12}
                textAnchor="middle"
                className="text-[10px] fill-slate-500 font-medium truncate max-w-[60px]"
              >
                {item.name.split(' ')[0]} {/* Grab first word for spacing */}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
