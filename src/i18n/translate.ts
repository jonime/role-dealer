import { en } from './en'
import { fi } from './fi'

type ParametersIn<Text extends string> =
  Text extends `${string}{${infer Name}}${infer Rest}` ? Name | ParametersIn<Rest> : never

export type Key = keyof typeof en
export type Translations = Record<Key, string>
export type StaticKey = { [K in Key]: ParametersIn<typeof en[K]> extends never ? K : never }[Key]
type MatchingParameters<Dictionary extends Translations> = {
  [K in Key]: [ParametersIn<Dictionary[K]>] extends [ParametersIn<typeof en[K]>]
    ? [ParametersIn<typeof en[K]>] extends [ParametersIn<Dictionary[K]>] ? Dictionary[K] : never
    : never
}

const dictionaries = { en, fi } satisfies { en: typeof en; fi: MatchingParameters<typeof fi> }

export const languages = { en: 'English', fi: 'Suomi' } as const
export type Language = keyof typeof languages

export function isLanguage(value: string | null): value is Language {
  return value !== null && Object.hasOwn(languages, value)
}

type Values<K extends Key> = Record<ParametersIn<typeof en[K]>, string | number>

export function translator(language: Language) {
  return <K extends Key>(key: K, ...args: K extends StaticKey ? [] : [Values<K>]) => {
    const values: Record<string, string | number> = args[0] ?? {}
    return dictionaries[language][key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]))
  }
}
