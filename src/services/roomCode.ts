/**
 * Formato dos códigos de sala: 6 caracteres sem letras ambíguas (0/O, 1/I/L),
 * exibidos como ABC-234. A geração definitiva acontece no servidor.
 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const ROOM_CODE_LENGTH = 6

export function normalizeRoomCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH)
}

export function formatRoomCode(code: string): string {
  const c = normalizeRoomCode(code)
  return c.length > 3 ? `${c.slice(0, 3)}-${c.slice(3)}` : c
}

export function validateRoomCode(code: string): string | null {
  const c = normalizeRoomCode(code)
  if (c.length < ROOM_CODE_LENGTH) return `O código tem ${ROOM_CODE_LENGTH} caracteres.`
  const bad = [...c].find((ch) => !ROOM_CODE_ALPHABET.includes(ch))
  if (bad) return `O caractere "${bad}" não é usado em códigos (evitamos 0, O, 1, I e L).`
  return null
}
