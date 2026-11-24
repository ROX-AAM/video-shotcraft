// hishab design tokens — lifted from product/customers.html (the product's own CSS).
import React from 'react';

export const HB = {
  name: 'hishab',
  kicker: 'The sales book for small shops',
  tagline: 'Every sale. Every taka.',
  paper: '#F5F6F1',
  surface: '#FFFFFF',
  surface2: '#F9FAF7',
  ink: '#14201B',
  ink2: '#55635C',
  ink3: '#8C978F',
  line: '#E3E7E0',
  green: '#0E9F6E',
  greenD: '#0B7A55',
  greenRGB: '14,159,110',
  amber: '#B86E0B',
  sans: 'Inter, "Helvetica Neue", Arial, sans-serif',
  display: '"Inter Display", Inter, "Helvetica Neue", Arial, sans-serif',
  mono: '"JetBrains Mono", Menlo, monospace',
} as const;

// The app mark: green rounded square with an open white ring (same as the product sidebar).
export const HishabMark: React.FC<{ size?: number; style?: React.CSSProperties; ring?: string; bg?: string }> = ({
  size = 36,
  style,
  ring = '#fff',
  bg = HB.green,
}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" style={{ display: 'block', ...style }}>
    <rect width={36} height={36} rx={10} fill={bg} />
    <path d="M24.4 11.6 A9 9 0 1 0 24.4 24.4" fill="none" stroke={ring} strokeWidth={3.5} strokeLinecap="round" />
  </svg>
);
