#!/usr/bin/env node
/**
 * Generates the one animated asset on the site: an 88x31 "signal"
 * badge for the Reliquary. Everything else is CSS.
 *
 *   npm run signal
 */
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

mkdirSync("public/textures", { recursive: true });

const W = 88;
const H = 31;
const FPS = 8;
const SECONDS = 2;

const filter = [
  `drawbox=x=0:y=0:w=${W}:h=${H}:color=0x57e8e8@0.55:t=1`,
  `drawbox=x=1:y=1:w=${W - 2}:h=${H - 2}:color=0x080a08@0.0:t=fill`,
  // scanline
  `drawbox=x=0:y='mod(t*${H},${H})':w=${W}:h=1:color=0x57e8e8@0.22:t=fill`,
  // three equalizer bars, fixed bottom at y=21
  `drawbox=x=20:y='13-5*sin(2*PI*t)':w=5:h='8+5*sin(2*PI*t)':color=0xb7ff3c@0.95:t=fill`,
  `drawbox=x=29:y='13-5*sin(2*PI*(t+1/3))':w=5:h='8+5*sin(2*PI*(t+1/3))':color=0x57e8e8@0.95:t=fill`,
  `drawbox=x=38:y='13-5*sin(2*PI*(t+2/3))':w=5:h='8+5*sin(2*PI*(t+2/3))':color=0xff5bd1@0.9:t=fill`,
  // a sodium dot that blinks once per cycle
  `drawbox=x=8:y=13:w=4:h=4:color=0xe3a34b@0.9:t=fill:enable='lt(mod(t*4,1),0.55)'`,
  `drawtext=fontfile='C\\:/Windows/Fonts/consola.ttf':text='OBSERVER':x=50:y=8:fontsize=8:fontcolor=0xe9e3d3`,
  `drawtext=fontfile='C\\:/Windows/Fonts/consola.ttf':text='SIGNAL':x=50:y=17:fontsize=7:fontcolor=0x948c7a`,
].join(",");

const args = [
  "-y",
  "-f",
  "lavfi",
  "-i",
  `color=c=0x080A08:s=${W}x${H}:d=${SECONDS}:r=${FPS}`,
  "-vf",
  filter,
  "-loop",
  "0",
  "public/textures/signal.gif",
];

const result = spawnSync("ffmpeg", args, { stdio: "inherit" });
if (result.status !== 0) {
  console.error("ffmpeg failed");
  process.exit(result.status ?? 1);
}

const still = spawnSync(
  "ffmpeg",
  [
    "-y",
    "-i",
    "public/textures/signal.gif",
    "-frames:v",
    "1",
    "public/textures/signal-still.png",
  ],
  { stdio: "inherit" },
);
if (still.status !== 0) process.exit(still.status ?? 1);

console.log("Wrote public/textures/signal.gif and signal-still.png");
