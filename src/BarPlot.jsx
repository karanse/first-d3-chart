import { useState } from "react";
import * as d3 from "d3";

// ── DIMENSIONS ────────────────────────────────────────────────────────────────
const WIDTH   = 500;
const HEIGHT  = 400;
const MARGIN  = { top: 30, right: 70, bottom: 50, left: 110 };

const innerWidth  = WIDTH  - MARGIN.left - MARGIN.right;
const innerHeight = HEIGHT - MARGIN.top  - MARGIN.bottom;

// ── COLORS ────────────────────────────────────────────────────────────────────
const COLOR_DEFAULT  = "#6366f1";   // indigo
const COLOR_HOVERED  = "#f59e0b";   // amber — pops on hover
const COLOR_DIMMED   = "#c7d2fe";   // faded indigo for non-hovered bars

// ── TOOLTIP ───────────────────────────────────────────────────────────────────
function Tooltip({ x, y, country, students }) {
  const W = 140, H = 52;
  // Keep tooltip inside SVG bounds
  const tx = x + W + 12 > WIDTH  ? x - W - 8 : x + 10;
  const ty = y - H / 2 < 0       ? 4          : y - H / 2;

  return (
    <g transform={`translate(${tx}, ${ty})`} style={{ pointerEvents: "none" }}>
      {/* Shadow */}
      <rect width={W} height={H} rx={6} fill="black" opacity={0.08} transform="translate(2,2)" />
      {/* Box */}
      <rect width={W} height={H} rx={6} fill="white" stroke="#e5e7eb" strokeWidth={1} />
      {/* Country name */}
      <text x={12} y={20} fontSize={11} fontWeight="600" fill="#374151" fontFamily="'DM Sans', sans-serif">
        {country}
      </text>
      {/* Student count */}
      <text x={12} y={38} fontSize={13} fontWeight="700" fill={COLOR_HOVERED} fontFamily="'DM Mono', monospace">
        {students.toLocaleString()} students
      </text>
    </g>
  );
}

// ── BAR ───────────────────────────────────────────────────────────────────────
function Bar({ d, xScale, yScale, isHovered, isAnyHovered, onMouseEnter, onMouseLeave }) {
  const barWidth  = xScale(d.students);
  const barHeight = yScale.bandwidth();
  const y         = yScale(d.country);

  // Color logic: hovered = amber, others fade when something is hovered
  const fill = isHovered
    ? COLOR_HOVERED
    : isAnyHovered
    ? COLOR_DIMMED
    : COLOR_DEFAULT;

  return (
    <g
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: "pointer" }}
    >
      {/* Invisible full-width hit area for easier hovering */}
      <rect
        x={0} y={y}
        width={innerWidth} height={barHeight}
        fill="transparent"
      />

      {/* The actual bar */}
      <rect
        x={0} y={y}
        width={barWidth} height={barHeight}
        fill={fill}
        rx={4}
        style={{ transition: "fill 0.2s ease, width 0.3s ease" }}
      />

      {/* Country label — left side */}
      <text
        x={-10}
        y={y + barHeight / 2}
        dy="0.35em"
        textAnchor="end"
        fontSize={12}
        fontFamily="'DM Sans', sans-serif"
        fill={isHovered ? "#111" : "#6b7280"}
        fontWeight={isHovered ? "600" : "400"}
        style={{ transition: "fill 0.2s ease" }}
      >
        {d.country}
      </text>

      {/* Value label — right of bar, only shown on hover */}
      <text
        x={barWidth + 8}
        y={y + barHeight / 2}
        dy="0.35em"
        fontSize={11}
        fontFamily="'DM Mono', monospace"
        fill={COLOR_HOVERED}
        fontWeight="700"
        style={{ transition: "fill 0.2s ease" }}
      >
        {isHovered ? d.students.toLocaleString() : ""}
      </text>
    </g>
  );
}

// ── X AXIS ────────────────────────────────────────────────────────────────────
function XAxis({ scale }) {
  const ticks = scale.ticks(5);
  return (
    <g transform={`translate(0, ${innerHeight})`}>
      <line x1={0} x2={innerWidth} stroke="#e5e7eb" strokeWidth={1} />
      {ticks.map((tick) => (
        <g key={tick} transform={`translate(${scale(tick)}, 0)`}>
          <line y2={4} stroke="#e5e7eb" />
          <text
            y={16}
            textAnchor="middle"
            fontSize={10}
            fontFamily="'DM Mono', monospace"
            fill="#9ca3af"
          >
            {tick >= 1000 ? `${tick / 1000}k` : tick}
          </text>
        </g>
      ))}
      {/* Axis label */}
      <text
        x={innerWidth / 2}
        y={36}
        textAnchor="middle"
        fontSize={11}
        fontFamily="'DM Sans', sans-serif"
        fill="#9ca3af"
        letterSpacing="0.05em"
      >
        NUMBER OF STUDENTS
      </text>
    </g>
  );
}

// ── BARPLOT ───────────────────────────────────────────────────────────────────
export default function BarPlot({ data }) {
  const [hoveredCountry, setHoveredCountry] = useState(null);

  // Sort descending so the largest bar is on top
  const sorted = [...data].sort((a, b) => b.students - a.students);

  // ── SCALES ─────────────────────────────────────────────────────────────────
  const yScale = d3
    .scaleBand()
    .domain(sorted.map((d) => d.country))
    .range([0, innerHeight])
    .padding(0.25);

  const xScale = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.students)])
    .range([0, innerWidth])
    .nice();

  // For tooltip position: find hovered item
  const hoveredItem = sorted.find((d) => d.country === hoveredCountry);
  const tooltipX = hoveredItem ? xScale(hoveredItem.students) : 0;
  const tooltipY = hoveredItem
    ? yScale(hoveredItem.country) + yScale.bandwidth() / 2
    : 0;

  return (
    <div style={{
      display: "inline-block",
      background: "#fff",
      borderRadius: 12,
      padding: "8px 8px 4px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)"
    }}>
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=DM+Mono:wght@400;700&display=swap');`}</style>

      {/* Chart title */}
      <div style={{ padding: "4px 12px 10px", fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", letterSpacing: "-0.01em" }}>
          <b>Where do the students of d3 ❤️ react class come from?</b>
        </div>
        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, letterSpacing: "0.02em" }}>
          Hover a bar to highlight
        </div>
      </div>

      <svg width={WIDTH} height={HEIGHT}>
        <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>

          {/* Grid lines */}
          {xScale.ticks(5).map((tick) => (
            <line
              key={tick}
              x1={xScale(tick)} y1={0}
              x2={xScale(tick)} y2={innerHeight}
              stroke="#f3f4f6"
              strokeWidth={1}
            />
          ))}

          {/* Bars */}
          {sorted.map((d) => (
            <Bar
              key={d.country}
              d={d}
              xScale={xScale}
              yScale={yScale}
              isHovered={hoveredCountry === d.country}
              isAnyHovered={hoveredCountry !== null}
              onMouseEnter={() => setHoveredCountry(d.country)}
              onMouseLeave={() => setHoveredCountry(null)}
            />
          ))}

          {/* X Axis */}
          <XAxis scale={xScale} />

          {/* Tooltip */}
          {hoveredItem && (
            <Tooltip
              x={tooltipX}
              y={tooltipY}
              country={hoveredItem.country}
              students={hoveredItem.students}
            />
          )}

        </g>
      </svg>
    </div>
  );
}
