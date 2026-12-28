/* Small helpers shared by the interactive tools. Everything a visitor writes
   stays in their own browser: nothing here sends anything anywhere. */

/** Copies text and says so on the button that was pressed. */
export async function copyText(text: string, button: HTMLButtonElement) {
  const label = button.dataset.label ?? button.textContent ?? '';
  button.dataset.label = label;
  let copied = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Older browsers, and pages opened without https.
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';
    box.style.opacity = '0';
    document.body.append(box);
    box.select();
    copied = document.execCommand('copy');
    box.remove();
  }
  button.textContent = copied ? 'Copied' : 'Copy failed';
  window.setTimeout(() => (button.textContent = label), 1800);
}

/** localStorage that never throws: private windows can refuse it. */
export const memory = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Not saved. The page still works. */
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Nothing to remove. */
    }
  },
};

/** 95 to "1:35", and -5 to "+0:05" once time has run out. */
export function countdown(milliseconds: number): string {
  // Round up while counting down, so a 2:00 clock shows 2:00 for its first second.
  const total = milliseconds >= 0 ? Math.ceil(milliseconds / 1000) : Math.floor(-milliseconds / 1000);
  const text = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  return milliseconds < 0 ? `+${text}` : text;
}

/** Shuffled copy of a list. */
export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
