import { useCallback, useEffect, useState } from 'react';
import { CircleHelp } from '../ui/icons';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { LANG_LABEL, TOUR_LANGS, type TourLang } from './content';
import { GUIDE_UI, guideFor } from './pageGuides';
import { readLang, readOutcome, writeLang } from './storage';

const SEEN_KEY = (userId: string): string => `nexus.pageguide.v1:${userId}`;

function readSeen(userId: string): string[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SEEN_KEY(userId)) ?? '[]') as unknown;
    return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}
function writeSeen(userId: string, seen: string[]): void {
  try {
    window.localStorage.setItem(SEEN_KEY(userId), JSON.stringify(seen));
  } catch {
    /* storage blocked: the nudge simply shows again */
  }
}

/** The app language when the visitor has not picked a tour language yet. */
function appLang(): TourLang {
  const l = (typeof document !== 'undefined' ? document.documentElement.lang : '').slice(0, 2);
  return (TOUR_LANGS as readonly string[]).includes(l) ? (l as TourLang) : 'en';
}

/**
 * "How this page works": a help button on every page plus a one-time, dismissible nudge the first time a person
 * opens that page. It is in the person's own language (English, Hindi or Gujarati) and is explained step by step,
 * so nobody has to be taught the same thing twice. The nudge waits until the first-run dashboard tour has been
 * answered so the two never fight for attention.
 */
export function PageGuide({ userId, path }: { userId: string; path: string }) {
  const guide = guideFor(path.length > 1 ? path.replace(/\/+$/, '') : path);
  const [lang, setLang] = useState<TourLang>(() => readLang() ?? appLang());
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<string[]>(() => readSeen(userId));

  useEffect(() => setSeen(readSeen(userId)), [userId]);

  const markSeen = useCallback(() => {
    if (!guide) return;
    setSeen((prev) => {
      if (prev.includes(guide.path)) return prev;
      const next = [...prev, guide.path];
      writeSeen(userId, next);
      return next;
    });
  }, [guide, userId]);

  if (!guide) return null;
  const ui = GUIDE_UI[lang];
  const copy = guide.copy[lang];
  const title = guide.title[lang];
  const showNudge = !seen.includes(guide.path) && readOutcome(userId) !== null;

  const choose = (next: TourLang): void => {
    setLang(next);
    writeLang(next);
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2" data-testid="page-guide-bar">
        {showNudge ? (
          <div role="status" className="flex flex-1 flex-wrap items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-sm" data-testid="page-guide-nudge">
            <span className="flex-1">{ui.nudge}</span>
            <Button
             
              onClick={() => {
                markSeen();
                setOpen(true);
              }}
            >
              {ui.show}
            </Button>
            <Button variant="ghost" onClick={markSeen}>
              {ui.later}
            </Button>
          </div>
        ) : null}
        <Button variant="secondary" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <CircleHelp className="size-4" aria-hidden /> {ui.button}
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => {
          markSeen();
          setOpen(false);
        }}
        title={ui.heading(title)}
        footer={
          <Button
            data-autofocus
            onClick={() => {
              markSeen();
              setOpen(false);
            }}
          >
            {ui.close}
          </Button>
        }
      >
        <div className="space-y-4 text-sm">
          <div role="group" aria-label={ui.language} className="flex flex-wrap gap-2">
            {TOUR_LANGS.map((l) => (
              <Button key={l} variant={l === lang ? 'primary' : 'secondary'} aria-pressed={l === lang} onClick={() => choose(l)}>
                {LANG_LABEL[l]}
              </Button>
            ))}
          </div>
          <p className="text-base">{copy.intro}</p>
          <div>
            <h3 className="mb-2 font-semibold">{ui.stepsTitle}</h3>
            <ol className="list-decimal space-y-2 pl-5">
              {copy.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <p className="rounded-lg bg-white/[0.05] p-3">
            <strong>{ui.tipTitle}: </strong>
            {copy.tip}
          </p>
        </div>
      </Dialog>
    </>
  );
}
