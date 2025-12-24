"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"
import type { Locale } from "@/lib/i18n/translations"

interface HeaderProps {
  title: string
  year?: number
  onYearChange?: (year: string) => void
}

export function Header({ title, year, onYearChange }: HeaderProps) {
  const { locale, setLocale } = useLanguage()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <Select value={locale} onValueChange={(val) => setLocale(val as Locale)}>
            <SelectTrigger className="w-24 border-0 p-0 h-auto focus:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="ta">தமிழ்</SelectItem>
              <SelectItem value="hi">हिन्दी</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {year && onYearChange && (
          <Select defaultValue={year.toString()} onValueChange={onYearChange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </header>
  )
}
