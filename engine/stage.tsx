import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
export * from "./motion";
export * from "./actors";
export * from "./cinema";
export type Shot = {
  id: string;
  frames: number;
  idea: string;
  [key: string]: unknown;
};
export type SceneProps = {
  events: Record<string, number>;
  words: { w: string; start: number; end: number }[];
  frame: number;
  frameInShot: number;
  fps: number;
  progress: number;
  shot: Shot;
  shots: Shot[];
  chapter: {
    id: string;
    title: string;
    frames: number;
    [key: string]: unknown;
  };
  brand: {
    id: string;
    name: string;
    mascot: string;
    palette: { coat: string; from: string; to: string; accent: string };
  };
};
type Cue = { start: number; end: number; text: string };
export function Stage({
  Scene,
  data,
}: {
  Scene: React.ComponentType<SceneProps>;
  data: {
    chapter: SceneProps["chapter"];
    shots: Shot[];
    brand: SceneProps["brand"];
    fps: number;
    cues: Cue[];
  };
}) {
  const frame = useCurrentFrame();
  let f = frame;
  const shot = data.shots.find((s) => {
    if (f < s.frames) return true;
    f -= s.frames;
    return false;
  });
  if (!shot) throw Error("Frame outside shot timeline");
  const cue = data.cues.find((c) => frame >= c.start && frame < c.end);
  return (
    <AbsoluteFill style={{ backgroundColor: data.brand.palette.from }}>
      <Scene
        events={(data.chapter.events ?? {}) as SceneProps["events"]}
        words={(data.chapter.words ?? []) as SceneProps["words"]}
        {...data}
        frame={frame}
        shot={shot}
        frameInShot={f}
        progress={f / Math.max(1, shot.frames - 1)}
      />
      {cue && (
        <div
          style={{
            position: "absolute",
            bottom: 56,
            left: "7%",
            right: "7%",
            textAlign: "center",
            font: "bold 52px/1.18 Arial, sans-serif",
            color: "white",
            textShadow: "0 2px 6px black,0 0 12px black",
            overflowWrap: "anywhere",
          }}
        >
          {cue.text}
        </div>
      )}
    </AbsoluteFill>
  );
}
