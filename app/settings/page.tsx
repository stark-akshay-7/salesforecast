"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { ImportDialog } from "@/components/data-import/import-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  SettingsIcon,
  Database,
  Bell,
  Eye,
  Globe,
  Download,
  Trash2,
  Moon,
  Sun,
  Monitor,
  DollarSign,
  Save,
} from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"
import type { Locale } from "@/lib/i18n/translations"

export default function SettingsPage() {
  const { locale, setLocale, t } = useLanguage()
  const [theme, setTheme] = useState("system")
  const [emailNotifications, setEmailNotifications] = useState(false)
  const [weeklyReports, setWeeklyReports] = useState(true)
  const [contextAlerts, setContextAlerts] = useState(true)
  const [forecastAlerts, setForecastAlerts] = useState(true)
  const [compactView, setCompactView] = useState(false)
  const [animations, setAnimations] = useState(true)
  const [showConfidence, setShowConfidence] = useState(true)
  const [currencyFormat, setCurrencyFormat] = useState("USD")

  const handleSaveSettings = () => {
    alert("Settings saved successfully!")
  }

  const handleExportData = () => {
    alert("Data export started. You will receive a download link shortly.")
  }

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      alert("All data has been cleared.")
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header title={t("applicationSettings")} />
        <main className="p-6">
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full max-w-2xl grid-cols-4">
              <TabsTrigger value="general" className="gap-2">
                <SettingsIcon className="h-4 w-4" />
                {t("generalSettings")}
              </TabsTrigger>
              <TabsTrigger value="data" className="gap-2">
                <Database className="h-4 w-4" />
                {t("dataSettings")}
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2">
                <Bell className="h-4 w-4" />
                {t("notificationSettings")}
              </TabsTrigger>
              <TabsTrigger value="display" className="gap-2">
                <Eye className="h-4 w-4" />
                {t("displaySettings")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6">
              <Card className="border-t-4 border-t-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    {t("language")}
                  </CardTitle>
                  <CardDescription>{t("selectLanguage")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select value={locale} onValueChange={(val) => setLocale(val as Locale)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">
                        <div className="flex items-center gap-2">
                          <span>🇬🇧</span>
                          <span>English</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="ta">
                        <div className="flex items-center gap-2">
                          <span>🇮🇳</span>
                          <span>தமிழ் (Tamil)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="hi">
                        <div className="flex items-center gap-2">
                          <span>🇮🇳</span>
                          <span>हिन्दी (Hindi)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Badge variant="secondary" className="mt-2">
                    Current: {locale === "en" ? "English" : locale === "ta" ? "தமிழ்" : "हिन्दी"}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-accent">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sun className="h-5 w-5 text-accent" />
                    {t("theme")}
                  </CardTitle>
                  <CardDescription>{t("selectTheme")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all hover:scale-105 ${
                        theme === "light" ? "border-primary bg-primary/10" : "border-border"
                      }`}
                    >
                      <Sun className="h-8 w-8" />
                      <span className="text-sm font-medium">{t("lightMode")}</span>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all hover:scale-105 ${
                        theme === "dark" ? "border-primary bg-primary/10" : "border-border"
                      }`}
                    >
                      <Moon className="h-8 w-8" />
                      <span className="text-sm font-medium">{t("darkMode")}</span>
                    </button>
                    <button
                      onClick={() => setTheme("system")}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all hover:scale-105 ${
                        theme === "system" ? "border-primary bg-primary/10" : "border-border"
                      }`}
                    >
                      <Monitor className="h-8 w-8" />
                      <span className="text-sm font-medium">{t("systemDefault")}</span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-6">
              <Card className="border-t-4 border-t-success">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-success" />
                    {t("dataSettings")}
                  </CardTitle>
                  <CardDescription>Manage your sales data and backups</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4">
                    <div>
                      <p className="font-medium">{t("importMySQLData")}</p>
                      <p className="text-sm text-muted-foreground">Upload CSV or JSON files from your MySQL database</p>
                    </div>
                    <ImportDialog />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4">
                    <div>
                      <p className="font-medium">{t("exportData")}</p>
                      <p className="text-sm text-muted-foreground">Download all forecasts and contexts as JSON</p>
                    </div>
                    <Button variant="outline" onClick={handleExportData}>
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                    <div>
                      <p className="font-medium text-destructive">{t("clearAllData")}</p>
                      <p className="text-sm text-muted-foreground">Permanently delete all sales data and contexts</p>
                    </div>
                    <Button variant="destructive" onClick={handleClearData}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Clear
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Summary</CardTitle>
                  <CardDescription>Overview of your stored data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-sm text-muted-foreground">Sales Records</p>
                      <p className="mt-1 text-2xl font-bold">1,247</p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-sm text-muted-foreground">Contexts</p>
                      <p className="mt-1 text-2xl font-bold">5</p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-sm text-muted-foreground">Forecasts Generated</p>
                      <p className="mt-1 text-2xl font-bold">24</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card className="border-t-4 border-t-chart-3">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-chart-3" />
                    {t("notificationSettings")}
                  </CardTitle>
                  <CardDescription>Control how and when you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("emailNotifications")}</Label>
                      <p className="text-sm text-muted-foreground">{t("receiveEmailUpdates")}</p>
                    </div>
                    <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("weeklyReports")}</Label>
                      <p className="text-sm text-muted-foreground">{t("getWeeklyReport")}</p>
                    </div>
                    <Switch checked={weeklyReports} onCheckedChange={setWeeklyReports} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("contextAlerts")}</Label>
                      <p className="text-sm text-muted-foreground">{t("notifyContextChanges")}</p>
                    </div>
                    <Switch checked={contextAlerts} onCheckedChange={setContextAlerts} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("forecastAlerts")}</Label>
                      <p className="text-sm text-muted-foreground">{t("alertSignificantChanges")}</p>
                    </div>
                    <Switch checked={forecastAlerts} onCheckedChange={setForecastAlerts} />
                  </div>

                  {emailNotifications && (
                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                      <Label>Email Address</Label>
                      <Input type="email" placeholder="your.email@example.com" className="mt-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="display" className="space-y-6">
              <Card className="border-t-4 border-t-chart-5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-chart-5" />
                    {t("displaySettings")}
                  </CardTitle>
                  <CardDescription>Customize the appearance and behavior of charts and data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("compactView")}</Label>
                      <p className="text-sm text-muted-foreground">{t("showDenseLayout")}</p>
                    </div>
                    <Switch checked={compactView} onCheckedChange={setCompactView} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("animationsEffects")}</Label>
                      <p className="text-sm text-muted-foreground">{t("enableTransitions")}</p>
                    </div>
                    <Switch checked={animations} onCheckedChange={setAnimations} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-medium">{t("showConfidenceIntervals")}</Label>
                      <p className="text-sm text-muted-foreground">{t("displayRanges")}</p>
                    </div>
                    <Switch checked={showConfidence} onCheckedChange={setShowConfidence} />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-medium flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      {t("currencyFormat")}
                    </Label>
                    <p className="text-sm text-muted-foreground">{t("selectCurrencyDisplay")}</p>
                    <Select value={currencyFormat} onValueChange={setCurrencyFormat}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($) - US Dollar</SelectItem>
                        <SelectItem value="INR">INR (₹) - Indian Rupee</SelectItem>
                        <SelectItem value="EUR">EUR (€) - Euro</SelectItem>
                        <SelectItem value="GBP">GBP (£) - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-medium">Date Format</Label>
                    <Select defaultValue="MM/DD/YYYY">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Chart Preferences</CardTitle>
                  <CardDescription>Fine-tune how charts are displayed</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Default Chart Type</Label>
                    <Select defaultValue="line">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="line">Line Chart</SelectItem>
                        <SelectItem value="bar">Bar Chart</SelectItem>
                        <SelectItem value="area">Area Chart</SelectItem>
                        <SelectItem value="combo">Combination</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Chart Color Scheme</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {["vibrant", "pastel", "monochrome", "corporate"].map((scheme) => (
                        <button
                          key={scheme}
                          className="rounded-lg border-2 border-border p-3 text-sm capitalize hover:border-primary hover:bg-primary/10"
                        >
                          {scheme}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline">Reset to Defaults</Button>
            <Button onClick={handleSaveSettings} className="gap-2">
              <Save className="h-4 w-4" />
              {t("saveSettings")}
            </Button>
          </div>
        </main>
      </div>
    </div>
  )
}
