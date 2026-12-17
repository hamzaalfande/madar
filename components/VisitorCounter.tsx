"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "madar_visitor_id";

export default function VisitorCounter({ prominent = false }: { prominent?: boolean }) {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let visitorId = "";
    try {
      visitorId = window.localStorage.getItem(STORAGE_KEY) || "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId)) {
        visitorId = window.crypto.randomUUID();
        window.localStorage.setItem(STORAGE_KEY, visitorId);
      }
    } catch {
      return;
    }

    let cancelled = false;
    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Visitor count unavailable");
        return response.json();
      })
      .then((data: { totalVisitors?: number }) => {
        if (!cancelled && Number.isSafeInteger(data.totalVisitors) && (data.totalVisitors ?? -1) >= 0) {
          setTotal(data.totalVisitors as number);
        }
      })
      .catch(() => {
        if (!cancelled) setTotal(null);
      });

    return () => { cancelled = true; };
  }, []);

  if (total === null) return null;

  if (prominent) {
    return (
      <div className="visitor-stat-card" aria-label={`إجمالي الزوار الفريدين: ${total.toLocaleString("ar")}`}>
        <span className="visitor-stat-orbit" aria-hidden="true">✳</span>
        <span className="visitor-stat-label">أثر مَدار في العقول</span>
        <strong className="visitor-stat-number" dir="ltr">{total.toLocaleString("en-US")}</strong>
        <span className="visitor-stat-caption">زائر فريد حتى الآن</span>
        <span className="visitor-stat-foot">MADAR / VISITORS</span>
      </div>
    );
  }

  return (
    <span className="visitor-margin" aria-label={`عدد الزوار الفريدين ${total.toLocaleString("ar")}`}>
      <span aria-hidden="true">◉</span>
      <span>{total.toLocaleString("en-US")}</span>
    </span>
  );
}
