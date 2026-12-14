import { createContext, useCallback, useContext, useMemo, useState } from 'react'

/** Cross-cutting UI state: the concierge chat can be opened from any page or CTA. */
const UIContext = createContext(null)

export function UIProvider({ children }) {
  const [chatOpen, setChatOpen] = useState(false)
  const [chatSeed, setChatSeed] = useState(null)

  const openChat = useCallback((message) => {
    setChatOpen(true)
    if (message) setChatSeed({ message, at: Date.now() })
  }, [])

  const value = useMemo(
    () => ({ chatOpen, setChatOpen, openChat, chatSeed, clearChatSeed: () => setChatSeed(null) }),
    [chatOpen, openChat, chatSeed],
  )
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUI() {
  return useContext(UIContext)
}
