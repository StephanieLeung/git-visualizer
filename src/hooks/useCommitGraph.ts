import { useEffect, useState } from 'react'
import { useGit } from '../context/GitContext'
import { usePath } from '../context/PathContext'
import { layoutGraph, type GraphLayout } from '../services/dagLayout'
import { fetchCommits } from '../services/gitHistory'

// Laid-out commit graph of the open repo, reloaded whenever a ref moves. Null while the open
// repo's graph loads: after switching repos the old graph is never shown, so neither is
// LittleMan standing on it in the new repo's state.
export function useCommitGraph() {
  const { path } = usePath()
  const { ready, refsKey } = useGit()
  const [graph, setGraph] = useState<{ path: string; layout: GraphLayout } | null>(null)

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    fetchCommits().then((commits) => {
      if (!cancelled) setGraph({ path, layout: layoutGraph(commits) })
    })
    return () => {
      cancelled = true
    }
  }, [ready, refsKey, path])

  return ready && graph?.path === path ? graph.layout : null
}
