import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkoutSession } from '@/components/workout-session'
import { getWorkoutLogs, saveWorkoutLog } from '@/lib/gym-store'
import {
  createSyntheticWorkoutDay,
  createSyntheticWorkoutLog,
} from '../fixtures/workouts'

const currentDate = '2026-02-03T10:11:12.000Z'

beforeEach(() => {
  // Freeze Date only; user-event and IndexedDB keep their real timers.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(currentDate))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('WorkoutSession characterization', () => {
  it('CHAR-01 creates and persists a new session through the real exercise logger', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const onSaved = vi.fn<() => void>()
    const expectedLogs = [
      {
        id: expect.stringMatching(/\S/),
        date: currentDate,
        dayId: 'synthetic-workout-day',
        dayNumber: 1,
        dayName: 'Rutina sintética',
        exercises: [
          {
            exerciseId: 'synthetic-exercise-strength',
            exerciseName: 'Ejercicio sintético',
            sets: [
              {
                setNumber: 1,
                weight: 12.5,
                weightUnit: 'lbs',
                reps: 8,
                rir: 0,
                duration: undefined,
              },
            ],
          },
        ],
      },
    ]

    expect(await getWorkoutLogs()).toStrictEqual([])
    const { unmount } = render(
      <WorkoutSession day={day} onClose={vi.fn()} onSaved={onSaved} />,
    )

    await user.click(screen.getAllByRole('button', { name: 'Agregar serie' })[0])
    await user.type(screen.getByPlaceholderText('Peso'), '12.5')
    await user.click(screen.getByRole('button', { name: 'kg' }))
    await user.type(screen.getByPlaceholderText('Reps'), '8')
    await user.type(screen.getByPlaceholderText('RIR'), '0')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    unmount()
    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('CHAR-02 persists only B when a new A/B session has no sets for A', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const onSaved = vi.fn<() => void>()
    const expectedLogs = [
      {
        id: expect.stringMatching(/\S/),
        date: currentDate,
        dayId: 'synthetic-workout-day',
        dayNumber: 1,
        dayName: 'Rutina sintética',
        exercises: [
          {
            exerciseId: 'synthetic-exercise-timed',
            exerciseName: 'Ejercicio sintético por tiempo',
            sets: [
              {
                setNumber: 1,
                weight: 0,
                weightUnit: 'kg',
                reps: undefined,
                rir: undefined,
                duration: '55s',
              },
            ],
          },
        ],
      },
    ]

    render(<WorkoutSession day={day} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(screen.getAllByRole('button', { name: 'Agregar serie' })[1])
    await user.clear(screen.getByPlaceholderText('40s'))
    await user.type(screen.getByPlaceholderText('40s'), '55s')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('CHAR-03 saves a complete historical session without changing any stored field', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createSyntheticWorkoutLog()
    const expectedLogs = structuredClone([log])
    const onSaved = vi.fn<() => void>()

    await saveWorkoutLog(log)
    const [initialLog] = await getWorkoutLogs()
    expect(initialLog).toStrictEqual(expectedLogs[0])
    render(
      <WorkoutSession
        day={day}
        initialLog={initialLog}
        onClose={vi.fn()}
        onSaved={onSaved}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('CHAR-04 saves a B-only historical session intact without editing its results', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createSyntheticWorkoutLog()
    log.exercises = [log.exercises[1]]
    const expectedLogs = structuredClone([log])
    const onSaved = vi.fn<() => void>()

    await saveWorkoutLog(log)
    const [initialLog] = await getWorkoutLogs()
    expect(initialLog).toStrictEqual(expectedLogs[0])
    render(
      <WorkoutSession
        day={day}
        initialLog={initialLog}
        onClose={vi.fn()}
        onSaved={onSaved}
      />,
    )

    // Only the unchanged save is characterized here; AUD-01 display/editing is unresolved.
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await getWorkoutLogs()).toStrictEqual(expectedLogs)
  })
})
