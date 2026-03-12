// frontend/app/simulate/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import TemplateSelector from "./components/TemplateSelector";
import ParameterForm from "./components/ParameterForm";
import SimulationResult from "./components/SimulationResult";
import HistoryList from "./components/HistoryList";
import { Brain } from "lucide-react";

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
    <div className="min-h-screen bg-gray-50">
      {/* Simple Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">AI 决策平台</span>
            </Link>
            <nav className="flex items-center gap-6">
              <Link href="/" className="text-gray-600 hover:text-purple-600 font-medium">经营概览</Link>
              <Link href="/query" className="text-gray-600 hover:text-purple-600 font-medium">智能问答</Link>
              <span className="text-purple-600 font-medium">决策模拟</span>
              <Link href="/reports" className="text-gray-600 hover:text-purple-600 font-medium">报告管理</Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">AI 决策模拟</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：模拟工具 */}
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

          {/* 右侧：历史记录 */}
          <div className="lg:col-span-1">
            <HistoryList />
          </div>
        </div>
      </div>
    </div>
  );
}
