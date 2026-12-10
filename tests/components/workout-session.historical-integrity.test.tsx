import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { WorkoutSession } from '@/components/workout-session'
import * as gymStore from '@/lib/gym-store'
import type { WorkoutDay, WorkoutLog } from '@/lib/gym-types'
import {
  createSyntheticWorkoutDay,
  createSyntheticWorkoutLog,
} from '../fixtures/workouts'

function exerciseCards(name: string) {
  // Cards have no accessible group role; scope controls from their visible title.
  return screen.getAllByText(name, { exact: true }).map(title => {
    const card = title.closest('[data-slot="card"]')
    if (!(card instanceof HTMLElement)) {
      throw new Error(`Missing card for exercise: ${name}`)
    }
    return within(card)
  })
}

async function persistAndRead(log: WorkoutLog): Promise<WorkoutLog> {
  const expectedLogs = structuredClone([log])
  await gymStore.saveWorkoutLog(log)
  const storedLogs = await gymStore.getWorkoutLogs()
  expect(storedLogs).toStrictEqual(expectedLogs)
  return storedLogs[0]
}

function isBlocked(control: HTMLElement): boolean {
  return control.matches(':disabled, [readonly], [aria-disabled="true"]')
    || control.closest('[inert]') !== null
}

async function expectAmbiguityProtection(day: WorkoutDay, log: WorkoutLog) {
  const user = userEvent.setup()
  const expectedLogs = structuredClone([log])
  const initialLog = await persistAndRead(log)
  // This spy calls the real store; returned promises let failed protection finish writing.
  const saveSpy = vi.spyOn(gymStore, 'saveWorkoutLog')
  const onSaved = vi.fn<() => void>()
  render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

  const explanation = screen.queryByRole('alert')
  expect.soft(explanation).not.toBeNull()
  expect.soft(explanation?.textContent ?? '').toMatch(/duplicad/i)
  expect.soft(explanation?.textContent ?? '').toMatch(/editar|modificar/i)
  expect.soft(explanation?.textContent ?? '').toMatch(/guardar/i)

  const inputs = [
    ...screen.queryAllByRole('spinbutton'),
    ...screen.queryAllByRole('textbox'),
  ]
  expect.soft(inputs.filter(input => !isBlocked(input))).toStrictEqual([])
  const cardTitles = [...new Set(day.exercises.map(exercise => exercise.name))]
  const editingButtons = cardTitles.flatMap(name =>
    screen.queryAllByText(name, { exact: true }).flatMap(title => {
      const card = title.closest('[data-slot="card"]')
      return card instanceof HTMLElement ? within(card).queryAllByRole('button') : []
    }),
  )
  expect.soft(editingButtons.filter(button => !isBlocked(button))).toStrictEqual([])

  // Continue after soft failures to demonstrate the actual persisted damage on RED.
  const editableWeight = screen.queryAllByPlaceholderText('Peso').find(input => !isBlocked(input))
  if (editableWeight) {
    await user.clear(editableWeight)
    await user.type(editableWeight, '99')
  }
  const saveButton = screen.queryByRole('button', { name: 'Guardar' })
  expect.soft(saveButton === null || isBlocked(saveButton)).toBe(true)
  if (saveButton) {
    await user.click(saveButton)
  }
  await Promise.all(saveSpy.mock.results.filter(result => result.type === 'return').map(result => result.value))

  expect.soft(saveSpy).not.toHaveBeenCalled()
  expect.soft(onSaved).not.toHaveBeenCalled()
  expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedLogs)
}

describe('WorkoutSession historical integrity', () => {
  it('REG-07 blocks editing and saving duplicate historical identities with different results', async () => {
    const day = createSyntheticWorkoutDay()
    const log = createSyntheticWorkoutLog()
    const duplicate = structuredClone(log.exercises[0])
    duplicate.exerciseName = 'Resultado histórico duplicado'
    duplicate.sets = [{ setNumber: 1, weight: 77, weightUnit: 'lbs', reps: 5, rir: 0 }]
    log.exercises.push(duplicate)

    await expectAmbiguityProtection(day, log)
  })

  it('REG-08 blocks editing and saving when planning contains duplicate exercise IDs', async () => {
    const day = createSyntheticWorkoutDay()
    day.exercises[1].id = day.exercises[0].id

    await expectAmbiguityProtection(day, createSyntheticWorkoutLog())
  })

  it('REG-09 preserves historical names and day number on unchanged save and a targeted edit', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    day.name = 'Rutina sintética renombrada'
    day.dayNumber = 9
    day.exercises[0].name = 'Ejercicio sintético renombrado'
    const log = createSyntheticWorkoutLog()
    const expectedUnchanged = structuredClone([log])
    const expectedEdited = structuredClone([log])
    expectedEdited[0].exercises[0].sets[1].weight = 32.5
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedUnchanged)

    const weight = exerciseCards('Ejercicio sintético renombrado')[0].getAllByPlaceholderText('Peso')[1]
    await user.clear(weight)
    await user.type(weight, '32.5')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(2))

    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedEdited)
  })

  it('REG-10 preserves absent historical exercises with sets and with an empty sets array', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createSyntheticWorkoutLog()
    log.exercises.push(
      {
        exerciseId: 'synthetic-absent-with-results',
        exerciseName: 'Histórico ausente con resultados',
        sets: [{ setNumber: 1, weight: 0, weightUnit: 'lbs', reps: 0, rir: 0, duration: undefined }],
      },
      {
        exerciseId: 'synthetic-absent-empty',
        exerciseName: 'Histórico ausente vacío',
        sets: [],
      },
    )
    const expectedLogs = structuredClone([log])
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('REG-11 removes the last set without deleting other entries or an absent empty history', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    const log = createSyntheticWorkoutLog()
    log.exercises[0].sets = [log.exercises[0].sets[0]]
    log.exercises.push({
      exerciseId: 'synthetic-absent-empty',
      exerciseName: 'Histórico ausente vacío',
      sets: [],
    })
    const expectedLogs = structuredClone([log])
    expectedLogs[0].exercises = expectedLogs[0].exercises.filter(exercise =>
      exercise.exerciseId !== 'synthetic-exercise-strength',
    )
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(exerciseCards('Ejercicio sintético')[0].getByRole('button', { name: '' }))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))

    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedLogs)
  })

  it('REG-12 saves and edits a deleted routine using only the callers minimal historical context', async () => {
    const user = userEvent.setup()
    const log = createSyntheticWorkoutLog()
    // Equivalent to App.handleEditLog when no current workout day matches the log.
    const day: WorkoutDay = {
      id: log.dayId,
      dayNumber: log.dayNumber,
      name: log.dayName,
      muscleGroups: '',
      warmup: [],
      exercises: log.exercises.map(exercise => ({
        id: exercise.exerciseId,
        name: exercise.exerciseName,
        sets: exercise.sets.length,
        reps: '',
      })),
    }
    const expectedUnchanged = structuredClone([log])
    const expectedEdited = structuredClone([log])
    expectedEdited[0].exercises[0].sets[1].weight = 27.5
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedUnchanged)

    const weight = exerciseCards('Ejercicio sintético')[0].getAllByPlaceholderText('Peso')[1]
    await user.clear(weight)
    await user.type(weight, '27.5')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(2))

    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedEdited)
  })

  it('REG-13 edits same-name exercises independently through their distinct identities', async () => {
    const user = userEvent.setup()
    const day = createSyntheticWorkoutDay()
    day.exercises[0].name = 'Ejercicio homónimo'
    day.exercises[1] = { ...day.exercises[1], name: 'Ejercicio homónimo', reps: '8-10', isTimeBased: false }
    const log = createSyntheticWorkoutLog()
    log.exercises[0].exerciseName = 'Ejercicio homónimo'
    log.exercises[1].exerciseName = 'Ejercicio homónimo'
    log.exercises[1].sets = [{ setNumber: 1, weight: 30, weightUnit: 'lbs', reps: 6, rir: 0, duration: undefined }]
    const expectedBEdited = structuredClone([log])
    expectedBEdited[0].exercises[1].sets[0].weight = 35
    const expectedBothEdited = structuredClone(expectedBEdited)
    expectedBothEdited[0].exercises[0].sets[1].weight = 25
    const initialLog = await persistAndRead(log)
    const onSaved = vi.fn<() => void>()
    render(<WorkoutSession day={day} initialLog={initialLog} onClose={vi.fn()} onSaved={onSaved} />)

    const cards = exerciseCards('Ejercicio homónimo')
    expect(cards).toHaveLength(2)
    expect(cards[0].getAllByPlaceholderText<HTMLInputElement>('Peso').map(input => input.value))
      .toStrictEqual(['', '22.5', ''])
    expect(cards[1].getAllByPlaceholderText<HTMLInputElement>('Peso').map(input => input.value))
      .toStrictEqual(['30'])
    const bWeight = cards[1].getByPlaceholderText('Peso')
    await user.clear(bWeight)
    await user.type(bWeight, '35')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedBEdited)

    const aWeight = exerciseCards('Ejercicio homónimo')[0].getAllByPlaceholderText('Peso')[1]
    await user.clear(aWeight)
    await user.type(aWeight, '25')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(2))

    expect(await gymStore.getWorkoutLogs()).toStrictEqual(expectedBothEdited)
  })
})
