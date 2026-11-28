import { useSyncExternalStore } from 'react'
import { getProgress, subscribe } from '../utils/progressStore.js'

/** The saved progress. The component updates whenever it changes. */
export const useProgress = () => useSyncExternalStore(subscribe, getProgress)
