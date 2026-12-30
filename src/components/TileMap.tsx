import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cityIn } from "../lib/i18n";
import { useSettings } from "../settings";
import type { Place } from "../types";

const TILE = 256;
const MIN_ZOOM = 3;
const MAX_ZOOM = 16;

interface Point {
  x: number;
  y: number;
}

/** Web Mercator position in pixels at a zoom level. */
function project({ lat, lon }: Pick<Place, "lat" | "lon">, zoom: number): Point {
  const size = TILE * 2 ** zoom;
  const sin = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
  return {
    x: ((lon + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  };
}

/** A small OpenStreetMap view: drag to pan, buttons or arrow keys to move and zoom. */
export function TileMap({ place }: { place: Place }) {
  const { lang, t } = useSettings();
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<Point | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(10);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pin = project(place, zoom);
  const left = pin.x + pan.x - size.width / 2;
  const top = pin.y + pan.y - size.height / 2;
  const count = 2 ** zoom;

  const tiles: (Point & { column: number })[] = [];
  if (size.width > 0) {
    for (let x = Math.floor(left / TILE); x * TILE < left + size.width; x++) {
      for (let y = Math.max(0, Math.floor(top / TILE)); y < count && y * TILE < top + size.height; y++) {
        tiles.push({ x, y, column: ((x % count) + count) % count });
      }
    }
  }

  const zoomBy = (step: number) => {
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + step));
    const scale = 2 ** (next - zoom);
    setZoom(next);
    setPan({ x: pan.x * scale, y: pan.y * scale });
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current) return;
    const { x, y } = drag.current;
    drag.current = { x: event.clientX, y: event.clientY };
    setPan((current) => ({ x: current.x - event.clientX + x, y: current.y - event.clientY + y }));
  };

  const moves: Record<string, Point> = {
    ArrowLeft: { x: -60, y: 0 },
    ArrowRight: { x: 60, y: 0 },
    ArrowUp: { x: 0, y: -60 },
    ArrowDown: { x: 0, y: 60 },
  };

  return (
    <section className="map-section">
      <h2>{t.map}</h2>
      <div className="map">
        <div
          ref={frame}
          className="map-frame"
          tabIndex={0}
          role="application"
          aria-label={t.mapLabel(cityIn(lang, place))}
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(event) => {
            const move = moves[event.key];
            if (move) {
              event.preventDefault();
              setPan({ x: pan.x + move.x, y: pan.y + move.y });
            }
            if (event.key === "+" || event.key === "=") zoomBy(1);
            if (event.key === "-") zoomBy(-1);
          }}
        >
          {tiles.map(({ x, y, column }) => (
            <img
              key={`${zoom}/${x}/${y}`}
              src={`https://tile.openstreetmap.org/${zoom}/${column}/${y}.png`}
              alt=""
              draggable={false}
              width={TILE}
              height={TILE}
              style={{ transform: `translate(${Math.round(x * TILE - left)}px, ${Math.round(y * TILE - top)}px)` }}
            />
          ))}
          <span className="pin" style={{ transform: `translate(${pin.x - left}px, ${pin.y - top}px)` }} />
        </div>
        <div className="map-buttons">
          <button type="button" onClick={() => zoomBy(1)} disabled={zoom === MAX_ZOOM} aria-label={t.zoomIn}>+</button>
          <button type="button" onClick={() => zoomBy(-1)} disabled={zoom === MIN_ZOOM} aria-label={t.zoomOut}>−</button>
        </div>
        <a className="map-credit" href="https://www.openstreetmap.org/copyright">{t.mapCredit}</a>
      </div>
    </section>
  );
}
