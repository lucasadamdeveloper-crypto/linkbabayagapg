export const GAMES_SPRITE_URL = "/games-sprite.webp?v=1";
export const GAMES_SPRITE_COLS = 6;
export const GAMES_SPRITE_ROWS = 6;

export interface SpriteSlot {
  col: number;
  row: number;
}

export const GAMES_SPRITE_MAP: Record<string, SpriteSlot> = {
  "/games/black.jpg": { col: 0, row: 0 },
  "/games/bully.jpg": { col: 1, row: 0 },
  "/games/burnout-3.jpg": { col: 2, row: 0 },
  "/games/dbz-budokai-2.jpg": { col: 3, row: 0 },
  "/games/dbz-budokai-tenkaichi-3.jpg": { col: 4, row: 0 },
  "/games/def-jam.jpg": { col: 5, row: 0 },
  "/games/downhill-domination.jpg": { col: 0, row: 1 },
  "/games/fifa-street-2.jpg": { col: 1, row: 1 },
  "/games/god-of-war-1.jpg": { col: 2, row: 1 },
  "/games/god-of-war-chains-of-olympus.jpg": { col: 3, row: 1 },
  "/games/god-of-war-ghost-of-sparta.jpg": { col: 4, row: 1 },
  "/games/gran-turismo-4.jpg": { col: 5, row: 1 },
  "/games/gta-iii.jpg": { col: 0, row: 2 },
  "/games/gta-san-andreas.png": { col: 1, row: 2 },
  "/games/guitar-hero-3.jpg": { col: 2, row: 2 },
  "/games/marvel-vs-capcom-2.jpg": { col: 3, row: 2 },
  "/games/midnight-club-3.jpg": { col: 4, row: 2 },
  "/games/minecraft.jpg": { col: 5, row: 2 },
  "/games/mortal-kombat-9.jpg": { col: 0, row: 3 },
  "/games/mortal-kombat-armageddon.jpg": { col: 1, row: 3 },
  "/games/mortal-kombat-shaolin-monks.jpg": { col: 2, row: 3 },
  "/games/naruto-ultimate-ninja-5.jpg": { col: 3, row: 3 },
  "/games/nfs-most-wanted.jpg": { col: 4, row: 3 },
  "/games/nfs-underground-2.jpg": { col: 5, row: 3 },
  "/games/resident-evil-4.jpg": { col: 0, row: 4 },
  "/games/super-mario-64.jpg": { col: 1, row: 4 },
  "/games/tekken-5.jpg": { col: 2, row: 4 },
  "/games/terraria.jpg": { col: 3, row: 4 },
  "/games/tony-hawk-s-pro-skater-3.jpg": { col: 4, row: 4 },
  "/games/tony-hawk-s-underground-2.jpg": { col: 5, row: 4 },
  "/games/wwe-smackdown-vs-raw-2011.jpg": { col: 0, row: 5 },
};
