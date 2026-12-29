// Empêche un autre site d'afficher ce portfolio dans un cadre pour piéger les visiteurs.
if (self !== top) {
  document.documentElement.style.display = "none";
  try { top.location.href = self.location.href; } catch { }
}
