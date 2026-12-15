import * as migration_20261008_035238_initial from './20261008_035238_initial'
import * as migration_20261008_000000_submissions from './20261008_000000_submissions'
import * as migration_20261117_161706_events_sponsors from './20261117_161706_events_sponsors'
import * as migration_20261117_185038_cms_fields_byline_stats_press from './20261117_185038_cms_fields_byline_stats_press'
import * as migration_20261117_200331_home_page_copy from './20261117_200331_home_page_copy'
import * as migration_20261117_200500_submissions_lock_rels from './20261117_200500_submissions_lock_rels'
import * as migration_20261208_162100_page_text_cms_copy from './20261208_162100_page_text_cms_copy'
import * as migration_20261208_164519_jury_nominations from './20261208_164519_jury_nominations'
import * as migration_20261210_141500_media_storage_prefix from './20261210_141500_media_storage_prefix'
import * as migration_20261210_150000_media_alt_optional from './20261210_150000_media_alt_optional'
import * as migration_20261210_155925_hero_links_board_socials from './20261210_155925_hero_links_board_socials'
import * as migration_20261211_135436_cutover_drop_retired from './20261211_135436_cutover_drop_retired'
import * as migration_20261214_002129_jury_page_body from './20261214_002129_jury_page_body'
import * as migration_20261215_005505_jury_sections from './20261215_005505_jury_sections'

export const migrations = [
  {
    up: migration_20261008_035238_initial.up,
    down: migration_20261008_035238_initial.down,
    name: '20261008_035238_initial',
  },
  {
    up: migration_20261008_000000_submissions.up,
    down: migration_20261008_000000_submissions.down,
    name: '20261008_000000_submissions',
  },
  {
    up: migration_20261117_161706_events_sponsors.up,
    down: migration_20261117_161706_events_sponsors.down,
    name: '20261117_161706_events_sponsors',
  },
  {
    up: migration_20261117_185038_cms_fields_byline_stats_press.up,
    down: migration_20261117_185038_cms_fields_byline_stats_press.down,
    name: '20261117_185038_cms_fields_byline_stats_press',
  },
  {
    up: migration_20261117_200331_home_page_copy.up,
    down: migration_20261117_200331_home_page_copy.down,
    name: '20261117_200331_home_page_copy',
  },
  {
    up: migration_20261117_200500_submissions_lock_rels.up,
    down: migration_20261117_200500_submissions_lock_rels.down,
    name: '20261117_200500_submissions_lock_rels',
  },
  {
    up: migration_20261208_162100_page_text_cms_copy.up,
    down: migration_20261208_162100_page_text_cms_copy.down,
    name: '20261208_162100_page_text_cms_copy',
  },
  {
    up: migration_20261208_164519_jury_nominations.up,
    down: migration_20261208_164519_jury_nominations.down,
    name: '20261208_164519_jury_nominations',
  },
  {
    up: migration_20261210_141500_media_storage_prefix.up,
    down: migration_20261210_141500_media_storage_prefix.down,
    name: '20261210_141500_media_storage_prefix',
  },
  {
    up: migration_20261210_150000_media_alt_optional.up,
    down: migration_20261210_150000_media_alt_optional.down,
    name: '20261210_150000_media_alt_optional',
  },
  {
    up: migration_20261210_155925_hero_links_board_socials.up,
    down: migration_20261210_155925_hero_links_board_socials.down,
    name: '20261210_155925_hero_links_board_socials',
  },
  {
    up: migration_20261211_135436_cutover_drop_retired.up,
    down: migration_20261211_135436_cutover_drop_retired.down,
    name: '20261211_135436_cutover_drop_retired',
  },
  {
    up: migration_20261214_002129_jury_page_body.up,
    down: migration_20261214_002129_jury_page_body.down,
    name: '20261214_002129_jury_page_body',
  },
  {
    up: migration_20261215_005505_jury_sections.up,
    down: migration_20261215_005505_jury_sections.down,
    name: '20261215_005505_jury_sections',
  },
]
