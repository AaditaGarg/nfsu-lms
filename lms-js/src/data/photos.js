/**
 * Programme and page photography. Real photos from Unsplash, used under the
 * Unsplash License (free to use; credit appreciated). Files are stored in
 * public/photos so the site doesn't depend on Unsplash being reachable.
 */
const u = (id, by, photo) => ({ src: `/photos/${id}.jpg`, by, url: `https://unsplash.com/photos/${photo}` });

export const PHOTOS = {
  hero: u("hero", "Trnava University", "f73b9710adba"),
  campus: u("campus", "CDC", "ba66accbc424"),
  "pgpd-crime-scene": u("pgpd-crime-scene", "David von Diemar", "c4b487f601f6"),
  "pgd-cyber-security": u("pgd-cyber-security", "FlyD", "3bbee52942c7"),
  "pgd-dna-csm": u("pgd-dna-csm", "Julia Koblitz", "0bea6508db6b"),
  "dfir-essentials": u("dfir-essentials", "Vincent Botta", "161ca9bcad58"),
  "malware-analysis": u("malware-analysis", "Chris Ried", "8466d910aaa4"),
  "cyber-law-evidence": u("cyber-law-evidence", "David Veksler", "8ec13dfa9b92"),
  "fingerprint-analysis": u("fingerprint-analysis", "Andrzej", "90784961592f"),
  "network-intrusion": u("network-intrusion", "Taylor Vick", "ef010cbdcc31"),
  "questioned-documents": u("questioned-documents", "Micah Boswell", "fcf1236421bc"),
  "mobile-forensics": u("mobile-forensics", "Priscilla Du Preez", "cefbba5ad692"),
  "osint-investigations": u("osint-investigations", "LinkedIn Sales Solutions", "40d9fc670acf"),
  "forensic-psychology-intro": u("forensic-psychology-intro", "Christina @ wocintechchat.com", "ea5300f94f21"),
};

/** The photo for a course: our curated photo first, then any uploaded cover. */
export function coursePhoto(course) {
  if (PHOTOS[course.id]) return PHOTOS[course.id];
  const src = course.image || course.thumbnailUrl;
  return src ? { src, by: null, url: null } : null;
}
