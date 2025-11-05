import React, { createContext, useContext, useState, ReactNode } from 'react'

interface ContractContextType {
  abi: any[] | null
  address: string
  setAbi: (abi: any[] | null) => void
  setAddress: (address: string) => void
}

const ContractContext = createContext<ContractContextType | undefined>(undefined)

export const ContractProvider = ({ children }: { children: ReactNode }) => {
  const [abi, setAbi] = useState<any[] | null>(null)
  const [address, setAddress] = useState<string>('')

  return (
    <ContractContext.Provider value={{ abi, address, setAbi, setAddress }}>
      {children}
    </ContractContext.Provider>
  )
}

export const useContract = () => {
  const context = useContext(ContractContext)
  if (context === undefined) {
    throw new Error('useContract must be used within a ContractProvider')
  }
  return context
}

