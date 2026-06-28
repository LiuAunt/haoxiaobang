import { ModuleReadyStatus } from './business-status';

export type ModuleSummary = {
  module: string;
  status: ModuleReadyStatus;
};
