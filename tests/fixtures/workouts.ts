import type { Exercise, WorkoutDay, WorkoutLog } from '@/lib/gym-types'

export function createSyntheticExercise(): Exercise {
  return {
    id: 'synthetic-exercise-strength',
    name: 'Ejercicio sintético',
    sets: 3,
    reps: '8-10',
  }
}

export function createSyntheticWorkoutDay(): WorkoutDay {
  return {
    id: 'synthetic-workout-day',
    dayNumber: 1,
    name: 'Rutina sintética',
    muscleGroups: 'Grupo sintético',
    warmup: [{ description: 'Calentamiento sintético' }],
    exercises: [
      createSyntheticExercise(),
      {
        id: 'synthetic-exercise-timed',
        name: 'Ejercicio sintético por tiempo',
        sets: 3,
        reps: '40s',
        isTimeBased: true,
      },
    ],
  }
}

export function createSyntheticWorkoutLog(): WorkoutLog {
  return {
    id: 'synthetic-workout-log',
    date: '2026-01-02T12:00:00.000Z',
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
            weight: 0,
            weightUnit: 'kg',
            reps: 0,
            rir: 0,
            duration: undefined,
          },
          {
            setNumber: 2,
            weight: 22.5,
            weightUnit: 'lbs',
            reps: 8,
          },
          { setNumber: 3 },
        ],
      },
      {
        exerciseId: 'synthetic-exercise-timed',
        exerciseName: 'Ejercicio sintético por tiempo',
        sets: [{ setNumber: 1, duration: '40s' }],
      },
    ],
  }
}
