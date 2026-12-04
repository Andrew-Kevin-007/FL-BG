"use client";

import { useMemo, useState } from "react";
import { FAQS, TOPICS } from "@/lib/data/help";
import styles from "./help.module.css";

export default function FaqList() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => (!topic || f.topic === topic) && (!q || `${f.question} ${f.answer}`.toLowerCase().includes(q)));
  }, [query, topic]);

  return (
    <>
      <div className={styles.tools}>
        <label htmlFor="help-search" className="visually-hidden">
          Search help articles
        </label>
        <input id="help-search" type="search" placeholder="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filter by topic" value={topic ?? ""} onChange={(e) => setTopic(e.target.value || null)}>
          <option value="">All topics</option>
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className={styles.faqs} id="faq">
        {visible.length === 0 && <p className={styles.empty}>No articles match your search. Try another word or contact us below.</p>}
        {visible.map((f) => (
          <details key={f.id} className={styles.faq}>
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}
