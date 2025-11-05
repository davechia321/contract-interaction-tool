import { ContractInterface, Contract } from 'ethers'

export interface ContractFunction {
  name: string
  type: 'function' | 'constructor' | 'event' | 'fallback'
  inputs: Array<{
    name: string
    type: string
    internalType?: string
  }>
  outputs?: Array<{
    name: string
    type: string
    internalType?: string
  }>
  stateMutability?: 'pure' | 'view' | 'nonpayable' | 'payable'
}

export const parseAbi = (abiString: string): ContractInterface => {
  try {
    return JSON.parse(abiString)
  } catch (error) {
    throw new Error('Invalid ABI JSON format')
  }
}

export const getReadFunctions = (abi: ContractInterface): ContractFunction[] => {
  return (abi as unknown as any[]).filter(
    (item: any) =>
      item.type === 'function' &&
      (item.stateMutability === 'view' || item.stateMutability === 'pure')
  ) as ContractFunction[]
}

export const getWriteFunctions = (abi: ContractInterface): ContractFunction[] => {
  return (abi as unknown as any[]).filter(
    (item: any) =>
      item.type === 'function' &&
      item.stateMutability !== 'view' &&
      item.stateMutability !== 'pure'
  ) as ContractFunction[]
}

export const encodeFunctionInput = (functionAbi: ContractFunction, values: any[]): string => {
  const contract = new Contract('0x0000000000000000000000000000000000000000', [functionAbi])
  const fragment = contract.interface.getFunction(functionAbi.name)
  if (!fragment) {
    throw new Error(`Function ${functionAbi.name} not found in ABI`)
  }
  return contract.interface.encodeFunctionData(fragment, values)
}

export const decodeFunctionOutput = (functionAbi: ContractFunction, data: string): any => {
  const contract = new Contract('0x0000000000000000000000000000000000000000', [functionAbi])
  const fragment = contract.interface.getFunction(functionAbi.name)
  if (!fragment) {
    throw new Error(`Function ${functionAbi.name} not found in ABI`)
  }
  return contract.interface.decodeFunctionResult(fragment, data)
}

/**
 * Recursively converts BigInt values to strings for JSON serialization
 */
export const serializeBigInt = (value: any): any => {
  if (typeof value === 'bigint') {
    return value.toString()
  }
  if (Array.isArray(value)) {
    return value.map(serializeBigInt)
  }
  if (value && typeof value === 'object') {
    if (value instanceof Error) {
      return { message: value.message, name: value.name }
    }
    const result: any = {}
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        result[key] = serializeBigInt(value[key])
      }
    }
    return result
  }
  return value
}

/**
 * JSON.stringify with BigInt support
 */
export const stringifyWithBigInt = (value: any, space?: number): string => {
  return JSON.stringify(serializeBigInt(value), null, space)
}

