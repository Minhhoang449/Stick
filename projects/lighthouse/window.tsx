import React from "react";
import { type SceneProps, ease, ramp, camera } from "../../engine/stage";
export default function Watch({ frame: f, progress: p, brand }: SceneProps) {
  const { coat, accent } = brand.palette;
  const look = ease(ramp(f, 52, 74)),
    arm = ease(ramp(f, 12, 48));
  return (
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <defs>
        <radialGradient id="wall" cx=".61" cy=".44" r=".61">
          <stop stopColor="#bdaa78" />
          <stop offset=".58" stopColor="#47625a" />
          <stop offset="1" stopColor="#081e24" />
        </radialGradient>
        <linearGradient id="coat">
          <stop stopColor="#243148" />
          <stop offset=".86" stopColor={coat} />
          <stop offset="1" stopColor="#dbc08a" />
        </linearGradient>
        <filter id="soft">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g transform={camera(960 + 48 * p, 540, 1.02 + 0.1 * p)}>
        <rect width="1920" height="1080" fill="url(#wall)" />
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            d={"M" + i * 192 + " 0v1080"}
            stroke="#172827"
            strokeWidth="9"
            opacity=".22"
          />
        ))}
        <path
          d="M0 163h1920M0 854h1920"
          stroke="#0b1e25"
          strokeWidth="25"
          opacity=".44"
        />
        <g
          stroke="#19282a"
          strokeWidth="45"
          fill="#19282a"
          strokeLinecap="round"
          filter="url(#soft)"
          opacity=".82"
          transform={"translate(1260 " + (420 - 10 * p) + ")"}
        >
          <circle r="190" />
          <path d="M-117 173L-161 710H144L94 173Z" />
          <path d="M-90 231l-171 220M89 224l136 186" fill="none" />
          <g transform={"translate(225 410) rotate(" + -110 * arm + ")"}>
            <path d="M0 0l135 168" />
            <circle cx="134" cy="165" r="39" />
          </g>
        </g>
        <g
          transform={"translate(633 " + (429 + 4 * Math.sin(f * 0.08)) + ")"}
          stroke="#0b1520"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M-123 225L-200 454M126 219L200 439" strokeWidth="33" />
          <path d="M-124 153L-159 693H167L109 153Z" fill="url(#coat)" />
          <path
            d="M-138 151L-157 92 0 163 148 100 127 174 13 224Z"
            fill={coat}
          />
          <path d="M6 216v391" strokeWidth="9" />
          <rect
            x="44"
            y="275"
            width="79"
            height="44"
            fill="#eee9d9"
            rx="9"
            strokeWidth="7"
          />
          <path
            d="M-227 386l114 -34 39 172 -118 31Z"
            fill={accent}
            strokeWidth="12"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={"M-190 " + (416 + 30 * i) + "l59 -16"}
              strokeWidth="7"
            />
          ))}
          <circle cx="-200" cy="461" r="34" fill="#f5f2e6" />
          <rect
            x="178"
            y="374"
            width="51"
            height="148"
            fill="#15272d"
            rx="12"
          />
          <path d="M158 376l-8 -48h105l-8 48Z" fill={accent} />
          <circle cx="200" cy="456" r="33" fill="#f5f2e6" />
          <g transform={"rotate(" + (5 - 12 * look) + ")"}>
            <circle r="210" fill="#fff7e4" />
            <g transform={"translate(" + (-45 + 127 * look) + " 0)"}>
              {[-1, 1].map((k) => (
                <g key={k} transform={"translate(" + k * 61 + " 0)"}>
                  <ellipse
                    rx="17"
                    ry={Math.max(
                      2,
                      26 +
                        11 * look -
                        30 * Math.max(0, 1 - Math.abs(f - 53) / 3),
                    )}
                    fill="#141e28"
                    stroke="none"
                  />
                  <path
                    d={"M-30 " + (-66 + 7 * k - 24 * look) + "l60 " + -16 * k}
                    strokeWidth="15"
                  />
                </g>
              ))}
              <path
                d={"M-28 79Q0 " + (71 - 30 * look) + " 28 79"}
                fill="none"
                strokeWidth="13"
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
