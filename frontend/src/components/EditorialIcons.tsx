import React from "react";

export function AureliaStamp({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      className={className}
      aria-label="Aurelia Fine Jewelry Handcrafted Stamp"
    >
      <defs>
        <path
          id="aurelia-top-arc"
          d="M 24,70 A 46,46 0 1,1 116,70"
        />
        <path
          id="aurelia-bottom-arc"
          d="M 116,74 A 46,46 0 1,1 24,74"
        />
      </defs>
      <circle
        cx="70"
        cy="70"
        r="62"
        fill="none"
        stroke="#B8AA99"
        strokeWidth="0.9"
      />
      <circle
        cx="70"
        cy="70"
        r="36"
        fill="none"
        stroke="#CBBFB0"
        strokeWidth="0.7"
      />
      <text
        fill="#7E7060"
        fontSize="8.5"
        letterSpacing="3.4"
        fontWeight="500"
      >
        <textPath
          href="#aurelia-top-arc"
          startOffset="50%"
          textAnchor="middle"
        >
          FINE JEWELRY
        </textPath>
      </text>
      <text
        fill="#7E7060"
        fontSize="7.8"
        letterSpacing="3"
        fontWeight="500"
      >
        <textPath
          href="#aurelia-bottom-arc"
          startOffset="50%"
          textAnchor="middle"
        >
          HANDCRAFTED
        </textPath>
      </text>
      <text
        x="70"
        y="73.5"
        textAnchor="middle"
        fill="#3B3127"
        fontSize="12"
        letterSpacing="2.4"
        className="font-serif"
      >
        AURELIA
      </text>
    </svg>
  );
}

export function CustomerAvatar({
  name,
  avatar,
  variant,
}: {
  name: string;
  avatar?: string;
  variant?: "ayesha" | "rohan" | "meera" | "dev";
}) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className="h-full w-full object-cover object-center"
      />
    );
  }

  const palettes: Record<
    NonNullable<typeof variant>,
    { bg: string; hair: string; skin: string; shirt: string; beard?: boolean }
  > = {
    ayesha: {
      bg: "#E9DFD2",
      hair: "#2F241D",
      skin: "#D9AC8B",
      shirt: "#FAF7F2",
    },
    rohan: {
      bg: "#E5DDD2",
      hair: "#231C18",
      skin: "#C99674",
      shirt: "#F5F1EB",
      beard: true,
    },
    meera: {
      bg: "#ECE2D6",
      hair: "#2A1F19",
      skin: "#D6A583",
      shirt: "#91744B",
    },
    dev: {
      bg: "#E3DBD0",
      hair: "#261F1B",
      skin: "#CE9B78",
      shirt: "#4E4337",
      beard: true,
    },
  };

  const p = palettes[variant ?? "ayesha"];

  return (
    <svg
      viewBox="0 0 80 80"
      className="h-full w-full"
      role="img"
      aria-label={name}
    >
      <rect width="80" height="80" fill={p.bg} />
      {!p.beard && (
        <ellipse cx="40" cy="36" rx="19" ry="22" fill={p.hair} />
      )}
      {/* Shoulders */}
      <path
        d="M14 80 C16 61 28 55 40 55 C52 55 64 61 66 80 Z"
        fill={p.shirt}
      />
      {/* Neck */}
      <rect x="34" y="45" width="12" height="13" rx="5" fill={p.skin} />
      {/* Face */}
      <ellipse cx="40" cy="34" rx="13.5" ry="15.5" fill={p.skin} />
      {/* Hair */}
      {p.beard ? (
        <>
          <path
            d="M26.5 31 C26.5 19 33 15 40 15 C47 15 53.5 19 53.5 31 C51 25 46 23 40 23 C34 23 29 25 26.5 31 Z"
            fill={p.hair}
          />
          <path
            d="M27.5 37 C28.5 46 34 50 40 50 C46 50 51.5 46 52.5 37 C50 41 45 43 40 43 C35 43 30 41 27.5 37 Z"
            fill={p.hair}
            opacity="0.82"
          />
        </>
      ) : (
        <path
          d="M26 32 C26 19 32 15 40 15 C48 15 54 19 54 32 C50 25 45 23 40 23 C35 23 30 25 26 32 Z"
          fill={p.hair}
        />
      )}
      {/* Subtle features */}
      <circle cx="35" cy="33" r="1.2" fill="#2A201A" />
      <circle cx="45" cy="33" r="1.2" fill="#2A201A" />
      <path
        d="M36 40 Q40 43 44 40"
        fill="none"
        stroke="#8B5846"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SocialBrandsRow() {
  return (
    <div className="mt-5 flex items-center gap-4 text-[#4B4035]">
      <a
        href="#community"
        aria-label="Instagram"
        className="transition-colors hover:text-[#91744B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        href="#community"
        aria-label="Facebook"
        className="transition-colors hover:text-[#91744B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
        </svg>
      </a>
      <a
        href="#community"
        aria-label="Pinterest"
        className="transition-colors hover:text-[#91744B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.5 2 2 6.2 2 11.5c0 4 2.5 7.4 6 8.8-.1-.7-.2-1.9 0-2.7l1.3-5.3s-.3-.6-.3-1.6c0-1.5.9-2.6 2-2.6.9 0 1.4.7 1.4 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 2 1.6 2 1.9 0 3.4-2 3.4-4.9 0-2.6-1.9-4.4-4.5-4.4-3.1 0-4.9 2.3-4.9 4.7 0 .9.3 1.9.8 2.5.1.1.1.2.1.3l-.3 1.2c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4.1 0-3.3 2.4-6.4 7-6.4 3.7 0 6.5 2.6 6.5 6.1 0 3.6-2.3 6.5-5.5 6.5-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2-1.3 2.7 1 .3 2 .5 3.1.5 5.5 0 10-4.3 10-9.6C22 6.2 17.5 2 12 2z" />
        </svg>
      </a>
      <a
        href="#community"
        aria-label="YouTube"
        className="transition-colors hover:text-[#91744B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
        </svg>
      </a>
      <a
        href="#community"
        aria-label="TikTok"
        className="transition-colors hover:text-[#91744B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.6 5.8A4.2 4.2 0 0 1 15.5 3h-3v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.8a5.7 5.7 0 0 0-.8-.1A5.6 5.6 0 1 0 15.5 15V8.9a7.1 7.1 0 0 0 4.1 1.3V7.2a4.2 4.2 0 0 1-3-1.4z" />
        </svg>
      </a>
    </div>
  );
}
