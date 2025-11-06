import { useChainId, useSwitchChain, useChains } from 'wagmi'
import { useState } from 'react'
import { addChainToMetaMask, getChainInfo } from '../service/chainService'

export const ChainSelect = () => {
  const chainId = useChainId()
  const { switchChain, isPending } = useSwitchChain()
  const chains = useChains()
  const [error, setError] = useState<string | null>(null)
  const [isAddingChain, setIsAddingChain] = useState(false)

  const handleChainChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newChainId = parseInt(e.target.value)
    if (newChainId === chainId) return

    setError(null)
    
    // Check if this is a custom chain that might need to be added to MetaMask
    const chainInfo = getChainInfo(newChainId)
    const isCustomChain = chainInfo !== null

    try {
      // Try to switch chain
      await switchChain({ chainId: newChainId })
    } catch (switchError: any) {
      // If switch fails, check if it's because the chain is not in MetaMask
      const errorMessage = switchError?.message || ''
      const errorCode = switchError?.code
      
      if (
        errorCode === 4902 || 
        errorMessage.includes('not found') || 
        errorMessage.includes('Unrecognized chain') ||
        errorMessage.includes('Unsupported chain')
      ) {
        // Chain not found in MetaMask, try to add it
        if (isCustomChain && chainInfo) {
          setIsAddingChain(true)
          try {
            await addChainToMetaMask(chainInfo)
            // After adding, try switching again
            await switchChain({ chainId: newChainId })
          } catch (addError: any) {
            setError(addError.message || 'Failed to add chain to MetaMask. Please add it manually.')
          } finally {
            setIsAddingChain(false)
          }
        } else {
          setError('Chain not found in MetaMask. Please add it manually.')
        }
      } else {
        setError(switchError.message || 'Failed to switch chain')
      }
    }
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="chain-select" className="text-xs text-gray-600 font-medium">
        Chain:
      </label>
      <select
        id="chain-select"
        value={chainId}
        onChange={handleChainChange}
        disabled={isPending || isAddingChain}
        className="px-3 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {chains.map((chain) => (
          <option key={chain.id} value={chain.id}>
            {chain.name}
          </option>
        ))}
      </select>
      {isPending && (
        <span className="text-xs text-gray-500">Switching...</span>
      )}
      {isAddingChain && (
        <span className="text-xs text-blue-600">Adding to MetaMask...</span>
      )}
      {error && (
        <span className="text-xs text-red-600" title={error}>
          Error
        </span>
      )}
    </div>
  )
}

