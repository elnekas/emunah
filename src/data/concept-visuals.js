// One visual identity per teaching concept; renderers can choose a suitable layout.
export const conceptVisuals = {
  "R56.C02": {kind:"contrast",art:"/visuals/recording-56-oil.svg"},
  "R56.C07": {kind:"contrast",art:"/visuals/recording-56-calendar.svg"},
  "R56.C11": {kind:"contrast",art:"/visuals/recording-43-paths.svg"},
  "R56.C03": {kind:"chain",art:"/visuals/recording-56-calendar.svg"},
  "R56.C10": {kind:"chain",art:"/visuals/recording-56-transmission.svg"},
  "R56.C06": {kind:"contrast",art:"/visuals/recording-56-calendar.svg"},
  "R56.C01": {kind:"chain",art:"/visuals/recording-56-calendar.svg"},
  "R56.C05": {kind:"contrast",art:"/visuals/recording-56-calendar.svg"},
  "R56.C08": {kind:"chain",art:"/visuals/recording-56-oil.svg"},
  "R56.C12": {kind:"contrast",art:"/visuals/recording-56-oven.svg"},
  "R56.C13": {kind:"contrast",art:"/visuals/recording-56-oven.svg"},
  "R56.C09": {kind:"contrast",art:"/visuals/recording-56-oil.svg"},
  "R56.C04": {kind:"chain",art:"/visuals/recording-56-calendar.svg"},
 'Native-38.v18': {kind:'contrast',art:'/visuals/class-choice-direction.svg'},
 'Native-35.v14': {kind:'contrast',art:'/visuals/class-giving-dignity.svg'},
 'DAAT.R01': { kind:'parallel', art:'/visuals/daat-three-frames.svg' },
 'DAAT.E01': { kind:'parallel', art:'/visuals/daat-nested-story.svg' },
 'DAAT.E02': { kind:'parallel', art:'/visuals/daat-message.svg' },
 'R43.C04': { kind:'branch', art:'/visuals/recording-43-paths.svg' },
 'T22.C01': { kind:'contrast', art:'/visuals/recording-22-water.svg' },
};
export const conceptVisual = key => Object.hasOwn(conceptVisuals,key) ? conceptVisuals[key] : null;
