import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ExerciseLogger } from '@/components/exercise-logger'
import { getWorkoutLogs, saveWorkoutLog } from '@/lib/gym-store'
import type { LoggedSet } from '@/lib/gym-types'
import {
  createSyntheticExercise,
  createSyntheticWorkoutLog,
} from './fixtures/workouts'

describe('ExerciseLogger smoke', () => {
  it('appends a numbered set and reports the complete sets through its callback', async () => {
    const user = userEvent.setup()
    const onUpdateSets = vi.fn<(sets: LoggedSet[]) => void>()
    const loggedSets: LoggedSet[] = [
      { setNumber: 1, weight: 20, weightUnit: 'lbs', reps: 8, rir: 0 },
    ]

    render(
      <ExerciseLogger
        exercise={createSyntheticExercise()}
        exerciseNumber={1}
        loggedSets={loggedSets}
        onUpdateSets={onUpdateSets}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Agregar serie' }))

    expect(onUpdateSets.mock.calls).toStrictEqual([
      [
        [
          { setNumber: 1, weight: 20, weightUnit: 'lbs', reps: 8, rir: 0 },
          {
            setNumber: 2,
            weight: 20,
            weightUnit: 'lbs',
            reps: 8,
            rir: 0,
            duration: undefined,
          },
        ],
      ],
    ])
  })
})

describe('Gym Store smoke', () => {
  it('round-trips a synthetic log without changing IDs, optional fields, units or zeros', async () => {
    const log = createSyntheticWorkoutLog()
    const expectedLog = structuredClone(log)

    await saveWorkoutLog(log)
    const storedLogs = await getWorkoutLogs()

    expect(storedLogs).toStrictEqual([expectedLog])
  })
})
