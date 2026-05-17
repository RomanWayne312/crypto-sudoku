export type PlayFunAdapter = {
  connectWallet: () => Promise<void>
  submitScore: (score: number) => Promise<void>
}

let adapter: PlayFunAdapter | null = null

export function registerPlayFunAdapter(nextAdapter: PlayFunAdapter): void {
  adapter = nextAdapter
}

export function getPlayFunAdapter(): PlayFunAdapter | null {
  return adapter
}
