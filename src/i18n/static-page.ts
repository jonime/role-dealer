import { trackLanguageSelection, trackPageView } from '../analytics'
import { loadLanguage, saveLanguage } from './preference'
import { isLanguage, languages, translator, type StaticKey } from './translate'

export function localizePage(path: '/' | '/privacy/') {
  const title = path === '/' ? 'homeTitle' : 'privacyTitle'
  const picker = document.querySelector<HTMLLabelElement>('[data-language-picker]')!
  const select = picker.querySelector('select')!
  let language = loadLanguage()

  function render() {
    const t = translator(language)
    document.documentElement.lang = language
    document.title = t(title)
    select.value = language
    for (const element of document.querySelectorAll<HTMLElement>('[data-text]')) {
      element.textContent = t(element.dataset.text as StaticKey)
    }
    for (const element of document.querySelectorAll<HTMLElement>('[data-label]')) {
      element.setAttribute('aria-label', t(element.dataset.label as StaticKey))
    }
  }

  for (const [code, name] of Object.entries(languages)) {
    const option = new Option(name, code)
    option.lang = code
    select.add(option)
  }

  select.addEventListener('change', () => {
    const next = select.value
    if (!isLanguage(next) || next === language) return
    language = next
    saveLanguage(next)
    trackLanguageSelection(next)
    render()
  })

  render()
  picker.hidden = false
  trackPageView(path)
}
