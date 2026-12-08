import type { DataSnapshot } from './dati.types'
import type { ImportPlan } from './importPlan'

/** STRUCT-PORT-001: the whole archive at once, for export and import (RF-40, RF-41). */
export type DataTransferRepository = {
  snapshot: () => Promise<DataSnapshot>
  /** Applies the plan in one go: on failure nothing changes (RNF-07). */
  apply: (plan: ImportPlan) => Promise<void>
}
