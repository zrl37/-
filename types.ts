
export type AspectRatio = '1:1' | '3:4' | '9:16';

export interface CardStyle {
  // Used for defaults
  bgColor: string;
  titleColor: string;
  bodyColor: string;
  aspectRatio: AspectRatio;
  chaosFactor: number;
}

export interface CardContent {
  id: string;
  title: string;
  body: string;
  
  // Style properties (per card)
  bgColor?: string;
  aspectRatio?: AspectRatio;
  chaosFactor?: number;
  
  // Colors (can override defaults)
  titleColor?: string;
  bodyColor?: string;

  // Positioning and sizing
  titleSize?: number;
  bodySize?: number;
  titlePos?: { x: number; y: number };
  bodyPos?: { x: number; y: number };
  titleWidth?: number;
  titleHeight?: number;
  bodyWidth?: number;
  bodyHeight?: number;
  titleRotate?: number;
  
  // Legacy overrides
  localTitleColor?: string;
  localBodyColor?: string;
}
