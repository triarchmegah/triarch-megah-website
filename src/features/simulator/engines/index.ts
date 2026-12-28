import { computeAc, type AcParams } from './ac';
import { computeRab, type RabParams } from './rab';
import { computeHvac, type HvacParams } from './hvac';
import { computeMaintenance, type MaintenanceParams } from './maintenance';
import type { SimMode } from '@/data/rates';
import type { SimulationResult } from '../types';

export type { AcParams } from './ac';
export type { RabParams } from './rab';
export type { HvacParams } from './hvac';
export type { MaintenanceParams } from './maintenance';

export interface SimParams {
  ac: AcParams;
  rab: RabParams;
  hvac: HvacParams;
  maintenance: MaintenanceParams;
}

export { computeAc, computeRab, computeHvac, computeMaintenance };

export function computeSimulation(mode: SimMode, params: SimParams): SimulationResult {
  switch (mode) {
    case 'ac':
      return computeAc(params.ac);
    case 'rab':
      return computeRab(params.rab);
    case 'hvac':
      return computeHvac(params.hvac);
    case 'maintenance':
      return computeMaintenance(params.maintenance);
  }
}
