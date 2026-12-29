/* TOUT LE CONTENU DU SITE SE MODIFIE ICI.
   medias : "" = emplacement vide. Mettre le chemin d'une image (JPG, PNG, WebP) ou d'une vidéo (MP4) pour le remplir.
   Une vidéo medias/x.mp4 utilise l'image medias/x.jpg comme couverture.
   drive: lien Google Drive d'une vidéo lourde ; medias contient alors son image d'aperçu, cliquable.
   ratio: "4/5" = proportions du cadre ; entier: true = image montrée en entier, sans recadrage.
   client, objectif, role, resultat, lien : s'affichent seulement s'ils sont remplis.
   ouvert: false = sous-catégorie prête mais masquée (à ouvrir avec au moins 4 bons contenus). */
const vide = n => Array(n).fill("");
window.PORTFOLIO = {
  portrait: "medias/portrait.png",
  contact: { email: "georgesayet7@gmail.com", whatsapp: "+225 01 01 60 54 77", linkedin: "https://www.linkedin.com/in/georges-ayet-22a2301a1",
    instagram: "https://www.instagram.com/steak_frites_re/", facebook: "https://www.facebook.com/share/1CcvMCGjwM/" },
  rubriques: [
    { id: "photographie", nom: "Photographie", texte: "Des images au plus près des gens : une campagne de marque, des cérémonies officielles, un salon professionnel, une journée d'équipe, des fêtes privées, un match de quartier.",
      sous: [
        { nom: "Campagne de marque", ouvert: true, format: "photo", projets: [{ titre: "Quizz Party GASTRONOMIE", note: "Photos de campagne pour l'édition Gastronomie du quizz de La Quizzine : la brigade, le bar et le service, avant la soirée du 2 août 2025.", medias: ["medias/photos/cuisine-1.jpg", "medias/photos/cuisine-2.jpg", "medias/photos/cuisine-3.jpg", "medias/photos/cuisine-4.jpg", "medias/photos/cuisine-5.jpg"] },
          { titre: "Des photos aux publications", note: "Les teasers, puis l'affiche de la soirée.", format: "libre", base: 268, medias: ["medias/social/cv/quizz-4.jpg", "medias/social/cv/quizz-1.jpg", "medias/social/cv/quizz-2.jpg", "medias/social/cv/quizz-3.jpg", "medias/social/quizz-party.jpg"], ratios: [.8, .8, .8, .8, .8] }] },
        { nom: "Événementiel", ouvert: true, format: "photo", projets: [{ titre: "La soirée de la future mariée", note: "L'ambiance, les invitées, la décoration de table.", medias: ["medias/photos/mariee-1.jpg", "medias/photos/mariee-2.jpg", "medias/photos/mariee-3.jpg", "medias/photos/mariee-4.jpg", "medias/photos/mariee-5.jpg"] }] },
        { nom: "Événements institutionnels", ouvert: true, format: "libre", projets: [
          { titre: "Visite officielle à la CNMCI", note: "Chambre Nationale de Métiers de Côte d'Ivoire : l'arrivée, les échanges, les portraits.", base: 207, medias: ["medias/photos/institutionnel-1.jpg", "medias/photos/institutionnel-2.jpg", "medias/photos/institutionnel-3.jpg"], ratios: [1.781, 1.781, 1.781] },
          { titre: "Cérémonie officielle", note: "L'accueil des autorités et le premier rang.", base: 246, medias: ["medias/photos/institutionnel-10.jpg", "medias/photos/institutionnel-12.jpg", "medias/photos/institutionnel-11.jpg"], ratios: [1.5, 1.5, 1.5] },
          { titre: "Autour de la cérémonie", note: "Les invités, avant et pendant les discours.", base: 181, medias: ["medias/photos/institutionnel-8.jpg", "medias/photos/institutionnel-9.jpg", "medias/photos/institutionnel-6.jpg", "medias/photos/institutionnel-7.jpg"], ratios: [1.5, 1.5, 1.5, 1.5] },
          { titre: "JNPDP", note: "Portraits pris dans l'assistance.", base: 246, medias: ["medias/photos/institutionnel-13.jpg", "medias/photos/institutionnel-14.jpg", "medias/photos/institutionnel-15.jpg"], ratios: [1.5, 1.5, 1.5] },
          { titre: "Sur scène", note: "Les intervenants d'une conférence, édition 2026.", base: 246, medias: ["medias/photos/institutionnel-4.jpg", "medias/photos/institutionnel-5.jpg"], ratios: [1.5, 1.5] }] },
        { nom: "Salon et expo", ouvert: true, format: "libre", projets: [
          { titre: "SIREXE 2026", note: "Salon africain des mines, du pétrole, du gaz et de l'énergie, avec PMB Spare Parts.", base: 330, medias: ["medias/photos/salon-1.jpg", "medias/photos/salon-2.jpg", "medias/photos/salon-3.jpg"], ratios: [0.8, 1.25, 1.25] },
          { titre: "Les rencontres", note: "Les échanges avec les visiteurs.", base: 440, medias: ["medias/photos/salon-4.jpg", "medias/photos/salon-5.jpg"], ratios: [1.25, 1.25] }] },
        { nom: "Team building", ouvert: true, format: "libre", projets: [
          { titre: "La journée Tracto-Lena", note: "L'équipe réunie au bord de l'eau, la coupe et la partie de pêche.", base: 246, medias: ["medias/photos/team-building-4.jpg", "medias/photos/team-building-1.jpg", "medias/photos/team-building-2.jpg"], ratios: [1.5, 1.5, 1.5] },
          { titre: "Pétanque et atelier peinture", note: "Les activités de la journée, prises sur le vif.", base: 246, medias: ["medias/photos/team-building-3.jpg", "medias/photos/team-building-5.jpg", "medias/photos/team-building-6.jpg"], ratios: [1.5, 1.5, 1.5] }] },
        { nom: "Anniversaire", ouvert: true, format: "libre", projets: [
          { titre: "Une soirée tout en blanc", note: "Le décor, les retrouvailles, les sourires.", base: 246, medias: ["medias/photos/anniversaire-1.jpg", "medias/photos/anniversaire-2.jpg", "medias/photos/anniversaire-3.jpg"], ratios: [1.5, 1.5, 1.5] },
          { titre: "Les invités", note: "Portraits à deux, à trois et photo de groupe.", base: 181, medias: ["medias/photos/anniversaire-7.jpg", "medias/photos/anniversaire-4.jpg", "medias/photos/anniversaire-6.jpg", "medias/photos/anniversaire-5.jpg"], ratios: [1.5, 1.5, 1.5, 1.5] }] },
        { nom: "Sport & Culture urbaine", ouvert: true, format: "photo", projets: [{ titre: "Le match de quartier", note: "Maracana N'Zassa : l'arbitre, le joueur, les supporters.", medias: ["medias/photos/match-1.jpg", "medias/photos/match-2.jpg", "medias/photos/match-3.jpg", "medias/photos/match-4.jpg", "medias/photos/match-5.jpg"] }] },
        { nom: "Culinaire", ouvert: false, format: "photo", projets: [{ titre: "Plats", medias: vide(4) }] },
        { nom: "Portraits", ouvert: false, format: "photo", projets: [{ titre: "Portraits", note: "La barmaid souriante, les portraits pris au match.", medias: vide(4) }] }
      ] },
    { id: "ui-design", nom: "UI design", texte: "Des interfaces d'application claires, pensées écran par écran.",
      sous: [
        { nom: "Application mobile", ouvert: true, format: "mobile", telephone: true, projets: [{ ecrans: ["Écran d'entrée", "Catalogue", "Fiche produit"], titre: "Burgers, commande de repas", note: "Écran d'entrée, catalogue et fiche produit.", medias: ["medias/design/burgers-1.jpg", "medias/design/burgers-2.jpg", "medias/design/burgers-3.jpg"] }] }
      ] },
    { id: "web-design", nom: "Web design", texte: "Des pages web qui présentent une offre et donnent envie d'aller plus loin.",
      sous: [
        // Un dossier par site : lien, logo (posé sur la feuille), capture, couleur du dossier, couleur de la feuille.
        // coffre = lien chiffré, lisible seulement avec le code d'accès (remplace lien).
        { nom: "Sites en ligne", ouvert: true, format: "web", dossiers: [
          { titre: "Naman Services", note: "Service de voituriers pour entreprises, hôtels et cliniques à Abidjan.", coffre: "OOySIg0VABr8MMmef1iMKg==.mI5v/VpdochmKZcS.d+MNb7MIwqftrQptb5xa68697PMZYLa/IHLREH2xbwkjOo10W8M92aKb61BRlyyX16SaElWvxzj8sg==", logo: "medias/sites/naman-logo.png", capture: "medias/sites/naman.jpg", couleur: "#b3262e", feuille: "#1b1b1a" },
          { titre: "PMB Spare Parts", note: "Pièces détachées pour engins miniers, BTP et poids lourds.", lien: "https://pmb.cpslci.com/", logo: "medias/sites/pmb-logo.png", capture: "medias/sites/pmb.jpg", couleur: "#1450cf", feuille: "#ffffff" }
        ] },
        { nom: "Pages d'accueil animées", ouvert: true, format: "web", projets: [{ titre: "Garnitures", note: "Page d'accueil animée : frites, puis attiéké.", medias: ["medias/design/garnitures-frites.jpg", "medias/design/garnitures-attieke.jpg"] }] },
        { nom: "Sites vitrines", ouvert: false, format: "web", projets: [{ titre: "", medias: vide(2) }] },
        { nom: "Landing pages", ouvert: false, format: "web", projets: [{ titre: "", medias: vide(2) }] }
      ] },
    { id: "poster", nom: "Poster & flyers", vitrine: true, texte: "Des affiches et des flyers pour annoncer, célébrer ou vendre.",
      sous: [
        { nom: "Événements & Marques", ouvert: true, format: "affiche", projets: [
          { titre: "CHAC 2025", note: "Compétition hommage au grand maître Abilio Costa.", medias: ["medias/affiches/chac-2025.jpg"], ratio: "771/1080" },
          { titre: "Kori Money Transfer", note: "« L'Afrique nous rapproche »", medias: ["medias/affiches/kori.jpg"], ratio: "4/5" }] },
        { nom: "Sport & Musique", ouvert: true, format: "affiche", projets: [
          { titre: "Franck Yannick Kessié", medias: ["medias/affiches/kessie.jpg"], ratio: "4/5" }, { titre: "Himra", medias: ["medias/affiches/himra.jpg"], ratio: "4/5", entier: true }, { titre: "Kevin Durant", medias: ["medias/affiches/basket.jpg"], ratio: "4/5" }] },
        { nom: "Produits & Temps forts", ouvert: true, format: "carre", projets: [
          { titre: "Conçu pour courir avec eux", medias: ["medias/affiches/nike.jpg"] }, { titre: "Sprite Lemon", medias: ["medias/affiches/sprite.jpg"] }, { titre: "Jeudi", medias: ["medias/affiches/jeudi.jpg"] }] }
      ] },
    { id: "social-media", nom: "Social media", vitrine: true, texte: "Des publications qui font vivre une marque au fil de l'année, du temps fort à l'offre du jour.",
      sous: [
        { nom: "Temps forts & Événements", ouvert: true, format: "post", projets: [
          { titre: "Octobre rose", note: "Kori", medias: ["medias/social/octobre-rose.jpg"] }, { titre: "Fête de l'indépendance", medias: ["medias/social/independance.jpg"] }, { titre: "Quizz Party GASTRONOMIE", note: "La Quizzine, affiche de la soirée.", medias: ["medias/social/quizz-party.jpg"] }] },
        { nom: "Produits & Offres", ouvert: true, format: "post", projets: [
          { titre: "BK", medias: ["medias/social/bk.jpg"] }, { titre: "Jus nature", medias: ["medias/social/jus-nature.jpg"] }, { titre: "Menu BK", medias: ["medias/social/menu-bk.jpg"] }] },
        // ratios : largeur / hauteur de chaque image, pour les montrer en entier côte à côte.
        { nom: "Campagnes de marque", ouvert: true, format: "libre", projets: [
          { titre: "Quizz Party GASTRONOMIE", note: "La Quizzine, teasers de la soirée.", medias: ["medias/social/cv/quizz-1.jpg", "medias/social/cv/quizz-2.jpg", "medias/social/cv/quizz-3.jpg", "medias/social/cv/quizz-4.jpg"], ratios: [.8, .8, .8, .8] },
          { titre: "Kori Money Transfer", note: "Transferts vers le Canada, la CEMAC et l'Europe, et carte Kori.", medias: ["medias/social/cv/kori-canada.jpg", "medias/social/cv/kori-cemac.jpg", "medias/social/cv/kori-europe.jpg", "medias/social/cv/kori-carte.jpg"], ratios: [.8, .8, 1.263, 1.266] },
          { titre: "Chambre Nationale des Métiers de Côte d'Ivoire", note: "Page LinkedIn, formation Luxaf et dispositif CQM.", medias: ["medias/social/cv/cnmci-linkedin.jpg", "medias/social/cv/cnmci-luxaf.jpg", "medias/social/cv/cnmci-cqm.jpg", "medias/social/cv/cnmci-etapes.jpg", "medias/social/cv/cnmci-story.jpg"], ratios: [.785, 1.256, .8, 1.278, .427] }] }
      ] },
    { id: "branding", nom: "Branding", texte: "Des identités qui tiennent sur une étiquette, une canette, une médaille ou une casquette.",
      sous: [
        // Un dossier flottant par projet : au clic, ses images s'affichent une par une, en flottant.
        { nom: "Logo & Packaging", ouvert: true, dossiers: [
          { titre: "La Brique", note: "Identité visuelle d'un restaurant de grillades : logo, polices, tenues, menus, enseignes.", couleur: "#d9480f", feuille: "#000000", logo: "medias/branding/logos/brique.jpg", images: Array.from({ length: 17 }, (_, i) => `medias/branding/brique/${String(i + 1).padStart(2, "0")}.jpg`),
            legendes: ["Logo", "Construction du logo", "Polices et variantes du logo", "Tenues", "Écran mobile", "Gobelets", "Emballages à emporter", "Menus et pancarte", "Tablier, toque et carte", "Panneau du menu du jour", "Affiche d'ouverture", "Carte de visite", "Enseigne de façade", "Réseaux sociaux", "Panneau publicitaire", "Enseigne suspendue ronde", "Enseigne suspendue"] },
          { titre: "Tout Doux, jus naturel", note: "Logo et étiquettes de la gamme : bissap, citron, tomi, gnamankou.", couleur: "#a3162b", feuille: "#ffffff", logo: "medias/branding/logos/tout-doux.jpg", images: ["medias/branding/tout-doux-1.jpg", "medias/branding/tout-doux-2.jpg"], legendes: ["Logo et bouteille", "Étiquettes"] },
          { titre: "IX Une fois Zero", note: "Canette et visuel de boisson énergisante.", couleur: "#137f86", feuille: "#dfe9ec", plein: true, logo: "medias/branding/logos/ix.jpg", images: ["medias/branding/ix-visuel.jpg", "medias/branding/ix-canette.jpg"], legendes: ["Visuel", "Canette"] }] },
        { nom: "Objets & Événements", ouvert: true, dossiers: [
          { titre: "Médailles CHAC 2025", note: "Or, argent et bronze.", couleur: "#946312", feuille: "#f3f3f2", logo: "medias/branding/logos/chac.jpg", images: ["medias/branding/chac-medaille.jpg", "medias/branding/chac-medailles.jpg"], legendes: ["Médaille d'or", "Les trois médailles"] },
          { titre: "CIE, Motivation & Engagement au travail", note: "Carnet, t-shirts, casquettes et stylos.", couleur: "#13703c", feuille: "#c9cac9", plein: true, logo: "medias/branding/logos/cie.jpg", images: ["medias/branding/cie-carnet.jpg", "medias/branding/cie-tshirts.jpg", "medias/branding/cie-casquettes.jpg", "medias/branding/cie-stylos.jpg"], legendes: ["Carnet", "T-shirts", "Casquettes", "Stylos"] }] }
      ] },
    { id: "videos", nom: "Vidéos", texte: "Des formats courts, des animations et des résumés d'événements, à regarder ici ou sur Google Drive.",
      sous: [
        { nom: "Reels & Formats courts", ouvert: true, format: "reel", projets: [
          { titre: "Brunch du Cochon", note: "L'ambiance et les grillades.", medias: ["medias/videos/brunch-du-cochon.mp4"] },
          { titre: "La Sun'G", note: "En cuisine et en musique.", medias: ["medias/videos/sung.mp4"] },
          { titre: "La Sun'G, la journée", note: "Des jeux, un repas partagé et de la danse jusqu'au soir.", medias: ["medias/videos/sung-journee.jpg"], drive: "https://drive.google.com/file/d/1ESle6lnzTAkxXwixMcdXH6rG2Vi483Ng/view" },
          { titre: "Tonton Aruna", note: "Les grillades de rue, du feu au sandwich.", medias: ["medias/videos/tonton-aruna.jpg"], drive: "https://drive.google.com/file/d/14d14baPulUf3d2PX43JPX9tYIN5TJA5r/view" },
          { titre: "Le Procureur", note: "Chez Éric, à Bingerville.", medias: ["medias/videos/le-procureur.jpg"], drive: "https://drive.google.com/file/d/1ntqO5ur-po1Ak0bE0-KhUTMNlPNd6V8X/view" },
          { titre: "Cartel d'Accra", note: "Carnet de voyage à Accra, au Ghana.", medias: ["medias/videos/cartel-accra.jpg"], drive: "https://drive.google.com/file/d/1lfEogWDoe5Fn7sjnHOwhNmn4E-5wYRD2/view" },
          { titre: "Brunch du Cochon, en plein air", note: "Le buffet, les grillades et l'ambiance.", medias: ["medias/videos/brunch-plein-air.jpg"], drive: "https://drive.google.com/file/d/1MzVvLgBNOphYYyk9b4wTDyEfRoSCB-Q_/view", format: "video" }] },
        { nom: "La Quizzine", ouvert: true, format: "reel", projets: [
          { titre: "La Quizzine", note: "Une journée d'échanges, jusqu'à la soirée.", medias: ["medias/videos/la-quizzine.mp4"] },
          { titre: "Yes We Can, Sport Edition", note: "Annonce du quizz du 20 janvier 2024.", medias: ["medias/videos/quizzine-sport.jpg"], drive: "https://drive.google.com/file/d/14k8-k4XtE6Ob4eothb_HJEnkJQjHNWwU/view" },
          { titre: "La Quizzine x Africafé", note: "Dans la cuisine d'Africafé.", medias: ["medias/videos/quizzine-africafe.jpg"], drive: "https://drive.google.com/file/d/1CVGZuChwI7RlF_NahP9f0i8qkcEnPj3p/view" },
          { titre: "La Côte d'Ivoire, notre beau pays", note: "Le récap de la journée de quizz.", medias: ["medias/videos/quizzine-recap.jpg"], drive: "https://drive.google.com/file/d/1emg02Oc4uIjKLJhtHz7ehCtf7fkZpIQW/view" },
          { titre: "Le quizz au jardin", note: "Les équipes, les jeux et la soirée.", medias: ["medias/videos/quizzine-jardin.jpg"], drive: "https://drive.google.com/file/d/171aeedvq7d0d2HDV_L6i_L1y8zApczcn/view" }] },
        { nom: "Spots & Publicités", ouvert: true, format: "reel", projets: [
          { titre: "Chapchap Express", note: "Promotion du restaurant.", medias: ["medias/videos/chapchap.mp4"] },
          { titre: "Garennes", note: "Promotion du restaurant : le cadre, le barbecue et les fruits de mer.", medias: ["medias/videos/restaurant.mp4"] },
          { titre: "Plaza Grill", note: "Promotion du restaurant.", medias: ["medias/videos/plaza-grill.mp4"] },
          { titre: "L'Otre Rive", note: "Promotion du restaurant, à Cocody Riviera Palmeraie.", medias: ["medias/videos/lotre-rive.mp4"] },
          { titre: "Chocolate Bar", note: "Promotion du restaurant, à Marcory.", medias: ["medias/videos/chocolate-bar.mp4"] },
          { titre: "Pikado", note: "Promotion du restaurant : pâtisseries, glaces et brunch.", medias: ["medias/videos/pikado.mp4"] },
          { titre: "Baoli", note: "Promotion du restaurant : gaufres, crêpes et boissons.", medias: ["medias/videos/baoli.mp4"] },
          { titre: "Maison Nafaya", note: "Promotion du salon, à Angré 8e Tranche.", medias: ["medias/videos/maison-nafaya.jpg"], drive: "https://drive.google.com/file/d/1ABvWdzEuiT52NIOHga9FKcRgxm7fnl6M/view" },
          { titre: "Lipton", note: "Création personnelle : une publicité imaginée autour du thé.", medias: ["medias/videos/lipton.jpg"], drive: "https://drive.google.com/file/d/1CmxFqqSxYNPTpagZD4cKugs5ZRqHh_mG/view" },
          { titre: "FIF, le pagne des champions", note: "Les tenues du pagne des champions d'Afrique.", medias: ["medias/videos/fif-pagne.mp4"] },
          { titre: "FIF, caméra cachée", note: "Le pagne filmé comme par une caméra de surveillance.", medias: ["medias/videos/fif-camera.mp4"] },
          { titre: "FIF", note: "Promotion de la sortie du pagne des champions d'Afrique.", medias: ["medias/videos/fif.mp4"], format: "video" }] },
        { nom: "Hôtels", ouvert: true, format: "reel", projets: [
          { titre: "Noom Hôtel", note: "Dans les coulisses du shooting, avec TM Production.", medias: ["medias/videos/noom.jpg"], drive: "https://drive.google.com/file/d/1742mskp8yP-PsZKV28TN-kB4vWaEw03B/view" },
          { titre: "Hôtel Président", note: "Suivi du chantier de rénovation, avec TM Production.", medias: ["medias/videos/hotel-president.jpg"], drive: "https://drive.google.com/file/d/15PPc0XRyPvIzFlTiPIOcvm4tTBkpeEbh/view" }] },
        { nom: "Motion Design", ouvert: true, format: "video", projets: [
          { titre: "Kori Money Transfer", note: "L'envoi d'argent expliqué en animation.", medias: ["medias/videos/kori-1.mp4"], ratio: "5/4" },
          { titre: "Kori Money Transfer, vers le Canada", note: "Textes et pictogrammes animés.", medias: ["medias/videos/kori-2.mp4"], ratio: "5/4" }] },
        { nom: "Aftermovies & Événements", ouvert: true, format: "reel", projets: [
          { titre: "Mother Africa Festival", medias: ["medias/videos/mother-africa.mp4"] },
          { titre: "Didi B en concert", medias: ["medias/videos/concert.mp4"] },
          { titre: "Holie Service", note: "Réception en plein air.", medias: ["medias/videos/holie-service.mp4"] },
          { titre: "Village Akwaba de l'Union européenne", note: "Pendant la CAN.", medias: ["medias/videos/village-can-ue.mp4"] },
          { titre: "A'Solidarity Day", note: "Carena x AGL", medias: ["medias/videos/solidarity-day.mp4"], format: "video" },
          { titre: "S/O Dieu Tour 2024", note: "Concert au Yelam's.", medias: ["medias/videos/so-dieu-tour.jpg"], drive: "https://drive.google.com/file/d/1L4-ffn_X1QgZdHufZHc6E21qoICF5K-b/view" },
          { titre: "Soirée Nirvana", note: "Le passage à la nouvelle année, avec TM Production.", medias: ["medias/videos/nirvana.jpg"], drive: "https://drive.google.com/file/d/12V7PkUuAc6uoHTVQ337LRDNRM7mm_cM0/view" },
          { titre: "LACOV", note: "Soirée dansante.", medias: ["medias/videos/lacov.jpg"], drive: "https://drive.google.com/file/d/1Q9FRRFX-uAXxyYK6YVrJ6hf8zrQrzwm5/view" },
          { titre: "Dr.ink x SOHO", note: "Salon international du tatouage d'Abidjan.", medias: ["medias/videos/drink-soho.jpg"], drive: "https://drive.google.com/file/d/1n2LTyC6pPuJN23vNUy9ds4WRZG5z5ndY/view" },
          { titre: "Holie Service, sous les palmiers", note: "Décor et table dressée en plein air.", medias: ["medias/videos/holie-palmiers.jpg"], drive: "https://drive.google.com/file/d/1TYm7lyRrT61fRGfq5LwdNsadCZ-nKiC4/view" },
          { titre: "AGL au SIREXE", note: "AGL et ses filiales en Côte d'Ivoire, du 30 novembre au 2 décembre.", medias: ["medias/videos/agl-sirexe.jpg"], drive: "https://drive.google.com/file/d/1SGid1n8TL26QGGi4njO5ZX1esrJab3B-/view" }] },
        { nom: "Mariages", ouvert: true, format: "reel", projets: [
          { titre: "Un mariage en blanc", note: "Les mariés, les tenues et les proches.", medias: ["medias/videos/mariage.mp4"] }] },
        { nom: "Sport", ouvert: true, format: "reel", projets: [
          { titre: "Finale du N'zassa Maracana 2025", note: "À Treichville : le match, le public et la remise de la coupe.", medias: ["medias/videos/maracana.mp4"] },
          { titre: "La Côte d'Ivoire en feu", note: "Contenu sur la CAN, avec les supporters des Éléphants.", medias: ["medias/videos/can-supporters.jpg"], drive: "https://drive.google.com/file/d/12pOtTleh_4KCcecFT8KfbkritZFW8QSP/view" },
          { titre: "Finale du tournoi Tessandier", note: "Carena x AGL", medias: ["medias/videos/tessandier.jpg"], drive: "https://drive.google.com/file/d/1v0dsZ2tbJ0CeoGIS8kDMFU5gSBuZx9ZO/view", format: "video" }] },
        { nom: "Interviews & Corporate", ouvert: true, format: "video", projets: [
          { titre: "NSIA Capital", note: "Team building à Jacqueville, mars 2026.", medias: ["medias/videos/nsia.jpg"], drive: "https://drive.google.com/file/d/1GDNQkEmcMXz38YTTHjIy_lIDu-KcENvV/view" },
          { titre: "Transcao Négoce", note: "Cérémonie de reconnaissance et d'hommage aux coopératives partenaires.", medias: ["medias/videos/transcao.jpg"], drive: "https://drive.google.com/file/d/15Lfngf1eBo_ckHgFy43feDispEsxVd6-/view" },
          { titre: "Air France", note: "Journée d'équipe en plein air, avec La Quizzine.", medias: ["medias/videos/air-france.jpg"], drive: "https://drive.google.com/file/d/1t20y8KP--Zd_f5prM07fzsMRlEbcZP0B/view" },
          { titre: "Interview de Lapaire Koné", note: "Rencontre avec un joueur de basket.", medias: ["medias/videos/lapaire.jpg"], drive: "https://drive.google.com/file/d/1w4owYRhGNIR-w8fH5tP4liBEs2UucLRy/view" }
        ] }
      ] }
  ]
};
