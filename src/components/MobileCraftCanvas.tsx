import React from 'react';
import type {
  CenterpieceId,
  CharmCount,
  CharmSetId,
  HostTier,
  PaperConfig,
  ThemeId,
} from '../types/print';
import {
  CenterpiecePiece,
  CharmPiece,
  SpacerBeadPiece,
} from './MobileArtwork';
import { MOBILE_THEME_PALETTES, THEME_OPTIONS } from './mobileThemes';

export interface MobileCraftCanvasProps {
  centerpieceId: CenterpieceId;
  charmSetId: CharmSetId;
  charmCount: CharmCount;
  charmText: string;
  sheetTitle: string;
  showCutLines: boolean;
  showPunchHoles: boolean;
  includeExtensionPage: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

/**
 * Extract uppercase printable characters for optional charm letter medallions.
 * Spaces are stripped so names like "WINTER FUN" map cleanly onto individual charms.
 */
export function extractCharmLetters(rawText: string, maxLetters: number): string[] {
  const compact = rawText.replace(/\s+/g, '').toUpperCase();
  return Array.from(compact).slice(0, maxLetters);
}

/**
 * Minimal pure-SVG 3-step visual assembly guide placed cleanly at the bottom of Page 2.
 */
function VectorAssemblyDiagram({
  x,
  y,
  width,
  stroke,
  accent,
  muted,
  bodyFont,
}: {
  x: number;
  y: number;
  width: number;
  stroke: string;
  accent: string;
  muted: string;
  bodyFont: string;
}) {
  const colW = width / 3;
  const c1 = x + colW * 0.5;
  const c2 = x + colW * 1.5;
  const c3 = x + colW * 2.5;
  const iconY = y + 48;

  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={x + width}
        y2={y}
        stroke={muted}
        strokeWidth={0.6}
        strokeDasharray="3 3"
      />
      <text
        x={x + width / 2}
        y={y + 18}
        fill={stroke}
        fontFamily={bodyFont}
        fontSize={9.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        QUICK STRINGING GUIDE
      </text>

      {/* Step 1: Cut along dashed contour */}
      <g>
        <path
          d={`M ${c1 - 14} ${iconY - 12} A 14 14 0 1 1 ${c1 - 14.1} ${iconY - 11.9} Z`}
          fill="none"
          stroke={muted}
          strokeWidth={1.3}
          strokeDasharray="3.5 2.5"
        />
        <line
          x1={c1 - 24}
          y1={iconY + 12}
          x2={c1 + 2}
          y2={iconY - 6}
          stroke={stroke}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <line
          x1={c1 - 24}
          y1={iconY - 4}
          x2={c1 + 2}
          y2={iconY + 10}
          stroke={stroke}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <circle cx={c1 - 27} cy={iconY + 14} r={4} fill="none" stroke={stroke} strokeWidth={1.4} />
        <circle cx={c1 - 27} cy={iconY - 6} r={4} fill="none" stroke={stroke} strokeWidth={1.4} />
        <text
          x={c1}
          y={y + 84}
          fill={stroke}
          fontFamily={bodyFont}
          fontSize={8.5}
          fontWeight={700}
          textAnchor="middle"
        >
          1. Cut Out Pieces
        </text>
        <text
          x={c1}
          y={y + 96}
          fill={muted}
          fontFamily={bodyFont}
          fontSize={7.5}
          textAnchor="middle"
        >
          Trim around dashed lines
        </text>
      </g>

      {/* Arrow 1 -> 2 */}
      <path
        d={`M ${x + colW - 10} ${iconY} L ${x + colW + 10} ${iconY} M ${x + colW + 5} ${iconY - 4} L ${x + colW + 10} ${iconY} L ${x + colW + 5} ${iconY + 4}`}
        fill="none"
        stroke={muted}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Step 2: Punch hole circles */}
      <g>
        <rect
          x={c2 - 22}
          y={iconY - 14}
          width={44}
          height={28}
          rx={10}
          fill="#FFFFFF"
          stroke={stroke}
          strokeWidth={1.4}
        />
        <circle cx={c2 - 10} cy={iconY} r={4.5} fill="#FFFFFF" stroke={accent} strokeWidth={1.7} />
        <circle cx={c2} cy={iconY} r={4.5} fill="#FFFFFF" stroke={accent} strokeWidth={1.7} />
        <circle cx={c2 + 10} cy={iconY} r={4.5} fill="#FFFFFF" stroke={accent} strokeWidth={1.7} />
        <text
          x={c2}
          y={y + 84}
          fill={stroke}
          fontFamily={bodyFont}
          fontSize={8.5}
          fontWeight={700}
          textAnchor="middle"
        >
          2. Punch Hole Circles
        </text>
        <text
          x={c2}
          y={y + 96}
          fill={muted}
          fontFamily={bodyFont}
          fontSize={7.5}
          textAnchor="middle"
        >
          Use a 1/8–1/4 in hole punch
        </text>
      </g>

      {/* Arrow 2 -> 3 */}
      <path
        d={`M ${x + colW * 2 - 10} ${iconY} L ${x + colW * 2 + 10} ${iconY} M ${x + colW * 2 + 5} ${iconY - 4} L ${x + colW * 2 + 10} ${iconY} L ${x + colW * 2 + 5} ${iconY + 4}`}
        fill="none"
        stroke={muted}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Step 3: Tie yarn & connect tiers */}
      <g>
        <line x1={c3} y1={iconY - 22} x2={c3} y2={iconY - 12} stroke={muted} strokeWidth={1.3} />
        <rect
          x={c3 - 18}
          y={iconY - 12}
          width={36}
          height={14}
          rx={6}
          fill={accent}
          stroke={stroke}
          strokeWidth={1.3}
        />
        {[-10, 0, 10].map((dx) => (
          <g key={dx}>
            <line
              x1={c3 + dx}
              y1={iconY + 2}
              x2={c3 + dx}
              y2={iconY + 14}
              stroke={muted}
              strokeWidth={1.2}
            />
            <circle
              cx={c3 + dx}
              cy={iconY + 17}
              r={4.2}
              fill="#FFFFFF"
              stroke={stroke}
              strokeWidth={1.3}
            />
          </g>
        ))}
        <text
          x={c3}
          y={y + 84}
          fill={stroke}
          fontFamily={bodyFont}
          fontSize={8.5}
          fontWeight={700}
          textAnchor="middle"
        >
          3. Tie Yarn &amp; Hang
        </text>
        <text
          x={c3}
          y={y + 96}
          fill={muted}
          fontFamily={bodyFont}
          fontSize={7.5}
          textAnchor="middle"
        >
          Chain beads &amp; charms below
        </text>
      </g>
    </g>
  );
}

export function MobileCraftCanvas({
  centerpieceId,
  charmSetId,
  charmCount,
  charmText,
  sheetTitle,
  showCutLines,
  showPunchHoles,
  includeExtensionPage,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: MobileCraftCanvasProps) {
  const palette = MOBILE_THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const pageCount = includeExtensionPage ? 2 : 1;
  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const footerY = innerY + innerH - 4;

  const trimmedTitle = sheetTitle.trim();
  const displayTitle = trimmedTitle ? clampText(trimmedTitle, 54) : '';
  const letters = extractCharmLetters(charmText, charmCount * pageCount);

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // --- Page 1 Spatial Geometry (all strictly within 36pt safe margin) ---
  const p1TopY = displayTitle ? innerY + 26 : innerY + 6;
  const p1FooterReserve = 22;

  // Bottom charm row geometry (charm local space is 100 × 124)
  const charmGap = charmCount === 5 ? 8 : charmCount === 4 ? 14 : 20;
  const maxCharmW = (innerW - charmGap * (charmCount - 1)) / charmCount;
  const maxAllowedCharmScale = charmCount === 5 ? 0.99 : charmCount === 4 ? 1.08 : 1.15;
  const charmScale = Math.min(maxCharmW / 98, maxAllowedCharmScale);
  const charmRenderedW = 100 * charmScale;
  const charmRenderedH = 122 * charmScale;
  const totalCharmRowW =
    charmCount * charmRenderedW + (charmCount - 1) * charmGap;
  const charmRowStartX = centerX - totalCharmRowW / 2;
  const charmRowY = innerY + innerH - p1FooterReserve - charmRenderedH;

  // Centerpiece geometry (centerpiece local space spans x: 24..376, y: 6..372)
  const gapBetweenCenterAndCharms = 22;
  const centerpieceAvailH =
    charmRowY - gapBetweenCenterAndCharms - p1TopY;
  const centerpieceScale = Math.min(
    (innerW - 10) / 370,
    centerpieceAvailH / 376,
    1.28
  );
  const centerpieceRenderedH = 376 * centerpieceScale;
  const centerpieceTranslateX = centerX - 200 * centerpieceScale;
  const centerpieceTranslateY =
    p1TopY + Math.max(0, (centerpieceAvailH - centerpieceRenderedH) / 2);

  // --- Page 2 Extension Sheet Geometry ---
  const p2CharmScale = Math.min(maxCharmW / 98, charmCount === 5 ? 0.96 : 1.06);
  const p2CharmW = 100 * p2CharmScale;
  const p2CharmH = 138 * p2CharmScale;
  const p2CharmRowW = charmCount * p2CharmW + (charmCount - 1) * charmGap;
  const p2CharmStartX = centerX - p2CharmRowW / 2;
  const p2CharmRowY = innerY + 76;

  // Page 2 Spacer Beads Row (bead local space 64 × 84)
  const beadScale = Math.min((innerW - 40) / (charmCount * 76), 1.25);
  const beadGap = charmCount === 5 ? 24 : charmCount === 4 ? 32 : 42;
  const beadW = 64 * beadScale;
  const beadH = 84 * beadScale;
  const totalBeadRowW = charmCount * beadW + (charmCount - 1) * beadGap;
  const beadRowStartX = centerX - totalBeadRowW / 2;
  const beadRowY = p2CharmRowY + p2CharmH + 56;

  // Page 2 Bottom End-Caps / Bonus Mini Charms Row (single top hole charms)
  const bonusRowY = beadRowY + beadH + 50;
  const diagramY = innerY + innerH - 126;
  const canFitBonusRow = bonusRowY + p2CharmH * 0.85 < diagramY - 18;
  const bonusScale = Math.min(p2CharmScale * 0.86, (diagramY - 22 - bonusRowY) / 122);
  const bonusW = 100 * bonusScale;
  const bonusTotalW = charmCount * bonusW + (charmCount - 1) * charmGap;
  const bonusStartX = centerX - bonusTotalW / 2;

  const charmIndices = Array.from({ length: charmCount }, (_, idx) => idx);

  return (
    <>
      {/* PAGE 1: Main Character Centerpiece + Matching Dangling Charms */}
      <div
        key={`${paper.id}-page-1`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label={`${displayTitle || 'Cut and String Hanging Mobile'} - Page 1 of ${pageCount}`}
        >
          {/* Full-bleed flat sheet background */}
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

          {/* Optional Minimal Sheet Title */}
          {displayTitle ? (
            <text
              x={centerX}
              y={innerY + 13}
              fill={palette.headingFill}
              fontFamily={palette.titleFont}
              fontSize={12.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {displayTitle}
            </text>
          ) : null}

          {/* Main Character Centerpiece with Top Tab & Dynamic 3–5 Bottom Punch Tabs */}
          <g
            transform={`translate(${centerpieceTranslateX.toFixed(2)} ${centerpieceTranslateY.toFixed(
              2
            )}) scale(${centerpieceScale.toFixed(4)})`}
          >
            <CenterpiecePiece
              centerpieceId={centerpieceId}
              charmCount={charmCount}
              palette={palette}
              showCutLines={showCutLines}
              showPunchHoles={showPunchHoles}
            />
          </g>

          {/* Dangling Charms Row */}
          <g>
            {charmIndices.map((idx) => {
              const cx = charmRowStartX + idx * (charmRenderedW + charmGap);
              const letter = letters[idx];
              return (
                <g
                  key={idx}
                  transform={`translate(${cx.toFixed(2)} ${charmRowY.toFixed(
                    2
                  )}) scale(${charmScale.toFixed(4)})`}
                >
                  <CharmPiece
                    charmSetId={charmSetId}
                    variantIndex={idx}
                    palette={palette}
                    showCutLines={showCutLines}
                    showPunchHoles={showPunchHoles}
                    letter={letter}
                    hasBottomHole={false}
                  />
                </g>
              );
            })}
          </g>

          {/* Footer: Left Subtle Spec (Multi-page only) + Centered Conditional Free Watermark + Right Page Number */}
          {pageCount > 1 ? (
            <text
              x={innerX}
              y={footerY}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={7.5}
              textAnchor="start"
              dominantBaseline="alphabetic"
            >
              Main Mobile Sheet
            </text>
          ) : null}

          {showFreeWatermark ? (
            <text
              x={centerX}
              y={footerY}
              fill="#999999"
              fontFamily={palette.bodyFont}
              fontSize={8}
              fontWeight={400}
              letterSpacing={0.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              PrintReadyTool.com
            </text>
          ) : null}

          {pageCount > 1 ? (
            <text
              x={innerX + innerW}
              y={footerY}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={7.5}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {`Page 1 of ${pageCount}`}
            </text>
          ) : null}
        </svg>
      </div>

      {/* PAGE 2 (Optional): Tier 2 Double-Hole Extension Charms + Spacer Beads + Assembly Guide */}
      {includeExtensionPage ? (
        <div
          key={`${paper.id}-page-2`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label={`${displayTitle || 'Cut and String Hanging Mobile'} - Tier 2 Extension Page 2 of 2`}
          >
            <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

            {/* Clean Page 2 Header */}
            <text
              x={centerX}
              y={innerY + 14}
              fill={palette.headingFill}
              fontFamily={palette.titleFont}
              fontSize={12.5}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {displayTitle
                ? `${clampText(displayTitle, 38)} — Tier 2 Extension`
                : 'Tier 2 Extension Charms & Spacer Beads'}
            </text>
            <text
              x={centerX}
              y={innerY + 30}
              fill={palette.mutedTextFill}
              fontFamily={palette.bodyFont}
              fontSize={8.5}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              Double-hole connectors let you chain extra tiers vertically below Page 1
            </text>

            {/* Section Label 1 */}
            <text
              x={innerX}
              y={p2CharmRowY - 10}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {`TIER 2 DOUBLE-HOLE CHARMS (${charmCount})`}
            </text>

            {/* Row 1: Double-Hole Extension Charms */}
            <g>
              {charmIndices.map((idx) => {
                const cx = p2CharmStartX + idx * (p2CharmW + charmGap);
                const letter = letters[charmCount + idx];
                return (
                  <g
                    key={`p2-charm-${idx}`}
                    transform={`translate(${cx.toFixed(2)} ${p2CharmRowY.toFixed(
                      2
                    )}) scale(${p2CharmScale.toFixed(4)})`}
                  >
                    <CharmPiece
                      charmSetId={charmSetId}
                      variantIndex={(idx + 2) % 5}
                      palette={palette}
                      showCutLines={showCutLines}
                      showPunchHoles={showPunchHoles}
                      letter={letter}
                      hasBottomHole={true}
                    />
                  </g>
                );
              })}
            </g>

            {/* Section Label 2 */}
            <text
              x={innerX}
              y={beadRowY - 12}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={8}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {`DOUBLE-HOLE SPACER BEADS (${charmCount})`}
            </text>

            {/* Row 2: Double-Hole Paper Spacer Beads */}
            <g>
              {charmIndices.map((idx) => {
                const bx = beadRowStartX + idx * (beadW + beadGap);
                return (
                  <g
                    key={`p2-bead-${idx}`}
                    transform={`translate(${bx.toFixed(2)} ${beadRowY.toFixed(
                      2
                    )}) scale(${beadScale.toFixed(4)})`}
                  >
                    <SpacerBeadPiece
                      variantIndex={idx}
                      palette={palette}
                      showCutLines={showCutLines}
                      showPunchHoles={showPunchHoles}
                    />
                  </g>
                );
              })}
            </g>

            {/* Row 3: Bonus Bottom End Charms (fits cleanly with generous breathing room) */}
            {canFitBonusRow ? (
              <g>
                <text
                  x={innerX}
                  y={bonusRowY - 10}
                  fill={palette.mutedTextFill}
                  fontFamily={palette.metaFont}
                  fontSize={8}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {`BONUS END CHARMS (${charmCount})`}
                </text>
                {charmIndices.map((idx) => {
                  const ex = bonusStartX + idx * (bonusW + charmGap);
                  return (
                    <g
                      key={`p2-end-${idx}`}
                      transform={`translate(${ex.toFixed(2)} ${bonusRowY.toFixed(
                        2
                      )}) scale(${bonusScale.toFixed(4)})`}
                    >
                      <CharmPiece
                        charmSetId={charmSetId}
                        variantIndex={(idx + 4) % 5}
                        palette={palette}
                        showCutLines={showCutLines}
                        showPunchHoles={showPunchHoles}
                        hasBottomHole={false}
                      />
                    </g>
                  );
                })}
              </g>
            ) : null}

            {/* Clean Pure-SVG 3-Step Stringing Guide */}
            <VectorAssemblyDiagram
              x={innerX + 12}
              y={diagramY}
              width={innerW - 24}
              stroke={palette.headingFill}
              accent={palette.isColoringLineArt ? palette.inkStroke : palette.secondary}
              muted={palette.mutedTextFill}
              bodyFont={palette.bodyFont}
            />

            {/* Footer */}
            <text
              x={innerX}
              y={footerY}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={7.5}
              textAnchor="start"
              dominantBaseline="alphabetic"
            >
              Tier 2 Extension Sheet
            </text>

            {showFreeWatermark ? (
              <text
                x={centerX}
                y={footerY}
                fill="#999999"
                fontFamily={palette.bodyFont}
                fontSize={8}
                fontWeight={400}
                letterSpacing={0.4}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                PrintReadyTool.com
              </text>
            ) : null}

            <text
              x={innerX + innerW}
              y={footerY}
              fill={palette.mutedTextFill}
              fontFamily={palette.metaFont}
              fontSize={7.5}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              Page 2 of 2
            </text>
          </svg>
        </div>
      ) : null}
    </>
  );
}
