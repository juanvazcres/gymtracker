import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { WorkoutSession } from '@/components/workout-session'
import { getWorkoutLogs, saveWorkoutLog } from '@/lib/gym-store'
import type { LoggedExercise, WorkoutLog } from '@/lib/gym-types'
import {
  createSyntheticWorkoutDay,
  createSyntheticWorkoutLog,
} from '../fixtures/workouts'

const strengthId = 'synthetic-exercise-strength'
const timedId = 'synthetic-exercise-timed'

function createBOnlyLog(): WorkoutLog {
  const log = createSyntheticWorkoutLog()
  log.exercises = log.exercises.filter(exercise => exercise.exerciseId === timedId)
  log.exercises[0].sets[0] = {
    setNumber: 1,
    weight: 0,
    weightUnit: 'lbs',
    reps: 0,
    rir: 0,
    duration: '40s',
  }
  return log
}

function exerciseCard(name: string) {
  // Cards have no accessible group role; anchor their scope to the visible title.
  const card = screen.getByText(name, { exact: true }).closest('[data-slot="card"]')
  if (!(card instanceof HTMLElement)) {
    throw new Error(`Missing card for exercise: ${name}`)
  }
  return within(card)
}

function visibleResults() {
  return {
    aWeights: exerciseCard('Ejercicio sintético')
      .queryAllByPlaceholderText<HTMLInputElement>('Peso')
      .map(input => input.value),
    bDurations: exerciseCard('Ejercicio sintético por tiempo')
      .queryAllByPlaceholderText<HTMLInputElement>('40s')
      .map(input => input.value),
  }
}

async function persistAndRead(log: WorkoutLog): Promise<WorkoutLog> {
  const expectedLogs = structuredClone([log])
  await saveWorkoutLog(log)
  const storedLogs = await getWorkoutLogs()
  expect(storedLogs).toStrictEqual(expectedLogs)
  return storedLogs[0]
}

function byExerciseId(left: LoggedExercise, right: LoggedExercise): number {
  return (left.exerciseId ?? '').localeCompare(right.exerciseId ?? '')
}

describe('WorkoutSession AUD-01 historical exercise identity', () => {
  it('REG-01 shows B-only historical results under B and leaves A empty', async () => {
    const day = createSyntheticWorkoutDay()
    const initialLog = await persistAndRead(createBOnlyLog())

    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={vi.fn()} />)

    expect(visibleResults()).toStrictEqual({ aWeights: [], bDurations: ['40s'] })
  })

  it('REG-02 edits only the selected field of B when planning order differs from history', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    day.exercises.reverse()
    const log = createSyntheticWorkoutLog()
    const expectedLog = structuredClone(log)
    expectedLog.exercises[1].sets[0].duration = '55s'
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()

    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    const duration = exerciseCard('Ejercicio sintético por tiempo')
      .getAllByPlaceholderText<HTMLInputElement>('40s')[0]
    await user.clear(duration)
    await user.type(duration, '55s')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await getWorkoutLogs()).toStrictEqual([expectedLog])
  })

  it('REG-03 appends a set to B while preserving its identity and all previous sets', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createBOnlyLog()
    const expectedLog = structuredClone(log)
    expectedLog.exercises[0].sets.push({
      setNumber: 2,
      weight: 0,
      weightUnit: 'lbs',
      reps: 0,
      rir: 0,
      duration: '40s',
    })
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()

    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(exerciseCard('Ejercicio sintético por tiempo')
      .getByRole('button', { name: 'Agregar serie' }))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await getWorkoutLogs()).toStrictEqual([expectedLog])
  })

  it('REG-04 adds A with a valid identity and preserves B unchanged', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createBOnlyLog()
    const expectedLog = structuredClone(log)
    expectedLog.exercises.push({
      exerciseId: strengthId,
      exerciseName: 'Ejercicio sintético',
      sets: [{
        setNumber: 1,
        weight: 0,
        weightUnit: 'kg',
        reps: undefined,
        rir: undefined,
        duration: undefined,
      }],
    })
    expectedLog.exercises.sort(byExerciseId)
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()

    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(exerciseCard('Ejercicio sintético')
      .getByRole('button', { name: 'Agregar serie' }))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    const storedLogs = await getWorkoutLogs()
    // Exercise insertion order is not prescribed; series order and every field are strict.
    const orderedLogs = storedLogs.map(storedLog => ({
      ...storedLog,
      exercises: [...storedLog.exercises].sort(byExerciseId),
    }))
    expect(orderedLogs).toStrictEqual([expectedLog])
  })

  it('REG-05 keeps results associated by ID after reordering the planning', async () => {
    const day = createSyntheticWorkoutDay()
    const initialLog = await persistAndRead(createSyntheticWorkoutLog())
    const expectedResults = { aWeights: ['', '22.5', ''], bDurations: ['40s'] }
    const onSaved = vi.fn<() => void>()
    const onClose = vi.fn<() => void>()
    const { rerender } = render(
      <WorkoutSession day={day} initialLog={initialLog} onClose={onClose} onSaved={onSaved} />,
    )
    expect(visibleResults()).toStrictEqual(expectedResults)

    const reorderedDay = structuredClone(day)
    reorderedDay.exercises.reverse()
    rerender(
      <WorkoutSession day={reorderedDay} initialLog={initialLog} onClose={onClose} onSaved={onSaved} />,
    )

    expect(visibleResults()).toStrictEqual(expectedResults)
  })

  it('REG-06 preserves association after saving, reading IndexedDB and remounting', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createBOnlyLog()
    const expectedLogs = structuredClone([log])
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    const { unmount } = render(
      <WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />,
    )

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    unmount()
    const storedLogs = await getWorkoutLogs()
    expect(storedLogs).toStrictEqual(expectedLogs)

    render(<WorkoutSession day={day} initialLog={storedLogs[0]} onClose={vi.fn()} onSaved={vi.fn()} />)

    expect(visibleResults()).toStrictEqual({ aWeights: [], bDurations: ['40s'] })
  })
})
