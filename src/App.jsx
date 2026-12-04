import { useState } from 'react'

const characterSets = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
}

const initialSettings = {
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: false,
}

const optionLabels = {
  uppercase: 'Uppercase letters',
  lowercase: 'Lowercase letters',
  numbers: 'Numbers',
  symbols: 'Symbols',
}

function randomIndex(max) {
  const limit = 256 - (256 % max)
  const value = new Uint8Array(1)

  do {
    crypto.getRandomValues(value)
  } while (value[0] >= limit)

  return value[0] % max
}

function generatePassword(length, settings) {
  const selectedSets = Object.keys(characterSets)
    .filter((key) => settings[key])
    .map((key) => characterSets[key])

  const availableCharacters = selectedSets.join('')
  const passwordCharacters = selectedSets.map(
    (set) => set[randomIndex(set.length)],
  )

  while (passwordCharacters.length < length) {
    passwordCharacters.push(
      availableCharacters[randomIndex(availableCharacters.length)],
    )
  }

  for (let index = passwordCharacters.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1)
    ;[passwordCharacters[index], passwordCharacters[swapIndex]] = [
      passwordCharacters[swapIndex],
      passwordCharacters[index],
    ]
  }

  return passwordCharacters.join('')
}

function App() {
  const [length, setLength] = useState(20)
  const [settings, setSettings] = useState(initialSettings)
  const [password, setPassword] = useState(() =>
    generatePassword(20, initialSettings),
  )
  const [copyMessage, setCopyMessage] = useState('')

  const characterPoolSize = Object.keys(characterSets)
    .filter((key) => settings[key])
    .reduce((size, key) => size + characterSets[key].length, 0)
  const entropy = Math.log2(characterPoolSize) * length
  const strength =
    entropy < 60
      ? { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' }
      : entropy < 90
        ? { label: 'Fair', color: 'bg-amber-400', text: 'text-amber-600' }
        : entropy < 120
          ? { label: 'Strong', color: 'bg-lime-500', text: 'text-lime-700' }
          : { label: 'Very strong', color: 'bg-emerald-500', text: 'text-emerald-700' }

  function updateLength(event) {
    const nextLength = Number(event.target.value)
    setLength(nextLength)
    setPassword(generatePassword(nextLength, settings))
    setCopyMessage('')
  }

  function toggleSetting(key) {
    const selectedCount = Object.values(settings).filter(Boolean).length
    if (settings[key] && selectedCount === 1) return

    const nextSettings = { ...settings, [key]: !settings[key] }
    setSettings(nextSettings)
    setPassword(generatePassword(length, nextSettings))
    setCopyMessage('')
  }

  function regeneratePassword() {
    setPassword(generatePassword(length, settings))
    setCopyMessage('')
  }

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(password)
      setCopyMessage('Password copied to clipboard')
    } catch {
      setCopyMessage('Unable to copy. Check clipboard permissions and try again.')
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f6fc] px-4 py-12 text-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-36 -top-40 h-[28rem] w-[28rem] rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute -bottom-48 -right-32 h-[32rem] w-[32rem] rounded-full bg-indigo-200/50 blur-3xl" />
      </div>

      <section className="relative w-full max-w-xl">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-600/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true">
              <rect x="5" y="10" width="14" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">
            Your security, simplified
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Password generator
          </h1>
          <p className="mt-3 text-base text-slate-500">
            Create a strong, unique password in seconds.
          </p>
        </header>

        <div className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-8">
          <div className="mb-7">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password-length" className="text-sm font-semibold text-slate-700">
                Password length
              </label>
              <span className="rounded-lg bg-violet-50 px-3 py-1 text-sm font-bold tabular-nums text-violet-700">
                {length} characters
              </span>
            </div>
            <input
              id="password-length"
              type="range"
              min="8"
              max="64"
              value={length}
              onChange={updateLength}
              className="h-2 w-full cursor-pointer accent-violet-600"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>8</span>
              <span>64</span>
            </div>
          </div>

          <fieldset className="mb-7">
            <legend className="mb-3 text-sm font-semibold text-slate-700">
              Include in password
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.entries(optionLabels).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 transition hover:border-violet-300 hover:bg-violet-50/50"
                >
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={() => toggleSetting(key)}
                    disabled={settings[key] && Object.values(settings).filter(Boolean).length === 1}
                    className="h-4 w-4 rounded border-slate-300 accent-violet-600"
                  />
                  <span className="text-sm font-medium text-slate-700">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="generated-password" className="text-sm font-semibold text-slate-700">
                Your password
              </label>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className={`h-2 w-2 rounded-full ${strength.color}`} />
                <span className={strength.text}>{strength.label}</span>
              </div>
            </div>
            <div className="flex min-h-14 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 pl-4">
              <output
                id="generated-password"
                aria-live="polite"
                className="min-w-0 flex-1 break-all font-mono text-sm font-semibold tracking-wide text-slate-800 sm:text-base"
              >
                {password}
              </output>
              <button
                type="button"
                onClick={copyPassword}
                aria-label="Copy password"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-violet-700 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                  <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </button>
            </div>
            <p className="mt-2 min-h-5 text-xs text-slate-500" aria-live="polite">
              {copyMessage || `Estimated strength: ${Math.round(entropy)} bits`}
            </p>
          </div>

          <button
            type="button"
            onClick={regeneratePassword}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 active:scale-[0.99]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M20 7v5h-5M4 17v-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Generate new password
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Generated locally in your browser. Your password is never sent anywhere.
        </p>
      </section>
    </main>
  )
}

export default App
