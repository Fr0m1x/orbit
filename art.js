// Локальные координаты сферы от −50 до 50.
const bands = (colors) =>
  colors
    .map(
      (color, i) =>
        `<path fill="${color}" d="M-55 ${i * 10 - 53}q37 10 110 0v12q-70 10-110 0Z"/>`,
    )
    .join("");

const surface = [
  Array.from(
    { length: 32 },
    (_, i) =>
      `<circle cx="${41 * Math.cos(i * 13)}" cy="${((i * 17) % 90) - 45}" r="${2 + (i % 8)}" stroke="#ecdcca" fill="#665851" opacity=".48"/>`,
  ).join(""),
  bands([
    "#fee0a7",
    "#cb8138",
    "#ffd897",
    "#e59e47",
    "#fee3b0",
    "#ebb15d",
    "#c17a33",
    "#edbb74",
    "#ffe3ba",
    "#df9c50",
  ]),
  `<path fill="#317cca" d="M-50-50H50V50H-50Z"/>
   <path fill="#83ba97" d="M-24-32l16-10 34 4 19 14-9 13-8-4-7 12-10-13-9 5-7-8-6 7-14-6 7-7zM-22-9l22-1 9 10 13 3-10 9-5 18-11 7-5-21-16-2-8-11zM-49-25l11 6-7 25-6 5z"/>
   <path fill="#dfc284" d="M-23-8L-1-9 7 3-27 5Z"/>
   <path stroke="white" opacity=".68" stroke-width="4" fill="none" d="M-46-17Q-24-36 13-27M-45 16Q-17 28-2 20M10 26Q40 30 48 10M-30 43H30M-20-47H20"/> `,
  '<path fill="#853f32" d="M-50-23L-18-9 10-18 42-7 18 2-33 10zM-38 25L-5 16 22 20 9 29Z"/><ellipse cy="-47" rx="22" ry="5" fill="#eee"/>',
  bands([
    "#a66e54",
    "#e5c193",
    "#fff0d4",
    "#bf7048",
    "#f8dfbe",
    "#d99c67",
    "#a35435",
    "#ffe0b9",
    "#d6ac88",
    "#9a6756",
  ]) +
    '<ellipse cx="16" cy="14" rx="13" ry="7" stroke="#ffe8be" stroke-width="3" fill="#c55939"/>',
  bands([
    "#a58c64",
    "#c4ac84",
    "#dcc499",
    "#eee0b9",
    "#e4ca94",
    "#f7e1b5",
    "#ceab78",
    "#e6ce9f",
    "#ba9769",
    "#aa936e",
  ]),
  '<path stroke="#bafafa" stroke-width="7" opacity=".45" d="M-55-23H55M-55 16H55M-55 30H55"/>',
  bands([
    "#426dc5",
    "#4673db",
    "#578aec",
    "#6087db",
    "#426ecf",
    "#315ccd",
    "#416cca",
    "#2451ad",
    "#315ac2",
    "#173476",
  ]) + '<ellipse cx="-18" cy="9" rx="10" ry="5" fill="#133683"/>',
];

export function portrait(i, color) {
  const ring =
    '<ellipse rx="78" ry="16" fill="none" stroke="#edd6a4" stroke-width="10"/><ellipse rx="88" ry="19" fill="none" stroke="#a79574" stroke-width="3"/>';
  return `<svg aria-hidden="true" viewBox="-92 -56 184 112">
 <defs>
 <clipPath id="disk"><circle r="50"/></clipPath>
 <clipPath id="front"><rect x="-92" width="184" height="32"/></clipPath>
 <radialGradient id="shade" cx=".28" cy=".24" r=".79">
 <stop stop-color="white" stop-opacity=".28"/><stop offset=".48" stop-opacity="0"/>
 <stop offset="1" stop-color="#020817" stop-opacity=".88"/></radialGradient>
 <filter id="grain"><feTurbulence baseFrequency=".34" numOctaves="3"/></filter>
 </defs>
 <g transform="rotate(${i === 6 ? 80 : i === 1 ? 25 : -14})">
 ${i === 5 ? ring : ""}
 <g clip-path="url(#disk)"><circle r="50" fill="${color}"/>${surface[i]}
 <circle r="50" filter="url(#grain)" opacity=".28"/><circle r="50" fill="url(#shade)"/></g>
 ${i === 5 ? '<g clip-path="url(#front)">' + ring + "</g>" : ""}</g></svg>`;
}
