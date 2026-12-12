import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { PersonaEra, usePersonaTheme } from '../context/ThemeContext';
import {
  CAT_SIBLING_EVENT,
  CAT_WORLD_EVENT,
  CatSiblingBoopDetail,
  CatWorldEventDetail,
  emitCatRipple,
  emitCatSiblingBoop,
} from '../utils/catEvents';

type CatId = 'tutong' | 'shadow';
type CatPose =
  | 'walk1'
  | 'walk2'
  | 'sit'
  | 'sit2'
  | 'blink'
  | 'sleep'
  | 'sleep2'
  | 'happy'
  | 'carried'
  | 'attack'
  | 'blep'
  | 'sniff'
  | 'wiggle'
  | 'jump'
  | 'flop'
  | 'flop2'
  | 'stretch'
  | 'groom'
  | 'groom2';

type CatBehaviorState =
  | 'walk'
  | 'sit'
  | 'sleep'
  | 'happy'
  | 'carried'
  | 'falling'
  | 'attack'
  | 'blep'
  | 'sniff'
  | 'wiggle'
  | 'jump'
  | 'flop'
  | 'stretch'
  | 'groom';

interface CatConfig {
  id: CatId;
  name: string;
  width: number;
  height: number;
  walkSpeed: number;
  zoomieSpeed: number;
  initialOffsetFromRight: number;
  initialPose: CatPose;
  initialHoldMs: number;
  teaseGain: number;
  carryGain: number;
  shakeGain: number;
  chillDecay: number;
  petLines: string[];
  carryLine: string;
  dropLines: string[];
  attackLines: string[];
  idleQuips: Partial<Record<CatPose, string>>;
  crownLine: string;
  zoomiesLine: string;
}

const CAT_CONFIGS: Record<CatId, CatConfig> = {
  tutong: {
    id: 'tutong',
    name: 'Tutong',
    width: 72,
    height: 65,
    walkSpeed: 108,
    zoomieSpeed: 245,
    initialOffsetFromRight: 235,
    initialPose: 'blep',
    initialHoldMs: 1400,
    teaseGain: 5.5,
    carryGain: 10,
    shakeGain: 12,
    chillDecay: 16,
    petLines: [
      'Meow! Hi!! Wanna play?',
      '*wiggles* Wait—did something just move?!',
      'Try dragging the 3D tech cube in the hero!',
      'Click any project card to see what Alcaeus built!',
      'Psst—try clicking "Alcaeus Lucero" 5 times...',
    ],
    carryLine: 'Mrrp?! Hey, I can see everything from up here!',
    dropLines: [
      'Boing!! Again! Again!',
      'Ta-da! Stuck the landing!',
      '*shakes fur* Okay, back to exploring!',
      'Easy on the shaking or I might pounce your cursor!',
    ],
    attackLines: [
      'Bap! Got your cursor!',
      '*pounce!* Too fast for you!',
      '*playful swat* Tag, you’re it!',
    ],
    idleQuips: {
      blep: '*stares intently at nothing* ...blep.',
      flop: '*rolls onto back* Belly rub trap set.',
      flop2: '*kicks little paws in the air*',
      sniff: '*sniff sniff* ...hmm, interesting floor.',
      wiggle: '*wiggles before pouncing*',
      jump: 'Boing!! Almost caught that dust speck!',
    },
    crownLine: 'Ooh, shiny! Golden Crown unlocked for Tutong & Shadow!',
    zoomiesLine: '*zooming across the floor at full speed!*',
  },
  shadow: {
    id: 'shadow',
    name: 'Shadow',
    width: 96,
    height: 87,
    walkSpeed: 54,
    zoomieSpeed: 135,
    initialOffsetFromRight: 118,
    initialPose: 'sit',
    initialHoldMs: 2800,
    teaseGain: 2.5,
    carryGain: 5,
    shakeGain: 7,
    chillDecay: 22,
    petLines: [
      '*slow blink* ...hey there. Love you too.',
      '*soft purr* You’re alright.',
      'Need a reliable web app or backend? Alcaeus builds those.',
      'Tutong is running around again. I’ll just rest here.',
      'Rumour has it the Konami Code works here.',
    ],
    carryLine: '*sigh* ...okay, free ride.',
    dropLines: [
      '*lands softly* ...back to my nap.',
      '*quiet purr* Gentle landing.',
      'Still chill. Still love you.',
      'Okay, easy on the shaking.',
    ],
    attackLines: [
      '*gentle bap* ...too much energy.',
      'Alright, personal space. Still love you though.',
    ],
    idleQuips: {
      stretch: 'Oooh... big stretch.',
      groom: '*calmly grooming paw*',
      groom2: '*washing ears peacefully*',
      sleep: '*soft steady purring*',
      sleep2: '*cozy nap breathing*',
    },
    crownLine: '*slow blink* ...A crown? Nice. Love you.',
    zoomiesLine: '*trots over calmly for the catnip*',
  },
};

// Faithful 22x20 pixel-art Void Cat inspired by the user's graph-paper drawing!
// All poses are authored facing RIGHT so `scaleX(-1)` mirrors them cleanly
// into the exact orientation of the graph-paper reference.
// K = void black coat (--cat-void)
// Y = signature pale-yellow ringed eyes & inner ear (--cat-eye)
// H = crisp curled-tail highlight (--cat-tail-hi)
// P = cute pink blep / grooming tongue (--cat-pink)
// G = unlockable golden crown (--cat-gold)
// R = spicy red anger mark / hiss (--cat-angry)
const SPRITES: Record<CatPose, string[]> = {
  sit: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKYYKKKYYKK..',
    '.....KYYKKYKKYKYKKYKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '.........KKYYKKKYYKK..',
    '..........KKKKKKKKK...',
    '...KKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  // Subtle tail swish while sitting so idle cats feel alive
  sit2: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKYYKKKYYKK..',
    '.....KYYKKYKKYKYKKYKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '.........KKYYKKKYYKK..',
    '....KK....KKKKKKKKK...',
    '..KKKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '...KKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  // Relaxed, affectionate slow blink
  blink: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKKKKKKKKKK..',
    '.....KYYKKKKKKKKKKKKK.',
    '.......KKKKYYKKKYYKKK.',
    '........KKKKKKKKKKKKK.',
    '.........KKKKKKKKKKK..',
    '..........KKKKKKKKK...',
    '...KKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  // Goofy blank stare with a tiny pink blep tongue
  blep: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKYYKKKYYKK..',
    '.....KYYKKYKKYKYKKYKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '.........KKYYKKKYYKK..',
    '..........KKKKPPKKK...',
    '...KKKK..KKKKKPK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  // Curious nose-down floor sniff with question-mark tail
  sniff: [
    '......................',
    '......................',
    '......................',
    '......................',
    '...KK.................',
    '..KKK.................',
    '..KK..................',
    '...KK.................',
    '...KKK................',
    '...KKKKKK......KK.....',
    '....KKKKKK....KKKK....',
    '....KKKKKKKKKKKKKKKK..',
    '....KKKKKKKYYKKKKKKK..',
    '.....KKKKKKKYYKKKYYKK.',
    '.....KKKKKKYKKYKYKKYK.',
    '.....KKK..KKYYKKKYYKK.',
    '.....KKK...KKKKKKKKKK.',
    '.....KK....KKK...KKK..',
    '.....KK....KK.....KK..',
    '......................',
  ],
  // Classic pre-pounce butt-wiggle crouch!
  wiggle: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '.KK...................',
    '..KK..................',
    '...KK..........KK.....',
    '...KKKK.......KKKK....',
    '...KKKKKK..KKKKKKKK...',
    '...KKKKKKKKKYYKKKKKK..',
    '....KKKKKKKKYYKKKYYKK.',
    '....KKKKKKKYKKYKYKKYK.',
    '.....KKKKKKYKKYKYKKYK.',
    '.....KKKKKKKYYKKKYYKK.',
    '.....KKKKKKKKKKKKKKKK.',
    '....KKKK.......KKKKKK.',
    '....KK...........KKKK.',
    '......................',
  ],
  walk1: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '......KKKK...KKKKK....',
    '.....KKKKKKKKKKKKKK...',
    '.....KYYYKKKKKKKKKKK..',
    '......KYYKKYYKKKYYKK..',
    '.......KKKYKKYKYKKYKK.',
    '..KK....KKYKKYKYKKYKK.',
    '.KK.....KKYKKYKYKKYKK.',
    '.K.......KKYYKKKYYKK..',
    '.KK......KKKKKKKKKK...',
    '..KKKKKKKKKKKKKKKK....',
    '...KKKKKKKKKKKKKKK....',
    '....KKKKKKKKKKKKK.....',
    '.....KKKKKKKKKKK......',
    '.....KKK.....KKK......',
    '....KKK.......KKK.....',
    '....KK.........KK.....',
    '......................',
  ],
  walk2: [
    '......................',
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '......KKKK...KKKKK....',
    '.....KKKKKKKKKKKKKK...',
    '.....KYYYKKKKKKKKKKK..',
    '.KK...KYYKKYYKKKYYKK..',
    'KK.....KKKYKKYKYKKYKK.',
    '.KK.....KKYKKYKYKKYKK.',
    '..K.....KKYKKYKYKKYKK.',
    '..KK.....KKYYKKKYYKK..',
    '...KKKKKKKKKKKKKKKK...',
    '...KKKKKKKKKKKKKKK....',
    '....KKKKKKKKKKKKK.....',
    '.....KKKKKKKKKKK......',
    '......KKK...KKK.......',
    '......KKK...KKK.......',
    '......KK.....KK.......',
    '......................',
  ],
  // Mid-air playful pounce/hop!
  jump: [
    '...............KK.....',
    '..............KKKK....',
    '......KKKK...KKKKK....',
    '.....KKKKKKKKKKKKKK...',
    '.....KYYYKKKKKKKKKKK..',
    '......KYYKKYYKKKYYKK..',
    '.......KKKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '.KK......KKYYKKKYYKK..',
    'KKK......KKKKKKKKKK...',
    '..KKKKKKKKKKKKKKKKKK..',
    '...KKKKKKKKKKKKKKKKKK.',
    '....KKKKKKKKKKKKKK..KK',
    '...KKKKKKKKKKKK.......',
    '..KKK.................',
    '.KK...................',
    '......................',
    '......................',
    '......................',
  ],
  // Dramatic belly-up floor flop with little paws in the air!
  flop: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......KK....KK........',
    '......KK....KK...KK...',
    '.....KKK...KKK..KK....',
    '..KK.KKKKKKKKKKKKKK...',
    '.KKKKKKKKKKKKYYKKKYYK.',
    '.KKKHHHKKKKKYKKYKYKKYK',
    '..KKKKKKKKKKYKKYKYKKYK',
    '...KKKKKKKKKKYYKKKYYK.',
    '....KKKKKKKKKKKKKKKK..',
    '.....KKKKKKKKKKKKKK...',
    '......................',
    '......................',
  ],
  // Second flop frame: playful little paw kick + tail flick
  flop2: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '.....KK......KK.......',
    '.....KK.....KK...KK...',
    '..K..KKK....KKK.KK....',
    '.KKK.KKKKKKKKKKKKKK...',
    '.KKKKKKKKKKKKYYKKKYYK.',
    '.KKKHHHKKKKKYKKYKYKKYK',
    '..KKKKKKKKKKYKKYKYKKYK',
    '...KKKKKKKKKKYYKKKYYK.',
    '....KKKKKKKKKKKKKKKK..',
    '.....KKKKKKKKKKKKKK...',
    '......................',
    '......................',
  ],
  // Shadow's iconic "oooh big stretch" with tail raised high & front paws flat!
  stretch: [
    '......................',
    '......................',
    '......................',
    '......................',
    '...KK.................',
    '..KKK.................',
    '..KK..................',
    '...KK.................',
    '...KKKKK..............',
    '...KKKKKKKK...........',
    '...KKKKKKKK...KK..KK..',
    '....KKKKKKKK.KKKKKKKK.',
    '....KKKKKKKKKKYYKKKKK.',
    '....KKK..KKKKKKKKKKKK.',
    '....KKK...KKYYKKKYYKK.',
    '....KKK....KKKKKKKKKK.',
    '....KKK.....KKKKKKKKKK',
    '....KK.......KKKKKKKKK',
    '....KK........KKKKKKK.',
    '......................',
  ],
  // Chill paw-grooming frame 1: licking paw with closed eyes & pink tongue
  groom: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKKKKKKKKKK..',
    '.....KYYKKKYYKKKYYKKK.',
    '.......KKKKKKKKKKKKKK.',
    '........KKKKKKPPKKKKK.',
    '.........KKKKKKKKKKK..',
    '..........KKKKKKKKKKK.',
    '...KKKK..KKKKKKKKKKKK.',
    '..KKKKKKKKKKKKKKKKKK..',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  // Chill paw-grooming frame 2: wiping cheek/ear with raised paw
  groom2: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKKKKKKKKKK..',
    '.....KYYKKKYYKKKYYKKK.',
    '.......KKKKKKKKKKKKKK.',
    '........KKKKKKKKKKKKKK',
    '.........KKKKKKKKKKKKK',
    '..........KKKKKKKKKKK.',
    '...KKKK..KKKKKKKKKK...',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  happy: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKKKKKKKKKK..',
    '.....KYYKKKYYKKKYYKKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKKKKKKKKKKKK.',
    '.........KKKKKKKKKKK..',
    '..........KKKKKKKKK...',
    '...KKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  sleep: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '...........KK....KK...',
    '........KKKKKK..KKKK..',
    '......KKKKKKKKKKKKKKK.',
    '....KKKKKKYKKYKYKKYKK.',
    '...KKKHHHKKYYKKKYYKKK.',
    '..KKKHHHHKKKKKKKKKKKK.',
    '..KKKKHHKKKKKKKKKKKKK.',
    '...KKKKKKKKKKKKKKKKK..',
    '....KKKKKKKKKKKKKKK...',
    '.....KKKKKKKKKKKKK....',
    '......................',
    '......................',
  ],
  // Gentle breathing inhale while curled up asleep
  sleep2: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '...........KK....KK...',
    '........KKKKKK..KKKK..',
    '.....KKKKKKKKKKKKKKKK.',
    '....KKKKKKYKKYKYKKYKK.',
    '...KKKHHHKKYYKKKYYKKK.',
    '..KKKHHHHKKKKKKKKKKKK.',
    '..KKKKHHKKKKKKKKKKKKK.',
    '..KKKKKKKKKKKKKKKKKKK.',
    '...KKKKKKKKKKKKKKKKK..',
    '....KKKKKKKKKKKKKKK...',
    '.....KKKKKKKKKKKKK....',
    '......................',
    '......................',
  ],
  carried: [
    '.....KK......KK.......',
    '....KKKK....KKKK......',
    '....KYYK...KKKKK......',
    '....KKKKKKKKKKKKK.....',
    '....KKKYYKKKYYKKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKKYYKKKYYKKK.....',
    '.....KKKKKKKKKKK......',
    '....KKKKKKKKKKKKK.....',
    '...KK.KKKKKKKKK.KK....',
    '......KKKKKKKKK.......',
    '......KKKKKKKKK.......',
    '...KK.KKKKKKKKK.......',
    '..KK..KKKKKKKKK.......',
    '...KK.KKK...KKK.......',
    '....KKKKK...KKK.......',
    '......KK.....KK.......',
    '......................',
  ],
  attack: [
    '.....R.R..............',
    '....RRRRR.............',
    '.....R.R..............',
    '....KK.......KK.......',
    '...KKKK.....KKKK......',
    '...KYYKKKKKKKKKKK.....',
    '...KKKKKKKKKKKKKK.....',
    '...KKYYKKKKKKYYKK.....',
    '...KKYRRYKKYRRYKK.....',
    '...KKKYYKKKKYYKKK.....',
    '....KKKKRRRRKKKK......',
    '....KKKKKKKKKKKK......',
    '..KK.KKKKKKKKKKKKKKHH.',
    '.KK..KKKKKKKKKKKKKKKK.',
    '.KKKKKKKKKKKKKKKKKK...',
    '...KKKKKKKKKKKKKK.....',
    '....KKKKKKKKKKKK......',
    '....KKK......KKK......',
    '...KKK........KKK.....',
    '......................',
  ],
};

// Golden pixel crown perched between the void cat's ears
const CROWN_PIXELS = [
  { x: 9, y: 0 },
  { x: 11, y: 0 },
  { x: 13, y: 0 },
  { x: 9, y: 1 },
  { x: 10, y: 1 },
  { x: 11, y: 1 },
  { x: 12, y: 1 },
  { x: 13, y: 1 },
];

const COLOR_MAP: Record<string, string> = {
  K: 'var(--cat-void)',
  Y: 'var(--cat-eye)',
  H: 'var(--cat-tail-hi)',
  P: 'var(--cat-pink)',
  G: 'var(--cat-gold)',
  R: 'var(--cat-angry)',
};

interface SpriteRect {
  x: number;
  y: number;
  w: number;
  fill: string;
}

// Precompute run-length merged horizontal SVG <rect> runs ONCE at module load
// Cuts DOM nodes per cat by ~75% (from ~160 individual 1x1 pixels down to ~34 rects)
const SPRITE_RECTS: Record<CatPose, SpriteRect[]> = (Object.keys(SPRITES) as CatPose[]).reduce(
  (acc, key) => {
    const rects: SpriteRect[] = [];
    const rows = SPRITES[key];
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      let x = 0;
      while (x < row.length) {
        const fill = COLOR_MAP[row[x]];
        if (!fill) {
          x += 1;
          continue;
        }
        let w = 1;
        while (x + w < row.length && row[x + w] === row[x]) {
          w += 1;
        }
        rects.push({ x, y, w, fill });
        x += w;
      }
    }
    acc[key] = rects;
    return acc;
  },
  {} as Record<CatPose, SpriteRect[]>,
);

const PERSONA_CAMEO_LINES: Record<CatId, Record<PersonaEra, string[]>> = {
  tutong: {
    p3: [
      'Whoa, Dark Hour?! Tutong’s SEES collar is glowing!!',
      'Hover any project card below to flip its Major Arcana Tarot!',
      'Click ACQUIRE RESUME to check out the SEES dossier!',
    ],
    p4: [
      'Midnight Channel? Tutong only watches bird videos!',
      'Try toggling CRT scanlines in the bottom-right switcher!',
      'Hover a project card to flip its Major Arcana Tarot!',
    ],
    p5: [
      'Looking cool, Alcaeus!! Phantom Thief Tutong reporting in!',
      'Click TAKE RESUME to trigger the Phantom Calling Card!',
      'Hover any mission card to flip its Major Arcana Tarot!',
    ],
  },
  shadow: {
    p3: [
      '*calmly adjusts SEES tag* ...Dark Hour is great nap time.',
      'Try switching to P4 or P5 in the bottom-right whenever you want.',
      'All 3 eras run on pure CSS tokens. Still love you though.',
    ],
    p4: [
      'The fog looks cozy. Shadow is keeping these glasses.',
      'Need a full-stack web app or backend? Alcaeus builds those.',
      'Try clicking through the 4-Rank Confidant workflow in Contact.',
    ],
    p5: [
      '*adjusts crimson scarf* ...Time to steal a freelance gig.',
      'Try the 4-Rank Confidant workflow down in Social Links.',
      '*slow blink* ...Nice mask, huh? Still love you.',
    ],
  },
};

interface GearAnchor {
  maskX: number; // left edge of the 10px eye/mask span (bridge sits at maskX + 4)
  maskY: number; // brow row directly above the eyes
  collarX: number;
  collarY: number;
  collarW: number;
}

// Exact per-pose anchors so P3 SEES collars, P4 glasses, and P5 Phantom Thief masks/scarves
// stay cleanly aligned across ALL 19 animation frames without ever disappearing!
const POSE_GEAR_ANCHORS: Record<CatPose, GearAnchor> = {
  sit: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  sit2: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  blink: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  blep: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  happy: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  groom: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  groom2: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  walk1: { maskX: 10, maskY: 5, collarX: 10, collarY: 11, collarW: 8 },
  walk2: { maskX: 10, maskY: 6, collarX: 10, collarY: 12, collarW: 8 },
  jump: { maskX: 10, maskY: 4, collarX: 10, collarY: 10, collarW: 8 },
  sniff: { maskX: 11, maskY: 12, collarX: 11, collarY: 16, collarW: 7 },
  wiggle: { maskX: 11, maskY: 11, collarX: 10, collarY: 16, collarW: 8 },
  flop: { maskX: 12, maskY: 11, collarX: 9, collarY: 16, collarW: 7 },
  flop2: { maskX: 12, maskY: 11, collarX: 9, collarY: 16, collarW: 7 },
  stretch: { maskX: 11, maskY: 13, collarX: 11, collarY: 15, collarW: 7 },
  sleep: { maskX: 10, maskY: 10, collarX: 10, collarY: 14, collarW: 8 },
  sleep2: { maskX: 10, maskY: 9, collarX: 10, collarY: 13, collarW: 8 },
  carried: { maskX: 6, maskY: 3, collarX: 6, collarY: 9, collarW: 9 },
  attack: { maskX: 5, maskY: 6, collarX: 5, collarY: 11, collarW: 9 },
};

const PixelCatSprite: React.FC<{
  pose: CatPose;
  width: number;
  height: number;
  hasCrown: boolean;
  personaEra: PersonaEra | null;
}> = React.memo(({ pose, width, height, hasCrown, personaEra }) => {
  const rects = SPRITE_RECTS[pose];
  const crownOffsetX =
    pose === 'carried' || pose === 'attack'
      ? -2
      : pose === 'sleep' || pose === 'sleep2'
        ? 2
        : pose === 'stretch' || pose === 'flop' || pose === 'flop2'
          ? 4
          : pose === 'sniff' || pose === 'wiggle'
            ? 2
            : 0;
  const crownOffsetY =
    pose === 'walk2'
      ? 1
      : pose === 'sleep'
        ? 7
        : pose === 'sleep2'
          ? 6
          : pose === 'attack'
            ? 2
            : pose === 'stretch' || pose === 'flop' || pose === 'flop2'
              ? 8
              : pose === 'sniff'
                ? 8
                : pose === 'wiggle'
                  ? 7
                  : 0;

  const gear = POSE_GEAR_ANCHORS[pose];

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 22 20"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        imageRendering: 'pixelated',
        filter: 'drop-shadow(0 2px 3px var(--cat-halo))',
      }}
    >
      {rects.map((r, idx) => (
        <rect key={idx} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />
      ))}

      {/* Persona Era Pixel Accessories (always visible across all 19 poses!) */}
      {personaEra === 'p3' && (
        <>
          <rect
            x={gear.collarX}
            y={gear.collarY}
            width={gear.collarW}
            height="1"
            fill="var(--cat-accessory)"
          />
          <rect
            x={gear.collarX + Math.floor(gear.collarW / 2)}
            y={Math.min(18, gear.collarY + 1)}
            width="2"
            height="1"
            fill="var(--cat-accessory-2)"
          />
        </>
      )}

      {personaEra === 'p4' && (
        <>
          {/* Bold P4 Investigation Team glasses rim, nose bridge & side arms */}
          <rect x={gear.maskX} y={gear.maskY} width="4" height="1" fill="var(--cat-accessory)" />
          <rect
            x={gear.maskX + 5}
            y={gear.maskY}
            width="4"
            height="1"
            fill="var(--cat-accessory)"
          />
          <rect
            x={gear.maskX + 4}
            y={gear.maskY + 1}
            width="1"
            height="1"
            fill="var(--cat-accessory-2)"
          />
          <rect
            x={Math.max(0, gear.maskX - 1)}
            y={gear.maskY + 1}
            width="1"
            height="2"
            fill="var(--cat-accessory)"
          />
          <rect
            x={Math.min(21, gear.maskX + 9)}
            y={gear.maskY + 1}
            width="1"
            height="2"
            fill="var(--cat-accessory)"
          />
        </>
      )}

      {personaEra === 'p5' && (
        <>
          {/* Crisp white Phantom Thief domino mask wings + crimson Morgana/Joker scarf */}
          <rect
            x={Math.max(0, gear.maskX - 1)}
            y={gear.maskY}
            width="2"
            height="1"
            fill="var(--cat-accessory)"
          />
          <rect
            x={Math.min(20, gear.maskX + 8)}
            y={gear.maskY}
            width="2"
            height="1"
            fill="var(--cat-accessory)"
          />
          <rect
            x={gear.maskX}
            y={gear.maskY + 1}
            width={Math.min(10, 22 - gear.maskX)}
            height="1"
            fill="var(--cat-accessory)"
          />
          <rect
            x={gear.maskX + 4}
            y={gear.maskY + 2}
            width="1"
            height="2"
            fill="var(--cat-accessory)"
          />
          {/* Crimson scarf & fluttering tail */}
          <rect
            x={gear.collarX}
            y={gear.collarY}
            width={gear.collarW}
            height="1"
            fill="var(--cat-accessory-2)"
          />
          <rect
            x={Math.max(0, gear.collarX - 2)}
            y={Math.min(18, gear.collarY + 1)}
            width="3"
            height="1"
            fill="var(--cat-accessory-2)"
          />
          <rect
            x={Math.max(0, gear.collarX - 3)}
            y={Math.min(19, gear.collarY + 2)}
            width="2"
            height="1"
            fill="var(--cat-accessory-2)"
          />
        </>
      )}

      {hasCrown &&
        CROWN_PIXELS.map((pt, idx) => (
          <rect
            key={`crown-${idx}`}
            x={pt.x + crownOffsetX}
            y={pt.y + crownOffsetY}
            width="1"
            height="1"
            fill="var(--cat-gold)"
          />
        ))}
    </svg>
  );
});

interface SingleCatProps {
  config: CatConfig;
  siblingXRef: React.MutableRefObject<number>;
  ownXRef: React.MutableRefObject<number>;
  crownUnlocked: boolean;
  zoomiesSignal: number;
  morganaSignal: number;
  petCount: number;
  activeSpeaker: CatId | null;
  onClaimSpeech: (id: CatId) => void;
  onPetIncrement: () => number;
  onHideAll: () => void;
  reducedMotion: boolean;
  onPlayTick: () => void;
  onPlaySlash: () => void;
  personaEra: PersonaEra | null;
  zIndexClass: string;
}

const VoidCatCompanion: React.FC<SingleCatProps> = ({
  config,
  siblingXRef,
  ownXRef,
  crownUnlocked,
  zoomiesSignal,
  morganaSignal,
  petCount,
  activeSpeaker,
  onClaimSpeech,
  onPetIncrement,
  onHideAll,
  reducedMotion,
  onPlayTick,
  onPlaySlash,
  personaEra,
  zIndexClass,
}) => {
  const initialStartX = (() => {
    if (typeof window === 'undefined') return 220;
    const maxX = Math.max(40, window.innerWidth - config.width - 16);
    if (window.innerWidth < 640) {
      return config.id === 'tutong' ? Math.round(maxX * 0.2) : Math.round(maxX * 0.72);
    }
    return Math.max(24, Math.min(maxX, window.innerWidth - config.initialOffsetFromRight));
  })();

  const [pose, setPose] = useState<CatPose>(config.initialPose);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [bubbleShiftX, setBubbleShiftX] = useState<number>(0);
  const [zoomies, setZoomies] = useState<boolean>(false);
  const [slashEffect, setSlashEffect] = useState<{ x: number; y: number; key: number } | null>(null);

  const asideRef = useRef<HTMLElement | null>(null);
  const spriteBoxRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<{ x: number; y: number }>({ x: initialStartX, y: 0 });
  const facingLeftRef = useRef<boolean>(true);
  const tiltRef = useRef<number>(0);
  const velYRef = useRef<number>(0);
  const targetXRef = useRef<number>(initialStartX);
  const stateRef = useRef<CatBehaviorState>(config.initialPose === 'blep' ? 'blep' : 'sit');
  const stateUntilRef = useRef<number>(0);
  const lastFrameSwapRef = useRef<number>(0);
  const walkToggleRef = useRef<boolean>(false);
  const mouseRef = useRef<{ x: number; y: number }>({ x: -500, y: -500 });
  const zoomiesRef = useRef<boolean>(false);
  const annoyanceRef = useRef<number>(0);
  const lastTeaseRef = useRef<number>(0);
  const lastShakeRef = useRef<number>(0);
  const lastPetTimeRef = useRef<number>(0);
  const attackCooldownUntilRef = useRef<number>(0);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
    moved: boolean;
    lastX: number;
  } | null>(null);
  const dropCountRef = useRef<number>(0);
  const attackCountRef = useRef<number>(0);
  const bubbleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);
  const zoomiesTimerRef = useRef<number | null>(null);
  const slashTimerRef = useRef<number | null>(null);
  const perchElRef = useRef<HTMLElement | null>(null);
  const perchUntilRef = useRef<number>(0);
  const siblingCooldownRef = useRef<number>(0);
  const lastWorldReactRef = useRef<number>(0);
  const contactGreetedRef = useRef<boolean>(false);
  const lastZoomieRippleRef = useRef<number>(0);
  const worldCounterRef = useRef<number>(0);

  // Direct DOM transform helpers — ZERO React re-renders per animation frame!
  const applyPosToDom = () => {
    const el = asideRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(posRef.current.x)}px, ${Math.round(-posRef.current.y)}px, 0)`;
  };

  const applySpriteTransform = (facingLeftVal: boolean, tiltVal: number) => {
    facingLeftRef.current = facingLeftVal;
    tiltRef.current = tiltVal;
    const el = spriteBoxRef.current;
    if (!el) return;
    el.style.transform = `${facingLeftVal ? 'scaleX(-1)' : 'scaleX(1)'} rotate(${tiltVal.toFixed(1)}deg)`;
  };

  const setFacingLeft = (val: boolean) => {
    if (facingLeftRef.current !== val) {
      applySpriteTransform(val, tiltRef.current);
    }
  };

  const setTiltDeg = (val: number) => {
    if (Math.abs(tiltRef.current - val) > 0.2 || val === 0) {
      applySpriteTransform(facingLeftRef.current, val);
    }
  };

  const showBubble = (text: string, duration = 3400) => {
    onClaimSpeech(config.id);
    if (typeof window !== 'undefined') {
      const bubbleW = 240;
      const desiredLeft = posRef.current.x;
      const maxLeft = Math.max(12, window.innerWidth - bubbleW - 12);
      const clampedLeft = Math.max(12, Math.min(maxLeft, desiredLeft));
      setBubbleShiftX(Math.round(clampedLeft - desiredLeft));
    }
    setBubbleText(text);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), duration);
  };

  const triggerCursorAttack = (cursorX: number, cursorY: number) => {
    const now = performance.now();
    stateRef.current = 'attack';
    setPose('attack');
    setFacingLeft(cursorX < posRef.current.x + config.width / 2);
    annoyanceRef.current = 0;
    attackCooldownUntilRef.current = now + 5000;

    velYRef.current = config.id === 'tutong' ? 220 : 140;
    onPlaySlash();
    const msg = config.attackLines[attackCountRef.current % config.attackLines.length];
    attackCountRef.current += 1;
    showBubble(msg, 3200);

    setSlashEffect({
      x: Math.max(24, Math.min(window.innerWidth - 48, cursorX)),
      y: Math.max(24, Math.min(window.innerHeight - 48, cursorY)),
      key: Date.now(),
    });
    if (slashTimerRef.current !== null) window.clearTimeout(slashTimerRef.current);
    slashTimerRef.current = window.setTimeout(() => setSlashEffect(null), 520);

    stateUntilRef.current = now + 950;
  };

  // Trigger catnip zoomies from Secret Terminal
  useEffect(() => {
    if (zoomiesSignal === 0) return;
    zoomiesRef.current = true;
    setZoomies(true);
    perchElRef.current = null;
    stateRef.current = 'walk';
    targetXRef.current =
      posRef.current.x > window.innerWidth / 2 ? 36 : window.innerWidth - config.width - 40;
    stateUntilRef.current = performance.now() + 5000;
    if (config.id === 'tutong' && !reducedMotion) {
      velYRef.current = 240;
    }
    showBubble(config.zoomiesLine, 3800);

    if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
    zoomiesTimerRef.current = window.setTimeout(() => {
      zoomiesRef.current = false;
      setZoomies(false);
    }, 5200);
  }, [zoomiesSignal, config.id, config.width, config.zoomiesLine, reducedMotion]);

  // Trigger Morgana bedtime secret
  useEffect(() => {
    if (morganaSignal === 0) return;
    stateRef.current = 'sleep';
    setPose('sleep');
    stateUntilRef.current = performance.now() + 5500;
    showBubble(
      config.id === 'shadow'
        ? "Way ahead of you... I was already napping."
        : "I'm NOT sleepy!! ...okay maybe a little zZz",
      4400,
    );
  }, [morganaSignal, config.id]);

  // Track mouse position & detect persistent cursor teasing right over this cat
  useEffect(() => {
    if (reducedMotion) return;

    const onMouseMove = (e: MouseEvent) => {
      const prev = mouseRef.current;
      const moveDist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      mouseRef.current = { x: e.clientX, y: e.clientY };

      if (
        stateRef.current === 'carried' ||
        stateRef.current === 'attack' ||
        stateRef.current === 'happy' ||
        stateRef.current === 'sleep' ||
        stateRef.current === 'groom'
      ) {
        return;
      }

      const now = performance.now();
      if (now < attackCooldownUntilRef.current) return;

      const catCenterX = posRef.current.x + config.width / 2;
      const catCenterY = window.innerHeight - posRef.current.y - config.height / 2;
      const dist = Math.hypot(e.clientX - catCenterX, e.clientY - catCenterY);

      if (dist < 68 && moveDist >= 10 && now - lastTeaseRef.current >= 170) {
        lastTeaseRef.current = now;
        annoyanceRef.current = Math.min(100, annoyanceRef.current + config.teaseGain);
        if (annoyanceRef.current >= 96) {
          triggerCursorAttack(e.clientX, e.clientY);
        }
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [reducedMotion, config.height, config.teaseGain, config.width]);

  // React to portfolio interactions (3D cube spins, project clicks, contact form, Dark Mode, resume)
  useEffect(() => {
    const onWorldEvent = (e: Event) => {
      const detail = (e as CustomEvent<CatWorldEventDetail>).detail;
      if (!detail) return;
      if (stateRef.current === 'carried' || stateRef.current === 'attack') return;

      const now = performance.now();
      const isHighPriority =
        detail.type === 'contact-sent' || (detail.type === 'cube-spin' && detail.hyper);

      if (!isHighPriority && now - lastWorldReactRef.current < 4500) {
        return;
      }

      const reactHop = (vel = 175) => {
        if (reducedMotion) return;
        perchElRef.current = null;
        velYRef.current = vel;
      };

      if (detail.type === 'cube-spin') {
        if (detail.hyper) {
          lastWorldReactRef.current = now;
          zoomiesRef.current = true;
          setZoomies(true);
          perchElRef.current = null;
          stateRef.current = 'walk';
          targetXRef.current =
            posRef.current.x > window.innerWidth / 2 ? 32 : window.innerWidth - config.width - 32;
          stateUntilRef.current = now + 3400;
          if (config.id === 'tutong') {
            reactHop(240);
            showBubble('WHOA!! HYPER-SPIN!! MY EYES CAN BARELY FOLLOW IT!!', 3400);
          } else {
            setPose('happy');
          }
          if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
          zoomiesTimerRef.current = window.setTimeout(() => {
            zoomiesRef.current = false;
            setZoomies(false);
          }, 3600);
          return;
        }

        if (config.id === 'tutong') {
          lastWorldReactRef.current = now;
          if (typeof detail.x === 'number') {
            setFacingLeft(detail.x < posRef.current.x + config.width / 2);
          }
          reactHop(165);
          stateRef.current = 'happy';
          setPose('happy');
          stateUntilRef.current = now + 1800;
          worldCounterRef.current += 1;
          showBubble(
            worldCounterRef.current % 2 === 1
              ? 'Ooh!! The shiny 3D cube is spinning!!'
              : 'Spin it again!! Spin it again!!',
            2600,
          );
        }
        return;
      }

      if (detail.type === 'project-open') {
        const lower = detail.id.toLowerCase();
        const isTutongProject = lower === 'printpro' || lower === 'quickcart' || lower === 'fitfuel';
        if ((config.id === 'tutong') !== isTutongProject) return;

        lastWorldReactRef.current = now;
        const lines: Record<string, string> = {
          printpro: 'PrintPro!! Can Alcaeus print a giant poster of me?!',
          quickcart: 'QuickCart!! Add 50 cans of tuna to cart right now!!',
          fitfuel: 'FitFuel!! Time for 3AM zoomies cardio!!',
          iskonek: '...ISKOnek SIS. Clean role-based database design.',
          growbit: '...GrowBit. My daily streak is 999 naps.',
        };
        const msg =
          lines[lower] ??
          (config.id === 'tutong'
            ? `Ooh, ${detail.title}!! Alcaeus built that one!`
            : `...${detail.title}. Solid work.`);

        if (config.id === 'tutong') {
          reactHop(150);
          stateRef.current = 'happy';
          setPose('happy');
        } else {
          stateRef.current = 'sit';
          setPose('blink');
        }
        stateUntilRef.current = now + 2200;
        showBubble(msg, 3400);
        return;
      }

      if (detail.type === 'contact-focus') {
        if (contactGreetedRef.current || config.id !== 'shadow') return;
        contactGreetedRef.current = true;
        lastWorldReactRef.current = now;
        stateRef.current = 'sit';
        setPose('sit');
        stateUntilRef.current = now + 3200;
        showBubble('*watches you type* ...Alcaeus replies fast, promise.', 3400);
        return;
      }

      if (detail.type === 'contact-sent') {
        lastWorldReactRef.current = now;
        perchElRef.current = null;
        stateRef.current = 'happy';
        setPose('happy');
        stateUntilRef.current = now + 3600;
        if (config.id === 'tutong') {
          reactHop(235);
          showBubble('YAY!! Brief sent!! Alcaeus got mail!!', 4000);
        } else {
          emitCatRipple({
            x: posRef.current.x + config.width * 0.5,
            y: window.innerHeight - 8 - posRef.current.y,
            strength: 0.9,
          });
        }
        return;
      }

      if (detail.type === 'journey-rank' && detail.isMax && config.id === 'tutong') {
        lastWorldReactRef.current = now;
        reactHop(200);
        stateRef.current = 'happy';
        setPose('happy');
        stateUntilRef.current = now + 2000;
        showBubble('RANK MAX!! Launch & Handoff — ship it!!', 3000);
        return;
      }

      if (detail.type === 'theme-mode') {
        if (detail.mode === 'dark' && config.id === 'shadow') {
          lastWorldReactRef.current = now;
          stateRef.current = 'sit';
          setPose('blink');
          stateUntilRef.current = now + 2400;
          showBubble('*blends completely into dark mode* ...Perfection.', 3000);
        } else if (detail.mode === 'light' && config.id === 'shadow') {
          lastWorldReactRef.current = now;
          stateRef.current = 'stretch';
          setPose('stretch');
          stateUntilRef.current = now + 2600;
          showBubble('*finds a warm sunbeam* ...Not bad.', 2800);
        }
        return;
      }

      if (detail.type === 'resume-open' && config.id === 'shadow') {
        lastWorldReactRef.current = now;
        stateRef.current = 'sit';
        setPose('sit');
        stateUntilRef.current = now + 2400;
        showBubble('...Checking the resume? Solid choice.', 2800);
      }
    };

    const onSiblingBoop = (e: Event) => {
      const detail = (e as CustomEvent<CatSiblingBoopDetail>).detail;
      if (!detail || detail.from === config.id) return;
      if (stateRef.current === 'carried' || stateRef.current === 'attack') return;

      const now = performance.now();
      setFacingLeft(detail.fromX < posRef.current.x);

      if (detail.landing) {
        if (config.id === 'shadow') {
          stateRef.current = 'happy';
          setPose('blink');
          stateUntilRef.current = now + 2200;
          showBubble('*unbothered sigh* ...You landed on me, Tutong.', 2800);
        } else {
          if (!reducedMotion) velYRef.current = 180;
          stateRef.current = 'blep';
          setPose('blep');
          stateUntilRef.current = now + 2000;
          showBubble('Mrrp!! Big bro squished me!!', 2600);
        }
        return;
      }

      // Autonomous sibling hangout reaction when Tutong boops Shadow
      if (config.id === 'shadow') {
        const chillGroom = Math.random() < 0.5;
        stateRef.current = chillGroom ? 'groom' : 'happy';
        setPose(chillGroom ? 'groom' : 'happy');
        stateUntilRef.current = now + 2800;
        showBubble(
          chillGroom
            ? "*grooms Tutong's forehead* ...Calm down, little bro."
            : '*slow affectionate blink* ...Okay, okay, I see you.',
          2900,
        );
      }
    };

    window.addEventListener(CAT_WORLD_EVENT, onWorldEvent);
    window.addEventListener(CAT_SIBLING_EVENT, onSiblingBoop);
    return () => {
      window.removeEventListener(CAT_WORLD_EVENT, onWorldEvent);
      window.removeEventListener(CAT_SIBLING_EVENT, onSiblingBoop);
    };
  }, [config.id, config.width, reducedMotion]);

  // Autonomous roaming, personality-driven animations & gravity physics loop
  useEffect(() => {
    if (reducedMotion) {
      setPose(config.initialPose);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    stateRef.current = config.initialPose === 'blep' ? 'blep' : 'sit';
    setPose(config.initialPose);
    stateUntilRef.current = lastTime + config.initialHoldMs;

    const pickNextAction = (now: number) => {
      const maxX = Math.max(40, window.innerWidth - config.width - 16);
      const roll = Math.random();

      if (config.id === 'tutong') {
        // TUTONG: Smaller, active, goofy, curious playful cat!
        if (zoomiesRef.current || roll < 0.48) {
          let nextTarget = 24 + Math.random() * (maxX - 24);
          // Often trots over to hang out near big brother Shadow!
          if (!zoomiesRef.current && Math.random() < 0.35) {
            const offset = Math.random() < 0.5 ? -84 : 96;
            nextTarget = Math.max(20, Math.min(maxX, siblingXRef.current + offset));
          } else if (
            !zoomiesRef.current &&
            mouseRef.current.y > window.innerHeight * 0.55 &&
            Math.random() < 0.35
          ) {
            nextTarget = Math.max(20, Math.min(maxX, mouseRef.current.x - config.width / 2));
          }
          if (Math.abs(nextTarget - posRef.current.x) < Math.min(70, maxX * 0.25)) {
            const half = Math.max(24, (maxX - 16) * 0.45);
            nextTarget =
              posRef.current.x > maxX / 2
                ? 16 + Math.random() * half
                : maxX - Math.random() * half;
          }
          targetXRef.current = Math.max(16, Math.min(maxX, nextTarget));
          stateRef.current = 'walk';
          stateUntilRef.current = now + 6000;
        } else if (roll < 0.63) {
          // Authentic pre-pounce butt wiggle -> launches into a playful hop!
          stateRef.current = 'wiggle';
          setPose('wiggle');
          setFacingLeft(Math.random() < 0.5);
          stateUntilRef.current = now + 720;
        } else if (roll < 0.74) {
          // Curious nose-down floor sniff
          stateRef.current = 'sniff';
          setPose('sniff');
          stateUntilRef.current = now + 1700 + Math.random() * 1200;
        } else if (roll < 0.85) {
          // Goofy blank blep stare
          stateRef.current = 'blep';
          setPose('blep');
          stateUntilRef.current = now + 2000 + Math.random() * 1600;
        } else if (roll < 0.95) {
          // Belly-up floor roll with kicking paws
          stateRef.current = 'flop';
          setPose('flop');
          stateUntilRef.current = now + 2400 + Math.random() * 1600;
        } else {
          // Quick power nap before playing again
          stateRef.current = 'sleep';
          setPose('sleep');
          stateUntilRef.current = now + 2200 + Math.random() * 1400;
        }
      } else {
        // SHADOW: Bigger, very chill, relaxed cat who loves you anyway
        if (zoomiesRef.current || roll < 0.36) {
          const half = Math.max(24, (maxX - 16) * 0.45);
          let nextTarget = 16 + Math.random() * Math.max(20, maxX - 16);
          if (Math.abs(nextTarget - posRef.current.x) < Math.min(70, maxX * 0.25)) {
            nextTarget =
              posRef.current.x > maxX / 2
                ? 16 + Math.random() * half
                : maxX - Math.random() * half;
          }
          targetXRef.current = Math.max(16, Math.min(maxX, nextTarget));
          stateRef.current = 'walk';
          stateUntilRef.current = now + 7500;
        } else if (roll < 0.45) {
          // Calm sit with gentle tail swish & slow blinks
          stateRef.current = 'sit';
          setPose('sit');
          stateUntilRef.current = now + 3800 + Math.random() * 2800;
        } else if (roll < 0.62) {
          // Big relaxing stretch
          stateRef.current = 'stretch';
          setPose('stretch');
          stateUntilRef.current = now + 2600 + Math.random() * 1400;
        } else if (roll < 0.78) {
          // Peaceful paw & ear grooming
          stateRef.current = 'groom';
          setPose('groom');
          stateUntilRef.current = now + 3000 + Math.random() * 1800;
        } else if (roll < 0.85) {
          // Occasional calm sniff
          stateRef.current = 'sniff';
          setPose('sniff');
          stateUntilRef.current = now + 1800 + Math.random() * 1000;
        } else {
          // Long cozy breathing nap
          stateRef.current = 'sleep';
          setPose('sleep');
          stateUntilRef.current = now + 4600 + Math.random() * 3200;
        }
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(50, now - lastTime) / 1000;
      lastTime = now;

      if (annoyanceRef.current > 0 && stateRef.current !== 'carried') {
        annoyanceRef.current = Math.max(0, annoyanceRef.current - dt * config.chillDecay);
      }

      const maxX = Math.max(40, window.innerWidth - config.width - 16);
      if (posRef.current.x > maxX && stateRef.current !== 'carried') {
        posRef.current.x = maxX;
        ownXRef.current = maxX;
        applyPosToDom();
      }

      // Keep perched cats tracking their card's live top edge while scrolling, or hop down gently
      if (perchElRef.current && stateRef.current !== 'carried' && stateRef.current !== 'falling') {
        const rect = perchElRef.current.getBoundingClientRect();
        const ledgeY = window.innerHeight - 8 - rect.top;
        const centerX = posRef.current.x + config.width * 0.5;
        const stillValid =
          rect.width > 80 &&
          centerX >= rect.left + 8 &&
          centerX <= rect.right - 8 &&
          ledgeY >= 18 &&
          ledgeY <= window.innerHeight - config.height - 64 &&
          now < perchUntilRef.current;

        if (stillValid) {
          if (Math.abs(posRef.current.y - ledgeY) > 0.5) {
            posRef.current.y = ledgeY;
            applyPosToDom();
          }
        } else {
          // Hop cleanly off the card ledge back to the floor
          perchElRef.current = null;
          stateRef.current = 'falling';
          velYRef.current = 115;
          setPose('jump');
        }
      }

      // Gravity physics for jumps, falls, card perching, and playful pounces
      if ((posRef.current.y > 0 || velYRef.current > 0) && !perchElRef.current) {
        if (stateRef.current !== 'carried') {
          const prevY = posRef.current.y;
          velYRef.current -= 980 * dt;
          const nextY = Math.max(0, prevY + velYRef.current * dt);

          // Check if falling cat can land & perch on top of a visible portfolio card!
          let landedOnCard = false;
          if (stateRef.current === 'falling' && velYRef.current <= 0 && prevY > 22) {
            const centerX = posRef.current.x + config.width * 0.5;
            const panels = document.querySelectorAll<HTMLElement>('main .persona-panel');
            let bestLedge: { el: HTMLElement; ledgeY: number } | null = null;
            for (let i = 0; i < panels.length; i++) {
              const panel = panels[i];
              const rect = panel.getBoundingClientRect();
              if (rect.width < 110 || rect.height < 40) continue;
              if (centerX < rect.left + 12 || centerX > rect.right - 12) continue;
              const ledgeY = window.innerHeight - 8 - rect.top;
              if (ledgeY < 24 || ledgeY > window.innerHeight - config.height - 76) continue;
              if (prevY >= ledgeY - 10 && nextY <= ledgeY + 8) {
                if (!bestLedge || ledgeY > bestLedge.ledgeY) {
                  bestLedge = { el: panel, ledgeY };
                }
              }
            }

            if (bestLedge) {
              landedOnCard = true;
              perchElRef.current = bestLedge.el;
              perchUntilRef.current = now + (config.id === 'tutong' ? 6200 : 8000);
              posRef.current.y = bestLedge.ledgeY;
              velYRef.current = 0;
              applyPosToDom();
              emitCatRipple({
                x: posRef.current.x + config.width * 0.5,
                y: window.innerHeight - 8 - bestLedge.ledgeY,
                strength: 0.9,
              });

              const perchPose: CatBehaviorState =
                config.id === 'tutong'
                  ? Math.random() < 0.5
                    ? 'blep'
                    : 'sit'
                  : Math.random() < 0.5
                    ? 'sleep'
                    : 'sit';
              stateRef.current = perchPose;
              setPose(perchPose);
              stateUntilRef.current = perchUntilRef.current;
              showBubble(
                config.id === 'tutong'
                  ? 'King of the card!! Nobody scroll!!'
                  : '...Comfy ledge. I live here now.',
                3200,
              );
            }
          }

          if (!landedOnCard) {
            posRef.current.y = nextY;

            // Tiny horizontal hop momentum during Tutong's greeble jump
            if (stateRef.current === 'jump') {
              const hopDir = facingLeftRef.current ? -1 : 1;
              posRef.current.x = Math.max(20, Math.min(maxX, posRef.current.x + hopDir * 72 * dt));
              ownXRef.current = posRef.current.x;
            }

            applyPosToDom();

            if (posRef.current.y === 0) {
              velYRef.current = 0;
              emitCatRipple({
                x: posRef.current.x + config.width * 0.5,
                y: window.innerHeight - 10,
                strength: stateRef.current === 'falling' ? 1.15 : 0.8,
              });

              // Fun sibling bounce if dropped directly onto the other cat!
              if (
                stateRef.current === 'falling' &&
                Math.abs(posRef.current.x - siblingXRef.current) < 52
              ) {
                const pushDir = posRef.current.x >= siblingXRef.current ? 1 : -1;
                posRef.current.x = Math.max(
                  16,
                  Math.min(maxX, posRef.current.x + pushDir * 42),
                );
                ownXRef.current = posRef.current.x;
                velYRef.current = 175;
                stateRef.current = 'jump';
                setPose('jump');
                emitCatSiblingBoop({
                  from: config.id,
                  fromX: posRef.current.x,
                  landing: true,
                });
                showBubble(
                  config.id === 'tutong'
                    ? 'OOPS!! Soft pillow!! Sorry Shadow!!'
                    : '...Excuse me, little bro.',
                  2800,
                );
              } else if (stateRef.current === 'falling') {
                if (annoyanceRef.current >= 90) {
                  triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
                } else {
                  const landPose: CatBehaviorState = config.id === 'tutong' ? 'blep' : 'sit';
                  stateRef.current = landPose;
                  setPose(landPose);
                  stateUntilRef.current = now + 1800;
                }
              } else if (stateRef.current === 'jump') {
                stateRef.current = 'blep';
                setPose('blep');
                stateUntilRef.current = now + 1500;
              }
            }
          }
        }
      }

      if (stateRef.current === 'attack') {
        if (now > stateUntilRef.current && posRef.current.y === 0) {
          stateRef.current = 'walk';
          targetXRef.current = posRef.current.x > maxX / 2 ? 48 : maxX - 48;
          stateUntilRef.current = now + 3500;
        }
      } else if (stateRef.current === 'wiggle') {
        // Cute pre-pounce wiggle before leaping into the air!
        if (now - lastFrameSwapRef.current > 110) {
          lastFrameSwapRef.current = now;
          walkToggleRef.current = !walkToggleRef.current;
          setTiltDeg(walkToggleRef.current ? -4.5 : 4.5);
        }
        if (now > stateUntilRef.current) {
          setTiltDeg(0);
          stateRef.current = 'jump';
          setPose('jump');
          velYRef.current = 260;
          stateUntilRef.current = now + 950;
        }
      } else if (stateRef.current === 'groom') {
        // Smooth paw-lick -> ear-wash natural grooming loop
        if (now - lastFrameSwapRef.current > 520) {
          lastFrameSwapRef.current = now;
          walkToggleRef.current = !walkToggleRef.current;
          setPose(walkToggleRef.current ? 'groom' : 'groom2');
        }
        if (now > stateUntilRef.current) {
          pickNextAction(now);
        }
      } else if (stateRef.current === 'flop') {
        // Playful little paw kicks while rolled onto back
        if (now - lastFrameSwapRef.current > 420) {
          lastFrameSwapRef.current = now;
          walkToggleRef.current = !walkToggleRef.current;
          setPose(walkToggleRef.current ? 'flop' : 'flop2');
        }
        if (now > stateUntilRef.current) {
          pickNextAction(now);
        }
      } else if (stateRef.current === 'sleep') {
        // Gentle breathing rise & fall while asleep
        if (now - lastFrameSwapRef.current > 1150) {
          lastFrameSwapRef.current = now;
          walkToggleRef.current = !walkToggleRef.current;
          setPose(walkToggleRef.current ? 'sleep' : 'sleep2');
        }
        if (now > stateUntilRef.current) {
          pickNextAction(now);
        }
      } else if (stateRef.current === 'sit') {
        // Natural slow blinks + gentle tail swish while sitting
        if (now - lastFrameSwapRef.current > 950) {
          lastFrameSwapRef.current = now;
          const phase = Math.floor(now / 950) % 5;
          if (phase === 3) {
            setPose('blink');
          } else {
            setPose(phase % 2 === 0 ? 'sit' : 'sit2');
          }
        }
        if (now > stateUntilRef.current) {
          pickNextAction(now);
        }
      } else if (stateRef.current === 'walk') {
        const diff = targetXRef.current - posRef.current.x;
        const speed = zoomiesRef.current ? config.zoomieSpeed : config.walkSpeed;
        const frameMs = zoomiesRef.current ? 95 : config.id === 'tutong' ? 150 : 240;

        if (Math.abs(diff) <= 5 || now > stateUntilRef.current) {
          if (zoomiesRef.current) {
            pickNextAction(now);
          } else {
            const restPose: CatBehaviorState =
              config.id === 'tutong'
                ? Math.random() < 0.55
                  ? 'blep'
                  : 'flop'
                : Math.random() < 0.5
                  ? 'stretch'
                  : 'sit';
            stateRef.current = restPose;
            setPose(restPose);
            stateUntilRef.current = now + 2200 + Math.random() * 2000;
          }
        } else {
          const dir = diff > 0 ? 1 : -1;
          setFacingLeft(dir < 0);
          posRef.current.x = Math.max(20, Math.min(maxX, posRef.current.x + dir * speed * dt));
          ownXRef.current = posRef.current.x;
          applyPosToDom();

          // Subtle paw ripples on the Clean Mode 3D dot wave while sprinting with zoomies
          if (zoomiesRef.current && now - lastZoomieRippleRef.current > 260) {
            lastZoomieRippleRef.current = now;
            emitCatRipple({
              x: posRef.current.x + config.width * 0.5,
              y: window.innerHeight - 12,
              strength: 0.72,
            });
          }

          // Autonomous sibling interaction: Tutong occasionally boops Shadow when crossing paths!
          if (
            config.id === 'tutong' &&
            !zoomiesRef.current &&
            posRef.current.y === 0 &&
            Math.abs(posRef.current.x - siblingXRef.current) < 66 &&
            now > siblingCooldownRef.current
          ) {
            siblingCooldownRef.current = now + 22000;
            setFacingLeft(siblingXRef.current < posRef.current.x);
            stateRef.current = 'wiggle';
            setPose('wiggle');
            stateUntilRef.current = now + 680;
            emitCatSiblingBoop({ from: 'tutong', fromX: posRef.current.x });
            showBubble(
              Math.random() < 0.5
                ? "*boops Shadow's tail* Hey!! Play with me!!"
                : 'Shadow!! Watch this jump!!',
              2600,
            );
          }

          if (now - lastFrameSwapRef.current > frameMs) {
            lastFrameSwapRef.current = now;
            walkToggleRef.current = !walkToggleRef.current;
            setPose(walkToggleRef.current ? 'walk1' : 'walk2');
          }
        }
      } else if (
        stateRef.current !== 'carried' &&
        stateRef.current !== 'falling' &&
        stateRef.current !== 'jump' &&
        now > stateUntilRef.current
      ) {
        pickNextAction(now);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [config, ownXRef, personaEra, reducedMotion, siblingXRef]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
      if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
      if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
      if (slashTimerRef.current !== null) window.clearTimeout(slashTimerRef.current);
    };
  }, []);

  const handlePet = () => {
    const now = performance.now();
    const isRapidSpam = now - lastPetTimeRef.current < 420;
    lastPetTimeRef.current = now;

    const nextCount = onPetIncrement();

    if (isRapidSpam) {
      annoyanceRef.current = Math.min(100, annoyanceRef.current + (config.id === 'tutong' ? 14 : 7));
    } else {
      annoyanceRef.current = Math.max(0, annoyanceRef.current - 16);
    }

    if (
      nextCount !== 7 &&
      annoyanceRef.current >= 96 &&
      now >= attackCooldownUntilRef.current &&
      !reducedMotion
    ) {
      triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
      return;
    }

    const currentQuip = config.idleQuips[pose];
    onPlayTick();
    setTiltDeg(0);
    stateRef.current = 'happy';
    setPose('happy');
    stateUntilRef.current = now + 1600;
    if (config.id === 'tutong' && !reducedMotion && !perchElRef.current) {
      velYRef.current = 155; // Excited little happy hop when petted!
    }

    if (nextCount === 7) {
      annoyanceRef.current = 0;
      zoomiesRef.current = true;
      setZoomies(true);
      showBubble(config.crownLine, 4500);
      if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
      zoomiesTimerRef.current = window.setTimeout(() => {
        zoomiesRef.current = false;
        setZoomies(false);
      }, 5000);
    } else if (personaEra) {
      const eraLines = PERSONA_CAMEO_LINES[config.id][personaEra];
      showBubble(eraLines[(nextCount - 1) % eraLines.length]);
    } else if (currentQuip && nextCount % 3 === 0) {
      showBubble(currentQuip);
    } else {
      showBubble(config.petLines[(nextCount - 1) % config.petLines.length]);
    }

    if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => {
      if (stateRef.current === 'happy') {
        const nextRest: CatBehaviorState = zoomiesRef.current
          ? 'walk'
          : config.id === 'tutong'
            ? 'blep'
            : 'sit';
        stateRef.current = nextRest;
        setPose(nextRest === 'walk' ? 'walk1' : nextRest);
        stateUntilRef.current = performance.now() + 1800;
      }
    }, 1500);
  };

  // Drag / Carry by the scruff
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: posRef.current.x,
      startY: posRef.current.y,
      moved: false,
      lastX: e.clientX,
    };

    const onWindowMove = (ev: PointerEvent) => {
      mouseRef.current = { x: ev.clientX, y: ev.clientY };
      const drag = dragStartRef.current;
      if (!drag) return;

      const dx = ev.clientX - drag.clientX;
      const dy = ev.clientY - drag.clientY;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        perchElRef.current = null;
        stateRef.current = 'carried';
        setPose('carried');
        velYRef.current = 0;
        annoyanceRef.current = Math.min(100, annoyanceRef.current + config.carryGain);
        showBubble(config.carryLine, 1800);
      }

      if (drag.moved) {
        const vx = ev.clientX - drag.lastX;
        drag.lastX = ev.clientX;
        if (!reducedMotion) {
          setTiltDeg(Math.max(-18, Math.min(18, vx * 1.4)));
        }
        const now = performance.now();
        if (Math.abs(vx) > 22 && now - lastShakeRef.current >= 90) {
          lastShakeRef.current = now;
          annoyanceRef.current = Math.min(100, annoyanceRef.current + config.shakeGain);
        }

        const maxX = Math.max(40, window.innerWidth - config.width - 8);
        const maxY = Math.max(60, window.innerHeight - config.height - 20);
        posRef.current = {
          x: Math.max(12, Math.min(maxX, drag.startX + dx)),
          y: Math.max(0, Math.min(maxY, drag.startY - dy)),
        };
        ownXRef.current = posRef.current.x;
        applyPosToDom();
      }
    };

    const onWindowUp = () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);

      const drag = dragStartRef.current;
      dragStartRef.current = null;
      setTiltDeg(0);

      if (!drag) return;

      if (!drag.moved) {
        handlePet();
        return;
      }

      dropCountRef.current += 1;
      showBubble(config.dropLines[(dropCountRef.current - 1) % config.dropLines.length], 2800);

      if (posRef.current.y > 4 && !reducedMotion) {
        stateRef.current = 'falling';
        velYRef.current = 0;
      } else {
        posRef.current.y = 0;
        applyPosToDom();
        if (annoyanceRef.current >= 90 && !reducedMotion) {
          triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
        } else {
          const restPose: CatBehaviorState = config.id === 'tutong' ? 'blep' : 'sit';
          stateRef.current = restPose;
          setPose(restPose);
          stateUntilRef.current = performance.now() + 1800;
        }
      }
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
  };

  return (
    <>
      <AnimatePresence>
        {slashEffect && !reducedMotion && (
          <motion.div
            key={slashEffect.key}
            aria-hidden="true"
            data-testid={`cat-claw-slash-${config.id}`}
            initial={{ opacity: 0, scale: 0.6, rotate: -25 }}
            animate={{ opacity: [0, 1, 0], scale: [0.7, 1.15, 1.3], rotate: -10 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed z-[140]"
            style={{
              left: slashEffect.x - 24,
              top: slashEffect.y - 24,
            }}
          >
            <svg width="48" height="48" viewBox="0 0 16 16" shapeRendering="crispEdges">
              <rect x="2" y="2" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="4" y="4" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="6" y="6" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="8" y="8" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="6" y="1" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="8" y="3" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="10" y="5" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="12" y="7" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="1" y="6" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="3" y="8" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="5" y="10" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="7" y="12" width="2" height="2" fill="var(--cat-angry)" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <aside
        ref={asideRef}
        aria-label={`${config.name} — Roaming Pixel Cat`}
        data-testid={config.id === 'shadow' ? 'studio-cat' : 'studio-cat-tutong'}
        data-cat-id={config.id}
        data-cat-name={config.name}
        data-cat-pose={pose}
        data-cat-crown={crownUnlocked || petCount >= 7 ? 'true' : 'false'}
        className={`pointer-events-none fixed bottom-2 left-0 ${zIndexClass}`}
        style={{
          transform: `translate3d(${Math.round(posRef.current.x)}px, ${Math.round(-posRef.current.y)}px, 0)`,
          willChange: 'transform',
        }}
      >
        {/* Speech Bubble */}
        <AnimatePresence>
          {bubbleText && activeSpeaker === config.id && (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              role="status"
              className="persona-panel pointer-events-auto mb-1 w-60 px-3 py-2 text-xs leading-relaxed"
              style={{
                color: 'var(--text-primary)',
                marginLeft: `${bubbleShiftX}px`,
              }}
            >
              <span
                className="font-mono-hud mb-0.5 block text-[10px] font-semibold tracking-wider uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {config.name}
              </span>
              <p className="font-medium">{bubbleText}</p>
              {petCount > 1 && pose !== 'attack' && pose !== 'carried' && (
                <span
                  className="font-mono-hud mt-0.5 block text-[10px] font-semibold"
                  style={{ color: 'var(--text-highlight)' }}
                >
                  Bond Purrs: {petCount} {petCount >= 7 ? '· MAX RANK' : ''}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mood FX */}
        {pose === 'happy' && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-4 left-6 text-sm font-bold animate-bounce"
            style={{ color: 'var(--cat-pink)' }}
          >
            ♥
          </span>
        )}
        {(pose === 'sleep' || pose === 'sleep2') && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-2 right-2 text-[11px] font-bold animate-bounce"
            style={{ color: 'var(--accent-primary)' }}
          >
            zZ
          </span>
        )}
        {pose === 'blep' && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-3 left-4 text-[10px] font-bold opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            ?
          </span>
        )}
        {pose === 'stretch' && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-2 left-2 text-[10px] font-bold opacity-75"
            style={{ color: 'var(--accent-primary)' }}
          >
            ~
          </span>
        )}
        {zoomies && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-3 left-1 text-[10px] font-bold"
            style={{ color: 'var(--cat-gold)' }}
          >
            ✦✦
          </span>
        )}

        {/* Draggable / Pettable Void Cat (slightly compact on phones so they never crowd cards) */}
        <div className="group pointer-events-auto relative inline-flex origin-bottom-left scale-[0.82] flex-col items-center sm:scale-100">
          <button
            type="button"
            onClick={onHideAll}
            aria-label="Hide Tutong and Shadow"
            title="Hide cats"
            className="absolute -right-1 top-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 cursor-pointer"
            style={{
              background: 'var(--bg-surface)',
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <X className="h-3 w-3" />
          </button>

          <button
            type="button"
            onPointerDown={handlePointerDown}
            aria-label={`Pet or drag ${config.name}`}
            title={`${config.name} — Click to pet · Drag to carry!`}
            style={{ width: config.width, height: config.height }}
            className={`flex touch-none items-end justify-center bg-transparent p-0 select-none ${
              pose === 'carried' ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              ref={spriteBoxRef}
              style={{
                transform: `${facingLeftRef.current ? 'scaleX(-1)' : 'scaleX(1)'} rotate(${tiltRef.current.toFixed(1)}deg)`,
                transition: 'transform 90ms ease-out',
                willChange: 'transform',
              }}
            >
              <PixelCatSprite
                pose={pose}
                width={config.width}
                height={config.height}
                hasCrown={crownUnlocked || petCount >= 7}
                personaEra={personaEra}
              />
            </div>
          </button>

          {/* Subtle hover name badge so visitors immediately know who is Tutong vs Shadow */}
          <span
            aria-hidden="true"
            className="font-mono-hud pointer-events-none -mt-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold tracking-wider uppercase opacity-0 transition-opacity group-hover:opacity-100"
            style={{
              background: 'var(--bg-surface)',
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {config.name}
          </span>
        </div>
      </aside>
    </>
  );
};

interface StudioCatProps {
  hidden?: boolean;
  onHideAll?: () => void;
  crownUnlocked?: boolean;
  zoomiesSignal?: number;
  tutongZoomiesSignal?: number;
  shadowZoomiesSignal?: number;
  morganaSignal?: number;
  onSecretPetMilestone?: () => void;
}

export const StudioCat: React.FC<StudioCatProps> = ({
  hidden: controlledHidden,
  onHideAll,
  crownUnlocked = false,
  zoomiesSignal = 0,
  tutongZoomiesSignal = 0,
  shadowZoomiesSignal = 0,
  morganaSignal = 0,
  onSecretPetMilestone,
}) => {
  const { theme, isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [internalHidden, setInternalHidden] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [activeSpeaker, setActiveSpeaker] = useState<CatId | null>(null);

  const tutongXRef = useRef<number>(180);
  const shadowXRef = useRef<number>(300);

  const isHidden = controlledHidden ?? internalHidden;
  const handleHideAll = () => {
    if (onHideAll) onHideAll();
    else setInternalHidden(true);
  };

  if (isHidden) return null;

  const personaEra: PersonaEra | null = isPersonaMode ? (theme as PersonaEra) : null;

  const handlePetIncrement = () => {
    const next = petCount + 1;
    setPetCount(next);
    if (next === 7) {
      onSecretPetMilestone?.();
    }
    return next;
  };

  return (
    <>
      {/* Shadow — the bigger, chill, unbothered older brother who loves you anyway */}
      <VoidCatCompanion
        config={CAT_CONFIGS.shadow}
        ownXRef={shadowXRef}
        siblingXRef={tutongXRef}
        crownUnlocked={crownUnlocked}
        zoomiesSignal={zoomiesSignal + shadowZoomiesSignal}
        morganaSignal={morganaSignal}
        petCount={petCount}
        activeSpeaker={activeSpeaker}
        onClaimSpeech={setActiveSpeaker}
        onPetIncrement={handlePetIncrement}
        onHideAll={handleHideAll}
        reducedMotion={reducedMotion}
        onPlayTick={audio.playTick}
        onPlaySlash={audio.playSlash}
        personaEra={personaEra}
        zIndexClass="z-[60]"
      />

      {/* Tutong — smaller, active, playful little void sibling */}
      <VoidCatCompanion
        config={CAT_CONFIGS.tutong}
        ownXRef={tutongXRef}
        siblingXRef={shadowXRef}
        crownUnlocked={crownUnlocked}
        zoomiesSignal={zoomiesSignal + tutongZoomiesSignal}
        morganaSignal={morganaSignal}
        petCount={petCount}
        activeSpeaker={activeSpeaker}
        onClaimSpeech={setActiveSpeaker}
        onPetIncrement={handlePetIncrement}
        onHideAll={handleHideAll}
        reducedMotion={reducedMotion}
        onPlayTick={audio.playTick}
        onPlaySlash={audio.playSlash}
        personaEra={personaEra}
        zIndexClass="z-[61]"
      />
    </>
  );
};
