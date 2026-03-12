// frontend/app/simulate/components/TemplateSelector.tsx
"use client";

import { useEffect, useState } from "react";

interface Template {
  id: string;
  name: string;
  description: string;
  parameters: any[];
}

const TEMPLATE_ICONS: Record<string, string> = {
  retention_activity: "📊",
  onboarding_optimization: "👶",
  monetization_activity: "💰",
  feature_launch: "🚀"
};

export default function TemplateSelector({ onSelect }: { onSelect: (t: Template) => void }) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/simulation/templates")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTemplates(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">选择决策模板</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {templates.map(template => (
          <button
            key={template.id}
            onClick={() => onSelect(template)}
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
          >
            <div className="text-3xl mb-2">{TEMPLATE_ICONS[template.id] || "📋"}</div>
            <div className="font-medium">{template.name}</div>
            <div className="text-sm text-gray-500 mt-1">{template.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
