"use client";

import { useState } from "react";
import Draggable from "./Draggable";

export type StickerFile = { file: string; cutout: boolean; width: number; height: number };

// Label, width and tilt for the stickers we know, in the order they land on the desk.
// The page packs them itself, so a new file in public/stickers shows up at the end without an entry here.
const KNOWN: Record<string, { label: string; w: number; tilt: number }> = {
  urus: { label: "the Urus", w: 230, tilt: -4 },
  basketball: { label: "ball", w: 160, tilt: 5 },
  cat: { label: "the cat", w: 78, tilt: 4 },
  dunk: { label: "dunks", w: 170, tilt: -7 },
  bee: { label: "the bee", w: 140, tilt: 6 },
  bike: { label: "AMFLOW", w: 210, tilt: 3 },
  mecca: { label: "Mecca", w: 120, tilt: -2 },
  batman: { label: "Batman", w: 130, tilt: -5 },
  gt: { label: "GT", w: 200, tilt: 4 },
  stagalxe: { label: "stagalxe", w: 140, tilt: -4 },
  bbc: { label: "BBC", w: 130, tilt: 5 },
  ghost: { label: "ghost", w: 190, tilt: -3 },
  daily_paper: { label: "Daily Paper", w: 160, tilt: 4 },
  money: { label: "money", w: 150, tilt: -6 },
};
const ORDER = Object.keys(KNOWN);
const place = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
const nameOf = (file: string) => file.replace(/\.[^.]+$/, "").toLowerCase();

export default function Stickers({ files, only, note }: { files: StickerFile[]; only?: string[]; note?: string }) {
  // A new key rebuilds the pile, which puts everything back where it started.
  const [round, setRound] = useState(0);
  const shown = files
    .map((f) => ({ ...f, id: nameOf(f.file) }))
    .filter((f) => !only || only.includes(f.id))
    .toSorted((a, b) => place(a.id) - place(b.id));

  return (
    <aside className="stuff" aria-label="Things on my desk">
      <div className="pile" key={round}>
        {note && (
          <Draggable className="note">
            <strong>Disclaimer!</strong> {note}
          </Draggable>
        )}
        {shown.map(({ id, file, cutout, width, height }) => {
          const { label, w, tilt } = KNOWN[id] ?? { label: id, w: 150, tilt: -4 };
          return (
            <Draggable className="sticker" key={id}>
              {/* The tilt sits on the image, because dragging writes its own transform on the box around it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/stickers/${file}`}
                alt={label}
                width={width || undefined}
                height={height || undefined}
                data-cutout={cutout}
                draggable={false}
                style={{ width: w, transform: `rotate(${tilt}deg)` }}
              />
            </Draggable>
          );
        })}
      </div>
      <p className="tidy">
        You can move these.{" "}
        <button type="button" onClick={() => setRound(round + 1)}>
          Put them back
        </button>
      </p>
    </aside>
  );
}
