import { useState } from 'react'
import { ContractFunction, stringifyWithBigInt } from '../service/contractService'

interface FunctionInputProps {
  func: ContractFunction
  onSubmit: (values: any[]) => Promise<any>
  isRead?: boolean
}

export const FunctionInput = ({ func, onSubmit, isRead = false }: FunctionInputProps) => {
  const [values, setValues] = useState<{ [key: number]: string }>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string>('')
  const [isExpanded, setIsExpanded] = useState(false)

  const handleInputChange = (index: number, value: string) => {
    setValues({ ...values, [index]: value })
  }

  const parseValue = (type: string, value: string): any => {
    if (!value) return ''
    
    if (type.includes('uint') || type.includes('int')) {
      return value
    }
    if (type === 'bool') {
      return value === 'true'
    }
    if (type === 'address') {
      return value
    }
    if (type.includes('bytes')) {
      return value
    }
    if (type.includes('[]')) {
      try {
        return JSON.parse(value)
      } catch {
        return value.split(',').map((v) => v.trim())
      }
    }
    return value
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const parsedValues = func.inputs.map((input, index) =>
        parseValue(input.type, values[index] || '')
      )

      const result = await onSubmit(parsedValues)
      setResult(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Execution failed')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const getFunctionSignature = () => {
    const inputs = func.inputs.map((input, index) => 
      `${input.name || `param${index}`}: ${input.type}`
    ).join(', ')
    const outputs = func.outputs && func.outputs.length > 0
      ? ` → ${func.outputs.map((o, i) => `${o.name || `output${i}`}: ${o.type}`).join(', ')}`
      : ''
    return `${func.name}(${inputs})${outputs}`
  }

  return (
    <div className="bg-white border border-gray-200 rounded mb-3 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <svg
            className={`w-4 h-4 text-gray-500 flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="font-mono text-sm text-gray-900 truncate flex-1">{func.name}</span>
          <span className={`px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ${
            isRead 
              ? 'bg-blue-100 text-blue-700' 
              : 'bg-orange-100 text-orange-700'
          }`}>
            {isRead ? 'read' : 'write'}
          </span>
        </div>
        {func.inputs.length > 0 && (
          <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
            {func.inputs.length} {func.inputs.length === 1 ? 'param' : 'params'}
          </span>
        )}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200">
          <div className="pt-4">
            <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
              <div className="text-xs font-semibold text-gray-500 mb-1.5">FUNCTION SIGNATURE</div>
              <div className="text-xs font-mono text-gray-700 break-all">{getFunctionSignature()}</div>
            </div>

            {func.inputs.length > 0 && (
              <div className="space-y-3 mb-4">
                {func.inputs.map((input, index) => (
                  <div key={index}>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      {input.name || `param${index}`} <span className="text-gray-500 font-mono">({input.type})</span>
                    </label>
                    <input
                      type="text"
                      value={values[index] || ''}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      placeholder={`Enter ${input.type}`}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono bg-white"
                    />
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full px-4 py-2.5 rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isRead
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-orange-600 text-white hover:bg-orange-700'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Executing...
                </span>
              ) : (
                isRead ? 'Query' : 'Write'
              )}
            </button>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm">
                <div className="font-medium text-red-800 mb-1">Error</div>
                <div className="text-red-700">{error}</div>
              </div>
            )}

            {result !== null && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                <div className="text-xs font-semibold text-green-800 mb-2">Result:</div>
                <pre className="whitespace-pre-wrap break-all text-xs text-gray-800 font-mono bg-white p-2 rounded border border-green-200 overflow-x-auto max-h-64 overflow-y-auto">
                  {stringifyWithBigInt(result, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

