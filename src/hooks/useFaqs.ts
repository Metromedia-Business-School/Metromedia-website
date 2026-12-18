import { useEffect, useState } from "react";
import { DEFAULT_FAQS, type DefaultFaqItem } from "@/data/faqData";
import { cachedFetch } from "@/lib/cache";
import { listFaqs } from "@/services/faqs.service";

export function useFaqs(): DefaultFaqItem[] {
  const [faqs, setFaqs] = useState<DefaultFaqItem[]>(DEFAULT_FAQS);

  useEffect(() => {
    cachedFetch("faqs", listFaqs, [], 15_000).then((remote) => {
      if (remote.length > 0) {
        setFaqs(
          remote.map((item, idx) => ({
            question: item.question,
            answer: item.answer,
            sort_order: item.sort_order ?? idx + 1,
          }))
        );
      }
    });
  }, []);

  return faqs;
}
