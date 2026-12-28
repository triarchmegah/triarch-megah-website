import type { SimMode } from '@/data/rates';

export interface SimulationResult {
  mode: SimMode;
  code: string;
  params: Record<string, string | number | boolean>;
  headline: { label: string; value: string };
  subline: string;
  metrics: { label: string; value: string }[];
  assumptions: string[];
  references: string[];
  disclaimer: string;
  ratesVersion: string;
  summary: { label: string; value: string }[];
  raw: Record<string, number>;
}

export type ParamValue = string | number;
export type ParamMap = Record<string, ParamValue>;
