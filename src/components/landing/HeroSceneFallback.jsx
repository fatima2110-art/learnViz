const TILES = [
  { symbol: 'H',  number: 1,  color: '#3B82F6' },
  { symbol: 'O',  number: 8,  color: '#EF4444' },
  { symbol: 'C',  number: 6,  color: '#6B7280' },
  { symbol: 'N',  number: 7,  color: '#8B5CF6' },
  { symbol: 'Na', number: 11, color: '#F59E0B' },
  { symbol: 'Cl', number: 17, color: '#10B981' },
  { symbol: 'Fe', number: 26, color: '#F97316' },
  { symbol: 'Ca', number: 20, color: '#06B6D4' },
  { symbol: 'Mg', number: 12, color: '#84CC16' },
  { symbol: 'K',  number: 19, color: '#EC4899' },
  { symbol: 'S',  number: 16, color: '#EAB308' },
  { symbol: 'Cu', number: 29, color: '#14B8A6' },
];

export function HeroSceneFallback() {
  return (
    <div
      className="relative w-full flex items-center justify-center py-8"
      aria-hidden="true"
    >
      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {TILES.map((tile) => (
          <div
            key={tile.symbol}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl border-2 bg-surface flex flex-col items-start justify-between p-1.5 sm:p-2 shadow-soft"
            style={{ borderColor: tile.color }}
          >
            <span className="text-[9px] sm:text-[10px] text-ink-muted font-medium leading-none">
              {tile.number}
            </span>
            <span
              className="font-display text-2xl sm:text-3xl font-bold leading-none w-full text-center"
              style={{ color: tile.color }}
            >
              {tile.symbol}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HeroSceneFallback;
