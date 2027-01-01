"use client";

import {
  GAMES_SPRITE_COLS,
  GAMES_SPRITE_MAP,
  GAMES_SPRITE_ROWS,
  GAMES_SPRITE_URL,
} from "@/data/gamesSpriteMap";

interface GameCoverProps {
  src: string;
  alt: string;
  className?: string;
}

export function GameCover({ src, alt, className = "" }: GameCoverProps) {
  const slot = GAMES_SPRITE_MAP[src];

  if (slot) {
    const posX = (slot.col / (GAMES_SPRITE_COLS - 1)) * 100;
    const posY = (slot.row / (GAMES_SPRITE_ROWS - 1)) * 100;

    return (
      <div
        role="img"
        aria-label={alt}
        className={className}
        style={{
          backgroundImage: `url("${GAMES_SPRITE_URL}")`,
          backgroundSize: `${GAMES_SPRITE_COLS * 100}% ${GAMES_SPRITE_ROWS * 100}%`,
          backgroundPosition: `${posX}% ${posY}%`,
          backgroundRepeat: "no-repeat",
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
