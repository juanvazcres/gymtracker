import { describe, expect, it } from 'vitest'
import { getWorkoutLogs, saveWorkoutLog } from '@/lib/gym-store'
import { createSyntheticWorkoutLog } from '../fixtures/workouts'

describe('Gym Store characterization', () => {
  it('CHAR-05 preserves IDs, units, duration, zeros and absent or undefined optional fields', async () => {
    const log = createSyntheticWorkoutLog()
    const expectedLogs = structuredClone([log])

    expect(await getWorkoutLogs()).toStrictEqual([])
    await saveWorkoutLog(log)

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('CHAR-06 replaces an existing record with the same ID without duplicating it', async () => {
    const original = createSyntheticWorkoutLog()
    const expectedOriginal = structuredClone(original)
    const updated = structuredClone(original)
    updated.exercises[0].sets[1].weight = 27.5
    const expectedLogs = structuredClone([updated])

    await saveWorkoutLog(original)
    expect(await getWorkoutLogs()).toStrictEqual([expectedOriginal])
    await saveWorkoutLog(updated)

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('CHAR-07 preserves all other records when updating one existing record', async () => {
    const first = createSyntheticWorkoutLog()
    first.id = 'synthetic-log-a'
    const target = createSyntheticWorkoutLog()
    target.id = 'synthetic-log-b'
    target.date = '2026-01-03T12:00:00.000Z'
    const last = createSyntheticWorkoutLog()
    last.id = 'synthetic-log-c'
    last.date = '2026-01-04T12:00:00.000Z'
    last.exercises = [last.exercises[1]]
    const updated = structuredClone(target)
    updated.exercises[0].sets[0].reps = 10
    const expectedOriginals = structuredClone([first, target, last])
    const expectedLogs = structuredClone([first, updated, last])

    await saveWorkoutLog(first)
    await saveWorkoutLog(target)
    await saveWorkoutLog(last)
    expect(await getWorkoutLogs()).toStrictEqual(expectedOriginals)
    await saveWorkoutLog(updated)

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })
})
