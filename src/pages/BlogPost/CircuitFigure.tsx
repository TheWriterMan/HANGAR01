import React from 'react';

interface CircuitFigureProps {
  /** One line per leg: `Leg | setting | setting`. Legs: Upwind, Crosswind, Downwind, Abeam, Base, Final. */
  lines: string[];
}

/** Where each leg's words sit in the 360×312 drawing. */
const PLACES: Record<string, { x: number; y: number; end?: boolean; title?: string }> = {
  Downwind: { x: 40, y: 14 },
  Abeam: { x: 140, y: 74, title: 'Abeam the threshold' },
  Base: { x: 50, y: 140 },
  Crosswind: { x: 310, y: 140, end: true },
  Final: { x: 40, y: 280 },
  Upwind: { x: 320, y: 280, end: true },
};

/** Arrowheads along the track, turned to the direction of flight (left-hand circuit). */
const ARROWS = ['280 252', '320 200 -90', '240 48 180', '40 200 90', '85 252'];

/**
 * `:::circuit`: a left-hand traffic circuit seen from above, with what to set on each leg.
 * Drawn in theme tokens at the phone's text size, so it reads the same in both themes and
 * on a small screen.
 */
const CircuitFigure: React.FC<CircuitFigureProps> = ({ lines }) => {
  const legs = lines
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([name]) => PLACES[name]);
  const summary = legs
    .map(([name, ...settings]) => `${PLACES[name].title ?? name}: ${settings.join(', ')}`)
    .join('. ');

  return (
    <figure className="my-8 border border-border bg-surface p-4 md:p-6">
      <svg
        viewBox="0 0 360 312"
        role="img"
        aria-label={`The left-hand circuit from above. ${summary}.`}
        className="block w-full max-w-lg mx-auto h-auto"
      >
        <rect
          x="40"
          y="48"
          width="280"
          height="204"
          className="fill-none stroke-accent"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />
        <line
          x1="130"
          y1="48"
          x2="130"
          y2="244"
          className="stroke-border"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <rect x="130" y="244" width="100" height="16" className="fill-base stroke-muted" />
        <line
          x1="140"
          y1="252"
          x2="220"
          y2="252"
          className="stroke-muted"
          strokeWidth="1.5"
          strokeDasharray="10 8"
        />
        <circle cx="130" cy="48" r="4" className="fill-accent" />
        {ARROWS.map((at) => {
          const [x, y, turn = '0'] = at.split(' ');
          return (
            <path
              key={at}
              d="M-5 -5 L5 0 L-5 5 Z"
              transform={`translate(${x} ${y}) rotate(${turn})`}
              className="fill-accent"
            />
          );
        })}
        {legs.map(([name, ...settings]) => {
          const { x, y, end, title } = PLACES[name];
          return (
            <text key={name} x={x} y={y} textAnchor={end ? 'end' : 'start'} fontSize="12">
              <tspan className="fill-primary font-medium">{title ?? name}</tspan>
              {settings.map((setting, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 16 : 15} className="fill-muted">
                  {setting}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>
    </figure>
  );
};

export default CircuitFigure;
