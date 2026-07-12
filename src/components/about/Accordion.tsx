"use client";
import { useState } from "react";
import { Plus } from "lucide-react";

type Item = { question: string; answer: string; tag?: string };

export function Accordion({ items }: { items: Item[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="accordion">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            className={`accordion-item ${isOpen ? "open" : ""}`}
            key={item.question}
          >
            <button
              className="accordion-trigger"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span className="accordion-trigger-text">
                {item.tag && <em className="accordion-tag">{item.tag}</em>}
                {item.question}
              </span>
              <Plus size={18} className="accordion-icon" />
            </button>
            <div className="accordion-content">
              <div className="accordion-inner">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
