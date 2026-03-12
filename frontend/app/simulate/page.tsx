// frontend/app/simulate/page.tsx
"use client";

import { useState } from "react";
import TemplateSelector from "./components/TemplateSelector";
import ParameterForm from "./components/ParameterForm";
import SimulationResult from "./components/SimulationResult";
import HistoryList from "./components/HistoryList";
import { DashboardLayout } from "@/components/DashboardLayout";

interface Template {
  id: string;
  name: string;
  description: string;
  parameters: any[];
}

export default function SimulatePage() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedTemplate) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/simulation/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_id: selectedTemplate.id,
          parameters,
          description
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "模拟失败");
      }
      setResult(data);
    } catch (err: any) {
      setError(err.message || "抱歉，发生了错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedTemplate(null);
    setParameters({});
    setDescription("");
    setResult(null);
    setError(null);
  };

  return (
    <DashboardLayout>
      <div className="h-full">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">AI 决策模拟</h1>
            <p className="text-sm text-gray-500 mt-1">决策沙盘推演，预测业务影响</p>
          </div>
        </header>

        {/* Content */}
        <div className="container mx-auto px-6 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {!selectedTemplate ? (
                <TemplateSelector onSelect={setSelectedTemplate} />
              ) : result ? (
                <SimulationResult result={result} onReset={handleReset} />
              ) : (
                <ParameterForm
                  template={selectedTemplate}
                  parameters={parameters}
                  setParameters={setParameters}
                  description={description}
                  setDescription={setDescription}
                  onSubmit={handleSubmit}
                  onBack={() => setSelectedTemplate(null)}
                  loading={loading}
                  error={error}
                />
              )}
            </div>

            {/* Sidebar - History */}
            <div className="lg:col-span-1">
              <HistoryList />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
