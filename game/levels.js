/**
 * Twin Lantern Cove - Enhanced Level Configuration
 */
import { defaultParams, DIFF_SPOTS } from './scene.js';

export const LEVELS = [
  {
    name: 'Gentle Harbor',
    time: 90,
    diffs: [
      { id: 'star', label: 'Star Missing', apply: (p) => p.starCount -= 5 },
      { id: 'window', label: 'Light Out', apply: (p) => p.darkWindow = 2 },
      { id: 'flag', label: 'Flag Color', apply: (p) => p.flagColor = '#2b6cb0' },
      { id: 'crate', label: 'Crate Missing', apply: (p) => p.crateCount -= 1 },
      { id: 'lantern', label: 'Lantern Out', apply: (p) => p.lanterns[1] = false },
    ]
  },
  {
    name: 'Dusk Twilight',
    time: 80,
    diffs: [
      { id: 'star', label: 'Extra Star', apply: (p) => p.starCount += 4 },
      { id: 'lighthouse', label: 'Stripe Count', apply: (p) => p.lighthouseStripes = 7 },
      { id: 'window', label: 'Window Dark', apply: (p) => p.darkWindow = 5 },
      { id: 'sail', label: 'Sail Hue', apply: (p) => p.sailColor = '#f6ad55' },
      { id: 'flag', label: 'Flag Hue', apply: (p) => p.flagColor = '#38a169' },
      { id: 'cat', label: 'Cat Shift', apply: (p) => p.catX -= 60 },
      { id: 'bird', label: 'Bird Count', apply: (p) => p.birdCount += 3 },
    ]
  },
  {
    name: 'Midnight Tide',
    time: 75,
    diffs: [
      { id: 'star', label: 'Star Change', apply: (p) => p.starCount = 10 },
      { id: 'lighthouse', label: 'Stripes Change', apply: (p) => p.lighthouseStripes = 9 },
      { id: 'window', label: 'Window Darkness', apply: (p) => p.darkWindow = 11 },
      { id: 'sail', label: 'Sail Tinct', apply: (p) => p.sailColor = '#9f7aea' },
      { id: 'flag', label: 'Flag Shift', apply: (p) => p.flagColor = '#ed64a6' },
      { id: 'boat', label: 'Boat Shift', apply: (p) => p.boatShift = 50 },
      { id: 'crate', label: 'Extra Crates', apply: (p) => p.crateCount += 2 },
      { id: 'lantern', label: 'Double Out', apply: (p) => { p.lanterns[0] = false; p.lanterns[2] = false; } },
      { id: 'cat', label: 'Cat Run', apply: (p) => p.catX += 60 },
      { id: 'bird', label: 'Bird Mig', apply: (p) => p.birdCount -= 2 },
    ]
  }
];

export function mutatedParams(levelIdx) {
  const p = defaultParams();
  const def = LEVELS[levelIdx];
  const activeSpots = [];
  
  def.diffs.forEach(d => {
    d.apply(p);
    activeSpots.push({ ...DIFF_SPOTS[d.id], found: false });
  });

  return { params: p, diffs: activeSpots };
}
