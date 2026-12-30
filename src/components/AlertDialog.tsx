import { useEffect, useRef, useState } from "react";
import { useSettings } from "../settings";
import type { ApiAlert } from "../types";

interface Props {
  alerts: ApiAlert[];
  onClose: () => void;
}

export function AlertDialog({ alerts, onClose }: Props) {
  const { t } = useSettings();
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
        <h2 id="alert-title">{alert.event || t.alert}</h2>
        <p className="alert-meta">
          {[alert.severity && `${t.severity}: ${alert.severity}`, alert.urgency && `${t.urgency}: ${alert.urgency}`].filter(Boolean).join(". ")}
        </p>
        <p>{alert.headline}</p>
        {alert.areas && <p>{t.areas}: {alert.areas}</p>}
        {alert.desc && <p className="alert-text">{alert.desc}</p>}
        {alert.instruction && <p className="alert-text">{alert.instruction}</p>}
        <footer>
          {alerts.length > 1 && (
            <>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>{t.previous}</button>
              <span>{t.of(index + 1, alerts.length)}</span>
              <button type="button" disabled={index === alerts.length - 1} onClick={() => setIndex(index + 1)}>{t.next}</button>
            </>
          )}
          <button type="button" className="primary" onClick={() => ref.current?.close()}>{t.close}</button>
        </footer>
      </div>
    </dialog>
  );
}
