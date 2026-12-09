import { cleanup } from '@testing-library/react/pure'
import { afterEach, beforeEach, vi } from 'vitest'
import { installTestIndexedDB } from './helpers/indexeddb'

let closeConnections: (() => void) | undefined

beforeEach(() => {
  closeConnections = installTestIndexedDB()
})

afterEach(() => {
  try {
    cleanup()
  } finally {
    try {
      closeConnections?.()
    } finally {
      closeConnections = undefined
      vi.clearAllMocks()
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    }
  }
})
