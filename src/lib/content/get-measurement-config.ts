import { promises as fs } from 'node:fs'
import path from 'node:path'
import { cacheLife } from 'next/cache'
import { EMPTY_MEASUREMENT, parseMeasurementConfig, type MeasurementConfig } from './measurement'

/** Read + parse content/measurement.json under `cwd`. Empty config when missing/invalid. */
export async function readMeasurementFile(cwd: string): Promise<MeasurementConfig> {
  try {
    return parseMeasurementConfig(await fs.readFile(path.join(cwd, 'content', 'measurement.json'), 'utf-8'))
  } catch {
    return EMPTY_MEASUREMENT
  }
}

export async function getMeasurementConfig(): Promise<MeasurementConfig> {
  'use cache'
  cacheLife('max')
  return readMeasurementFile(process.cwd())
}
