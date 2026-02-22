import { useEffect, useState, useRef, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'

function sendBrowserNotification() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const n = new Notification('Your daily briefing is ready!', {
    body: 'Tap to listen to today\'s top stories.',
    icon: '/vite.svg',
    tag: 'voicebrief-daily',
    requireInteraction: true,
  })
  n.onclick = () => { window.focus(); n.close() }
}

export function useSchedule() {
  const { preferences } = useAuth()
  const [triggered, setTriggered] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const checkInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  // Request notification permission when schedule is enabled
  useEffect(() => {
    if (preferences?.schedule_enabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [preferences?.schedule_enabled])

  const checkTime = useCallback(() => {
    if (!preferences?.schedule_enabled || !preferences.schedule_time) return

    const now = new Date()
    const [schedH, schedM] = preferences.schedule_time.split(':').map(Number)
    const currentH = now.getHours()
    const currentM = now.getMinutes()

    if (currentH > schedH || (currentH === schedH && currentM >= schedM)) {
      const todayStr = now.toDateString()
      const last = localStorage.getItem('voicebrief-last-schedule-trigger')
      if (last !== todayStr) {
        localStorage.setItem('voicebrief-last-schedule-trigger', todayStr)
        localStorage.removeItem('voicebrief-schedule-dismissed')
        setTriggered(true)
        setDismissed(false)
        sendBrowserNotification()
      }
    }
  }, [preferences?.schedule_enabled, preferences?.schedule_time])

  useEffect(() => {
    if (!preferences?.schedule_enabled || !preferences.schedule_time) {
      setTriggered(false)
      return
    }

    // Check if we already triggered today
    const today = new Date().toDateString()
    const lastTrigger = localStorage.getItem('voicebrief-last-schedule-trigger')
    if (lastTrigger === today) {
      const wasDismissed = localStorage.getItem('voicebrief-schedule-dismissed') === today
      if (!wasDismissed) {
        setTriggered(true)
      }
      return
    }

    // Check immediately and then every 30 seconds
    checkTime()
    checkInterval.current = setInterval(checkTime, 30_000)

    return () => {
      if (checkInterval.current) clearInterval(checkInterval.current)
    }
  }, [preferences?.schedule_enabled, preferences?.schedule_time, checkTime])

  function dismiss() {
    setDismissed(true)
    setTriggered(false)
    localStorage.setItem('voicebrief-schedule-dismissed', new Date().toDateString())
  }

  const shouldShow = triggered && !dismissed

  return { shouldShow, dismiss }
}
