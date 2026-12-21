import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { WorkoutSession } from '@/components/workout-session'
import * as gymStore from '@/lib/gym-store'
import {
  createSyntheticWorkoutDay,
  createSyntheticWorkoutLog,
} from '../fixtures/workouts'

function controlledPromise() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

async function settle(action: () => void) {
  await act(async () => {
    action()
    await Promise.resolve()
  })
}

function saveButton(): HTMLButtonElement {
  const button = screen.getByRole('button', { name: 'Guardar' })
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error('Save control must be a button')
  }
  return button
}

function renderSession(onSaved: () => void = vi.fn()) {
  const initialLog = createSyntheticWorkoutLog()
  const expectedLog = structuredClone(initialLog)
  const onClose = vi.fn<() => void>()
  render(
    <WorkoutSession
      day={createSyntheticWorkoutDay()}
      initialLog={initialLog}
      onClose={onClose}
      onSaved={onSaved}
    />,
  )
  return { expectedLog, onClose }
}

describe('WorkoutSession manual save in flight', () => {
  it('SAVE-01 blocks pending saves, notifies only after success and releases for another save', async () => {
    const firstWrite = controlledPromise()
    const secondWrite = controlledPromise()
    const save = vi.spyOn(gymStore, 'saveWorkoutLog')
      .mockReturnValueOnce(firstWrite.promise)
      .mockReturnValueOnce(secondWrite.promise)
      .mockResolvedValue(undefined)
    const onSaved = vi.fn<() => void>()
    const { expectedLog, onClose } = renderSession(onSaved)

    fireEvent.click(saveButton())
    expect.soft(save).toHaveBeenCalledTimes(1)
    expect.soft(saveButton().disabled).toBe(true)
    expect.soft(onSaved).not.toHaveBeenCalled()
    fireEvent.click(saveButton())
    expect.soft(save).toHaveBeenCalledTimes(1)

    await settle(firstWrite.resolve)
    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    expect.soft(saveButton().disabled).toBe(false)

    fireEvent.click(saveButton())
    expect.soft(save).toHaveBeenCalledTimes(2)
    expect.soft(saveButton().disabled).toBe(true)
    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    await settle(secondWrite.resolve)

    expect.soft(onSaved).toHaveBeenCalledTimes(2)
    expect.soft(saveButton().disabled).toBe(false)
    expect.soft(onClose).not.toHaveBeenCalled()
    expect(save.mock.calls.map(([log]) => log)).toStrictEqual([expectedLog, expectedLog])
  })

  it('SAVE-02 excludes a synchronous second activation before the first handler returns', async () => {
    const write = controlledPromise()
    let reentered = false
    let clickEvents = 0
    const onSaved = vi.fn<() => void>()
    const save = vi.spyOn(gymStore, 'saveWorkoutLog').mockImplementation(() => {
      if (!reentered) {
        reentered = true
        // Reenter through the DOM while the first save handler is still on the stack.
        saveButton().dispatchEvent(new MouseEvent('click', { bubbles: true }))
      }
      return write.promise
    })
    const day = createSyntheticWorkoutDay()
    render(<WorkoutSession day={day} onClose={vi.fn()} onSaved={onSaved} />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Agregar serie' })[0])
    const button = saveButton()
    button.addEventListener('click', () => { clickEvents += 1 })

    fireEvent.click(button)
    expect.soft(clickEvents).toBe(2)
    expect.soft(save).toHaveBeenCalledTimes(1)
    expect.soft(button.disabled).toBe(true)
    expect.soft(onSaved).not.toHaveBeenCalled()

    await settle(write.resolve)
    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    expect.soft(button.disabled).toBe(false)
    expect(save.mock.calls.map(([log]) => log)).toStrictEqual([{
      id: expect.stringMatching(/\S/),
      date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      dayId: 'synthetic-workout-day',
      dayNumber: 1,
      dayName: 'Rutina sintética',
      exercises: [{
        exerciseId: 'synthetic-exercise-strength',
        exerciseName: 'Ejercicio sintético',
        sets: [{
          setNumber: 1,
          weight: 0,
          weightUnit: 'kg',
          reps: undefined,
          rir: undefined,
          duration: undefined,
        }],
      }],
    }])
  })

  it.each(['QuotaExceededError', 'AbortError'])(
    'SAVE-03 releases after %s without notifying or losing progress, then permits a successful attempt',
    async errorName => {
      const failedWrite = controlledPromise()
      const retryWrite = controlledPromise()
      const save = vi.spyOn(gymStore, 'saveWorkoutLog')
        .mockReturnValueOnce(failedWrite.promise)
        .mockReturnValueOnce(retryWrite.promise)
        .mockResolvedValue(undefined)
      const onSaved = vi.fn<() => void>()
      const { expectedLog, onClose } = renderSession(onSaved)
      const weightInputsBefore = screen.getAllByPlaceholderText('Peso').map(input => {
        if (!(input instanceof HTMLInputElement)) throw new Error('Expected weight input')
        return input.value
      })

      fireEvent.click(saveButton())
      expect.soft(saveButton().disabled).toBe(true)
      expect.soft(onSaved).not.toHaveBeenCalled()
      await settle(() => failedWrite.reject(new DOMException('Synthetic write failure', errorName)))

      expect.soft(onSaved).not.toHaveBeenCalled()
      expect.soft(onClose).not.toHaveBeenCalled()
      expect.soft(saveButton().disabled).toBe(false)
      expect.soft(screen.getAllByPlaceholderText('Peso').map(input => {
        if (!(input instanceof HTMLInputElement)) throw new Error('Expected weight input')
        return input.value
      })).toStrictEqual(weightInputsBefore)

      fireEvent.click(saveButton())
      expect.soft(save).toHaveBeenCalledTimes(2)
      expect.soft(saveButton().disabled).toBe(true)
      await settle(retryWrite.resolve)

      expect.soft(onSaved).toHaveBeenCalledTimes(1)
      expect.soft(saveButton().disabled).toBe(false)
      expect(save.mock.calls.map(([log]) => log)).toStrictEqual([expectedLog, expectedLog])
      // No rejection handler is installed by this test: Vitest must report leaked rejections.
    },
  )

  it('SAVE-04 retries a synchronous onSaved failure without repeating a confirmed write', async () => {
    const write = controlledPromise()
    const save = vi.spyOn(gymStore, 'saveWorkoutLog').mockReturnValueOnce(write.promise)
    const onSaved = vi.fn<() => void>().mockImplementationOnce(() => {
      throw new Error('Synthetic post-save refresh failure')
    })
    const { expectedLog, onClose } = renderSession(onSaved)

    fireEvent.click(saveButton())
    expect.soft(onSaved).not.toHaveBeenCalled()
    await settle(write.resolve)

    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    expect.soft(save).toHaveBeenCalledTimes(1)
    expect.soft(screen.queryByRole('alert')?.textContent).toMatch(/el entrenamiento se guardó/i)
    expect.soft(screen.queryByRole('button', { name: 'Guardar' })).toBeNull()
    expect.soft(onClose).not.toHaveBeenCalled()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Reintentar actualización' }))
    })

    expect.soft(onSaved).toHaveBeenCalledTimes(2)
    expect.soft(screen.queryByRole('alert')).toBeNull()
    expect(save.mock.calls.map(([log]) => log)).toStrictEqual([expectedLog])
  })

  it('SAVE-05 separates an asynchronously rejected onSaved from the settled persistence lock', async () => {
    const firstWrite = controlledPromise()
    const nextWrite = controlledPromise()
    const refresh = controlledPromise()
    const save = vi.spyOn(gymStore, 'saveWorkoutLog')
      .mockReturnValueOnce(firstWrite.promise)
      .mockReturnValueOnce(nextWrite.promise)
      .mockResolvedValue(undefined)
    const onSaved = vi.fn<() => void | Promise<void>>()
      .mockReturnValueOnce(refresh.promise)
    const { expectedLog, onClose } = renderSession(onSaved)

    fireEvent.click(saveButton())
    expect.soft(onSaved).not.toHaveBeenCalled()
    await settle(firstWrite.resolve)

    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    expect.soft(saveButton().disabled).toBe(false)
    // The callback is still pending; it must not extend the persistence lock.
    fireEvent.click(saveButton())
    expect.soft(save).toHaveBeenCalledTimes(2)
    expect.soft(saveButton().disabled).toBe(true)

    await settle(() => refresh.reject(new Error('Synthetic asynchronous refresh failure')))
    expect.soft(onSaved).toHaveBeenCalledTimes(1)
    expect.soft(save).toHaveBeenCalledTimes(2)
    // The earlier callback failure must not release the newer pending write.
    expect.soft(saveButton().disabled).toBe(true)
    expect.soft(onClose).not.toHaveBeenCalled()
    await settle(nextWrite.resolve)

    expect.soft(onSaved).toHaveBeenCalledTimes(2)
    expect.soft(saveButton().disabled).toBe(false)
    expect(save.mock.calls.map(([log]) => log)).toStrictEqual([expectedLog, expectedLog])
  })
})
