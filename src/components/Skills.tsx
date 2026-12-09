import type { CSSProperties } from "react";
import { useI18n } from "../i18n/I18nContext";
import { useReveal } from "../hooks/useReveal";
import { hardSkills, softSkillGroups, aiSkills, education, languages } from "../data/skills";
import styles from "./Skills.module.css";

/**
 * Skills in the "Arcade Quest" look: hard skills are inventory slots, AI
 * skills are power-ups, soft skills are perks, languages sit on the CEFR
 * ladder and education is a quest log.
 *
 * The motion is CSS: useReveal adds `.is-in` to each [data-reveal] block as it
 * scrolls in, and the slots, cells and quests inside it animate from that,
 * staggered by their `--i`. The site's reduce-motion switch already zeroes
 * every animation, so the end state is all that shows there.
 */

const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
const SLOT_ACCENTS = ["var(--cyan)", "var(--magenta)", "var(--violet)"];
const pad = (n: number) => String(n).padStart(2, "0");
const idx = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Skills() {
  const { t, tr } = useI18n();
  const scope = useReveal<HTMLElement>();
  const thisYear = new Date().getFullYear();

  return (
    <section id="skills" ref={scope} className="section">
      <div className="container">
        <header data-reveal>
          <span className="kicker">{t("skills.kicker")}</span>
          <h2 className="section-title">{t("skills.title")}</h2>
        </header>

        {/* hard skills: inventory slots */}
        <div className={styles.sectionHead} data-reveal>
          <span className={styles.pixelTag}>INVENTORY</span>
          <h3 className={styles.headTitle}>{t("skills.hard")}</h3>
          <span className={styles.dash} />
        </div>
        <div className={styles.slots}>
          {hardSkills.map((g, gi) => (
            <div
              key={tr(g.title)}
              className={styles.slotPanel}
              style={{ "--accent": SLOT_ACCENTS[gi % SLOT_ACCENTS.length] } as CSSProperties}
              data-reveal
              data-reveal-delay={String(gi * 0.1)}
            >
              <div className={styles.slotHead}>
                <span className={styles.slotNo}>SLOT {pad(gi + 1)}</span>
                <span className={styles.slotCount}>×{pad(g.items.length)}</span>
              </div>
              <h4 className={styles.slotTitle}>{tr(g.title)}</h4>
              <ul className={styles.slotGrid}>
                {g.items.map((it, i) => (
                  <li key={it} className={styles.slot} style={idx(i)}>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* AI skills: power-ups */}
        <div className={styles.power} data-reveal>
          <div className={styles.powerHead}>
            <span className={styles.powerTag}>POWER-UPS</span>
            <h3 className={styles.headTitle}>{t("skills.ai")}</h3>
          </div>
          {aiSkills.map((g) => (
            <div key={tr(g.title)} className={styles.powerGroup}>
              <h4 className={styles.groupTitle}>{tr(g.title)}</h4>
              <ul className={styles.powerGrid}>
                {g.items.map((it, i) => (
                  <li key={it} className={styles.powerUp} style={idx(i)}>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* soft skills: perks */}
        <div className={styles.sectionHead} data-reveal>
          <span className={`${styles.pixelTag} ${styles.pixelTagCyan}`}>PERKS</span>
          <h3 className={styles.headTitle}>{t("skills.soft")}</h3>
          <span className={styles.dash} />
        </div>
        <div className={styles.perks}>
          {softSkillGroups.map((g, gi) => (
            <div key={tr(g.title)} className={styles.perkPanel} data-reveal data-reveal-delay={String(gi * 0.1)}>
              <h4 className={styles.groupTitle}>{tr(g.title)}</h4>
              <ul className={styles.perkList}>
                {g.items.map((it, i) => (
                  <li key={it.en} className={styles.perk} style={idx(i)}>
                    <span className={styles.perkArrow} aria-hidden="true">
                      ▶
                    </span>
                    {tr(it)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* languages | education */}
        <div className={styles.infoRow}>
          <div className={`${styles.frame} ${styles.frameCyan}`} data-reveal>
            <div className={styles.frameHead}>
              <span className={styles.frameTag}>{t("skills.languages")}</span>
              <span className={styles.frameNote}>CEFR · A1 → C2</span>
            </div>
            <ul className={styles.langs}>
              {languages.map((l) => {
                const level = tr(l.level);
                const code = level.match(/[ABC][12]/)?.[0] ?? "";
                const reached = CEFR.indexOf(code);
                const label = level.split("·")[0].trim();
                return (
                  <li key={tr(l.name)} className={styles.lang} data-max={reached >= 4 ? "true" : undefined}>
                    <div className={styles.langRow}>
                      <span className={styles.langName}>{tr(l.name)}</span>
                      <span className={styles.langLv}>LV {code}</span>
                    </div>
                    <div className={styles.ladder} aria-label={`${tr(l.name)}: ${level}`} role="img">
                      {CEFR.map((c, i) => (
                        <span
                          key={c}
                          className={`${styles.rung} ${i <= reached ? styles.rungOn : ""}`}
                          style={idx(i)}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    <span className={styles.langLevel}>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={`${styles.frame} ${styles.frameMagenta}`} data-reveal data-reveal-delay="0.12">
            <div className={styles.frameHead}>
              <span className={styles.frameTag}>{t("skills.education")}</span>
              <span className={styles.frameNote}>QUEST LOG</span>
            </div>
            <ul className={styles.quests}>
              {education.map((e, i) => {
                const end = Number(e.period.match(/\d{4}/g)?.pop() ?? 0);
                const active = end > thisYear;
                return (
                  <li
                    key={`${e.institution} ${e.period}`}
                    className={`${styles.quest} ${active ? styles.questActive : ""}`}
                    style={idx(i)}
                  >
                    <span className={styles.questIcon} aria-hidden="true">
                      {active ? "▶" : "✓"}
                    </span>
                    <div className={styles.questText}>
                      <span className={styles.questDegree}>{tr(e.degree)}</span>
                      <span className={styles.questInst}>{e.institution}</span>
                    </div>
                    <div className={styles.questMeta}>
                      <span className={styles.questPeriod}>{e.period}</span>
                      <span className={styles.questStatus}>
                        {active ? t("skills.edu_active") : t("skills.edu_done")}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
