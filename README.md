# Ouben Express Inc.

Site vitrine d’un grossiste et exportateur international d’ordinateurs établi au Québec, Canada, actif sur les marchés d’Afrique, d’Asie et d’Europe. Réalisé avec Next.js, TypeScript, Tailwind CSS, next-intl et Lucide React.

## Utilisation

```sh
npm install
npm run dev
```

Ouvrir http://localhost:3000. La racine redirige vers `/fr/`. La version anglaise est disponible à `/en/`.

```sh
npm run build
npm run check
```

Le build génère un site statique autonome dans `out/`, compatible avec un hébergement statique qui gère les index de dossiers. Aucun service externe n'est requis pour afficher le site ; toutes les photographies sont locales.

## Contenu et contact

- Textes de l’accueil : `src/i18n/content.ts`. Textes des pages, du formulaire, des partenariats et du pied de page : `src/i18n/pages.ts` (le français est typé sur l’anglais : une clé manquante bloque la compilation).
- Accueil : `src/app/[locale]/page.tsx`. Pages : `about/`, `products/`, `products/desktops/`, `services/`, `inventory/`, `faq/`, `privacy/`, `terms/` sous `src/app/[locale]/`.
- Gabarit commun (barre supérieure, en-tête, pied de page, données structurées) : `src/components/site-shell.tsx`. Sections partagées : `src/components/sections.tsx`. Formulaire : `src/components/inquiry-form.tsx`.
- Styles : `src/app/globals.css` (sections de l’accueil approuvées) et `src/app/site.css` (nouvelles sections et pages).

## Configuration de production

Deux variables, à définir au moment de `npm run build` :

| Variable | Rôle | Sans valeur |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Domaine de production confirmé, sans barre finale (p. ex. `https://www.domaine.com`). Active les URL canoniques, les `hreflang`, les URL Open Graph/Twitter, l’image de partage, le `sitemap.xml` et les URL des données structurées. | Aucune URL absolue n’est générée ; `sitemap.xml` est vide et `robots.txt` ne le mentionne pas. |
| `NEXT_PUBLIC_INQUIRY_ENDPOINT` | Point de réception de formulaire acceptant un POST JSON (Formspree, Basin, Getform, etc.). Le message de succès ne s’affiche que si le service répond 2xx. | Le formulaire valide les champs puis ouvre un courriel prérempli vers roubenzakri@gmail.com et indique clairement qu’il faut l’envoyer. Aucun faux message de succès. |

Exemple : `NEXT_PUBLIC_SITE_URL=https://www.domaine.com NEXT_PUBLIC_INQUIRY_ENDPOINT=https://formspree.io/f/xxxx npm run build`. Après activation d’un service de formulaire, vérifier sa politique de conservation des données et la mentionner dans la politique de confidentialité si nécessaire.

Les liens « Demander une offre » préremplissent le formulaire via `?type=purchasing&product=…`.

## Informations à confirmer avant publication

- Domaine de production (aucun domaine n’a été inventé).
- Adresse « Québec, Canada » : les données structurées indiquent seulement la province (QC) et le pays.
- Politique de confidentialité : désignation de la personne responsable de la protection des renseignements personnels (Loi 25), durée de conservation, fournisseurs (hébergeur, messagerie, service de formulaire) et transferts hors Québec.
- Conditions d’utilisation : droit applicable et clauses de responsabilité à faire valider par un conseiller juridique.
- Les dates « Dernière mise à jour » des pages légales (1er décembre 2026).
- Le logo est un nouveau logotype typographique créé pour cette réalisation, sans prétendre reprendre une identité officielle fournie.
- Aucun stock, prix, certification, témoignage, garantie ou adresse physique n'est inventé.

## Vérifications

```sh
node scripts/preview.mjs
# Dans un autre terminal :
node scripts/qa.mjs
```

### Encodage des sources

Enregistrer les sources en UTF-8 sans BOM. `.editorconfig` et `.vscode/settings.json` définissent cet encodage. `npm run check:encoding` vérifie les sources, les traductions et les composants ; cette vérification est aussi exécutée avant `npm run build` et `npm run check`. Les traductions sont dans `src/i18n/content.ts` et `src/i18n/navigation.ts` (pas de fichiers `messages/fr.json` ou `messages/en.json`).

Pour les modifications automatisées, utiliser `fs.writeFile(..., texte, 'utf8')` dans un fichier Node enregistré en UTF-8. Éviter de transmettre du texte français via un pipeline Windows PowerShell utilisant une page de codes héritée : les caractères peuvent devenir des points d’interrogation avant même l’écriture du fichier. Next.js génère la balise HTML `meta charset="utf-8"` ; le serveur d’aperçu annonce également UTF-8 dans ses réponses textuelles.

Le test utilise Chrome installé à son emplacement Windows standard. Ajuster `executablePath` dans `scripts/qa.mjs` sur une autre machine. Il vérifie les largeurs 1440, 768, 390 et 320 pixels, le français par défaut, le changement de langue, le menu mobile, les liens internes, les images, les métadonnées et le lien de courriel. Captures et résultats sont enregistrés dans `qa/`.

## Images et licences

Photographies d'ambiance : Unsplash, sous licence Unsplash. Les photos illustrent le secteur et ne représentent pas les installations de l'entreprise. Les photos des gammes HP EliteBook, HP ZBook, Dell Latitude et Lenovo ThinkPad proviennent de Wikimedia Commons ; auteurs, sources et licences sont enregistrés dans `src/i18n/credits.json` et affichés dans les crédits du pied de page. Les images sont redimensionnées à l'affichage et peuvent être recadrées visuellement ; leurs licences respectives restent applicables.

La carte utilise les données géographiques Natural Earth, dans le domaine public. Elle distingue le Canada comme pays d’origine et l’Afrique, l’Asie et l’Europe comme marchés internationaux, sans représenter des implantations ou des itinéraires d’expédition. Source : https://github.com/nvkelso/natural-earth-vector.

## Périmètre de livraison

Le dossier initial était vide. Le brief écrit a guidé la création ; aucune capture de Toronto Computers ni ancien site n'était accessible dans les pièces jointes disponibles. La livraison est locale ; aucun outil de publication Sites n'est disponible dans cette session.

## Fabricants — BrandMarquee

Le composant `src/components/brand-marquee.tsx` affiche Dell, HP, Lenovo, Apple, Cisco, Intel, Microsoft, Acer, Asus et Samsung immédiatement après la présentation de l’entreprise. Les SVG originaux sont hébergés dans `public/images/brands/`, avec leurs sources et indications de domaine public dans `sources.json`. Ces marques identifient les fabricants des équipements ; elles ne représentent pas des partenaires officiels ou un statut de revendeur autorisé.

Défilement CSS continu de 35 secondes, y compris au survol, sans icône de pause visible ; la touche Espace met en pause ou relance le défilement lorsque le bandeau a le focus. Couleurs originales au survol. La préférence de mouvement réduit remplace le défilement par une grille statique de dix logos. Les doublons de la boucle sont masqués aux technologies d’assistance.
La validation ciblée du bandeau se lance avec `node scripts/qa-brands.mjs` lorsque `npm run preview` est actif. Elle vérifie les dix logos locaux, les deux langues, la boucle de 35 secondes, la jonction entre les groupes, les couleurs au survol, les commandes de pause et les quatre formats d’écran, y compris en mouvement réduit. Résultats et captures : `qa/brands/`.
## Navigation et destinations associées

L’en-tête conserve le logo et les commandes de langue/contact, avec les menus bilingues Accueil/Home, À propos/About, Produits/Products, Services, Inventaire/Inventory et FAQ. Les sous-menus prennent en charge le survol, le clic, Tab, les flèches haut/bas, Home/End et Échap. Sur mobile et tablette, le menu contient des sous-menus dépliables.

Les liens pointent vers les pages traduites (`/fr/about/`, `/fr/products/`, `/fr/services/`, `/fr/inventory/`, `/fr/faq/`, `/fr/products/desktops/`, `/fr/privacy/`, `/fr/terms/` et leurs équivalents `/en/`). Le changement de langue, dans l’en-tête comme dans le pied de page, conserve la page courante. Les pages d’inventaire et de produits ne contiennent aucune annonce, quantité, prix ou disponibilité fictive.

Vérification complète : `npm run build`, `npm run preview`, puis `node scripts/qa-site.mjs` (toutes les pages, deux langues, largeurs 375, 390, 768, 1024, 1440 et 1920 px : débordements, images, liens internes, titres uniques, erreurs console, encodage, menu mobile, changement de langue, validation du formulaire). Résultats et captures : `qa/site/`. Les anciens scripts `qa-*.mjs` ciblaient l’ancienne version de la section contact et du pied de page.
## Présentation du hero

Le hero utilise une photographie de plusieurs portables professionnels d’Ömer Tosun, issue de Pexels, et la police Manrope hébergée localement. Provenance de la photographie : `public/images/hero-computers.source.json`. Licence de la police : `public/fonts/OFL-Manrope.txt`. La photographie est illustrative et ne représente ni les installations de l’entreprise ni un inventaire disponible.

Les nouveaux styles sont limités au hero : hauteur de 680 px et titre de 64 px sur ordinateur, adaptation tablette et mobile, texte existant conservé dans les deux langues. Vérification : `node scripts/qa-hero.mjs` avec l’aperçu actif. Captures et résultats : `qa/hero/`.
