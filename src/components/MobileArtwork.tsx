import React from 'react';
import type { CenterpieceId, CharmCount, CharmSetId } from '../types/print';
import type { MobileVectorPalette } from './mobileThemes';

/**
 * Compute evenly spaced horizontal hole coordinates inside the 400-wide centerpiece space.
 */
export function getCenterpieceHoleXs(charmCount: CharmCount): number[] {
  if (charmCount === 3) {
    return [130, 200, 270];
  }
  if (charmCount === 4) {
    return [116, 172, 228, 284];
  }
  return [102, 151, 200, 249, 298];
}

/**
 * Build the right-to-left scalloped bottom edge connecting the dynamic 3–5 punch-hole tabs.
 * Moving right -> left with sweep-flag=1 curves each semicircular tab downward.
 */
function buildBottomScallopSegment(
  holeXs: number[],
  baseY: number,
  tabRadius: number
): string {
  const reversed = [...holeXs].reverse();
  return reversed
    .map(
      (hx) =>
        `L ${(hx + tabRadius).toFixed(1)} ${baseY} A ${tabRadius} ${tabRadius} 0 0 1 ${(
          hx - tabRadius
        ).toFixed(1)} ${baseY}`
    )
    .join(' ');
}

/**
 * Build a single continuous, unbroken dashed cut-line path around the centerpiece,
 * seamlessly incorporating the top hanging tab bump and the dynamic 3–5 bottom scalloped hole tabs.
 */
function buildCenterpieceCutPath(
  centerpieceId: CenterpieceId,
  holeXs: number[]
): string {
  const baseY = 355;
  const tabR = 16;
  const bottomScallops = buildBottomScallopSegment(holeXs, baseY, tabR);

  switch (centerpieceId) {
    case 'winter-fox':
      return [
        // Top hanging tab centered at (200, 18), radius 14
        'M 186 22 A 14 14 0 0 1 214 22',
        // Around pom-pom -> beanie -> right ear -> right beanie cuff
        'C 234 26 244 42 246 60',
        'C 272 56 298 68 306 96',
        'C 312 118 308 144 300 164',
        // Right cheek -> right arm shoulder -> right raised paw
        'C 302 178 298 192 292 202',
        'C 320 198 344 210 342 234',
        'C 341 242 337 247 334 249',
        // Smooth wrap around fluffy curving tail (zero collision with tail top or tip)
        'C 356 248 372 262 374 286',
        'C 376 314 356 348 320 355',
        // Scalloped bottom punch-hole tabs (right to left)
        bottomScallops,
        'L 86 355',
        // Left seated foot -> left raised paw -> left cheek -> left beanie cuff -> left ear -> pom-pom
        'C 72 346 72 314 86 294',
        'C 94 282 100 274 104 270',
        'C 78 268 56 250 58 226',
        'C 60 202 84 194 108 200',
        'C 102 192 98 178 100 164',
        'C 92 144 88 118 94 96',
        'C 102 68 128 56 154 60',
        'C 156 42 166 26 186 22 Z',
      ].join(' ');

    case 'happy-cloud':
      return [
        'M 186 22 A 14 14 0 0 1 214 22',
        'C 246 26 272 42 284 66',
        'C 314 68 342 94 346 128',
        'C 372 146 378 186 366 218',
        'C 376 252 360 298 330 324',
        'C 324 340 322 350 316 355',
        bottomScallops,
        'L 84 355',
        'C 78 350 76 340 70 324',
        'C 40 298 24 252 34 218',
        'C 22 186 28 146 54 128',
        'C 58 94 86 68 116 66',
        'C 128 42 154 26 186 22 Z',
      ].join(' ');

    case 'woodland-owl':
      return [
        'M 186 22 A 14 14 0 0 1 214 22',
        'C 236 26 254 34 268 46',
        'C 292 46 312 60 316 86',
        'C 320 110 314 134 310 154',
        'C 332 186 336 234 326 280',
        'C 322 308 320 338 316 355',
        bottomScallops,
        'L 84 355',
        'C 80 338 78 308 74 280',
        'C 64 234 68 186 90 154',
        'C 86 134 80 110 84 86',
        'C 88 60 108 46 132 46',
        'C 146 34 164 26 186 22 Z',
      ].join(' ');

    case 'space-rocket':
      return [
        'M 186 22 A 14 14 0 0 1 214 22',
        'C 238 38 264 72 274 114',
        'C 282 148 284 178 282 202',
        'C 314 220 336 256 336 294',
        'C 336 320 326 342 316 355',
        bottomScallops,
        'L 84 355',
        'C 74 342 64 320 64 294',
        'C 64 256 86 220 118 202',
        'C 116 178 118 148 126 114',
        'C 136 72 162 38 186 22 Z',
      ].join(' ');
  }
}

/**
 * Draw a tiny crisp 6-branch vector snowflake (used on Winter Fox scarf).
 */
function MiniScarfSnowflake({
  cx,
  cy,
  r,
  stroke,
}: {
  cx: number;
  cy: number;
  r: number;
  stroke: string;
}) {
  const angles = [0, 60, 120];
  return (
    <g>
      {angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const dx = Math.cos(rad) * r;
        const dy = Math.sin(rad) * r;
        return (
          <line
            key={deg}
            x1={cx - dx}
            y1={cy - dy}
            x2={cx + dx}
            y2={cy + dy}
            stroke={stroke}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={cx} cy={cy} r={1.8} fill={stroke} />
    </g>
  );
}

function WinterFoxArtwork({ p }: { p: MobileVectorPalette }) {
  const line = p.inkStroke;
  const sw = 2.1;
  const scarfFlakeColor = p.isColoringLineArt ? p.inkStroke : '#FFFFFF';

  return (
    <g>
      {/* Fluffy Tail curving out right */}
      <path
        d="M 244 274 C 282 260 330 248 348 274 C 364 298 338 338 292 340 C 266 340 248 326 242 310 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Scalloped cream tip of tail */}
      <path
        d="M 314 264 C 330 258 344 264 350 276 C 358 290 348 310 332 320 C 324 312 320 304 312 300 C 318 290 316 282 308 276 C 314 270 316 266 314 264 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />

      {/* Left & Right Fox Ears (behind beanie) */}
      <path
        d="M 118 154 C 106 124 108 92 122 82 C 138 74 162 88 172 114 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 124 140 C 118 120 120 100 128 95 C 138 90 152 100 158 116 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />

      <path
        d="M 282 154 C 294 124 292 92 278 82 C 262 74 238 88 228 114 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 276 140 C 282 120 280 100 272 95 C 262 90 248 100 242 116 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />

      {/* Raised Left & Right Arms */}
      <path
        d="M 146 238 C 122 232 98 216 86 218 C 72 220 72 238 84 248 C 100 262 126 268 144 268 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Left Paw Mitten + Toe Beans */}
      <ellipse
        cx={88}
        cy={232}
        rx={15}
        ry={13}
        transform="rotate(-18 88 232)"
        fill={p.isColoringLineArt ? '#FFFFFF' : p.darkFeature}
        stroke={line}
        strokeWidth={1.8}
      />
      <ellipse cx={88} cy={235} rx={6.5} ry={5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={1} />
      <circle cx={81} cy={227} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <circle cx={88} cy={224} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <circle cx={95} cy={227} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />

      <path
        d="M 254 238 C 278 232 302 216 314 218 C 328 220 328 238 316 248 C 300 262 274 268 256 268 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Right Paw Mitten + Toe Beans */}
      <ellipse
        cx={312}
        cy={232}
        rx={15}
        ry={13}
        transform="rotate(18 312 232)"
        fill={p.isColoringLineArt ? '#FFFFFF' : p.darkFeature}
        stroke={line}
        strokeWidth={1.8}
      />
      <ellipse cx={312} cy={235} rx={6.5} ry={5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={1} />
      <circle cx={305} cy={227} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <circle cx={312} cy={224} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <circle cx={319} cy={227} r={2.3} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />

      {/* Plump Sitting Body */}
      <path
        d="M 138 242 C 124 270 124 314 146 332 C 170 342 230 342 254 332 C 276 314 276 270 262 242 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Cream Belly Fur Patch */}
      <path
        d="M 164 256 C 154 282 158 314 176 328 C 190 335 210 335 224 328 C 242 314 246 282 236 256 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Seated Left & Right Feet with Toe Beans */}
      <g>
        <ellipse
          cx={134}
          cy={314}
          rx={32}
          ry={26}
          transform="rotate(-14 134 314)"
          fill={p.primary}
          stroke={line}
          strokeWidth={sw}
        />
        <ellipse
          cx={132}
          cy={315}
          rx={24}
          ry={20}
          transform="rotate(-14 132 315)"
          fill={p.cream}
          stroke={line}
          strokeWidth={1.3}
        />
        <ellipse
          cx={134}
          cy={322}
          rx={12}
          ry={9.5}
          transform="rotate(-12 134 322)"
          fill={p.blush}
          stroke={line}
          strokeWidth={1.2}
        />
        <circle cx={119} cy={307} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
        <circle cx={131} cy={302} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
        <circle cx={143} cy={306} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
      </g>

      <g>
        <ellipse
          cx={266}
          cy={314}
          rx={32}
          ry={26}
          transform="rotate(14 266 314)"
          fill={p.primary}
          stroke={line}
          strokeWidth={sw}
        />
        <ellipse
          cx={268}
          cy={315}
          rx={24}
          ry={20}
          transform="rotate(14 268 315)"
          fill={p.cream}
          stroke={line}
          strokeWidth={1.3}
        />
        <ellipse
          cx={266}
          cy={322}
          rx={12}
          ry={9.5}
          transform="rotate(12 266 322)"
          fill={p.blush}
          stroke={line}
          strokeWidth={1.2}
        />
        <circle cx={257} cy={306} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
        <circle cx={269} cy={302} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
        <circle cx={281} cy={307} r={4.5} fill={p.blush} stroke={line} strokeWidth={1.1} />
      </g>

      {/* Cozy Wrapped Knit Scarf & Hanging Tail */}
      <g>
        {/* Hanging scarf tail */}
        <path
          d="M 206 236 L 244 236 C 248 258 252 276 254 292 L 210 294 C 208 276 207 256 206 236 Z"
          fill={p.accent}
          stroke={line}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {/* Scarf Fringe Loops */}
        {[214, 222, 230, 238, 246].map((fx) => (
          <rect
            key={fx}
            x={fx}
            y={292}
            width={6}
            height={13}
            rx={3}
            fill={p.accentLight}
            stroke={line}
            strokeWidth={1.3}
          />
        ))}
        {/* Wrapped Neck Band */}
        <path
          d="M 134 222 C 156 238 244 238 266 222 C 270 232 268 248 260 254 C 234 266 166 266 140 254 C 132 248 130 232 134 222 Z"
          fill={p.accent}
          stroke={line}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {/* Scarf Snowflake Motifs */}
        <MiniScarfSnowflake cx={162} cy={244} r={6.5} stroke={scarfFlakeColor} />
        <MiniScarfSnowflake cx={196} cy={249} r={7} stroke={scarfFlakeColor} />
        <MiniScarfSnowflake cx={231} cy={253} r={6.5} stroke={scarfFlakeColor} />
        <MiniScarfSnowflake cx={232} cy={276} r={6.5} stroke={scarfFlakeColor} />
      </g>

      {/* Fox Head */}
      <ellipse
        cx={200}
        cy={170}
        rx={78}
        ry={64}
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
      />
      {/* Fox Cream Cheek Mask */}
      <path
        d="M 124 176 C 142 168 164 172 178 184 C 188 192 194 192 200 192 C 206 192 212 192 222 184 C 236 172 258 168 276 176 C 272 208 242 232 200 234 C 158 232 128 208 124 176 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Rosy Cheek Blushes */}
      <ellipse cx={148} cy={192} rx={14} ry={8.5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <ellipse cx={252} cy={192} rx={14} ry={8.5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />

      {/* Big Expressive Eyes */}
      <g>
        {/* Left Eye */}
        <ellipse cx={168} cy={166} rx={14.5} ry={16.5} fill="#FFFFFF" stroke={line} strokeWidth={1.8} />
        <circle cx={170} cy={167} r={10.5} fill={p.darkFeature} />
        <circle cx={166} cy={162} r={3.8} fill="#FFFFFF" />
        <circle cx={174} cy={171} r={1.8} fill="#FFFFFF" />
        {/* Lashes */}
        <path d="M 154 156 L 148 151 M 157 151 L 152 146" stroke={line} strokeWidth={1.8} strokeLinecap="round" />

        {/* Right Eye */}
        <ellipse cx={232} cy={166} rx={14.5} ry={16.5} fill="#FFFFFF" stroke={line} strokeWidth={1.8} />
        <circle cx={230} cy={167} r={10.5} fill={p.darkFeature} />
        <circle cx={226} cy={162} r={3.8} fill="#FFFFFF" />
        <circle cx={234} cy={171} r={1.8} fill="#FFFFFF" />
        {/* Lashes */}
        <path d="M 246 156 L 252 151 M 243 151 L 248 146" stroke={line} strokeWidth={1.8} strokeLinecap="round" />
      </g>

      {/* Eyebrows */}
      <path d="M 158 142 Q 168 136 178 141" fill="none" stroke={line} strokeWidth={2} strokeLinecap="round" />
      <path d="M 222 141 Q 232 136 242 142" fill="none" stroke={line} strokeWidth={2} strokeLinecap="round" />

      {/* Cute Nose & Happy Open Smile */}
      <ellipse cx={200} cy={184} rx={10.5} ry={7.5} fill={p.darkFeature} />
      <ellipse cx={197} cy={182} rx={3.5} ry={2} fill="#FFFFFF" />
      <path
        d="M 182 197 Q 200 202 218 197 C 216 214 209 221 200 221 C 191 221 184 214 182 197 Z"
        fill={p.isColoringLineArt ? '#FFFFFF' : '#7B2F37'}
        stroke={line}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path
        d="M 190 213 Q 200 206 210 213 C 207 219 203 221 200 221 C 197 221 193 219 190 213 Z"
        fill={p.blush}
        stroke={p.isColoringLineArt ? line : 'none'}
        strokeWidth={1.2}
      />

      {/* Fluffy Pom-Pom on Beanie */}
      <path
        d="M 200 37 C 209 37 215 41 217 47 C 224 49 227 57 224 64 C 225 71 219 77 212 77 L 188 77 C 181 77 175 71 176 64 C 173 57 176 49 183 47 C 185 41 191 37 200 37 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Knit Beanie Dome */}
      <path
        d="M 124 134 C 126 88 158 68 200 68 C 242 68 274 88 276 134 Z"
        fill={p.secondary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Beanie Dome Knit Ribs */}
      <path d="M 164 74 Q 152 100 150 124" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M 183 70 Q 178 96 177 120" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M 200 68 L 200 118" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M 217 70 Q 222 96 223 120" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M 236 74 Q 248 100 250 124" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" />

      {/* Thick Ribbed Folded Beanie Cuff */}
      <path
        d="M 114 148 C 110 132 124 114 200 114 C 276 114 290 132 286 148 C 282 158 272 156 266 148 C 248 134 152 134 134 148 C 128 156 118 158 114 148 Z"
        fill={p.secondaryLight}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Cuff Vertical Rib Stitch Lines */}
      {[128, 142, 156, 170, 185, 200, 215, 230, 244, 258, 272].map((rx) => (
        <line
          key={rx}
          x1={rx}
          y1={120 + Math.abs(rx - 200) * 0.14}
          x2={rx}
          y2={137 + Math.abs(rx - 200) * 0.14}
          stroke={line}
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function HappyCloudArtwork({ p }: { p: MobileVectorPalette }) {
  const line = p.inkStroke;
  const sw = 2.1;

  return (
    <g>
      {/* Playful Rainbow Arch Peeking Behind Cloud */}
      <path
        d="M 102 152 A 98 98 0 0 1 298 152"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.accent}
        strokeWidth={p.isColoringLineArt ? 2 : 16}
        strokeLinecap="round"
      />
      <path
        d="M 118 152 A 82 82 0 0 1 282 152"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.gold}
        strokeWidth={p.isColoringLineArt ? 2 : 16}
        strokeLinecap="round"
      />
      <path
        d="M 134 152 A 66 66 0 0 1 266 152"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.sky}
        strokeWidth={p.isColoringLineArt ? 2 : 16}
        strokeLinecap="round"
      />
      {!p.isColoringLineArt ? (
        <path
          d="M 94 152 A 106 106 0 0 1 306 152"
          fill="none"
          stroke={line}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ) : null}

      {/* Fluffy Multi-Lobe Cloud Body */}
      <path
        d="M 108 326 C 72 326 48 296 52 260 C 40 232 54 190 88 178 C 88 134 128 102 170 112 C 186 92 214 92 230 112 C 272 102 312 134 312 178 C 346 190 360 232 348 260 C 352 296 328 326 292 326 Z"
        fill={p.isColoringLineArt ? '#FFFFFF' : p.cream}
        stroke={line}
        strokeWidth={sw + 0.3}
        strokeLinejoin="round"
      />

      {/* Soft Inner Puff Curves */}
      <path
        d="M 88 262 C 80 244 88 218 106 208"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.skyLight}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d="M 312 262 C 320 244 312 218 294 208"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.skyLight}
        strokeWidth={3}
        strokeLinecap="round"
      />

      {/* Decorative Scallop Trim Along Lower Cloud */}
      <path
        d="M 100 304 Q 125 320 150 304 Q 175 320 200 304 Q 225 320 250 304 Q 275 320 300 304"
        fill="none"
        stroke={p.isColoringLineArt ? line : p.sky}
        strokeWidth={2.4}
        strokeLinecap="round"
      />

      {/* Expressive Cute Cloud Face */}
      <ellipse cx={162} cy={222} rx={14} ry={15.5} fill="#FFFFFF" stroke={line} strokeWidth={1.8} />
      <circle cx={164} cy={223} r={9.5} fill={p.darkFeature} />
      <circle cx={160} cy={218} r={3.4} fill="#FFFFFF" />
      <circle cx={168} cy={227} r={1.6} fill="#FFFFFF" />

      <ellipse cx={238} cy={222} rx={14} ry={15.5} fill="#FFFFFF" stroke={line} strokeWidth={1.8} />
      <circle cx={236} cy={223} r={9.5} fill={p.darkFeature} />
      <circle cx={232} cy={218} r={3.4} fill="#FFFFFF" />
      <circle cx={240} cy={227} r={1.6} fill="#FFFFFF" />

      {/* Rosy Cheeks */}
      <ellipse cx={136} cy={244} rx={15} ry={9} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={1} />
      <ellipse cx={264} cy={244} rx={15} ry={9} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={1} />

      {/* Happy Smile */}
      <path
        d="M 182 246 Q 200 264 218 246"
        fill="none"
        stroke={line}
        strokeWidth={2.8}
        strokeLinecap="round"
      />

      {/* Two Sparkle Stars Floating on Upper Cloud */}
      <polygon
        points="200,124 205,138 220,140 208,149 212,163 200,155 188,163 192,149 180,140 195,138"
        fill={p.gold}
        stroke={line}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <circle cx={142} cy={156} r={5} fill={p.accentLight} stroke={line} strokeWidth={1.4} />
      <circle cx={258} cy={156} r={5} fill={p.secondaryLight} stroke={line} strokeWidth={1.4} />
    </g>
  );
}

function WoodlandOwlArtwork({ p }: { p: MobileVectorPalette }) {
  const line = p.inkStroke;
  const sw = 2.1;

  return (
    <g>
      {/* Tucked Left & Right Wings */}
      <path
        d="M 116 176 C 84 198 80 260 104 298 C 116 312 132 308 136 292 Z"
        fill={p.primaryDark}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 284 176 C 316 198 320 260 296 298 C 284 312 268 308 264 292 Z"
        fill={p.primaryDark}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Owl Ear Tufts */}
      <path
        d="M 116 122 L 106 68 C 126 68 148 80 158 98 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 284 122 L 294 68 C 274 68 252 80 242 98 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Plump Owl Body */}
      <ellipse
        cx={200}
        cy={206}
        rx={94}
        ry={126}
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
      />

      {/* Soft Cream Belly Oval */}
      <ellipse
        cx={200}
        cy={256}
        rx={62}
        ry={66}
        fill={p.cream}
        stroke={line}
        strokeWidth={1.6}
      />

      {/* Layered Scalloped Belly Feathers */}
      {[232, 256, 280].map((fy, rowIdx) => {
        const xs = rowIdx === 1 ? [162, 188, 212, 238] : [174, 200, 226];
        return (
          <g key={fy}>
            {xs.map((fx) => (
              <path
                key={fx}
                d={`M ${fx - 11} ${fy} Q ${fx} ${fy + 13} ${fx + 11} ${fy}`}
                fill="none"
                stroke={line}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}

      {/* Cozy Striped Scarf */}
      <path
        d="M 122 192 C 154 210 246 210 278 192 C 280 204 276 218 266 224 C 236 238 164 238 134 224 C 124 218 120 204 122 192 Z"
        fill={p.secondary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 224 212 L 254 210 L 260 264 L 228 266 Z"
        fill={p.secondary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Scarf Stripes */}
      <line x1={154} y1={203} x2={148} y2={227} stroke={p.goldLight} strokeWidth={4} />
      <line x1={194} y1={207} x2={194} y2={231} stroke={p.goldLight} strokeWidth={4} />
      <line x1={230} y1={236} x2={256} y2={234} stroke={p.goldLight} strokeWidth={4} />
      <line x1={231} y1={250} x2={258} y2={248} stroke={p.goldLight} strokeWidth={4} />

      {/* Overlapping Facial Disc */}
      <circle cx={166} cy={148} r={40} fill={p.cream} stroke={line} strokeWidth={1.8} />
      <circle cx={234} cy={148} r={40} fill={p.cream} stroke={line} strokeWidth={1.8} />
      <rect x={166} y={118} width={68} height={60} fill={p.cream} />

      {/* Big Bright Owl Eyes */}
      <circle cx={166} cy={148} r={22} fill="#FFFFFF" stroke={line} strokeWidth={2} />
      <circle cx={168} cy={148} r={13} fill={p.darkFeature} />
      <circle cx={163} cy={143} r={4.5} fill="#FFFFFF" />
      <circle cx={173} cy={153} r={2} fill="#FFFFFF" />

      <circle cx={234} cy={148} r={22} fill="#FFFFFF" stroke={line} strokeWidth={2} />
      <circle cx={232} cy={148} r={13} fill={p.darkFeature} />
      <circle cx={227} cy={143} r={4.5} fill="#FFFFFF" />
      <circle cx={237} cy={153} r={2} fill="#FFFFFF" />

      {/* Rosy Cheeks & Diamond Beak */}
      <ellipse cx={142} cy={176} rx={11} ry={6.5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <ellipse cx={258} cy={176} rx={11} ry={6.5} fill={p.blush} stroke={p.isColoringLineArt ? line : 'none'} strokeWidth={0.9} />
      <polygon
        points="200,156 213,172 200,188 187,172"
        fill={p.gold}
        stroke={line}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />

      {/* Perched Owl Feet */}
      {[164, 236].map((fx) => (
        <g key={fx}>
          <ellipse cx={fx - 12} cy={328} rx={7} ry={11} fill={p.gold} stroke={line} strokeWidth={1.7} />
          <ellipse cx={fx} cy={330} rx={7.5} ry={12} fill={p.gold} stroke={line} strokeWidth={1.7} />
          <ellipse cx={fx + 12} cy={328} rx={7} ry={11} fill={p.gold} stroke={line} strokeWidth={1.7} />
        </g>
      ))}
    </g>
  );
}

function SpaceRocketArtwork({ p }: { p: MobileVectorPalette }) {
  const line = p.inkStroke;
  const sw = 2.1;

  return (
    <g>
      {/* Layered Exhaust Cloud / Flame Puffs at Base */}
      <path
        d="M 142 294 C 122 304 122 330 146 336 C 162 342 182 340 200 340 C 218 340 238 342 254 336 C 278 330 278 304 258 294 Z"
        fill={p.goldLight}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 164 294 C 154 310 166 332 200 334 C 234 332 246 310 236 294 Z"
        fill={p.primaryLight}
        stroke={line}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />

      {/* Left & Right Stabilizer Tail Fins */}
      <path
        d="M 138 206 C 98 220 82 260 84 304 C 102 294 122 288 144 288 Z"
        fill={p.accent}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <path
        d="M 262 206 C 302 220 318 260 316 304 C 298 294 278 288 256 288 Z"
        fill={p.accent}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Thruster Nozzle */}
      <path
        d="M 164 280 L 236 280 L 246 300 L 154 300 Z"
        fill={p.secondary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Main Rocket Fuselage */}
      <path
        d="M 200 44 C 242 74 268 128 266 202 C 265 244 252 272 242 284 L 158 284 C 148 272 135 244 134 202 C 132 128 158 74 200 44 Z"
        fill={p.cream}
        stroke={line}
        strokeWidth={sw + 0.2}
        strokeLinejoin="round"
      />

      {/* Rocket Nose Cone */}
      <path
        d="M 200 44 C 224 62 243 86 254 114 L 146 114 C 157 86 176 62 200 44 Z"
        fill={p.primary}
        stroke={line}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Nose Stripe Band */}
      <rect
        x={142}
        y={114}
        width={116}
        height={14}
        fill={p.gold}
        stroke={line}
        strokeWidth={1.8}
      />

      {/* Lower Body Accent Band */}
      <path
        d="M 146 250 L 254 250 L 246 270 L 154 270 Z"
        fill={p.secondary}
        stroke={line}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />

      {/* Circular Porthole Window + Smiling Star Buddy */}
      <circle cx={200} cy={186} r={42} fill={p.secondaryLight} stroke={line} strokeWidth={sw} />
      <circle cx={200} cy={186} r={31} fill={p.skyLight} stroke={line} strokeWidth={1.8} />
      {/* Cute Smiling Star Inside Window */}
      <polygon
        points="200,162 206,176 222,178 210,188 213,204 200,196 187,204 190,188 178,178 194,176"
        fill={p.gold}
        stroke={line}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <circle cx={195} cy={184} r={2} fill={p.darkFeature} />
      <circle cx={205} cy={184} r={2} fill={p.darkFeature} />
      <path d="M 196 190 Q 200 194 204 190" fill="none" stroke={p.darkFeature} strokeWidth={1.4} strokeLinecap="round" />

      {/* Rivet Details Around Porthole Ring */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <circle
            key={deg}
            cx={200 + Math.cos(rad) * 36.5}
            cy={186 + Math.sin(rad) * 36.5}
            r={2}
            fill={line}
          />
        );
      })}
    </g>
  );
}

export function CenterpiecePiece({
  centerpieceId,
  charmCount,
  palette,
  showCutLines,
  showPunchHoles,
}: {
  centerpieceId: CenterpieceId;
  charmCount: CharmCount;
  palette: MobileVectorPalette;
  showCutLines: boolean;
  showPunchHoles: boolean;
}) {
  const holeXs = getCenterpieceHoleXs(charmCount);
  const cutPath = buildCenterpieceCutPath(centerpieceId, holeXs);

  return (
    <g>
      {/* Crisp white cuttable paper silhouette backing */}
      <path d={cutPath} fill="#FFFFFF" stroke="none" />

      {/* Outer Dashed Cut Contour */}
      {showCutLines ? (
        <path
          d={cutPath}
          fill="none"
          stroke={palette.cutLineStroke}
          strokeWidth={1.5}
          strokeDasharray="5 3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Main Vector Character Illustration */}
      {centerpieceId === 'winter-fox' ? <WinterFoxArtwork p={palette} /> : null}
      {centerpieceId === 'happy-cloud' ? <HappyCloudArtwork p={palette} /> : null}
      {centerpieceId === 'woodland-owl' ? <WoodlandOwlArtwork p={palette} /> : null}
      {centerpieceId === 'space-rocket' ? <SpaceRocketArtwork p={palette} /> : null}

      {/* Top Hanging Punch Hole + Dynamic Bottom Punch Holes */}
      {showPunchHoles ? (
        <g>
          <circle
            cx={200}
            cy={18}
            r={5.5}
            fill={palette.holeFill}
            stroke={palette.holeStroke}
            strokeWidth={1.7}
          />
          {holeXs.map((hx) => (
            <circle
              key={hx}
              cx={hx}
              cy={358}
              r={5.5}
              fill={palette.holeFill}
              stroke={palette.holeStroke}
              strokeWidth={1.7}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
}

/**
 * Build single-hole (Page 1) or double-hole (Page 2 extension) dashed cut contour for a charm
 * in normalized 100 × 136 local coordinates (top hole at (50, 14), motif center at (50, 70),
 * optional bottom hole at (50, 126)).
 */
function buildCharmCutPath(charmSetId: CharmSetId, hasBottomHole: boolean): string {
  if (charmSetId === 'snowflakes') {
    // Hexagonal scalloped snowflake cut contour matching reference image
    if (!hasBottomHole) {
      return [
        'M 39 17 A 11 11 0 0 1 61 17',
        'C 64 25 74 30 85 38',
        'C 95 45 96 58 94 70',
        'C 96 82 95 95 85 102',
        'C 72 110 60 120 50 120',
        'C 40 120 28 110 15 102',
        'C 5 95 4 82 6 70',
        'C 4 58 5 45 15 38',
        'C 26 30 36 25 39 17 Z',
      ].join(' ');
    }
    return [
      'M 39 17 A 11 11 0 0 1 61 17',
      'C 64 25 74 30 85 38',
      'C 95 45 96 58 94 70',
      'C 96 82 95 95 85 102',
      'C 74 110 64 115 61 123',
      'A 11 11 0 0 1 39 123',
      'C 36 115 26 110 15 102',
      'C 5 95 4 82 6 70',
      'C 4 58 5 45 15 38',
      'C 26 30 36 25 39 17 Z',
    ].join(' ');
  }

  // Smooth rounded medallion contour for sky, woodland, and cosmic charms
  if (!hasBottomHole) {
    return [
      'M 39 17 A 11 11 0 0 1 61 17',
      'C 65 25 84 32 92 50',
      'C 98 66 96 88 84 103',
      'C 74 115 62 120 50 120',
      'C 38 120 26 115 16 103',
      'C 4 88 2 66 8 50',
      'C 16 32 35 25 39 17 Z',
    ].join(' ');
  }
  return [
    'M 39 17 A 11 11 0 0 1 61 17',
    'C 65 25 84 32 92 50',
    'C 98 66 96 86 86 101',
    'C 76 114 64 116 61 123',
    'A 11 11 0 0 1 39 123',
    'C 36 116 24 114 14 101',
    'C 4 86 2 66 8 50',
    'C 16 32 35 25 39 17 Z',
  ].join(' ');
}

function SnowflakeCharmMotif({
  variant,
  fill,
  accent,
  stroke,
  isLineArt,
}: {
  variant: number;
  fill: string;
  accent: string;
  stroke: string;
  isLineArt: boolean;
}) {
  const cx = 50;
  const cy = 70;
  const angles = [0, 60, 120, 180, 240, 300];
  const v = variant % 5;

  if (v === 0) {
    // Rosette petal crystal snowflake (reference charm #1)
    return (
      <g>
        {angles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
            <path
              d="M 50 70 C 44 58 43 44 50 32 C 57 44 56 58 50 70 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <circle cx={42} cy={47} r={4.5} fill={accent} stroke={stroke} strokeWidth={1.3} />
            <circle cx={58} cy={47} r={4.5} fill={accent} stroke={stroke} strokeWidth={1.3} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={9} fill={accent} stroke={stroke} strokeWidth={1.6} />
        <circle cx={cx} cy={cy} r={4} fill={fill} stroke={isLineArt ? stroke : 'none'} strokeWidth={1} />
      </g>
    );
  }

  if (v === 1) {
    // Sharp faceted 6-point diamond star (reference charm #2)
    return (
      <g>
        {angles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
            <polygon
              points="50,70 41,53 50,30 59,53"
              fill={fill}
              stroke={stroke}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <polygon
              points="50,70 50,30 59,53"
              fill={accent}
              stroke={stroke}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={5.5} fill={accent} stroke={stroke} strokeWidth={1.4} />
      </g>
    );
  }

  if (v === 2) {
    // Bold classic branched snowflake on scalloped hexagon halo (reference charm #3)
    const hexPts = angles
      .map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        return `${(cx + Math.cos(rad) * 37).toFixed(1)},${(cy + Math.sin(rad) * 37).toFixed(1)}`;
      })
      .join(' ');
    return (
      <g>
        <polygon points={hexPts} fill={fill} stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
        {angles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
            <line x1={50} y1={70} x2={50} y2={38} stroke={isLineArt ? stroke : accent} strokeWidth={4.5} strokeLinecap="round" />
            <path d="M 42 48 L 50 54 L 58 48" fill="none" stroke={isLineArt ? stroke : accent} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
            {isLineArt ? (
              <line x1={50} y1={70} x2={50} y2={38} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
            ) : null}
          </g>
        ))}
        <circle cx={cx} cy={cy} r={6} fill={accent} stroke={stroke} strokeWidth={1.4} />
      </g>
    );
  }

  if (v === 3) {
    // Looped filigree scroll snowflake (reference charm #4)
    return (
      <g>
        {angles.map((deg) => (
          <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
            <path
              d="M 50 70 L 50 32"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <ellipse cx={50} cy={43} rx={7} ry={11} fill={fill} stroke={stroke} strokeWidth={1.5} />
            <circle cx={50} cy={43} r={3} fill={accent} stroke={stroke} strokeWidth={1.1} />
            <circle cx={65} cy={55} r={5} fill={accent} stroke={stroke} strokeWidth={1.3} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={10} fill={fill} stroke={stroke} strokeWidth={1.6} />
        <circle cx={cx} cy={cy} r={4.5} fill={accent} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }

  // Jeweled kite-and-dot star (reference charm #5)
  return (
    <g>
      {angles.map((deg) => (
        <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
          <line x1={50} y1={70} x2={50} y2={42} stroke={stroke} strokeWidth={2} />
          <polygon
            points="50,30 57,42 50,52 43,42"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <line
            x1={50}
            y1={70}
            x2={64}
            y2={45}
            stroke={stroke}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <circle cx={65} cy={43} r={4} fill={accent} stroke={stroke} strokeWidth={1.3} />
        </g>
      ))}
      <polygon
        points="50,59 61,70 50,81 39,70"
        fill={accent}
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </g>
  );
}

function SkyCharmMotif({
  variant,
  fill,
  accent,
  stroke,
}: {
  variant: number;
  fill: string;
  accent: string;
  stroke: string;
}) {
  const v = variant % 5;
  if (v === 0) {
    // Plump layered raindrop
    return (
      <g>
        <path
          d="M 50 32 C 50 32 78 62 78 82 C 78 97 66 108 50 108 C 34 108 22 97 22 82 C 22 62 50 32 50 32 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M 50 48 C 50 48 66 68 66 81 C 66 90 59 97 50 97 C 41 97 34 90 34 81 C 34 68 50 48 50 48 Z"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.3}
        />
      </g>
    );
  }
  if (v === 1) {
    // Cheerful sun medallion
    return (
      <g>
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <polygon
            key={deg}
            points="50,31 55,44 45,44"
            transform={`rotate(${deg} 50 70)`}
            fill={accent}
            stroke={stroke}
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
        ))}
        <circle cx={50} cy={70} r={22} fill={fill} stroke={stroke} strokeWidth={1.8} />
        <circle cx={43} cy={67} r={2.2} fill={stroke} />
        <circle cx={57} cy={67} r={2.2} fill={stroke} />
        <path d="M 44 75 Q 50 81 56 75" fill="none" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" />
      </g>
    );
  }
  if (v === 2) {
    // Mini fluffy cloud with heart
    return (
      <g>
        <path
          d="M 24 88 C 14 88 10 76 16 68 C 14 56 26 48 36 52 C 42 42 58 42 64 52 C 74 48 86 56 84 68 C 90 76 86 88 76 88 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M 50 79 C 42 73 39 67 43 63 C 46 60 49 62 50 65 C 51 62 54 60 57 63 C 61 67 58 73 50 79 Z"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.3}
        />
      </g>
    );
  }
  if (v === 3) {
    // Crescent moon & tiny star
    return (
      <g>
        <path
          d="M 64 40 C 44 40 28 54 28 72 C 28 90 44 104 64 104 C 70 104 75 102 79 99 C 62 98 50 86 50 72 C 50 58 62 46 79 45 C 75 42 70 40 64 40 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <polygon
          points="70,60 73,68 81,70 73,72 70,80 67,72 59,70 67,68"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  // Mini rainbow arch
  return (
    <g>
      <path d="M 18 86 A 32 32 0 0 1 82 86" fill="none" stroke={fill} strokeWidth={10} strokeLinecap="round" />
      <path d="M 27 86 A 23 23 0 0 1 73 86" fill="none" stroke={accent} strokeWidth={8} strokeLinecap="round" />
      <path d="M 13 86 A 37 37 0 0 1 87 86" fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
      <circle cx={22} cy={88} r={9} fill="#FFFFFF" stroke={stroke} strokeWidth={1.5} />
      <circle cx={32} cy={90} r={7} fill="#FFFFFF" stroke={stroke} strokeWidth={1.5} />
      <circle cx={78} cy={88} r={9} fill="#FFFFFF" stroke={stroke} strokeWidth={1.5} />
      <circle cx={68} cy={90} r={7} fill="#FFFFFF" stroke={stroke} strokeWidth={1.5} />
    </g>
  );
}

function ForestCharmMotif({
  variant,
  fill,
  accent,
  stroke,
}: {
  variant: number;
  fill: string;
  accent: string;
  stroke: string;
}) {
  const v = variant % 5;
  if (v === 0) {
    // Woodland Acorn
    return (
      <g>
        <path
          d="M 26 60 C 26 88 38 104 50 107 C 62 104 74 88 74 60 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M 20 62 C 20 44 34 38 50 38 C 66 38 80 44 80 62 Z"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <line x1={50} y1={38} x2={50} y2={30} stroke={stroke} strokeWidth={3} strokeLinecap="round" />
        <line x1={34} y1={44} x2={44} y2={62} stroke={stroke} strokeWidth={1.2} />
        <line x1={50} y1={39} x2={60} y2={62} stroke={stroke} strokeWidth={1.2} />
        <line x1={66} y1={44} x2={56} y2={62} stroke={stroke} strokeWidth={1.2} />
        <line x1={44} y1={40} x2={34} y2={62} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  if (v === 1) {
    // Oak Leaf
    return (
      <g>
        <path
          d="M 50 32 C 58 32 62 40 58 46 C 68 44 76 52 70 62 C 80 64 80 78 68 82 C 74 92 62 100 50 96 C 38 100 26 92 32 82 C 20 78 20 64 30 62 C 24 52 32 44 42 46 C 38 40 42 32 50 32 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <line x1={50} y1={42} x2={50} y2={108} stroke={stroke} strokeWidth={1.8} strokeLinecap="round" />
        <path d="M 50 58 L 62 52 M 50 72 L 65 68 M 50 58 L 38 52 M 50 72 L 35 68" stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      </g>
    );
  }
  if (v === 2) {
    // Spotted Toadstool Mushroom
    return (
      <g>
        <path
          d="M 38 72 L 62 72 L 66 102 C 66 106 34 106 34 102 Z"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M 16 74 C 16 48 32 34 50 34 C 68 34 84 48 84 74 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <circle cx={36} cy={56} r={5.5} fill="#FFFFFF" stroke={stroke} strokeWidth={1.2} />
        <circle cx={56} cy={48} r={6} fill="#FFFFFF" stroke={stroke} strokeWidth={1.2} />
        <circle cx={68} cy={62} r={4.5} fill="#FFFFFF" stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  if (v === 3) {
    // Layered Pine Cone
    return (
      <g>
        <path
          d="M 50 32 C 68 42 78 60 76 80 C 74 96 62 106 50 108 C 38 106 26 96 24 80 C 22 60 32 42 50 32 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {[50, 64, 78, 92].map((sy, idx) => (
          <path
            key={sy}
            d={
              idx % 2 === 0
                ? `M 32 ${sy} Q 41 ${sy + 10} 50 ${sy} Q 59 ${sy + 10} 68 ${sy}`
                : `M 28 ${sy} Q 39 ${sy + 10} 50 ${sy} Q 61 ${sy + 10} 72 ${sy}`
            }
            fill="none"
            stroke={stroke}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }
  // Maple Leaf
  return (
    <g>
      <polygon
        points="50,32 57,52 76,46 68,64 84,72 64,80 68,94 50,88 32,94 36,80 16,72 32,64 24,46 43,52"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <line x1={50} y1={46} x2={50} y2={108} stroke={stroke} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M 50 70 L 66 64 M 50 70 L 34 64" stroke={stroke} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  );
}

function CosmicCharmMotif({
  variant,
  fill,
  accent,
  stroke,
}: {
  variant: number;
  fill: string;
  accent: string;
  stroke: string;
}) {
  const v = variant % 5;
  if (v === 0) {
    // Ringed Saturn Planet
    return (
      <g>
        <circle cx={50} cy={70} r={22} fill={fill} stroke={stroke} strokeWidth={1.8} />
        <ellipse
          cx={50}
          cy={70}
          rx={38}
          ry={11}
          transform="rotate(-22 50 70)"
          fill="none"
          stroke={accent}
          strokeWidth={6}
        />
        <ellipse
          cx={50}
          cy={70}
          rx={38}
          ry={11}
          transform="rotate(-22 50 70)"
          fill="none"
          stroke={stroke}
          strokeWidth={1.6}
        />
      </g>
    );
  }
  if (v === 1) {
    // Faceted 5-point Star
    return (
      <g>
        <polygon
          points="50,32 60,57 86,59 66,76 72,102 50,88 28,102 34,76 14,59 40,57"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <polygon
          points="50,48 56,63 72,64 60,74 63,89 50,81 37,89 40,74 28,64 44,63"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (v === 2) {
    // Cratered Crescent Moon
    return (
      <g>
        <path
          d="M 62 36 C 40 36 24 52 24 72 C 24 92 40 106 62 106 C 69 106 75 104 80 100 C 62 98 50 86 50 71 C 50 56 62 44 80 42 C 75 38 69 36 62 36 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <circle cx={40} cy={60} r={4.5} fill={accent} stroke={stroke} strokeWidth={1.2} />
        <circle cx={38} cy={82} r={6} fill={accent} stroke={stroke} strokeWidth={1.2} />
        <circle cx={52} cy={94} r={3.5} fill={accent} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  if (v === 3) {
    // Striped Planet
    return (
      <g>
        <circle cx={50} cy={70} r={29} fill={fill} stroke={stroke} strokeWidth={1.8} />
        <path d="M 24 58 Q 50 64 76 58" fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" />
        <path d="M 22 74 Q 50 80 78 74" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" />
        <circle cx={50} cy={70} r={29} fill="none" stroke={stroke} strokeWidth={1.8} />
        <circle cx={64} cy={62} r={5} fill={accent} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  // 8-point Cosmic Starburst
  return (
    <g>
      <polygon
        points="50,31 58,53 80,44 68,64 88,70 68,76 80,96 58,87 50,109 42,87 20,96 32,76 12,70 32,64 20,44 42,53"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <circle cx={50} cy={70} r={12} fill={accent} stroke={stroke} strokeWidth={1.5} />
    </g>
  );
}

export function CharmPiece({
  charmSetId,
  variantIndex,
  palette,
  showCutLines,
  showPunchHoles,
  letter,
  hasBottomHole = false,
}: {
  charmSetId: CharmSetId;
  variantIndex: number;
  palette: MobileVectorPalette;
  showCutLines: boolean;
  showPunchHoles: boolean;
  letter?: string;
  hasBottomHole?: boolean;
}) {
  const cutPath = buildCharmCutPath(charmSetId, hasBottomHole);
  const v = variantIndex % 5;
  const fill = palette.charmFills[v];
  const accent = palette.charmAccents[v];
  const stroke = palette.inkStroke;

  return (
    <g>
      {/* Crisp white cuttable backing */}
      <path d={cutPath} fill="#FFFFFF" stroke="none" />

      {/* Outer Dashed Cut Contour */}
      {showCutLines ? (
        <path
          d={cutPath}
          fill="none"
          stroke={palette.cutLineStroke}
          strokeWidth={1.5}
          strokeDasharray="4.5 3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Charm Vector Motif */}
      {charmSetId === 'snowflakes' ? (
        <SnowflakeCharmMotif
          variant={v}
          fill={fill}
          accent={accent}
          stroke={stroke}
          isLineArt={palette.isColoringLineArt}
        />
      ) : null}
      {charmSetId === 'sky-raindrops' ? (
        <SkyCharmMotif variant={v} fill={fill} accent={accent} stroke={stroke} />
      ) : null}
      {charmSetId === 'forest-acorns' ? (
        <ForestCharmMotif variant={v} fill={fill} accent={accent} stroke={stroke} />
      ) : null}
      {charmSetId === 'cosmic-stars' ? (
        <CosmicCharmMotif variant={v} fill={fill} accent={accent} stroke={stroke} />
      ) : null}

      {/* Optional Personalized Letter Medallion Overlay */}
      {letter ? (
        <g>
          <circle
            cx={50}
            cy={70}
            r={21}
            fill={palette.medallionFill}
            stroke={palette.medallionStroke}
            strokeWidth={2}
          />
          <circle
            cx={50}
            cy={70}
            r={17.5}
            fill="none"
            stroke={palette.medallionStroke}
            strokeWidth={0.7}
          />
          <text
            x={50}
            y={71.5}
            fill={palette.medallionText}
            fontFamily={palette.titleFont}
            fontSize={22}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {letter}
          </text>
        </g>
      ) : null}

      {/* Punch Holes */}
      {showPunchHoles ? (
        <g>
          <circle
            cx={50}
            cy={14}
            r={4.8}
            fill={palette.holeFill}
            stroke={palette.holeStroke}
            strokeWidth={1.6}
          />
          {hasBottomHole ? (
            <circle
              cx={50}
              cy={126}
              r={4.8}
              fill={palette.holeFill}
              stroke={palette.holeStroke}
              strokeWidth={1.6}
            />
          ) : null}
        </g>
      ) : null}
    </g>
  );
}

/**
 * Compact double-hole paper bead / spacer connector for Page 2 extension sheets (64 × 84 local space).
 */
export function SpacerBeadPiece({
  variantIndex,
  palette,
  showCutLines,
  showPunchHoles,
}: {
  variantIndex: number;
  palette: MobileVectorPalette;
  showCutLines: boolean;
  showPunchHoles: boolean;
}) {
  const cutPath =
    'M 23 14 A 9 9 0 0 1 41 14 C 45 20 56 28 56 42 C 56 56 45 64 41 70 A 9 9 0 0 1 23 70 C 19 64 8 56 8 42 C 8 28 19 20 23 14 Z';
  const v = variantIndex % 5;
  const fill = palette.charmFills[v];
  const accent = palette.charmAccents[v];
  const stroke = palette.inkStroke;

  return (
    <g>
      <path d={cutPath} fill="#FFFFFF" stroke="none" />
      {showCutLines ? (
        <path
          d={cutPath}
          fill="none"
          stroke={palette.cutLineStroke}
          strokeWidth={1.4}
          strokeDasharray="4 3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      <circle cx={32} cy={42} r={18} fill={fill} stroke={stroke} strokeWidth={1.7} />
      {v % 2 === 0 ? (
        <polygon
          points="32,29 35,38 44,39 37,44 39,53 32,48 25,53 27,44 20,39 29,38"
          fill={accent}
          stroke={stroke}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ) : (
        <circle cx={32} cy={42} r={8.5} fill={accent} stroke={stroke} strokeWidth={1.3} />
      )}

      {showPunchHoles ? (
        <g>
          <circle cx={32} cy={12} r={4} fill={palette.holeFill} stroke={palette.holeStroke} strokeWidth={1.5} />
          <circle cx={32} cy={72} r={4} fill={palette.holeFill} stroke={palette.holeStroke} strokeWidth={1.5} />
        </g>
      ) : null}
    </g>
  );
}
