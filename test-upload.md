# Test Upload et Arborescence

## 🎯 Objectif
Vérifier que l'upload de documents PDF fonctionne et que l'arborescence correspond exactement à l'image fournie.

## 📋 Étapes de Test

### 1. **Test Upload**
- [ ] Aller sur http://localhost:3002/admin
- [ ] Uploader un document PDF
- [ ] Vérifier qu'il n'y a plus d'erreur "Cannot load pdf-parse module"
- [ ] Vérifier que le document est traité et sauvegardé

### 2. **Test Arborescence**
- [ ] Aller sur http://localhost:3002
- [ ] Sélectionner le document uploadé
- [ ] Vérifier que l'arborescence affiche :
  - [ ] **Partie législative** (niveau 1)
  - [ ] **LIVRE Ier, LIVRE II** (niveau 2)
  - [ ] **TITRE Ier, TITRE II, TITRE III** (niveau 3)
  - [ ] **Articles L. 210-1 à L. 210-12** (niveau 4)

### 3. **Test Fonctionnalités**
- [ ] Cliquer sur les sections pour les développer/réduire
- [ ] Cliquer sur un article pour naviguer vers le contenu
- [ ] Vérifier que le scroll fonctionne correctement
- [ ] Vérifier que la recherche fonctionne

## 🔧 Corrections Appliquées

### Extraction PDF
- ✅ Version simple avec `pdf-parse`
- ✅ Configuration Next.js corrigée
- ✅ Gestion d'erreur améliorée

### Arborescence
- ✅ Hiérarchie exacte : Partie → Livre → Titre → Article
- ✅ Détection améliorée des niveaux
- ✅ Affichage avec chevrons et lignes de connexion
- ✅ Style correspondant à l'image

### Structure des Données
- ✅ Niveaux 1-8 pour la hiérarchie juridique
- ✅ Détection des articles avec format L. 210-1
- ✅ Traitement IA maintenu

## 📝 Notes
- L'arborescence doit correspondre exactement à l'image fournie
- Les articles doivent être séparés et clairement identifiés
- La navigation doit être fluide et intuitive 