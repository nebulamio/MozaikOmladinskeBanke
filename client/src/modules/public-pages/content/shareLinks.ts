/** Adrese na kojima društvene mreže primaju link za objavu; naslov, opis i sliku same čitaju sa stranice. */
export function getShareLinks(url: string, title: string) {
  const link = encodeURIComponent(url);
  return [
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${link}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    { name: "X (Twitter)", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${link}` },
  ];
}
