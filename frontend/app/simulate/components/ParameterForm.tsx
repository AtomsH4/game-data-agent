// frontend/app/simulate/components/ParameterForm.tsx
"use client";

interface ParameterFormProps {
  template: any;
  parameters: Record<string, string>;
  setParameters: (p: Record<string, string>) => void;
  description: string;
  setDescription: (d: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  loading: boolean;
  error: string | null;
}

export default function ParameterForm({
  template,
  parameters,
  setParameters,
  description,
  setDescription,
  onSubmit,
  onBack,
  loading,
  error
}: ParameterFormProps) {
  const handleParamChange = (name: string, value: string) => {
    setParameters({ ...parameters, [name]: value });
  };

  const isValid = template.parameters
    .filter((p: any) => p.required)
    .every((p: any) => parameters[p.name]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">{template.name}</h2>
        <button onClick={onBack} className="text-blue-600 hover:underline">
          返回模板选择
        </button>
      </div>

      <div className="space-y-4 mb-6">
        {template.parameters.map((param: any) => (
          <div key={param.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {param.label}
              {param.required && <span className="text-red-500">*</span>}
            </label>
            {param.type === "select" ? (
              <select
                value={parameters[param.name] || ""}
                onChange={e => handleParamChange(param.name, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                required={param.required}
              >
                <option value="">请选择</option>
                {param.options?.map((opt: string) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type={param.type}
                value={parameters[param.name] || ""}
                onChange={e => handleParamChange(param.name, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          补充说明（可选）
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="可以补充描述你的决策方案..."
          className="w-full p-2 border border-gray-300 rounded-md h-24"
        />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md">
          {error}
        </div>
      )}

      <button
        onClick={onSubmit}
        disabled={!isValid || loading}
        className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 transition"
      >
        {loading ? "模拟中..." : "开始模拟"}
      </button>
    </div>
  );
}
