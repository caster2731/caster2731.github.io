const waveform = Array.from({ length: 55 }, (_, index) => {
  const envelope = Math.sin((index / 54) * Math.PI) ** 0.7;
  const signal = Math.abs(Math.sin(index * 0.62) * Math.cos(index * 0.23));
  return 7 + Math.round((0.24 + signal * 0.76) * envelope * 89);
});

const activity = [18, 28, 24, 38, 34, 46, 41, 58, 48, 56, 52, 69, 64, 79, 63, 92, 71, 84];
const nodes = [[22, 38], [30, 61], [42, 31], [54, 58], [64, 43], [73, 67], [79, 36]];

export default function ProjectArt({ id }) {
  return (
    <span className={'project-art art-' + id} aria-hidden="true">
      {id === 'kenmofm' && (
        <>
          <span className="wave-orbits"><i /><i /><i /></span>
          <span className="waveform">
            {waveform.map((height, index) => (
              <i key={index} style={{ '--height': height + '%', '--delay': -index * 64 + 'ms' }} />
            ))}
          </span>
        </>
      )}
      {id === 'kenmo-lounge' && (
        <span className="lounge-art">
          <span className="lounge-grid" />
          <span className="lounge-floor"><i /><i /><i /></span>
          {nodes.map(([x, y], index) => (
            <i className="lounge-node" key={x} style={{ '--x': x + '%', '--y': y + '%', '--delay': -index * 310 + 'ms' }} />
          ))}
        </span>
      )}
      {id === 'log-cockpit' && (
        <span className="chart-art">
          {activity.map((height, index) => (
            <i key={index} style={{ '--height': height + '%', '--delay': -index * 130 + 'ms' }} />
          ))}
        </span>
      )}
      {id === 'gravity' && (
        <span className="gravity-art">
          <span className="gravity-ring" />
          {[0, 1, 2].map((index) => (
            <span className="cube" key={index}><i /><i /><i /><i /><i /><i /></span>
          ))}
        </span>
      )}
      {id === 'scanner' && (
        <span className="radar-art">
          <i /><i /><i />
          <span className="radar-sweep" />
        </span>
      )}
    </span>
  );
}
