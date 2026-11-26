"use client";

import { useMemo, useState } from "react";
import { FAQS, TOPICS } from "@/lib/data/help";
import styles from "@/app/shop/help/help.module.css";

/** Search box, topic chips and accordion. Filters by text and by selected topic. */
export default function FaqList() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => (!topic || f.topic === topic) && (!q || `${f.question} ${f.answer}`.toLowerCase().includes(q)));
  }, [query, topic]);

  return (
    <>
      <div className={styles.search}>
        <label htmlFor="help-search" className="visually-hidden">
          Search help articles
        </label>
        <input id="help-search" type="search" placeholder="Search for help" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className={styles.topics} role="group" aria-label="Help topics">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            className={`${styles.topic}${topic === t ? ` ${styles.topicOn}` : ""}`}
            aria-pressed={topic === t}
            onClick={() => setTopic(topic === t ? null : t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className={styles.faqs} id="faq">
        {visible.length === 0 && <p className={styles.empty}>No articles match your search. Try another word or contact us below.</p>}
        {visible.map((f) => (
          <details key={f.id} className={styles.faq}>
            <summary>
              <span className={styles.faqTopic}>{f.topic}</span>
              {f.question}
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}
