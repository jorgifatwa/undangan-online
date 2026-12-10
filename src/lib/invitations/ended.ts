/** Penanda undangan yang isinya sudah dihapus karena masa aktif habis (slug diganti). */
export const ENDED_SLUG_PREFIX = "berakhir-";

export const isEndedSlug = (slug: string) => slug.startsWith(ENDED_SLUG_PREFIX);
