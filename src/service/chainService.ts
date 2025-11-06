interface AddEthereumChainParameter {
  chainId: string
  chainName: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
  rpcUrls: string[]
  blockExplorerUrls?: string[]
}

export const addChainToMetaMask = async (chainParams: AddEthereumChainParameter): Promise<void> => {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed')
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [chainParams],
    })
  } catch (error: any) {
    if (error.code === 4902) {
      // Chain doesn't exist in MetaMask, try to add it
      throw new Error('Failed to add chain to MetaMask. Please add it manually.')
    } else if (error.code === -32002) {
      throw new Error('Request already pending. Please check MetaMask.')
    } else {
      throw new Error(error.message || 'Failed to add chain to MetaMask')
    }
  }
}

export const switchChainInMetaMask = async (chainId: number): Promise<void> => {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed')
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    })
  } catch (error: any) {
    if (error.code === 4902) {
      // Chain not added to MetaMask
      throw new Error('Chain not found in MetaMask')
    } else {
      throw new Error(error.message || 'Failed to switch chain')
    }
  }
}

export const getChainInfo = (chainId: number): AddEthereumChainParameter | null => {
  // GameSmartChain configuration
  if (chainId === 1023) {
    return {
      chainId: `0x${chainId.toString(16)}`,
      chainName: 'GameSmartChain',
      nativeCurrency: {
        name: 'GSC',
        symbol: 'GSC',
        decimals: 18,
      },
      rpcUrls: ['https://rpc.gamesmartchain.com'],
      blockExplorerUrls: [],
    }
  }
  return null
}

