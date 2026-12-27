import React from "react";
import { type SceneProps, camera, ease } from "../../engine/stage";
export default function Beacon({ frame: f, progress: p, brand }: SceneProps) {
  const { accent } = brand.palette;
  return (
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#06151f" />
          <stop offset=".75" stopColor="#397379" />
          <stop offset="1" stopColor="#76948b" />
        </linearGradient>
        <linearGradient id="beam" x1="1" x2="0">
          <stop stopColor="#fff8bc" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffedb0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="haze">
          <stop stopColor="#ffe09a" stopOpacity=".62" />
          <stop offset="1" stopColor="#ffe09a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={camera(960 + 45 * p, 540, 1.02 + 0.09 * p)}>
        <rect width="1920" height="1080" fill="url(#sky)" />
        <path
          d="M0 616L239 532 422 578 707 495 920 630 1400 525 1920 478V740H0Z"
          fill="#244c57"
        />
        <path
          d="M0 601L190 580 460 660 700 580 930 623 1560 541 1920 515V740H0Z"
          fill="#183843"
        />
        <rect y="650" width="1920" height="500" fill="#12303a" />
        {Array.from({ length: 225 }, (_, i) => (
          <path
            key={i}
            d="M0 0q42 -8 83 0t83 0"
            transform={
              "translate(" +
              (((i * 263) % 2080) - 140 + Math.sin(f * 0.045 + i) * 16) +
              " " +
              (654 + ((i * 59) % 425) + Math.sin(i + f * 0.08) * 4) +
              ")"
            }
            stroke={i % 7 === 0 ? "#7ca5a1" : "#22505a"}
            opacity=".52"
            strokeWidth={2 + (i % 4)}
            fill="none"
          />
        ))}
        <path
          fill="#0a202a"
          d="M1050 724L1210 615 1470 563 1580 595 1760 482 1920 456V736Z"
        />
        <g
          transform="translate(1390 230)"
          stroke="#0a1c25"
          strokeWidth="10"
          strokeLinejoin="round"
        >
          <path fill="#a7bcb2" d="M-58 34H58L95 389H-95Z" />
          <path fill="#365463" stroke="none" d="M15 40H56L89 384H-9Z" />
          <path fill="#a24b40" d="M-67 139H67L77 224H-77Z" />
          <path fill="#142831" d="M-95 41V17H95V41ZM-79 -63L0 -118 79 -63Z" />
          <rect x="-53" y="-62" width="106" height="78" fill={accent} />
          <path
            d="M0 -113V-150M-21 -62V11M21 -62V11M-14 95h25M-14 273h25"
            strokeWidth="13"
          />
        </g>
        <g transform={"rotate(" + (-4 - 25 * ease(p)) + " 1390 205)"}>
          <path fill="url(#beam)" d="M1390 186L-280 -135V536L1390 222Z" />
        </g>
        <circle
          cx="1390"
          cy="203"
          r={215 + 40 * Math.sin(p * 3)}
          fill="url(#haze)"
        />
        <path
          d="M0 801H794V846H0ZM132 831V1070H188V830ZM652 830V1060H711V830ZM348 844L174 1000V953L297 844Z"
          fill="#081820"
        />
        {[80, 360, 655].map((x) => (
          <g key={x} transform={"translate(" + x + " 800)"}>
            <rect x="-15" y="-125" width="30" height="130" fill="#0a1921" />
            <path d="M-20 -102h40m-40 11h40" stroke="#70807a" strokeWidth="6" />
          </g>
        ))}
        <path
          d="M80 695Q205 791 360 695Q524 792 655 695"
          stroke="#101d26"
          fill="none"
          strokeWidth="10"
        />
        <g
          transform="translate(510 793)"
          fill="#152530"
          stroke="#06141a"
          strokeWidth="12"
          strokeLinecap="round"
        >
          <path d="M-20 -72L-26 0H-8M17 -72L33 0H52" fill="none" />
          <path d="M-28 -166L-47 -60H43L31 -166Z" fill={brand.palette.coat} />
          <circle cy="-196" r="52" fill="#f1f1df" />
          <path d="M18 -201v7m21 -7v7M-27 -138L-55 -83M27 -140L59 -114 83 -134" />
          <path d="M72 -148h48" stroke={accent} strokeWidth="13" />
        </g>
      </g>
      {Array.from({ length: 220 }, (_, i) => (
        <path
          key={i}
          d="M0 0l-9 29"
          stroke="#d6e9e5"
          strokeWidth={1 + (i % 2)}
          opacity=".28"
          transform={
            "translate(" +
            ((((i * 433 - f * 5) % 2010) + 2010) % 2010) +
            " " +
            (((i * 101 + f * 17) % 1150) - 40) +
            ")"
          }
        />
      ))}
    </svg>
  );
}
