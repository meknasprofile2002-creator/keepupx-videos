import type { Genre } from "@/lib/types";

/** Exemples de concepts affichés sur le site vitrine. */
export const SHOWCASE: { title: string; genre: Genre; pitch: string; episodes: number }[] = [
  { title: "Le Septième Étage", genre: "horreur", pitch: "Chaque nuit à 3 h 07, l’ascenseur s’arrête à un étage absent des plans.", episodes: 8 },
  { title: "Dernière Commande", genre: "thriller", pitch: "Un livreur reçoit chaque soir une commande passée depuis son propre appartement.", episodes: 10 },
  { title: "Signal de Demain", genre: "science-fiction", pitch: "Une colonie martienne capte son propre appel au secours, daté de l’an prochain.", episodes: 12 },
  { title: "Page 112", genre: "romance", pitch: "Deux inconnus se répondent dans les marges d’un livre de bibliothèque.", episodes: 6 },
  { title: "Zéro Témoin", genre: "action", pitch: "Une cascadeuse à la retraite a une nuit pour faire traverser la ville à un témoin.", episodes: 9 },
  { title: "La Lune des Oublis", genre: "fantastique", pitch: "À chaque pleine lune, le village perd un souvenir. Sauf Maëlle.", episodes: 10 },
  { title: "Table 9", genre: "drame", pitch: "Trois frères rouvrent le restaurant de leur père et héritent de sa dernière dette.", episodes: 7 },
];
