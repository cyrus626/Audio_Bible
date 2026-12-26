import { Button } from "@/components/ui/button"
import Dropdown from "@/components/Dropdown"

function Section({ title, children }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  )
}

export default function SettingsMenu({ settings, pwa, onHowToInstall }) {
  return (
    <Dropdown label="Settings" ariaLabel="Settings">
      <div className="space-y-4 text-sm">
        <Section title="Text size">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={settings.smaller}
              disabled={!settings.canSmaller}
              aria-label="Smaller text"
            >
              A−
            </Button>
            <span className="min-w-12 text-center text-muted-foreground">{settings.fontSize}px</span>
            <Button
              variant="outline"
              size="sm"
              onClick={settings.larger}
              disabled={!settings.canLarger}
              aria-label="Larger text"
            >
              A+
            </Button>
          </div>
        </Section>

        <Section title="Theme">
          <Button variant="outline" size="sm" onClick={settings.toggleTheme}>
            {settings.theme === "dark" ? "Switch to light" : "Switch to dark"}
          </Button>
        </Section>
        {!pwa.installed && (
          <Section title="App">
            {pwa.canInstall ? (
              <Button size="sm" onClick={pwa.install}>
                Install Audio Bible
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onHowToInstall}>
                How to install
              </Button>
            )}
          </Section>
        )}
      </div>
    </Dropdown>
  )
}