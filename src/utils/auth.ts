const PASSWORD_HASH = 'YOUR_SHA256_HASH_HERE'

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password: string): Promise<boolean> {
  const hash = await hashPassword(password)
  return hash === PASSWORD_HASH
}

export function isAuthenticated(): boolean {
  return sessionStorage.getItem('mp-auth') === 'true'
}

export function login(): void {
  sessionStorage.setItem('mp-auth', 'true')
}

export function logout(): void {
  sessionStorage.removeItem('mp-auth')
}

/**
 * Návod na změnu hesla:
 * 1. Otevři browser konzoli na libovolné stránce (F12)
 * 2. Spusť: 
 *    const encoder = new TextEncoder();
 *    const data = encoder.encode('TVÉ_HESLO');
 *    crypto.subtle.digest('SHA-256', data).then(h => 
 *      console.log(Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join(''))
 *    );
 * 3. Zkopíruj výsledek do konstanty PASSWORD_HASH v src/utils/auth.ts
 */
