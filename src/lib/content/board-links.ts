/**
 * The profile links a board member can have, in the order the card shows them. One list for
 * the collection's fields, the mapping and the icons, so adding a network is one line here
 * plus its icon (`SocialIcon`) and its name in the dictionaries.
 */
export const BOARD_LINK_NETWORKS = ['website', 'linkedin', 'x', 'instagram', 'tiktok', 'facebook'] as const

export type BoardLinkNetwork = (typeof BOARD_LINK_NETWORKS)[number]

/** The admin's field labels. The site's own names are in the dictionaries (`about.boardLinks`). */
export const BOARD_LINK_LABELS: Record<BoardLinkNetwork, string> = {
  website: 'Website',
  linkedin: 'LinkedIn',
  x: 'X',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
}
