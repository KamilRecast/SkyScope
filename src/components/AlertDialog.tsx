import { useEffect, useRef, useState } from "react";
import type { ApiAlert } from "../types";

interface Props {
  alerts: ApiAlert[];
  onClose: () => void;
}

export function AlertDialog({ alerts, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const alert = alerts[index];

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="alert-dialog"
      aria-labelledby="alert-title"
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
    >
      <div>
        <h2 id="alert-title">{alert.event || "Weather alert"}</h2>
        <p className="alert-meta">
          {[alert.severity && `Severity: ${alert.severity}`, alert.urgency && `Urgency: ${alert.urgency}`].filter(Boolean).join(". ")}
        </p>
        <p>{alert.headline}</p>
        {alert.areas && <p>Areas: {alert.areas}</p>}
        {alert.desc && <p className="alert-text">{alert.desc}</p>}
        {alert.instruction && <p className="alert-text">{alert.instruction}</p>}
        <footer>
          {alerts.length > 1 && (
            <>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
              <span>{index + 1} of {alerts.length}</span>
              <button type="button" disabled={index === alerts.length - 1} onClick={() => setIndex(index + 1)}>Next</button>
            </>
          )}
          <button type="button" className="primary" onClick={() => ref.current?.close()}>Close</button>
        </footer>
      </div>
    </dialog>
  );
}
