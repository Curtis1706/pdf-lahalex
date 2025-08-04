# LAHALEX - Plateforme de Recherche Juridique Intelligente

## 🎯 Vue d'ensemble

LAHALEX est une plateforme moderne de recherche et de consultation de documents juridiques français, inspirée des meilleures pratiques de LexisNexis. Elle offre une interface intuitive pour naviguer, rechercher et consulter des codes, lois, décrets et autres documents juridiques.

## ✨ Fonctionnalités principales

### 📚 Gestion des documents
- **Upload intelligent** : Support PDF et Word (.docx, .doc)
- **Traitement IA** : Extraction et structuration automatique du contenu
- **Hiérarchie juridique** : Détection automatique des articles, chapitres, titres
- **Métadonnées enrichies** : Classification automatique par type de document

### 🔍 Recherche avancée
- **Recherche textuelle** : Mots-clés, numéros d'articles, titres
- **Filtres multiples** : Type de document, période, langue, structure
- **Recherche dans le document** : Navigation rapide vers les occurrences
- **Suggestions intelligentes** : Documents similaires et recommandations

### 📖 Interface de lecture
- **Arborescence interactive** : Sommaire hiérarchique avec expansion/réduction
- **Navigation fluide** : Défilement et navigation par sections
- **Présentation optimisée** : Mise en page claire et lisible
- **Informations contextuelles** : Décisions, versions, métadonnées

### 🎨 Interface utilisateur
- **Design moderne** : Interface inspirée de LexisNexis
- **Responsive** : Adaptation mobile et desktop
- **Accessibilité** : Navigation clavier et lecteurs d'écran
- **Performance** : Chargement rapide et navigation fluide

## 🏗️ Architecture technique

### Frontend
- **Next.js 14** : Framework React avec App Router
- **TypeScript** : Typage statique pour la robustesse
- **Tailwind CSS** : Styling moderne et responsive
- **Shadcn/ui** : Composants UI cohérents
- **Lucide React** : Icônes modernes

### Backend
- **API Routes** : Endpoints REST avec Next.js
- **Supabase** : Base de données PostgreSQL
- **AI SDK** : Intégration OpenAI pour le traitement IA
- **PDF Utils** : Extraction de texte PDF/Word

### IA et traitement
- **Prompts optimisés** : Structuration juridique spécialisée
- **Hiérarchie intelligente** : Détection automatique des niveaux
- **Nettoyage automatique** : Correction des erreurs d'extraction
- **Métadonnées enrichies** : Classification et tagging automatique

## 🚀 Installation et configuration

### Prérequis
- Node.js 18+
- pnpm ou npm
- Compte Supabase
- Clé API OpenAI

### Installation

1. **Cloner le projet**
```bash
git clone [url-du-repo]
cd lahalexis-improved_3-main
```

2. **Installer les dépendances**
```bash
pnpm install
```

3. **Configuration des variables d'environnement**
```bash
cp .env.example .env.local
```

Remplir les variables :
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Admin
ADMIN_PASSWORD=your-admin-password
```

4. **Configuration de la base de données**
```bash
# Exécuter le script SQL dans Supabase
cat scripts/create-tables.sql
```

5. **Lancer le développement**
```bash
pnpm dev
```

## 📁 Structure du projet

```
lahalexis-improved_3-main/
├── app/                    # Pages Next.js (App Router)
│   ├── admin/             # Interface d'administration
│   ├── aide/              # Page d'aide
│   ├── api/               # API Routes
│   ├── dossiers/          # Gestion des dossiers
│   ├── historique/        # Historique des consultations
│   └── recherche-avancee/ # Recherche avancée
├── components/            # Composants React
│   ├── ui/               # Composants UI (shadcn/ui)
│   ├── lexis-*.tsx       # Composants spécifiques LAHALEX
│   └── advanced-search.tsx
├── lib/                  # Utilitaires et configurations
│   ├── ai-prompts.ts     # Prompts IA optimisés
│   ├── pdf-utils.ts      # Traitement PDF/Word
│   └── supabase.ts       # Configuration Supabase
├── hooks/                # Hooks React personnalisés
├── types/                # Définitions TypeScript
└── scripts/              # Scripts utilitaires
```

## 🔧 Composants principaux

### LexisSommaire
Arborescence hiérarchique interactive pour naviguer dans les documents :
- Expansion/réduction des sections
- Navigation par clic
- Indicateurs visuels de hiérarchie
- Défilement fluide

### LexisDocumentContent
Interface de lecture optimisée :
- Présentation claire du contenu
- Mise en évidence des recherches
- Navigation par sections
- Informations contextuelles

### LexisRightSidebar
Sidebar contextuelle avec :
- Recherche dans le document
- Décisions et jurisprudence
- Versions du document
- Actions rapides (impression, téléchargement)

### AdvancedSearch
Interface de recherche avancée :
- Filtres multiples
- Recherche textuelle
- Critères de structure
- Résultats en temps réel

## 🤖 Traitement IA

### Prompts optimisés
Les prompts IA sont spécialement conçus pour :
- Détecter les structures juridiques françaises
- Identifier les articles (L. 123-1, R. 123-1)
- Nettoyer les erreurs d'extraction
- Classifier automatiquement les documents

### Hiérarchie intelligente
Détection automatique des niveaux :
- **Niveau 0** : Partie législative/réglementaire
- **Niveau 1** : Livre I, II, III...
- **Niveau 2** : Titre Ier, II, III...
- **Niveau 3** : Chapitre Ier, I, II...
- **Niveau 4** : Section 1, 2, 3...
- **Niveau 5** : Article L. 123-1, Art. 123
- **Niveau 6** : Alinéas a), b), c) / 1°, 2°, 3°

## 📊 Base de données

### Tables principales
- **documents** : Métadonnées des documents
- **sections** : Sections structurées des documents
- **processed_content** : Contenu traité et enrichi
- **recommendations** : Suggestions de documents similaires
- **dossiers** : Organisation en dossiers
- **user_activity** : Historique des consultations

## 🎨 Interface utilisateur

### Design inspiré de LexisNexis
- **Couleurs** : Palette bleue professionnelle
- **Typographie** : Hiérarchie claire et lisible
- **Espacement** : Marges et paddings cohérents
- **Interactions** : Feedback visuel et animations subtiles

### Responsive design
- **Desktop** : Interface complète avec sidebars
- **Tablet** : Adaptation des layouts
- **Mobile** : Navigation optimisée pour tactile

## 🔍 Fonctionnalités de recherche

### Recherche textuelle
- Recherche par mots-clés
- Recherche par numéros d'articles
- Recherche par titres de documents
- Mise en évidence des résultats

### Filtres avancés
- Type de document (Code, Loi, Décret...)
- Période de publication
- Nombre de pages
- Structure du document (articles, chapitres)
- Langue du document

### Recherche dans le document
- Navigation vers les occurrences
- Contexte des résultats
- Historique des recherches

## 📱 Pages principales

### Page d'accueil
- Liste des documents disponibles
- Recherche rapide
- Navigation par catégories
- Suggestions personnalisées

### Interface de lecture
- Arborescence interactive
- Contenu structuré
- Informations contextuelles
- Actions rapides

### Administration
- Upload de documents
- Traitement IA
- Gestion des métadonnées
- Monitoring des traitements

### Recherche avancée
- Filtres multiples
- Résultats en temps réel
- Export des résultats
- Historique des recherches

## 🚀 Déploiement

### Vercel (recommandé)
```bash
# Build de production
pnpm build

# Déploiement
vercel --prod
```

### Variables d'environnement de production
```env
NEXT_PUBLIC_SUPABASE_URL=your-production-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-production-service-role-key
OPENAI_API_KEY=your-production-openai-key
ADMIN_PASSWORD=your-secure-admin-password
```

## 🔧 Maintenance

### Mise à jour des dépendances
```bash
pnpm update
```

### Optimisation des performances
- Images optimisées avec Next.js
- Code splitting automatique
- Cache intelligent
- Lazy loading des composants

### Monitoring
- Logs d'erreur avec Sentry
- Métriques de performance
- Monitoring des traitements IA
- Alertes en cas de problème

## 🤝 Contribution

### Guidelines
1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Pousser vers la branche
5. Créer une Pull Request

### Standards de code
- TypeScript strict
- ESLint + Prettier
- Tests unitaires
- Documentation des composants

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 📞 Support

Pour toute question ou problème :
- 📧 Email : support@lahalex.com
- 📱 Téléphone : +229 XX XX XX XX
- 💬 Chat : Disponible sur la plateforme

---

**LAHALEX** - Votre plateforme de recherche juridique intelligente 🏛️ 