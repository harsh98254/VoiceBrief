import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { CATEGORIES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { NewsCategory } from '@/types'
import { supabase } from '@/lib/supabase'
import type { QuizResult } from '@/types'
import {
  User, Volume2, Bookmark, Trophy, Moon, Sun, Clock,
  Save, Check
} from 'lucide-react'

export default function Settings() {
  const { profile, preferences, updateProfile, updatePreferences } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [categories, setCategories] = useState<NewsCategory[]>(preferences?.categories ?? [])
  const [voiceGender, setVoiceGender] = useState(preferences?.voice_gender ?? 'female')
  const [playbackSpeed, setPlaybackSpeed] = useState(preferences?.playback_speed ?? 1.0)
  const [scheduleTime, setScheduleTime] = useState(preferences?.schedule_time ?? '08:00')
  const [scheduleEnabled, setScheduleEnabled] = useState(preferences?.schedule_enabled ?? false)
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([])

  useEffect(() => {
    if (profile?.id) {
      supabase
        .from('quiz_results')
        .select('*')
        .eq('user_id', profile.id)
        .order('completed_at', { ascending: false })
        .limit(10)
        .then(({ data }) => setQuizHistory(data ?? []))
    }
  }, [profile?.id])

  function toggleDarkMode() {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('voicebrief-theme', next ? 'dark' : 'light')
  }

  function toggleCategory(cat: NewsCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  async function handleSave() {
    setSaving(true)
    await Promise.all([
      updateProfile({ full_name: fullName }),
      updatePreferences({
        categories,
        voice_gender: voiceGender,
        playback_speed: playbackSpeed,
        schedule_time: scheduleTime,
        schedule_enabled: scheduleEnabled,
      }),
    ])
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      {/* Profile */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Full name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <input
              type="email"
              value={profile?.email ?? ''}
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500 dark:border-slate-600 dark:bg-slate-700/50 dark:text-gray-400"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Interests</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => toggleCategory(cat.value)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-sm font-medium transition-all',
                categories.includes(cat.value)
                  ? 'bg-primary-600 text-white'
                  : cat.color
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Voice */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Voice Preferences</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Voice</label>
            <div className="flex gap-3">
              {(['female', 'male'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setVoiceGender(g)}
                  className={cn(
                    'flex-1 rounded-lg border-2 py-2.5 text-sm font-medium capitalize transition-all',
                    voiceGender === g
                      ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-gray-400'
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Playback speed: {playbackSpeed}x
            </label>
            <input
              type="range"
              min="0.75"
              max="2"
              step="0.25"
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="w-full accent-primary-600"
            />
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Briefing Schedule</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Daily schedule</span>
            <button
              onClick={() => setScheduleEnabled(!scheduleEnabled)}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors',
                scheduleEnabled ? 'bg-primary-600' : 'bg-gray-300 dark:bg-slate-600'
              )}
            >
              <span className={cn(
                'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                scheduleEnabled && 'translate-x-5'
              )} />
            </button>
          </div>
          {scheduleEnabled && (
            <input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            />
          )}
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {darkMode ? <Moon className="h-5 w-5 text-gray-400" /> : <Sun className="h-5 w-5 text-gray-400" />}
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Dark Mode</h2>
          </div>
          <button
            onClick={toggleDarkMode}
            className={cn(
              'relative h-6 w-11 rounded-full transition-colors',
              darkMode ? 'bg-primary-600' : 'bg-gray-300'
            )}
          >
            <span className={cn(
              'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
              darkMode && 'translate-x-5'
            )} />
          </button>
        </div>
      </section>

      {/* Quiz History */}
      {quizHistory.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quiz History</h2>
          </div>
          <div className="space-y-2">
            {quizHistory.map((result) => (
              <div key={result.id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-slate-700">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {new Date(result.completed_at).toLocaleDateString()}
                </span>
                <span className="text-sm font-semibold text-primary-600">
                  {result.score}/{result.total}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Save button */}
      <div className="sticky bottom-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {saved ? (
            <><Check className="h-5 w-5" /> Saved!</>
          ) : saving ? (
            'Saving...'
          ) : (
            <><Save className="h-5 w-5" /> Save Changes</>
          )}
        </button>
      </div>
    </div>
  )
}
