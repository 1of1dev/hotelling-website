import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Murree Hills Resort` : 'Murree Hills Resort'
  }, [title])
}
