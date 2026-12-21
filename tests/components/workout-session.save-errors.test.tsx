import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { WorkoutSession } from '@/components/workout-session'
import * as gymStore from '@/lib/gym-store'
import { createSyntheticWorkoutDay } from '../fixtures/workouts'

function saveButton() {
  return screen.getByRole('button', { name: 'Guardar' })
}

function refreshButton() {
  return screen.getByRole('button', { name: 'Reintentar actualización' })
}

it('reports a failed write and saves the retained session on manual retry', async () => {
  const save = vi.spyOn(gymStore, 'saveWorkoutLog')
    .mockRejectedValueOnce(new DOMException('Synthetic write error', 'QuotaExceededError'))
  const day = createSyntheticWorkoutDay()
  const onClose = vi.fn()
  const onSaved = vi.fn()
  render(<WorkoutSession day={day} onClose={onClose} onSaved={onSaved} />)

  for (const addSet of screen.getAllByRole('button', { name: 'Agregar serie' })) {
    fireEvent.click(addSet)
  }
  fireEvent.change(screen.getByPlaceholderText('Peso'), { target: { value: '25.5' } })
  fireEvent.click(screen.getByRole('button', { name: 'kg' }))
  fireEvent.change(screen.getByPlaceholderText('Reps'), { target: { value: '9' } })
  fireEvent.change(screen.getByPlaceholderText('RIR'), { target: { value: '0' } })
  fireEvent.change(screen.getByPlaceholderText('40s'), { target: { value: '46s' } })

  await act(async () => { fireEvent.click(saveButton()) })

  expect.soft(screen.queryByRole('alert')?.textContent).toMatch(/no se pudo guardar el entrenamiento/i)
  expect.soft(screen.queryByRole('button', { name: 'Reintentar actualización' })).toBeNull()
  expect(onClose).not.toHaveBeenCalled()
  expect(onSaved).not.toHaveBeenCalled()
  expect(save).toHaveBeenCalledTimes(1)
  expect(await gymStore.getWorkoutLogs()).toStrictEqual([])
  for (const exercise of day.exercises) {
    expect(screen.getByText(exercise.name)).toBeTruthy()
  }
  expect(screen.getByText('2/6 series')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'lbs' })).toBeTruthy()
  expect(screen.getByPlaceholderText('Peso')).toHaveProperty('value', '25.5')
  expect(screen.getByPlaceholderText('Reps')).toHaveProperty('value', '9')
  expect(screen.getByPlaceholderText('RIR')).toHaveProperty('value', '0')
  expect(screen.getByPlaceholderText('40s')).toHaveProperty('value', '46s')

  fireEvent.click(saveButton())
  await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

  expect(save).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('alert')).toBeNull()
  expect(await gymStore.getWorkoutLogs()).toStrictEqual([{
    id: expect.any(String),
    date: expect.any(String),
    dayId: day.id,
    dayNumber: day.dayNumber,
    dayName: day.name,
    exercises: [
      {
        exerciseId: day.exercises[0].id,
        exerciseName: day.exercises[0].name,
        sets: [{ setNumber: 1, weight: 25.5, weightUnit: 'lbs', reps: 9, rir: 0, duration: undefined }],
      },
      {
        exerciseId: day.exercises[1].id,
        exerciseName: day.exercises[1].name,
        sets: [{ setNumber: 1, weight: 0, weightUnit: 'kg', reps: undefined, rir: undefined, duration: '46s' }],
      },
    ],
  }])
})

it('retries only the failed history refresh and excludes repeated clicks while it is pending', async () => {
  const save = vi.spyOn(gymStore, 'saveWorkoutLog')
  const refreshError = new Error('Synthetic history refresh failure')
  let rejectRetry!: (reason: Error) => void
  const pendingRetry = new Promise<void>((_, reject) => { rejectRetry = reject })
  const onSaved = vi.fn<() => Promise<void>>()
    .mockRejectedValueOnce(refreshError)
    .mockReturnValueOnce(pendingRetry)
    .mockResolvedValue(undefined)
  const onClose = vi.fn()
  render(<WorkoutSession day={createSyntheticWorkoutDay()} onClose={onClose} onSaved={onSaved} />)
  fireEvent.click(screen.getAllByRole('button', { name: 'Agregar serie' })[0])

  fireEvent.click(saveButton())
  await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

  const committedLogs = await gymStore.getWorkoutLogs()
  expect(committedLogs).toHaveLength(1)
  expect(save).toHaveBeenCalledTimes(1)
  expect(onClose).not.toHaveBeenCalled()
  expect.soft(screen.queryByRole('alert')?.textContent).toMatch(/el entrenamiento se guardó.*no se pudo actualizar el historial/i)
  expect.soft(screen.queryByRole('button', { name: 'Guardar' })).toBeNull()

  fireEvent.click(refreshButton())
  fireEvent.click(refreshButton())
  expect(onSaved).toHaveBeenCalledTimes(2)
  expect(save).toHaveBeenCalledTimes(1)

  await act(async () => { rejectRetry(refreshError) })
  expect(screen.getByRole('alert').textContent).toMatch(/el entrenamiento se guardó/i)

  await act(async () => { fireEvent.click(refreshButton()) })

  expect(onSaved).toHaveBeenCalledTimes(3)
  expect(save).toHaveBeenCalledTimes(1)
  expect(await gymStore.getWorkoutLogs()).toStrictEqual(committedLogs)
  expect(screen.queryByRole('alert')).toBeNull()
})

it('pauses editing during the write and original history refresh and restores editing if the write fails', async () => {
  let rejectWrite!: (reason: Error) => void
  const pendingWrite = new Promise<void>((_, reject) => { rejectWrite = reject })
  vi.spyOn(gymStore, 'saveWorkoutLog')
    .mockReturnValueOnce(pendingWrite)
    .mockResolvedValueOnce(undefined)

  let rejectRefresh!: (reason: Error) => void
  const pendingRefresh = new Promise<void>((_, reject) => { rejectRefresh = reject })
  const onSaved = vi.fn<() => Promise<void>>().mockReturnValueOnce(pendingRefresh)

  render(<WorkoutSession day={createSyntheticWorkoutDay()} onClose={vi.fn()} onSaved={onSaved} />)
  fireEvent.click(screen.getAllByRole('button', { name: 'Agregar serie' })[0])
  const weight = () => screen.getByPlaceholderText('Peso')
  fireEvent.change(weight(), { target: { value: '27.5' } })

  fireEvent.click(saveButton())
  expect.soft(weight().matches(':disabled')).toBe(true)
  expect(onSaved).not.toHaveBeenCalled()

  await act(async () => { rejectWrite(new Error('Synthetic write failure')) })
  expect(weight().matches(':disabled')).toBe(false)
  expect(weight()).toHaveProperty('value', '27.5')
  fireEvent.change(weight(), { target: { value: '30' } })

  await act(async () => { fireEvent.click(saveButton()) })
  expect(onSaved).toHaveBeenCalledTimes(1)
  expect.soft(weight().matches(':disabled')).toBe(true)
  expect(weight()).toHaveProperty('value', '30')

  await act(async () => { rejectRefresh(new Error('Synthetic history refresh failure')) })
  expect(weight().matches(':disabled')).toBe(true)
  expect(weight()).toHaveProperty('value', '30')
})
