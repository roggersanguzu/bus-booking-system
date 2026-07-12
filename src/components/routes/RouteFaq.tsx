"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { RouteFaq } from "@/types/route";

export function RouteFaqAccordion({ faqs }: { faqs: RouteFaq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="accordion">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div className={`accordion-item${isOpen ? " open" : ""}`} key={faq.question}>
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span className="accordion-trigger-text">
                <em className="accordion-tag">Route FAQ</em>
                {faq.question}
              </span>
              <Plus size={18} className="accordion-icon" />
            </button>
            <div className="accordion-content">
              <div className="accordion-inner">
                <p>{faq.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
