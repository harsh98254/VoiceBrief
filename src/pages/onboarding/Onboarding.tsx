import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { CATEGORIES, DEFAULT_PREFERENCES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { NewsCategory } from '@/types'
import { Radio, ChevronRight, ChevronLeft, Check, Volume2, Clock } from 'lucide-react'
import * as Icons from 'lucide-react'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe: Icons.Globe,
  Landmark: Icons.Landmark,
  TrendingUp: Icons.TrendingUp,
  Cpu: Icons.Cpu,
  FlaskConical: Icons.FlaskConical,
  Heart: Icons.Heart,
  Trophy: Icons.Trophy,
  Film: Icons.Film,
  Leaf: Icons.Leaf,
}

export default function Onboarding() {
  const { updatePreferences, updateProfile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const [categories, setCategories] = useState<NewsCategory[]>(DEFAULT_PREFERENCES.categories)
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>(DEFAULT_PREFERENCES.voice_gender)
  const [playbackSpeed, setPlaybackSpeed] = useState(DEFAULT_PREFERENCES.playback_speed)
  const [scheduleTime, setScheduleTime] = useState(DEFAULT_PREFERENCES.schedule_time)
  const [scheduleEnabled, setScheduleEnabled] = useState(DEFAULT_PREFERENCES.schedule_enabled)

  function toggleCategory(cat: NewsCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  async function handleFinish() {
    setSaving(true)
    await updatePreferences({
      categories,
      voice_gender: voiceGender,
      playback_speed: playbackSpeed,
      schedule_time: scheduleTime,
      schedule_enabled: scheduleEnabled,
    })
    await updateProfile({ onboarding_completed: true })
    await refreshProfile()
    setSaving(false)
    navigate('/dashboard')
  }

  const steps = [
    {
      title: 'Choose your interests',
      subtitle: 'Pick at least 3 categories for your daily briefings',
      content: (
        <div className="grid grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const Icon = iconMap[cat.icon]
            const selected = categories.includes(cat.value)
            return (
              <button
                key={cat.value}
                onClick={() => toggleCategory(cat.value)}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                  selected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-gray-200 hover:border-gray-300 dark:border-slate-700 dark:hover:border-slate-600'
                )}
              >
                {selected && (
                  <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                )}
                <div className="relative">
                  {Icon && <Icon className={cn('h-6 w-6', selected ? 'text-primary-600' : 'text-gray-400')} />}
                </div>
                <span className={cn('text-xs font-medium', selected ? 'text-primary-700 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400')}>
                  {cat.label}
                </span>
              </button>
            )
          })}
        </div>
      ),
      valid: categories.length >= 3,
    },
    {
      title: 'Voice preferences',
      subtitle: 'Customize how your briefings sound',
      content: (
        <div className="space-y-8">
          <div>
            <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">Voice</label>
            <div className="flex gap-3">
              {(['female', 'male'] as const).map((gender) => (
                <button
                  key={gender}
                  onClick={() => setVoiceGender(gender)}
                  className={cn(
                    'flex flex-1 items-center gap-3 rounded-xl border-2 p-4 transition-all',
                    voiceGender === gender
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                      : 'border-gray-200 dark:border-slate-700'
                  )}
                >
                  <Volume2 className={cn('h-5 w-5', voiceGender === gender ? 'text-primary-600' : 'text-gray-400')} />
                  <span className="text-sm font-medium capitalize">{gender}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Speed: {playbackSpeed}x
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
            <div className="flex justify-between text-xs text-gray-400">
              <span>0.75x</span>
              <span>1x</span>
              <span>1.5x</span>
              <span>2x</span>
            </div>
          </div>
        </div>
      ),
      valid: true,
    },
    {
      title: 'Briefing schedule',
      subtitle: 'When would you like your daily briefing?',
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Daily schedule</span>
            </div>
            <button
              onClick={() => setScheduleEnabled(!scheduleEnabled)}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors',
                scheduleEnabled ? 'bg-primary-600' : 'bg-gray-300 dark:bg-slate-600'
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                  scheduleEnabled && 'translate-x-5'
                )}
              />
            </button>
          </div>

          {scheduleEnabled && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Time</label>
              <input
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
          )}

          <p className="text-center text-sm text-gray-400">
            You can always listen on-demand from the home screen
          </p>
        </div>
      ),
      valid: true,
    },
  ]

  const current = steps[step]

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-slate-900">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600">
            <Radio className="h-6 w-6 text-white" />
          </div>
        </div>

        {/* Progress dots */}
        <div className="mb-8 flex justify-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-2 rounded-full transition-all',
                i === step ? 'w-8 bg-primary-600' : i < step ? 'w-2 bg-primary-400' : 'w-2 bg-gray-300 dark:bg-slate-600'
              )}
            />
          ))}
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm dark:bg-slate-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{current.title}</h2>
          <p className="mb-6 mt-1 text-sm text-gray-500 dark:text-gray-400">{current.subtitle}</p>

          {current.content}

          <div className="mt-8 flex justify-between">
            <button
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:invisible dark:text-gray-400"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>

            {step < steps.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!current.valid}
                className="flex items-center gap-1 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="flex items-center gap-1 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? 'Setting up...' : 'Start listening'} <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
