/**
 * Catálogo de jogos do GUILI CLOUD.
 *
 * Por enquanto é um arquivo estático. No Marco 2 (ver PLAN.md) ele passa a vir
 * do banco de dados, editável pela área do administrador.
 */

export type GameAvailability =
  /** O host ainda não confirmou que o jogo está instalado e testado. */
  | 'aguardando-host'
  /** Jogo pronto para transmissão quando o host estiver online. */
  | 'pronto'
  /** Temporariamente fora do catálogo. */
  | 'pausado'

export interface Game {
  slug: string
  title: string
  shortTitle: string
  studio: string
  year: number
  genres: string[]
  modes: string[]
  synopsis: string
  controls: string[]
  availability: GameAvailability
  /** Observações técnicas honestas sobre rodar o jogo no host. */
  hostNotes: string[]
  /** Cores da capa tipográfica (arte original, sem marcas do estúdio). */
  cover: { from: string; to: string; ink: string }
}

export const games: Game[] = [
  {
    slug: 'gta-v',
    title: 'Grand Theft Auto V',
    shortTitle: 'GTA V',
    studio: 'Rockstar Games',
    year: 2013,
    genres: ['Ação', 'Mundo aberto'],
    modes: ['Modo história (1 jogador por vez)'],
    synopsis:
      'Três protagonistas, uma cidade inteira e assaltos planejados em detalhe. Na GUILI CLOUD, um amigo por vez assume o controle enquanto os outros podem assistir na mesma sala.',
    controls: ['Controle Bluetooth/USB (recomendado)', 'Teclado e mouse', 'Toque na tela (layout a definir)'],
    availability: 'aguardando-host',
    hostNotes: [
      'GTA V não tem versão oficial para Android. No Motorola Edge 40 ele só roda por meio de uma camada de compatibilidade para jogos de PC, e o desempenho precisa ser testado antes de abrir para os amigos.',
      'Somente o modo história faz sentido aqui. O modo online exige a conta do dono do jogo e não deve ser compartilhado.',
      'Cada pessoa jogando usa a cópia do administrador. Confira os termos de uso do jogo antes de convidar amigos.',
    ],
    cover: { from: '#f0b44c', to: '#e2603f', ink: '#1a0f0a' },
  },
]

export function getGame(slug: string | undefined): Game | undefined {
  return games.find((g) => g.slug === slug)
}

export const availabilityLabel: Record<GameAvailability, string> = {
  'aguardando-host': 'Aguardando o host',
  pronto: 'Pronto para jogar',
  pausado: 'Pausado',
}
