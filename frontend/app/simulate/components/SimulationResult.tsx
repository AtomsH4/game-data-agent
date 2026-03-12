// frontend/app/simulate/components/SimulationResult.tsx
"use client";

export default function SimulationResult({ result, onReset }: { result: any; onReset: () => void }) {
  const { decision, result: simResult, created_at } = result;

  const confidenceColors: Record<string, string> = {
    "极高": "text-green-600",
    "高": "text-green-600",
    "中高": "text-blue-600",
    "中": "text-yellow-600",
    "低": "text-orange-600",
    "极低": "text-red-600"
  };

  const riskColors: Record<string, string> = {
    "极低": "bg-green-100 text-green-800",
    "低": "bg-green-100 text-green-800",
    "中低": "bg-yellow-100 text-yellow-800",
    "中": "bg-orange-100 text-orange-800",
    "高": "bg-red-100 text-red-800",
    "极高": "bg-red-100 text-red-800"
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">模拟结果</h2>
        <button onClick={onReset} className="text-blue-600 hover:underline">
          新的模拟
        </button>
      </div>

      {/* 决策摘要 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-500">决策方案</div>
        <div className="font-medium">{decision.description}</div>
        <div className="text-sm text-gray-400 mt-1">
          生成时间：{new Date(created_at).toLocaleString("zh-CN")}
        </div>
      </div>

      {/* 预测指标 */}
      <div>
        <h3 className="font-medium mb-3">预测指标</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">指标</th>
                <th className="text-left py-2">当前值</th>
                <th className="text-left py-2">预测变化</th>
                <th className="text-left py-2">置信度</th>
              </tr>
            </thead>
            <tbody>
              {simResult.predictions.metrics.map((m: any, i: number) => (
                <tr key={i} className="border-b">
                  <td className="py-2">{m.name}</td>
                  <td className="py-2">{m.current}</td>
                  <td className="py-2 font-medium text-green-600">{m.change}</td>
                  <td className="py-2">
                    <span className={confidenceColors[m.confidence] || "text-gray-600"}>
                      {m.confidence}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {simResult.predictions.estimated_cost && (
          <div className="mt-3 text-sm">
            <span className="text-gray-500">预计成本：</span>
            <span className="font-medium">{simResult.predictions.estimated_cost}</span>
            {simResult.predictions.roi && (
              <>
                <span className="ml-4 text-gray-500">ROI：</span>
                <span className="font-medium text-green-600">{simResult.predictions.roi}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* AI 分析 */}
      <div>
        <h3 className="font-medium mb-3">AI 分析</h3>
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-gray-500">预测依据：</span>
            {simResult.analysis.basis}
          </div>
          <div>
            <span className="text-gray-500">正面因素：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.positive_factors.map((f: string, i: number) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-gray-500">风险因素：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.risk_factors.map((f: string, i: number) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-gray-500">建议：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.recommendations.map((r: string, i: number) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 置信度与风险 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-sm text-blue-600 mb-1">置信度</div>
          <div className={`text-2xl font-bold ${confidenceColors[simResult.confidence.level]}`}>
            {simResult.confidence.level}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            评分：{simResult.confidence.score}
          </div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">风险等级</div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${riskColors[simResult.risk_level.level]}`}>
            {simResult.risk_level.level}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {simResult.risk_level.description}
          </div>
        </div>
      </div>
    </div>
  );
}
