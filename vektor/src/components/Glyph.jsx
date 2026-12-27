/** The site's own line drawings, 24 by 24, in the color of the text beside them */
const DRAWN = {
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  check: "M4 12.5l5 5L20 6.5",
  cross: "M6 6l12 12M18 6L6 18",
  play: "M7 4l12 8-12 8z",
  stop: "M6 6h12v12H6z",
  chevron: "M6 9l6 6 6-6",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21",
  book: "M5 4h14v16H5zM9 4v16",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6z",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  chat: "M4 5h16v11H11l-5 4v-4H4z",
  clock: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  download: "M12 4v11M7 11l5 5 5-5M4 20h16",
  folder: "M3 6h6l2 2h10v11H3z",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4h4V5zM6 15v4h4v-4z",
  graph: "M4 4h5v5H4zM15 15h5v5h-5zM15 4h5v5h-5zM9 6.5h6M17.5 9v6",
  home: "M3 11.5L12 4l9 7.5M6 9.5V20h4.5v-6h3v6H18V9.5",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  layers: "M12 4l9 5-9 5-9-5zM3 14l9 5 9-5",
  list: "M4 6h16M4 12h16M4 18h16",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  server: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  sound: "M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4",
  spark: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  swap: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4",
  tag: "M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01",
  terminal: "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
  text: "M5 6h14M12 6v13M9 19h6",
};

export const Glyph = ({ name }) => (
  <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="miter" aria-hidden="true"><path d={DRAWN[name]} /></svg>
);
