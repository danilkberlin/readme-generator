const TOP = ['Live data', 'Nightly refresh', 'Animated SVG', 'Avatar palettes', 'One-commit publish', 'Private by design', 'Visual ⇄ Markdown'];
const BOTTOM = ['Contribution city', 'Snake GIF', 'Typing hero', 'Trophies', 'Odometers', 'Language orbit', 'Command deck'];

function Star() {
  return (
    <svg className="mq-star" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 1.5l2.9 7.6 7.6 2.9-7.6 2.9-2.9 7.6-2.9-7.6L1.5 12l7.6-2.9Z" />
    </svg>
  );
}

function Track({ words }: { words: string[] }) {
  // The run is rendered twice so the strip can slide by exactly half its width forever.
  const run = (key: string) => (
    <span className="mq-run" key={key} aria-hidden={key === 'b'}>
      {words.map((w) => (
        <span className="mq-item" key={w}>
          {w}
          <Star />
        </span>
      ))}
    </span>
  );
  return <div className="mq-track">{[run('a'), run('b')]}</div>;
}

/** Two crossed retro ribbons with words scrolling in opposite directions. */
export function Marquee() {
  return (
    <div className="marquee" role="presentation">
      <div className="mq-band mq-back">
        <Track words={BOTTOM} />
      </div>
      <div className="mq-band mq-front">
        <Track words={TOP} />
      </div>
    </div>
  );
}
