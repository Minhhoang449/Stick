import React from "react";
import {
  Host,
  Plane,
  Light,
  Grade,
  Penumbra,
  SurfacePaint,
  Air,
  frameSubject,
  ease,
  ramp,
  type SceneProps,
} from "../../engine/stage";
import k1 from "../../channels/k1.json";
import k2 from "../../channels/k2.json";
import k3 from "../../channels/k3.json";
import k4 from "../../channels/k4.json";
import k5 from "../../channels/k5.json";
import k6 from "../../channels/k6.json";
const profiles = [k1, k2, k3, k4, k5, k6];
const schemes = [
  ["#101539", "#304587", "#b2789a", "#ffce60"],
  ["#0a2542", "#3e808e", "#c3ded7", "#ff903c"],
  ["#210d43", "#64309c", "#d569ac", "#63fffa"],
  ["#692938", "#ed8251", "#ffe2a2", "#ffdf79"],
  ["#130f2c", "#3c2e60", "#b15f62", "#ffd890"],
  ["#091323", "#144450", "#387979", "#a4ffdb"],
];
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
function Town({ dusk = false }: { dusk?: boolean }) {
  return (
    <g>
      {[0, 1, 2].map((layer) => (
        <g key={layer} opacity={0.45 + layer * 0.26}>
          {list(24).map((i) => {
            const x = i * 126 - 465 + layer * 51,
              y = 390 + layer * 143 + 125 * Math.sin(i * 971 + layer * 39);
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <rect
                  width="129"
                  height="800"
                  fill={dusk ? "#61283a" : "#171c45"}
                />
                {dusk ? (
                  <path d="M-18 0L66 -62L146 0Z" fill="#532336" />
                ) : (
                  <rect x="21" y="-24" width="49" height="29" fill="#1b2046" />
                )}
                {list(18).map((j) => (
                  <rect
                    key={j}
                    x={14 + 28 * (j % 4)}
                    y={19 + 44 * Math.floor(j / 4)}
                    width={11}
                    height={17}
                    rx="2"
                    opacity={0.27 + 0.55 * Math.cos(j * 65 + i * 18)}
                    fill={j % 3 ? "#ffdf88" : "#91d7ed"}
                  />
                ))}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function Dial({
  x,
  y,
  r,
  time,
}: {
  x: number;
  y: number;
  r: number;
  time: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${r / 100})`}
      stroke="#81fff5"
      fill="#2d1954"
    >
      <circle r="100" strokeWidth="2" />
      <circle r="92" fill="none" opacity=".4" />
      {list(12).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 30})`}
          d="M0 -86V-74"
          strokeWidth="3"
        />
      ))}
      <path
        d="M0 -65V0L36 34"
        strokeWidth="5"
        transform={`rotate(${time * 58})`}
      />
    </g>
  );
}

function SetPiece({ i, t }: { i: number; t: number }) {
  switch (i) {
    case 0:
      return (
        <>
          <circle cx="1630" cy="240" r="104" fill="#ffedbd" />
          <Light id="moon" x={1630} y={240} r={400} power={0.34} />
          <Town />
        </>
      );
    case 1:
      return (
        <>
          {[0, 1, 2].map((n) => (
            <g key={n} fill={["#648595", "#295766", "#0d2a39"][n]}>
              <path
                d={`M-300 800L250 ${210 + n * 163}L820 627L1390 ${115 + 163 * n}L2200 726V1350H-300Z`}
              />
              {list(21).map((k) => (
                <g
                  key={k}
                  transform={`translate(${127 * k - 340} ${760 + 65 * n}) scale(${0.41 + n * 0.23 + Math.sin(k * 75 + n) * 0.23})`}
                >
                  <path d="M0 -740L-98 -435H-57L-149 -242H-85L-177 -40H-14V80H14V-40H177L85 -242H149L57 -435H98Z" />
                  <path
                    d="M0 -740L-98 -435L-40 -478L0 -436"
                    fill="#cae6ee"
                    opacity=".45"
                  />
                </g>
              ))}
            </g>
          ))}
        </>
      );
    case 2:
      return (
        <>
          {list(8).map((n) => (
            <g opacity={0.48 - n * 0.042} key={n}>
              <Dial
                x={580}
                y={510}
                r={780 - n * 83}
                time={t * (n % 2 ? 1 : -1)}
              />
            </g>
          ))}
        </>
      );
    case 3:
      return (
        <>
          <circle cx="650" cy="480" r="290" fill="#ffe39b" />
          <Town dusk />
          {list(15).map((j) => (
            <g
              key={j}
              transform={`translate(${(j * 331) % 2050} ${700 - ((j * 257) % 670) - 49 * t})`}
            >
              <rect x="-11" width="22" height="32" rx="6" fill="#fff2bf" />
              <Light id={"lan" + j} x={0} y={24} r={62} power={0.62} />
            </g>
          ))}
        </>
      );
    case 4:
      return (
        <>
          <Town />
          {list(14).map((j) => (
            <rect
              key={j}
              x="-350"
              y={j * 83 - 112}
              width="2700"
              height="45"
              transform="rotate(-7 960 540)"
              fill="#191124"
              opacity=".85"
            />
          ))}
          <path
            d="M1120 -50V1120M243 -50V1120"
            stroke="#180e20"
            strokeWidth="54"
          />
        </>
      );
    default:
      return (
        <>
          {list(8).map((n) => (
            <g
              key={n}
              transform={`translate(662 502) scale(${Math.pow(0.74, n)})`}
            >
              <rect
                x="-1210"
                y="-710"
                width="2420"
                height="1420"
                fill="#123643"
                stroke="#0d212e"
                strokeWidth="40"
              />
              <rect x="-150" y="-593" width="300" height="43" fill="#80dfd2" />
              <path
                d="M-1210 -710L0 0L1210 -710M-1210 710L0 0L1210 710"
                stroke="#0a1921"
                strokeWidth="21"
              />
            </g>
          ))}
          <rect x="522" y="297" width="280" height="484" fill="#a1ffd4" />
          <path d="M522 297L767 331V818L522 781Z" fill="#131d2e" />
          <circle cx="732" cy="560" r="10" fill="#9adbc3" />
        </>
      );
  }
}
function Prop({ i, t, color }: { i: number; t: number; color: string }) {
  switch (i) {
    case 0:
      return (
        <g transform={`rotate(${12 * Math.sin(t * 2)})`}>
          <path d="M-189 -65L189 -24L-48 23L-71 85L-94 15Z" fill="#ffe098" />
          <path d="M-189 -65L189 -24L-94 15Z" fill="#fff8d2" />
          <path d="M-71 85L-48 23L189 -24Z" fill="#c98c4b" />
        </g>
      );
    case 1:
      return (
        <>
          {list(5).map((j) => (
            <g
              key={j}
              transform={`translate(${(j - 2) * 48} 83) scale(${0.72 + 0.21 * Math.sin(t * 14 + j)} ${1 - 0.12 * Math.abs(j - 2) + 0.16 * Math.sin(j + t * 12)})`}
            >
              <path
                d="M0 0Q-107 -29 -27 -153Q-29 -91 5 -107Q40 -131 23 -239Q144 -17 0 0"
                fill={j % 2 ? "#ff7629" : "#ffb832"}
              />
              <path d="M0 0Q-65 -31 0 -115Q71 -44 0 0" fill="#fff8b8" />
            </g>
          ))}
          <path
            d="M-144 109L145 74M-119 73L114 116"
            stroke="#512b34"
            strokeWidth="46"
            strokeLinecap="round"
          />
        </>
      );
    case 2:
      return <Dial x={0} y={0} r={155} time={-t * 2} />;
    case 3:
      return (
        <>
          <rect
            x="-89"
            y="-151"
            width="178"
            height="238"
            fill="url(#silk)"
            rx="59"
          />
          <path
            d="M-77 -119H77M-77 58H77M-88 -42H88M-88 -5H88"
            stroke="#ab462f"
            opacity=".47"
            strokeWidth="5"
          />
          <ellipse cy={83} rx={54} ry={12} fill="#fff8bf" />
        </>
      );
    case 4:
      return (
        <g transform="rotate(-11)">
          <rect
            x="-167"
            y="-161"
            width="326"
            height="342"
            fill="url(#file)"
            rx="9"
          />
          <path
            d="M-128 -121H94M-128 -98H118M-128 -70H43"
            stroke="#a98270"
            strokeWidth="10"
          />
          <path d="M-95 134L126 8" stroke="#963b36" strokeWidth="5" />
          <circle
            cy="43"
            r="90"
            fill="url(#lens)"
            stroke="url(#rim)"
            strokeWidth="18"
          />
          <path
            d="M57 110L172 231"
            stroke="#261931"
            strokeWidth="34"
            strokeLinecap="round"
          />
        </g>
      );
    default:
      return (
        <g opacity={ease(ramp(t, 0.7, 1.5))}>
          <path
            d="M0 270L-21 45Q-40 -33 0 -33Q41 -29 19 48L44 270Z"
            fill="#0c1923"
          />
          <circle r="35" fill="#071622" />
          <circle cx="-9" r="3" fill={color} />
          <circle cx="9" r="3" fill={color} />
        </g>
      );
  }
}

export default function Study({
  frameInShot,
  fps,
  progress,
  shot,
}: SceneProps) {
  const i = Number(shot.id.slice(1)) - 1;
  const brand = profiles[i];
  const t = frameInShot / fps;
  const [sky, mid, base, color] = schemes[i];

  const u = ease(progress);
  const x = [553, 1250, 1360, 601, 593, 1345][i];
  const size = [2, 1.59, 2.21, 1.61, 1.83, 2.46][i];
  const y = [1190, 944, 1346, 940, 1170, 1430][i];
  const propX = [892 + 365 * u, 738, 580, 1065 + 122 * u, 1189, 780][i];
  const propY = [
    584 - 243 * u + 22 * Math.sin(t * 3),
    806,
    510,
    597 - 384 * u,
    636,
    501,
  ][i];
  const source = { x: propX, y: propY, radius: 1180, color, power: 1.04 };
  const move = {
    from: frameSubject([945, 540], 1),
    to: frameSubject(
      [(propX + x) / 2, 481],
      i === 5 ? 1.28 : 1.14,
      [960, 540],
      i === 2 ? -6 : 0,
    ),
    progress,
  };
  const turn = propX > x ? 1 : -1;
  const breath = 3 * Math.sin(t * 3);
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor={sky} />
          <stop stopColor={mid} offset=".62" />
          <stop stopColor={base} offset="1" />
        </linearGradient>
      </defs>
      <SurfacePaint id="silk" kind="cloth" base="#ff9439" shadow="#ac3527" />
      <SurfacePaint id="file" kind="paper" base="#f3cc91" shadow="#a56e62" />
      <SurfacePaint id="lens" kind="glass" base="#a6dbe6" />
      <SurfacePaint id="rim" kind="metal" base="#e6a147" />
      <Grade
        tint={color}
        amount={0.025 + 0.035 * u}
        vignette={0.51}
        contrast={1.04}
      >
        <rect width={1920} height={1080} fill="url(#sky)" />
        <Plane {...move} depth={0.34} softness={i === 4 ? 4 : 1.4}>
          <SetPiece i={i} t={t} />
        </Plane>
        <Air
          kind={i === 1 || i === 5 ? "fog" : "bokeh"}
          time={t}
          count={i === 1 || i === 5 ? 7 : 26}
          color={color}
          strength={0.65}
        />
        <Plane {...move}>
          {i !== 5 && (
            <rect
              x="-300"
              y="916"
              width="2600"
              height="550"
              fill={i === 1 ? "#a3bdc5" : sky}
            />
          )}
          <Penumbra
            foot={[x, y]}
            source={[propX, propY]}
            height={460 * size}
            width={140}
          />
          <Light
            id="key"
            x={propX}
            y={propY}
            r={i === 1 ? 530 : 430}
            color={color}
            power={i === 5 ? 0.22 : 0.64}
          />
          {i === 4 && (
            <path
              d="M895 -20L949 -20L1600 952H568Z"
              fill={color}
              opacity=".12"
            />
          )}
          <Host
            brand={brand}
            frame={frameInShot + 14}
            x={x}
            y={y}
            s={size}
            facing={turn}
            airborne
            keyLight={source}
            bob={breath}
            headTilt={turn * (u * 10 - 5)}
            look={[7, Math.max(-7, Math.min(7, (propY - y + 371 * size) / 49))]}
            mood={
              i === 5
                ? "worried"
                : i === 2
                  ? "surprised"
                  : i === 4
                    ? "sly"
                    : "happy"
            }
            browLift={u * 4}
            smile={
              i === 0 || i === 3 ? u : i === 1 ? 0.45 - u * 0.25 : undefined
            }
            armR={[64, 43, 24, 71, 49, 36][i] + 7 * Math.sin(t * 1.5)}
            elbowR={i === 3 ? 60 : 44}
            armL={-19}
          />
          <g transform={`translate(${propX} ${propY})`}>
            <Prop i={i} t={t} color={color} />
          </g>
        </Plane>
        <Plane {...move} depth={1.42} softness={5}>
          <path
            d="M-380 769Q112 917 376 1112H1664L2158 795V1400H-380Z"
            fill="#100f28"
            opacity=".79"
          />
        </Plane>
        <Air
          kind={i === 1 ? "snow" : i === 5 ? "rain" : "dust"}
          time={t}
          seed={i + 1}
          color={i === 1 ? "white" : color}
          count={i === 1 || i === 5 ? 114 : 43}
        />
      </Grade>
    </svg>
  );
}
