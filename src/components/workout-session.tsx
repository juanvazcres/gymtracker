import { useRef, useState } from 'react'
import { Exercise, WorkoutDay, WorkoutLog, LoggedExercise, LoggedSet } from '@/lib/gym-types'
import { saveWorkoutLog, generateId } from '@/lib/gym-store'
import { Button } from '@/components/ui/button'
import { ExerciseLogger } from './exercise-logger'
import { ArrowLeft, Save, Clock } from 'lucide-react'

interface WorkoutSessionProps {
  day: WorkoutDay
  initialLog?: WorkoutLog
  onClose: () => void
  onSaved: () => void | Promise<void>
}

function hasDuplicateIds(ids: readonly string[]): boolean {
  return new Set(ids).size !== ids.length
}

export function WorkoutSession({ day, initialLog, onClose, onSaved }: WorkoutSessionProps) {
  const saveInFlight = useRef(false)
  const latestSaveAttempt = useRef(0)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'persistence-error' | 'refreshing' | 'refresh-error' | null>(null)
  const [exercises, setExercises] = useState<LoggedExercise[]>(
    initialLog?.exercises || day.exercises.map(ex => ({
      exerciseId: ex.id,
      exerciseName: ex.name,
      sets: []
    }))
  )

  const hasAmbiguousExerciseIds =
    hasDuplicateIds(day.exercises.map(exercise => exercise.id)) ||
    hasDuplicateIds((initialLog?.exercises || []).map(exercise => exercise.exerciseId)) ||
    hasDuplicateIds(exercises.map(exercise => exercise.exerciseId))

  const updateExerciseSets = (exercise: Exercise, sets: LoggedSet[]) => {
    if (hasAmbiguousExerciseIds) return

    setExercises(currentExercises => {
      if (hasDuplicateIds(currentExercises.map(ex => ex.exerciseId))) return currentExercises

      const existingExercise = currentExercises.find(ex => ex.exerciseId === exercise.id)

      if (existingExercise) {
        return currentExercises.map(ex =>
          ex.exerciseId === exercise.id ? { ...ex, sets } : ex
        )
      }

      return [...currentExercises, {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        sets
      }]
    })
  }

  const refreshAfterSave = async (attempt: number) => {
    try {
      await onSaved()
      if (latestSaveAttempt.current === attempt) setSaveStatus(null)
    } catch {
      // An older callback must not replace the outcome of a more recent save.
      if (latestSaveAttempt.current === attempt) setSaveStatus('refresh-error')
    }
  }

  const handleSave = async () => {
    if (hasAmbiguousExerciseIds || saveInFlight.current) return

    // Exclude reentrant activations before React can render the disabled button.
    saveInFlight.current = true
    setIsSaving(true)

    if (saveStatus === 'refresh-error') {
      try {
        await refreshAfterSave(latestSaveAttempt.current)
      } finally {
        saveInFlight.current = false
        setIsSaving(false)
      }
      return
    }

    const attempt = ++latestSaveAttempt.current
    setSaveStatus(null)
    try {
      const loggedExercises = exercises.filter(ex =>
        ex.sets.length > 0 || !day.exercises.some(exercise => exercise.id === ex.exerciseId)
      )
      const log: WorkoutLog = initialLog
        ? { ...initialLog, exercises: loggedExercises }
        : {
          id: generateId(),
          date: new Date().toISOString(),
          dayId: day.id,
          dayNumber: day.dayNumber,
          dayName: day.name,
          exercises: loggedExercises
        }

      await saveWorkoutLog(log)
    } catch {
      setSaveStatus('persistence-error')
      return
    } finally {
      saveInFlight.current = false
      setIsSaving(false)
    }

    setSaveStatus('refreshing')
    await refreshAfterSave(attempt)
  }

  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
  const targetSets = day.exercises.reduce((sum, ex) => sum + ex.sets, 0)
  const hasRefreshError = saveStatus === 'refresh-error'
  const hasPersistenceError = saveStatus === 'persistence-error'
  const isEditingPaused = isSaving || saveStatus === 'refreshing' || hasRefreshError

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">Dia {day.dayNumber}</h2>
            <p className="text-sm text-muted-foreground">{day.name}</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={hasAmbiguousExerciseIds || isSaving} className="gap-2">
          <Save className="h-4 w-4" />
          {hasRefreshError ? 'Reintentar actualización' : 'Guardar'}
        </Button>
      </div>

      {(hasPersistenceError || hasRefreshError) && (
        <div role="alert" className="p-4 rounded-lg border border-destructive/30 text-destructive">
          {hasPersistenceError
            ? 'No se pudo guardar el entrenamiento. Tus datos siguen en esta sesión. Puedes volver a intentarlo.'
            : 'El entrenamiento se guardó, pero no se pudo actualizar el historial.'}
        </div>
      )}

      {/* Progress Indicator */}
      <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30">
        <Clock className="h-5 w-5 text-muted-foreground" />
        <div className="flex-1">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Progreso de la sesion</span>
            <span className="font-medium">{totalSets}/{targetSets} series</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.min((totalSets / targetSets) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Warmup Reminder */}
      <div className="p-4 rounded-lg border border-accent/30 bg-accent/5">
        <h3 className="text-sm font-medium text-accent mb-2">Calentamiento</h3>
        <ul className="space-y-1">
          {day.warmup.map((item, index) => (
            <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-accent" />
              {item.description}
            </li>
          ))}
        </ul>
      </div>

      {/* Exercise Loggers */}
      {hasAmbiguousExerciseIds ? (
        <div role="alert" className="p-4 rounded-lg border border-destructive/30 text-destructive">
          No se puede editar ni guardar esta sesión porque hay ejercicios con identificadores duplicados.
          Los datos guardados se conservan sin cambios.
        </div>
      ) : (
        <fieldset disabled={isEditingPaused} className="min-w-0 space-y-4">
          {day.exercises.map((exercise, index) => (
            <ExerciseLogger
              key={exercise.id}
              exercise={exercise}
              exerciseNumber={index + 1}
              loggedSets={exercises.find(ex => ex.exerciseId === exercise.id)?.sets || []}
              onUpdateSets={(sets) => updateExerciseSets(exercise, sets)}
            />
          ))}
        </fieldset>
      )}
    </div>
  )
}
