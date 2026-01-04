import { useState, useCallback, useEffect, useRef } from 'react'

export const useClipboard = (resetTime = 2000) => {
  const [copied, setCopied] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    setIsClient(true)
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const copyToClipboard = useCallback(async (text: string) => {
    if (!isClient) {
      return false
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
      } else if (typeof document !== 'undefined') {
        const textArea = document.createElement('textarea')
        textArea.value = text
        textArea.style.position = 'absolute'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()

        const successful = document.execCommand('copy')
        document.body.removeChild(textArea)

        if (!successful) {
          throw new Error('Copy command was unsuccessful')
        }
      } else {
        throw new Error('Clipboard not supported')
      }

      setCopied(true)
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      timeoutRef.current = setTimeout(() => {
        setCopied(false)
      }, resetTime)

      return true
    } catch (err) {
      console.error('Failed to copy text:', err)
      return false
    }
  }, [resetTime, isClient])

  const isSupported = isClient &&
    (typeof navigator !== 'undefined' && navigator.clipboard) ||
    (typeof document !== 'undefined' && document.execCommand)

  return {
    copied,
    copyToClipboard,
    isSupported
  }
}