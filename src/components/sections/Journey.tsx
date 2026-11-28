import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { JourneyStep } from "@/content/journey";
import { profile } from "@/content/profile";
import { t } from "@/content/types";
import type { Locale } from "@/i18n";
import { PortfolioRibbon } from "./PortfolioRibbon";
import "./journey.css";

type JourneyProps = {
  lang: Locale;
  copy: Dictionary["journey"];
  hud: Dictionary["hud"]["sections"]["journey"];
  steps: JourneyStep[];
  id?: string;
};

export function Journey({ lang, copy, hud, steps, id = "parcours" }: JourneyProps) {
  const markers = {
    "data-hud-left": hud.left,
    "data-hud-center": `${profile.name.toUpperCase()} — PORTFOLIO`,
    "data-hud-right": hud.right,
  };

  return (
    <section id={id} className="scroll-mt-12" aria-labelledby={`${id}-title`}>
      <PortfolioRibbon>
        <div className="chapter-section">
          <Container>
            <header className="chapter-heading" {...markers}>
              <h2 id={`${id}-title`}>{copy.eyebrow}</h2>
              <p>{copy.title}</p>
            </header>
            <ol className="chapter-list">
              {steps.map((step) => {
                const date = t(step.year, lang);
                const year = date.match(/\d{4}$/)?.[0] ?? date;
                const month = date.slice(0, date.length - year.length).trim();
                return (
                  <li key={step.id} className="chapter-stop" {...markers}>
                    <span className="chapter-marker" data-ribbon-stop aria-hidden="true">+</span>
                    <article className="chapter-card">
                      <p className="journey-place">{t(step.place, lang)}</p>
                      <h3 className="chapter-year">{month && <span>{month} </span>}{year}</h3>
                      <p className="journey-step-title">{t(step.title, lang)}</p>
                      <p className="chapter-description">{t(step.text, lang)}</p>
                      {step.open && <Button href={`/${lang}#contact`} arrow>{copy.cta}</Button>}
                    </article>
                  </li>
                );
              })}
            </ol>
          </Container>
        </div>
      </PortfolioRibbon>
    </section>
  );
}
