import type { SpeechLang } from "./pronunciation"

export type SpeechError =
  | "permission"
  | "device"
  | "unsupported"
  | "silence"
  | "service"
  | "language"
  | "failed"
export type SpeechState = {
  status: "idle" | "listening" | "processing" | "done" | "error"
  alternatives: string[]
  error: SpeechError | null
}

// TypeScript's DOM library does not describe the recognition service itself.
export interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null
  onerror: ((event: { error: string }) => void) | null
  onspeechend: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

export interface SpeechEnvironment {
  create: (() => Recognition) | null
  later: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>
  cancel: (timer: ReturnType<typeof setTimeout>) => void
}

export function browserSpeechEnvironment(): SpeechEnvironment {
  const scope = window as unknown as Record<string, (new () => Recognition) | undefined>
  const Service = scope.SpeechRecognition ?? scope.webkitSpeechRecognition
  return {
    create: Service && window.isSecureContext ? () => new Service() : null,
    later: (callback, ms) => setTimeout(callback, ms),
    cancel: (timer) => clearTimeout(timer),
  }
}

const LISTEN_LIMIT = 15_000
const RESULT_LIMIT = 8_000
const errors: Record<string, SpeechError> = {
  "not-allowed": "permission",
  "service-not-allowed": "service",
  "audio-capture": "device",
  "no-speech": "silence",
  network: "service",
  "language-not-supported": "language",
}
const initial = (): SpeechState => ({ status: "idle", alternatives: [], error: null })

// Browsers run one recognition at a time, so starting one word stops the previous one.
let active: SpeechChecker | null = null

/** One attempt to say a phrase, independent of React renders. */
export default class SpeechChecker {
  state = initial()
  private recognition: Recognition | null = null
  private timer?: ReturnType<typeof setTimeout>
  private disposed = false

  constructor(
    private env: SpeechEnvironment,
    private changed: (state: SpeechState) => void,
  ) {}

  private update(state: SpeechState) {
    this.state = state
    if (!this.disposed) this.changed(state)
  }

  private release() {
    if (this.timer !== undefined) this.env.cancel(this.timer)
    this.timer = undefined
    const recognition = this.recognition
    this.recognition = null
    if (active === this) active = null
    if (!recognition) return
    recognition.onresult = null
    recognition.onerror = null
    recognition.onspeechend = null
    recognition.onend = null
    recognition.abort()
  }

  private finish(patch: Partial<SpeechState>) {
    this.release()
    this.update({ ...initial(), ...patch })
  }

  private limit(ms: number, callback: () => void) {
    if (this.timer !== undefined) this.env.cancel(this.timer)
    this.timer = this.env.later(callback, ms)
  }

  /** Must run directly in the click handler: Safari ignores a later start. */
  start(lang: SpeechLang) {
    if (this.disposed || this.recognition) return
    if (!this.env.create) {
      this.finish({ status: "error", error: "unsupported" })
      return
    }
    active?.cancel()
    try {
      const recognition = this.env.create()
      this.recognition = recognition
      active = this
      recognition.lang = lang
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 5
      recognition.onresult = (event) => {
        const alternatives = Array.from(event.results[0] ?? [], (item) =>
          item.transcript.trim(),
        ).filter(Boolean)
        this.finish(
          alternatives.length
            ? { status: "done", alternatives }
            : { status: "error", error: "silence" },
        )
      }
      recognition.onerror = (event) =>
        this.finish({ status: "error", error: errors[event.error] ?? "failed" })
      recognition.onspeechend = () => this.stop()
      recognition.onend = () => this.finish({ status: "error", error: "silence" })
      recognition.start()
      this.update({ ...initial(), status: "listening" })
      this.limit(LISTEN_LIMIT, () => this.stop())
    } catch {
      this.finish({ status: "error", error: "failed" })
    }
  }

  /** The learner has finished speaking; the result arrives a little later. */
  stop() {
    if (this.state.status !== "listening" || !this.recognition) return
    this.update({ ...initial(), status: "processing" })
    this.limit(RESULT_LIMIT, () => this.finish({ status: "error", error: "service" }))
    this.recognition.stop()
  }

  cancel() {
    this.finish({})
  }

  dispose() {
    this.disposed = true
    this.release()
  }
}
