import { WagmiProvider, createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { defineChain } from 'viem'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { metaMask } from 'wagmi/connectors'
import { ContractProvider } from './context/ContractContext'
import { WalletConnect } from './components/WalletConnect'
import { ChainSelect } from './components/ChainSelect'
import { ContractInput } from './components/ContractInput'
import { ContractInteractor } from './components/ContractInteractor'

const gameSmartChain = defineChain({
  id: 1023,
  name: 'GameSmartChain',
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.gamesmartchain.com'],
    },
  },
  blockExplorers: {
    default: {
      name: 'GameSmartChain Explorer',
      url: '',
    },
  },
})

const config = createConfig({
  chains: [mainnet, sepolia, gameSmartChain],
  connectors: [metaMask()],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [gameSmartChain.id]: http('https://rpc.gamesmartchain.com'),
  },
})

const queryClient = new QueryClient()

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ContractProvider>
          <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-semibold text-gray-900">Contract Interactor</h1>
                    <p className="text-xs text-gray-500 mt-0.5">Interact with smart contracts</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <ChainSelect />
                    <WalletConnect />
                  </div>
                </div>
              </div>
            </header>

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-6xl">
              <ContractInput />
              <ContractInteractor />
            </main>
          </div>
        </ContractProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App

