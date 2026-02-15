# 👁️ Eye Scroll Pro - Défilement Intelligent par Suivi Oculaire

## 🎯 Description

Eye Scroll Pro est une extension Chrome avancée qui vous permet de contrôler le défilement de vos pages web **simplement en regardant l'écran**. 

Contrairement aux solutions basiques, Eye Scroll Pro utilise :
- ✅ **MediaPipe FaceMesh** avec détection des iris
- ✅ **Calibration personnalisée** avec grille 5×5 (25 points)
- ✅ **Régression polynomiale** pour une précision maximale
- ✅ **Filtrage intelligent** pour stabilité
- ✅ **Validation** avec score de précision

## 🌟 Fonctionnalités

### Calibration Ultra-Précise
- Grille de 25 points couvrant tout l'écran
- Enregistrement de 50 frames par point
- Suppression automatique des outliers
- Modèle mathématique de degré 2
- Score de précision affiché (75-95%)

### Scroll Intelligent
- Activation uniquement quand vous regardez l'écran
- Vitesse adaptative selon la position du regard
- Zone morte au centre (lecture confortable)
- Filtrage en temps réel (moyenne glissante)

### Sécurité & Confidentialité
- Tout le traitement est **local** (rien n'est envoyé sur Internet)
- La caméra s'arrête automatiquement
- Aucune donnée sauvegardée en dehors de votre navigateur

## 📦 Installation

1. **Téléchargez** l'extension
2. Ouvrez Chrome et allez dans `chrome://extensions/`
3. Activez le **Mode développeur**
4. Cliquez **Charger l'extension non empaquetée**
5. Sélectionnez le dossier `eye-scroll-extension`

## 🚀 Première Utilisation

### Étape 1 : Calibration

1. Cliquez sur l'icône Eye Scroll Pro
2. Cliquez sur **Calibrer**
3. Une nouvelle fenêtre s'ouvre en plein écran
4. Suivez les instructions :
   - Assurez-vous d'avoir un **bon éclairage**
   - Placez-vous **face à l'écran** à une distance confortable
   - Gardez une **position stable**

### Étape 2 : Grille de Calibration

- 25 points blancs apparaissent
- **Fixez chaque point** quand il devient vert et pulse
- Maintenez votre regard pendant ~1 seconde
- Le système enregistre automatiquement
- La progression s'affiche en haut

### Étape 3 : Validation

- Le système teste la précision
- Un **score** s'affiche (ex: 87%)
- Interprétation :
  - **90%+** : Excellente précision ✨
  - **75-90%** : Bonne précision ✓
  - **60-75%** : Précision moyenne ⚠️
  - **<60%** : Recalibration recommandée ❌

### Étape 4 : Activation

1. Cliquez **Activer Eye Scroll**
2. L'extension est maintenant active !
3. Une petite fenêtre vidéo apparaît en bas à droite

## 🎮 Utilisation

### Comment ça marche

L'extension divise l'écran en 3 zones verticales :

```
┌─────────────────┐
│   ZONE HAUTE    │ ← Regard ici = Page monte ↑
│   (scroll up)   │
├─────────────────┤
│  ZONE CENTRALE  │ ← Regard ici = Arrêt ●
│  (zone morte)   │
├─────────────────┤
│   ZONE BASSE    │ ← Regard ici = Page descend ↓
│  (scroll down)  │
└─────────────────┘
```

### Conseils d'utilisation

✅ **BON**
- Regardez naturellement l'écran
- La page défile quand votre regard va vers le haut ou le bas
- Revenez au centre pour arrêter

❌ **À ÉVITER**
- Ne bougez pas trop la tête sur les côtés
- Évitez les mouvements brusques
- Ne vous éloignez pas trop de la caméra

### Indicateur visuel

La petite fenêtre en bas à droite montre :
- 📹 **Vidéo** : Votre visage (miroir)
- 🟢 **Point vert** : Système actif et regarde détecté
- 🔴 **Point rouge** : Hors de l'écran ou tête tournée

## ⚙️ Recalibration

Vous devriez recalibrer si :
- Vous changez de position/distance
- Vous changez de chaise ou bureau
- La précision diminue
- Vous changez d'écran

**Pour recalibrer :**
1. Cliquez sur l'icône de l'extension
2. Cliquez **Calibrer**
3. Refaites le processus

## 🔧 Paramètres Techniques

### Système de coordonnées

Le modèle utilise une régression polynomiale de degré 2 :

```
screenX = a + b₁x + b₂y + b₃x² + b₄y² + b₅xy
screenY = c + d₁x + d₂y + d₃x² + d₄y² + d₅xy
```

Où :
- `x, y` = Coordonnées normalisées des iris
- `screenX, screenY` = Position prédite à l'écran

### Filtrage

- **Moyenne glissante** sur 5 frames
- Suppression des outliers (méthode IQR)
- Seuils d'orientation (yaw/pitch)

### Performance

- **30 FPS** max
- Utilise `requestAnimationFrame`
- S'arrête automatiquement si onglet inactif
- CPU : ~5-10% en moyenne

## 🐛 Dépannage

### La caméra ne s'active pas

**Cause** : Caméra déjà utilisée ou permission refusée

**Solutions** :
1. Fermez toutes les autres apps utilisant la caméra (Zoom, Teams, etc.)
2. Vérifiez les permissions : `chrome://settings/content/camera`
3. Redémarrez Chrome

### La calibration échoue

**Cause** : Mauvais éclairage ou mouvement

**Solutions** :
1. Améliorez l'éclairage (lumière devant vous, pas derrière)
2. Restez immobile pendant la calibration
3. Gardez une distance constante (~50-70cm)

### Le scroll est erratique

**Cause** : Éclairage changeant ou position instable

**Solutions** :
1. Recalibrez
2. Améliorez l'éclairage
3. Stabilisez votre position

### Score de précision faible

**Attendu** : 75-95% selon les conditions

**Améliorer** :
- Meilleure webcam (HD ou mieux)
- Éclairage uniforme et stable
- Distance optimale (~60cm)
- Écran bien centré face à vous

## 📊 Précision Attendue

| Conditions | Précision |
|------------|-----------|
| Webcam standard, bon éclairage | 80-90% |
| Webcam HD, éclairage optimal | 90-95% |
| Webcam externe 4K | 92-98% |
| Mauvais éclairage | 60-75% |

## 🔒 Confidentialité

- ✅ **100% local** : Aucune donnée ne quitte votre ordinateur
- ✅ **Aucun serveur** : Pas de connexion externe
- ✅ **Pas de stockage cloud** : Modèle sauvegardé localement dans Chrome
- ✅ **Code open source** : Vous pouvez auditer le code

Données stockées localement :
- Coefficients du modèle de régression
- Score de précision
- État activé/désactivé

## 🛠️ Technologies Utilisées

- **MediaPipe FaceMesh** : Détection faciale et iris par Google
- **Chrome Extensions API** (Manifest V3)
- **Régression polynomiale** : Moindres carrés
- **WebRTC** : Accès webcam
- **Canvas API** : Analyse d'image

## 📝 Architecture

```
Extension
├── calibration.html/js    → Fenêtre de calibration
├── content.js             → Système de scroll principal
├── popup.html/js          → Interface de contrôle
└── background.js          → Service worker
```

## 🚧 Limitations

- Nécessite une webcam fonctionnelle
- Fonctionne mieux avec un bon éclairage
- La précision dépend de la qualité de la webcam
- Nécessite une calibration initiale (~2 minutes)

## 🔮 Améliorations Futures

- [ ] Support multi-écrans
- [ ] Calibration rapide (9 points)
- [ ] Export/Import de calibration
- [ ] Mode lecture nocturne
- [ ] Gestes oculaires (clignement pour actions)
- [ ] Filtre de Kalman pour ultra-stabilité
- [ ] Support tactile combiné

## 📄 Licence

Projet éducatif et démonstratif.
Libre d'utilisation et de modification.

## 🆘 Support

En cas de problème :
1. Ouvrez la console (F12)
2. Vérifiez les logs
3. Essayez de recalibrer
4. Redémarrez Chrome

---

**Profitez d'une nouvelle façon de naviguer sur le web ! 👁️✨**
