import { useState } from 'react'
import { useContract } from '../context/ContractContext'
import { parseAbi } from '../service/contractService'

export const ContractInput = () => {
  const { abi, address, setAbi, setAddress } = useContract()
  const [abiText, setAbiText] = useState<string>('')
  const [error, setError] = useState<string>('')

  const handleAbiSubmit = () => {
    try {
      setError('')
      const parsed = parseAbi(abiText)
      setAbi(parsed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse ABI')
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        setError('')
        const parsed = parseAbi(content)
        setAbi(parsed)
        setAbiText(content)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse ABI file')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="bg-white border border-gray-200 rounded mb-6">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-900">Contract Information</h2>
      </div>
      <div className="p-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Contract Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x..."
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Contract ABI
          </label>
          <div className="mb-2">
            <label className="flex items-center justify-center w-full px-3 py-2 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 transition-colors text-sm">
              <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-gray-600">Upload JSON file</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
          <textarea
            value={abiText}
            onChange={(e) => setAbiText(e.target.value)}
            placeholder="Paste ABI JSON here..."
            rows={8}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs font-mono bg-white resize-none"
          />
          {error && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
              {error}
            </div>
          )}
          <button
            onClick={handleAbiSubmit}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Load ABI
          </button>
        </div>

        {abi && (
          <div className="p-3 bg-green-50 border border-green-200 rounded text-xs">
            <div className="font-medium text-green-800">✓ ABI loaded successfully</div>
            <div className="text-green-700 mt-0.5">{abi.length} items found</div>
          </div>
        )}
      </div>
    </div>
  )
}

