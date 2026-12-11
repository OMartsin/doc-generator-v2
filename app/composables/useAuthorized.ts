export function useAuthorized() {
  return useState('authorized', () => false)
}
