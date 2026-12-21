export type FontKey = 'jakarta' | 'fraunces' | 'grotesk' | 'mono';

export type Device = 'desktop' | 'tablet' | 'mobile';

export type BlockType =
  | 'hero'
  | 'features'
  | 'split'
  | 'stats'
  | 'gallery'
  | 'pricing'
  | 'testimonials'
  | 'faq'
  | 'cta'
  | 'contact'
  | 'team'
  | 'logos'
  | 'richText'
  | 'image'
  | 'spacer';

export type BackgroundToken =
  | 'surface'
  | 'soft'
  | 'primary'
  | 'accent'
  | 'dark'
  | 'gradient'
  | 'none';

export type PaddingToken = 'sm' | 'md' | 'lg' | 'xl';
export type WidthToken = 'narrow' | 'contained' | 'wide' | 'full';
export type AlignToken = 'left' | 'center';
export type RadiusToken = 'default' | 'sharp' | 'soft' | 'round' | 'pill';

export interface BlockStyle {
  background: BackgroundToken;
  padding: PaddingToken;
  width: WidthToken;
  align: AlignToken;
  radius: RadiusToken;
  hideOn: Device[];
}

export interface Block {
  id: string;
  type: BlockType;
  name: string;
  props: Record<string, unknown>;
  style: BlockStyle;
}

export interface PageSeo {
  title: string;
  description: string;
}

export interface Page {
  id: string;
  name: string;
  slug: string;
  seo: PageSeo;
  blocks: Block[];
}

export interface ThemeColors {
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
}

export interface Theme {
  presetId: string;
  colors: ThemeColors;
  headingFont: FontKey;
  bodyFont: FontKey;
  radius: number;
}

export interface SiteSettings {
  brandName: string;
  navCtaLabel: string;
  navCtaHref: string;
  footerText: string;
  footerEmail: string;
  footerNote: string;
}

export interface Project {
  schemaVersion: 1;
  id: string;
  name: string;
  description: string;
  sourceTemplate?: string;
  createdAt: number;
  updatedAt: number;
  theme: Theme;
  settings: SiteSettings;
  pages: Page[];
}

export type AuditSeverity = 'error' | 'warning' | 'pass';

export interface AuditIssue {
  id: string;
  severity: AuditSeverity;
  title: string;
  detail: string;
  blockId?: string;
  category: 'SEO' | 'Content' | 'Accessibility' | 'Links' | 'Contrast';
}

export interface AuditResult {
  score: number;
  issues: AuditIssue[];
  errors: number;
  warnings: number;
  passed: number;
  total: number;
}

export interface SharePayload {
  project: Project;
}
