import type {
  CenterpieceId,
  CharmSetId,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver Coloring',
    description: 'Crisp black-and-white line art ready to color & cut',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1E293B]', 'bg-[#94A3B8]'],
  },
  {
    id: 'cozy-winter',
    name: 'Cozy Winter',
    description: 'Warm fox orange, pine mint, berry rose & frost gold',
    isPro: true,
    swatchClasses: ['bg-[#D96B27]', 'bg-[#3D9970]', 'bg-[#D96281]'],
  },
  {
    id: 'soft-pastel',
    name: 'Soft Pastel',
    description: 'Dreamy macaron peach, powder blue & lavender nursery tones',
    isPro: true,
    swatchClasses: ['bg-[#E89B8B]', 'bg-[#7DAAD1]', 'bg-[#A992C7]'],
  },
  {
    id: 'woodland-vintage',
    name: 'Woodland Vintage',
    description: 'Heritage sienna, deep spruce & muted ochre storybook tones',
    isPro: true,
    swatchClasses: ['bg-[#B85A34]', 'bg-[#2E6150]', 'bg-[#C7963B]'],
  },
];

export interface CraftPresetOption {
  id: CenterpieceId;
  label: string;
  centerpieceId: CenterpieceId;
  charmSetId: CharmSetId;
  defaultTitle: string;
}

export const CRAFT_PRESETS: CraftPresetOption[] = [
  {
    id: 'winter-fox',
    label: 'Winter Fox',
    centerpieceId: 'winter-fox',
    charmSetId: 'snowflakes',
    defaultTitle: 'Winter Fox Hanging Mobile',
  },
  {
    id: 'happy-cloud',
    label: 'Happy Cloud',
    centerpieceId: 'happy-cloud',
    charmSetId: 'sky-raindrops',
    defaultTitle: 'Happy Cloud Hanging Mobile',
  },
  {
    id: 'woodland-owl',
    label: 'Woodland Owl',
    centerpieceId: 'woodland-owl',
    charmSetId: 'forest-acorns',
    defaultTitle: 'Woodland Owl Hanging Mobile',
  },
  {
    id: 'space-rocket',
    label: 'Space Rocket',
    centerpieceId: 'space-rocket',
    charmSetId: 'cosmic-stars',
    defaultTitle: 'Space Rocket Hanging Mobile',
  },
];

export const CENTERPIECE_OPTIONS: { id: CenterpieceId; label: string }[] = [
  { id: 'winter-fox', label: 'Winter Fox' },
  { id: 'happy-cloud', label: 'Happy Cloud' },
  { id: 'woodland-owl', label: 'Woodland Owl' },
  { id: 'space-rocket', label: 'Space Rocket' },
];

export const CHARM_SET_OPTIONS: { id: CharmSetId; label: string }[] = [
  { id: 'snowflakes', label: 'Snowflakes' },
  { id: 'sky-raindrops', label: 'Rain & Sky' },
  { id: 'forest-acorns', label: 'Acorns & Leaves' },
  { id: 'cosmic-stars', label: 'Planets & Stars' },
];

export interface MobileVectorPalette {
  isColoringLineArt: boolean;
  pageFill: string;
  inkStroke: string;
  cutLineStroke: string;
  holeStroke: string;
  holeFill: string;
  headingFill: string;
  mutedTextFill: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
  // Core illustration palette tokens (used across all 4 centerpieces & 4 charm sets)
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
  accent: string;
  accentLight: string;
  gold: string;
  goldLight: string;
  sky: string;
  skyLight: string;
  cream: string;
  blush: string;
  darkFeature: string;
  charmFills: [string, string, string, string, string];
  charmAccents: [string, string, string, string, string];
  medallionFill: string;
  medallionStroke: string;
  medallionText: string;
}

export const MOBILE_THEME_PALETTES: Record<ThemeId, MobileVectorPalette> = {
  'ink-saver': {
    isColoringLineArt: true,
    pageFill: '#FFFFFF',
    inkStroke: '#1E293B',
    cutLineStroke: '#64748B',
    holeStroke: '#1E293B',
    holeFill: '#FFFFFF',
    headingFill: '#0F172A',
    mutedTextFill: '#64748B',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    primary: '#FFFFFF',
    primaryDark: '#E2E8F0',
    primaryLight: '#FFFFFF',
    secondary: '#FFFFFF',
    secondaryLight: '#F8FAFC',
    accent: '#FFFFFF',
    accentLight: '#F8FAFC',
    gold: '#FFFFFF',
    goldLight: '#F8FAFC',
    sky: '#FFFFFF',
    skyLight: '#F8FAFC',
    cream: '#FFFFFF',
    blush: '#F1F5F9',
    darkFeature: '#1E293B',
    charmFills: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'],
    charmAccents: ['#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC'],
    medallionFill: '#FFFFFF',
    medallionStroke: '#1E293B',
    medallionText: '#0F172A',
  },
  'cozy-winter': {
    isColoringLineArt: false,
    pageFill: '#FFFFFF',
    inkStroke: '#4A2B1D',
    cutLineStroke: '#4F7770',
    holeStroke: '#2D4742',
    holeFill: '#FFFFFF',
    headingFill: '#2A3B36',
    mutedTextFill: '#64748B',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    primary: '#DF732D',
    primaryDark: '#B8541A',
    primaryLight: '#F4A362',
    secondary: '#45A37B',
    secondaryLight: '#7CC8A6',
    accent: '#DF6D8B',
    accentLight: '#F5A6BC',
    gold: '#E5A93C',
    goldLight: '#F8D482',
    sky: '#5C9ED4',
    skyLight: '#B6D9F4',
    cream: '#FDF6EC',
    blush: '#F29CA8',
    darkFeature: '#3E2318',
    charmFills: ['#F298AD', '#E9B146', '#67B893', '#F3B4A4', '#5DA88C'],
    charmAccents: ['#FDE4EA', '#FCE3A4', '#FFFFFF', '#FCEEE8', '#F2C15A'],
    medallionFill: '#FFFFFF',
    medallionStroke: '#3D6B5F',
    medallionText: '#2A3B36',
  },
  'soft-pastel': {
    isColoringLineArt: false,
    pageFill: '#FFFFFF',
    inkStroke: '#52495E',
    cutLineStroke: '#8A849E',
    holeStroke: '#52495E',
    holeFill: '#FFFFFF',
    headingFill: '#453D52',
    mutedTextFill: '#7D758C',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    primary: '#EC9E8E',
    primaryDark: '#D47F6F',
    primaryLight: '#F9C6BA',
    secondary: '#84BE9E',
    secondaryLight: '#BCE0CB',
    accent: '#B399D1',
    accentLight: '#DCD0EE',
    gold: '#ECC973',
    goldLight: '#F9E6B3',
    sky: '#86B3DB',
    skyLight: '#CBE2F5',
    cream: '#FFF9F4',
    blush: '#F5B5C2',
    darkFeature: '#4A4057',
    charmFills: ['#F3B1BF', '#ECC973', '#8CC4A8', '#B89FD4', '#89B8DF'],
    charmAccents: ['#FCE8ED', '#FCF0CA', '#E9F7EF', '#EFE6F9', '#E6F2FC'],
    medallionFill: '#FFFFFF',
    medallionStroke: '#7B6F8E',
    medallionText: '#453D52',
  },
  'woodland-vintage': {
    isColoringLineArt: false,
    pageFill: '#FFFDF8',
    inkStroke: '#3A2B22',
    cutLineStroke: '#586E62',
    holeStroke: '#3A2B22',
    holeFill: '#FFFDF8',
    headingFill: '#2E3D35',
    mutedTextFill: '#73655A',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
    primary: '#BD5E36',
    primaryDark: '#924322',
    primaryLight: '#D98964',
    secondary: '#336856',
    secondaryLight: '#6B9988',
    accent: '#AB5062',
    accentLight: '#D48A97',
    gold: '#CA993F',
    goldLight: '#E8CB8B',
    sky: '#567B91',
    skyLight: '#A8C1CF',
    cream: '#F5ECDD',
    blush: '#DC9A8F',
    darkFeature: '#32231B',
    charmFills: ['#C97882', '#CA993F', '#4A7F6A', '#CF8B6E', '#5D859B'],
    charmAccents: ['#F6E6E8', '#F2DFB4', '#F5ECDD', '#F5E5DB', '#DFC178'],
    medallionFill: '#FFFDF8',
    medallionStroke: '#336856',
    medallionText: '#2E3D35',
  },
};
