import { useAccount } from 'wagmi'
import { Contract, BrowserProvider } from 'ethers'
import { useContract } from '../context/ContractContext'
import { getReadFunctions, getWriteFunctions, ContractFunction, serializeBigInt } from '../service/contractService'
import { FunctionInput } from './FunctionInput'
import { useState, useEffect } from 'react'

export const ContractInteractor = () => {
  const { abi, address } = useContract()
  const { address: walletAddress, isConnected } = useAccount()
  const [readFunctions, setReadFunctions] = useState<ContractFunction[]>([])
  const [writeFunctions, setWriteFunctions] = useState<ContractFunction[]>([])

  useEffect(() => {
    if (abi) {
      setReadFunctions(getReadFunctions(abi))
      setWriteFunctions(getWriteFunctions(abi))
    } else {
      setReadFunctions([])
      setWriteFunctions([])
    }
  }, [abi])

  if (!abi || !address) {
    return (
      <div className="bg-white border border-gray-200 rounded p-8 text-center">
        <p className="text-gray-600 text-sm">Please provide contract address and ABI to interact with the contract</p>
      </div>
    )
  }

  const handleReadFunction = async (func: ContractFunction, values: any[]) => {
    if (!window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(address, abi, provider)

    try {
      const result = await contract[func.name](...values)
      
      // Convert BigInt values to strings for serialization
      const serializedResult = serializeBigInt(result)
      
      if (Array.isArray(serializedResult) && serializedResult.length === 1) {
        return serializedResult[0]
      }
      return serializedResult
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Contract call failed')
    }
  }

  const handleWriteFunction = async (func: ContractFunction, values: any[]) => {
    if (!isConnected || !walletAddress) {
      throw new Error('Please connect your wallet first')
    }

    if (!window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    const provider = new BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new Contract(address, abi, signer)

    try {
      const tx = await contract[func.name](...values)
      // Convert BigInt values to strings for serialization
      return serializeBigInt({ transactionHash: tx.hash, ...tx })
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Transaction failed')
    }
  }

  return (
    <div className="space-y-6">
      {readFunctions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">Read Contract</h2>
            <p className="text-xs text-gray-500 mt-0.5">{readFunctions.length} function{readFunctions.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-4">
            {readFunctions.map((func, index) => (
              <FunctionInput
                key={`read-${index}`}
                func={func}
                onSubmit={(values) => handleReadFunction(func, values)}
                isRead={true}
              />
            ))}
          </div>
        </div>
      )}

      {writeFunctions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">Write Contract</h2>
            <p className="text-xs text-gray-500 mt-0.5">{writeFunctions.length} function{writeFunctions.length !== 1 ? 's' : ''}</p>
          </div>
          {!isConnected && (
            <div className="mx-4 mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm">
              <div className="font-medium text-yellow-800 mb-1">⚠️ Wallet Not Connected</div>
              <div className="text-yellow-700">Please connect your wallet to execute write functions</div>
            </div>
          )}
          <div className="p-4">
            {writeFunctions.map((func, index) => (
              <FunctionInput
                key={`write-${index}`}
                func={func}
                onSubmit={(values) => handleWriteFunction(func, values)}
                isRead={false}
              />
            ))}
          </div>
        </div>
      )}

      {readFunctions.length === 0 && writeFunctions.length === 0 && (
        <div className="bg-white border border-gray-200 rounded p-8 text-center">
          <p className="text-gray-600 text-sm">No functions found in the provided ABI</p>
        </div>
      )}
    </div>
  )
}

