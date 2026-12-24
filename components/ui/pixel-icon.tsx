// Pixel icons from the T3 design, drawn on small grids.
const ICONS = {
  mark: [
    ".######.",
    "##....##",
    "##......",
    "##..####",
    "##....##",
    "##....##",
    ".######.",
  ],
  chat: [
    "#########",
    "#.......#",
    "#.......#", // The dots move independently of this outline.
    "#.......#",
    "#########",
    "..##.....",
    ".#.......",
  ],
  menu: [
    "########",
    "........",
    "........",
    "########",
    "........",
    "........",
    "########",
  ],
  close: [
    "#.....#",
    ".#...#.",
    "..#.#..",
    "...#...",
    "..#.#..",
    ".#...#.",
    "#.....#",
  ],
  sun: [
    "....#....",
    ".#.....#.",
    "...###...",
    "..#####..",
    "#.#####.#",
    "..#####..",
    "...###...",
    ".#.....#.",
    "....#....",
  ],
  moon: [
    "...##....",
    "..##.....",
    ".##......",
    "###......",
    "###......",
    "####.....",
    ".####....",
    "..#####..",
    "...###...",
  ],
  face: [
    "..####..",
    ".#....#.",
    "#.#..#.#",
    "#......#",
    "#.#..#.#",
    "#..##..#",
    ".#....#.",
    "..####..",
  ],
  fish: [
    "...####...#",
    ".##....##.#",
    "#.#.....###",
    "#.......#..",
    "#.......###",
    ".##....##.#",
    "...####...#",
  ],
  external: [
    "..#####",
    ".....##",
    "....#.#",
    "...#..#",
    "..#....",
    ".#.....",
    "#......",
  ],
  down: [
    "...#...",
    "...#...",
    "...#...",
    "#..#..#",
    ".#.#.#.",
    "..###..",
    "...#...",
  ],
  plus: [
    "...#...",
    "...#...",
    "...#...",
    "#######",
    "...#...",
    "...#...",
    "...#...",
  ],
  minus: [
    ".......",
    ".......",
    ".......",
    "#######",
    ".......",
    ".......",
    ".......",
  ],
  spark: [
    "....#....",
    ".#..#..#.",
    "..#.#.#..",
    "...###...",
    "#########",
    "...###...",
    "..#.#.#..",
    ".#..#..#.",
    "....#....",
  ],
  send: [
    "...#...",
    "....#..",
    ".....#.",
    "#######",
    ".....#.",
    "....#..",
    "...#...",
  ],
  // Send, pointing up: the chat's question goes up into the log.
  up: [
    "...#...",
    "..###..",
    ".#.#.#.",
    "#..#..#",
    "...#...",
    "...#...",
    "...#...",
  ],
  copy: [
    "..######",
    "..#....#",
    "###....#",
    "#.#....#",
    "#.#....#",
    "#.######",
    "#....#..",
    "######..",
  ],
  mail: [
    "#########",
    "##.....##",
    "#.#...#.#",
    "#..#.#..#",
    "#...#...#",
    "#.......#",
    "#########",
  ],
  download: [
    "...#...",
    "...#...",
    "#..#..#",
    ".#.#.#.",
    "..###..",
    "...#...",
    ".......",
    "#######",
  ],
  carets: [
    "...#.......#...",
    "..###.....###..",
    ".##.##...##.##.",
    "##...##.##...##",
  ],
  brace: [
    "..###",
    ".##..",
    ".##..",
    ".##..",
    "##...",
    ".##..",
    ".##..",
    ".##..",
    "..###",
  ],
} as const;

export type PixelIconName = keyof typeof ICONS;

export function PixelIcon({
  name,
  size = 14,
  className,
}: {
  name: PixelIconName;
  size?: number;
  className?: string;
}) {
  const rows = ICONS[name];
  const width = rows[0].length;
  const height = rows.length;
  const scale = size / Math.max(width, height);
  // Combine horizontal runs in one path. Only the three animated chat
  // dots need independent elements.
  let path = "";
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/#+/g)) {
      const x = run.index;
      path += `M${x} ${y}h${run[0].length}v1H${x}Z`;
    }
  });
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={Math.round(width * scale)}
      height={Math.round(height * scale)}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`block shrink-0 ${className ?? ""}`}
    >
      <path d={path} />
      {name === "chat" &&
        [1, 2, 3].map((dot) => (
          <rect
            key={dot}
            x={dot * 2}
            y={2}
            width={1}
            height={1}
            data-chat-dot={dot}
          />
        ))}
    </svg>
  );
}
