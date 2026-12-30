"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Arrow from "@/components/ui/Arrow";
import { FAQS, TOPICS } from "@/lib/data/help";
import styles from "./help.module.css";

export default function FaqList() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const search = useRef<HTMLInputElement>(null);
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const visible = FAQS.filter(f => {
    if (topic && f.topic !== topic) return false;
    const text = `${f.topic} ${f.question} ${f.answer}`.toLowerCase();
    return words.every(word => text.includes(word));
  });

  return (
    <>
      <div className={styles.tools}>
        <label htmlFor="help-search" className="visually-hidden">
          Search help articles
        </label>
        <input id="help-search" ref={search} type="search" placeholder="Search questions" value={query} maxLength={100} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filter by topic" value={topic ?? ""} onChange={(e) => setTopic(e.target.value || null)}>
          <option value="">All topics</option>
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className={styles.filters}>
        <span role="status">{visible.length === 0 ? "No matching questions" : `${visible.length} ${visible.length === 1 ? "question" : "questions"}`}</span>
        {(query || topic) && <button type="button" onClick={() => {
          setTopic(null);
          setQuery("");
          search.current?.focus();
        }}>Clear filters</button>}
      </div>
      <div className={styles.faqs} id="faq">
        {visible.length === 0 && <p className={styles.empty}>Try a shorter search, such as “size” or “delivery”, or clear the filters to see all questions.</p>}
        {visible.map((f) => (
          <details key={f.id} className={styles.faq}>
            <summary>{f.question}<span className={styles.toggle} aria-hidden="true" /></summary>
            <p>{f.answer}{f.link && <Link href={f.link.href}>{f.link.label} <Arrow diagonal /></Link>}</p>
          </details>
        ))}
      </div>
    </>
  );
}
