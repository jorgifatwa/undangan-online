/**
 * Palet kanvas per varian warna (id varian = kunci). Token CSS --inv-* untuk
 * kartu dialog ada di tokens.ts; palet ini khusus dunia piksel (kanvas).
 */
export interface PixelPalette {
  /** Pita langit dari atas ke cakrawala. */
  sky: readonly string[];
  orb: string;
  orbShade: string;
  /** "moon" → bulan + bintang berkelip. */
  night: boolean;
  cloud: string;
  cloudShade: string;
  hillFar: string;
  hillNear: string;
  leaf: string;
  leafDark: string;
  leafLight: string;
  trunk: string;
  grass: string;
  grassDark: string;
  dirt: string;
  dirtDark: string;
  wall: string;
  wallShade: string;
  roof: string;
  roofShade: string;
  stone: string;
  stoneShade: string;
  accent: string;
  gold: string;
  firework: readonly string[];
  // tokoh
  outline: string;
  hair: string;
  skin: string;
  blush: string;
  suit: string;
  pants: string;
  hijab: string;
  dress: string;
  flower: string;
}

const PEOPLE = {
  outline: "#2b1d2a",
  hair: "#3b2a24",
  skin: "#f3c9a4",
  blush: "#ee8f8f",
  pants: "#2b2d42",
  dress: "#fff8ee",
  flower: "#f06a8b",
  gold: "#f2c14e",
};

export const PALETTES: Record<string, PixelPalette> = {
  siang: {
    ...PEOPLE,
    sky: ["#4fa7f0", "#6cbaf5", "#8acbf8", "#a9dbfa", "#c9eafc"],
    orb: "#ffe066",
    orbShade: "#ffc93c",
    night: false,
    cloud: "#ffffff",
    cloudShade: "#d6ecfb",
    hillFar: "#9ad6a0",
    hillNear: "#5fb86b",
    leaf: "#3f9b4b",
    leafDark: "#2e7a3a",
    leafLight: "#6cc46f",
    trunk: "#7a4a2a",
    grass: "#6ccf3f",
    grassDark: "#45a12c",
    dirt: "#b77945",
    dirtDark: "#8e5a33",
    wall: "#fff1d6",
    wallShade: "#e8cfa5",
    roof: "#d9534f",
    roofShade: "#a83c3a",
    stone: "#c9c3d6",
    stoneShade: "#958fa8",
    accent: "#f06a8b",
    firework: ["#ff5d8f", "#ffd23f", "#3bceac", "#ffffff"],
    suit: "#2f3e7a",
    hijab: "#fbe3ea",
  },
  senja: {
    ...PEOPLE,
    sky: ["#3d2c6b", "#7a3f7f", "#c25b7c", "#ef8a6b", "#ffc078"],
    orb: "#ffd27a",
    orbShade: "#ff9e57",
    night: false,
    cloud: "#ffb59a",
    cloudShade: "#e0857f",
    hillFar: "#a1557a",
    hillNear: "#6b3a66",
    leaf: "#4b6b4a",
    leafDark: "#344d36",
    leafLight: "#6f8f5c",
    trunk: "#5a3426",
    grass: "#8fae4a",
    grassDark: "#5f7f35",
    dirt: "#8a5236",
    dirtDark: "#653924",
    wall: "#ffe3c4",
    wallShade: "#e5b994",
    roof: "#7a3f7f",
    roofShade: "#55285a",
    stone: "#d9b8c4",
    stoneShade: "#a8879a",
    accent: "#ffd27a",
    firework: ["#ffd27a", "#ff7aa2", "#9be7ff", "#ffffff"],
    suit: "#3a2c5c",
    hijab: "#ffe0d1",
  },
  malam: {
    ...PEOPLE,
    sky: ["#0b1033", "#141c4d", "#1f2a66", "#2d3a7c", "#3c4a8f"],
    orb: "#fdf3c4",
    orbShade: "#d9cf9b",
    night: true,
    cloud: "#3b4785",
    cloudShade: "#2c376e",
    hillFar: "#24306a",
    hillNear: "#1a2452",
    leaf: "#1f4d4a",
    leafDark: "#153836",
    leafLight: "#2d6b63",
    trunk: "#3a2a24",
    grass: "#2f7a5a",
    grassDark: "#225a43",
    dirt: "#4a3a4a",
    dirtDark: "#352a37",
    wall: "#e9e2c9",
    wallShade: "#b9b195",
    roof: "#3e4a9a",
    roofShade: "#2a336d",
    stone: "#8d93b8",
    stoneShade: "#646a8f",
    accent: "#ffd447",
    firework: ["#ffd447", "#ff6fae", "#7ee8fa", "#ffffff"],
    suit: "#1c2244",
    hijab: "#e7e4f6",
  },
  sakura: {
    ...PEOPLE,
    sky: ["#9ec9f5", "#b7d6f6", "#d2e2f7", "#ead9ef", "#fbe1ea"],
    orb: "#fff4d6",
    orbShade: "#ffe0a8",
    night: false,
    cloud: "#ffffff",
    cloudShade: "#f3dbe8",
    hillFar: "#c8dcc0",
    hillNear: "#93bf8c",
    leaf: "#f4a6c1",
    leafDark: "#e07fa3",
    leafLight: "#ffd1e0",
    trunk: "#6b4434",
    grass: "#8fd17a",
    grassDark: "#62a854",
    dirt: "#c08a5c",
    dirtDark: "#966641",
    wall: "#fff6f0",
    wallShade: "#f0d6cc",
    roof: "#e07fa3",
    roofShade: "#b85a80",
    stone: "#e6d6e6",
    stoneShade: "#b9a3b9",
    accent: "#e05a8a",
    firework: ["#ff8fb8", "#ffd86e", "#a0e7ff", "#ffffff"],
    suit: "#5a4a7a",
    hijab: "#ffffff",
  },
};

export const paletteFor = (variant: string) => PALETTES[variant] ?? PALETTES.siang;
