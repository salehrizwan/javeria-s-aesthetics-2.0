import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export default function Logo({ className = "h-12", showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Pristine SVG Leaf & Face Silhouette Emblem matching user's official logo */}
      <svg
        viewBox="0 0 200 200"
        className="h-full w-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Face Outline & Hair Silhouette in Teal */}
        <path
          d="M100 25C75 25 55 45 55 70C55 85 62 98 72 106C68 115 62 122 55 128C65 125 74 119 80 112C86 115 93 117 100 117C125 117 145 97 145 72C145 47 125 25 100 25Z"
          fill="#0d9488"
          fillOpacity="0.1"
        />
        {/* Detailed Elegant Face Line */}
        <path
          d="M125 70C125 80 118 92 108 97C98 102 85 99 78 92C76 90 74 87 72 84M135 60C135 60 128 62 125 65C122 68 120 72 120 76C120 80 123 85 128 88"
          stroke="#0d9488"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dynamic sweeping line representing hair and face contour */}
        <path
          d="M80 40C90 32 105 32 115 38C125 44 130 55 128 68C126 78 120 88 112 95C104 102 92 105 82 102C78 101 74 98 71 95C62 87 58 75 60 62C62 49 70 42 80 40Z"
          stroke="#0d9488"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Beautiful Bottom Left Leaf */}
        <path
          d="M50 120C40 120 30 128 32 138C34 148 45 152 55 145C65 138 60 120 50 120Z"
          fill="#0d9488"
        />
        {/* Beautiful Bottom Right Leaf */}
        <path
          d="M150 120C160 120 170 128 168 138C166 148 155 152 145 145C135 138 140 120 150 120Z"
          fill="#0d9488"
        />
        {/* Soft leaf accents */}
        <path
          d="M90 145C82 145 74 150 75 158C76 166 85 169 93 163C101 157 98 145 90 145Z"
          fill="#0d9488"
        />
        <path
          d="M110 145C118 145 126 150 125 158C124 166 115 169 107 163C99 157 102 145 110 145Z"
          fill="#0d9488"
        />
      </svg>
      {showText && (
        <div className="flex flex-col">
          <span className="font-sans font-bold text-lg tracking-wider text-charcoal-brand leading-none">
            JAVERIA'S
          </span>
          <span className="font-display font-medium text-xs tracking-[0.25em] text-teal-brand uppercase mt-0.5 leading-none">
            AESTHETICS
          </span>
        </div>
      )}
    </div>
  );
}
