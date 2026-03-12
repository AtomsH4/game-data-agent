// frontend/app/simulate/components/HistoryList.tsx
"use client";

import { useEffect, useState } from "react";

interface HistoryItem {
  id: string;
  template_name: string;
  decision_summary: string;
  risk_level: string;
  confidence_level: string;
  created_at: string;
}

export default function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/simulation/simulations")
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setItems(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  const riskColors: Record<string, string> = {
    "极低": "bg-green-100 text-green-800",
    "低": "bg-green-100 text-green-800",
    "中低": "bg-yellow-100 text-yellow-800",
    "中": "bg-orange-100 text-orange-800",
    "高": "bg-red-100 text-red-800",
    "极高": "bg-red-100 text-red-800"
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="font-semibold mb-4">历史记录</h3>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">暂无模拟记录</p>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="p-3 border rounded-lg hover:bg-gray-50 transition">
              <div className="font-medium text-sm">{item.decision_summary}</div>
              <div className="flex items-center justify-between mt-2">
                <span className={`text-xs px-2 py-0.5 rounded ${riskColors[item.risk_level]}`}>
                  {item.risk_level}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleDateString("zh-CN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
