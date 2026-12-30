import { isLanguage, languages, translator, type Language } from './translate'

export default function LanguagePicker({ language, onSelect }: {
  language: Language
  onSelect: (language: Language) => void
}) {
  return (
    <label className="language-picker">
      {translator(language)('language')}
      <select value={language} onChange={(event) => {
        if (isLanguage(event.target.value)) onSelect(event.target.value)
      }}>
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} value={code} lang={code}>{name}</option>
        ))}
      </select>
    </label>
  )
}
