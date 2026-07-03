# SiteManager OS — Dépôt consolidé V1, tranche 1

Ce dépôt est une base propre et lançable pour construire SiteManager OS.

## Contenu de cette tranche

- Backend FastAPI structuré par modules
- PostgreSQL via Docker Compose
- Modèles SQLAlchemy principaux
- Auth JWT + RBAC simple
- Sites / bâtiments / niveaux / zones
- Objets terrain + anomalies + attachments
- Dashboard alertes
- Recherche globale simple
- Notifications : tables + worker/scheduler de base
- Inspections : tables + routes de base
- Frontend React/Vite minimal structuré
- README de lancement

## Lancement rapide

```bash
cp .env.example .env
docker compose up --build
```

Backend : http://localhost:8000/docs  
Frontend : http://localhost:5173

## Identifiant seed

À créer via script ou Swagger après lancement. La structure est prête, mais le seed complet sera livré dans la tranche suivante.

## Prochaines tranches

- Tranche 2 : stabilisation backend complète + migrations Alembic + seed
- Tranche 3 : frontend carte Leaflet complet
- Tranche 4 : notifications réelles Teams/Email + exports PDF/Excel
- Tranche 5 : offline PWA + tests + packaging final

## Tranche 2 — Frontend carte terrain

Ajouts intégrés :
- Routing React complet (`/dashboard`, `/map/levels/:levelId`, `/objects/scan/:slug`).
- Carte Leaflet en `CRS.Simple` sur plan image.
- Chargement des objets terrain par niveau.
- Marqueurs colorés selon statut : À vérifier / Conforme / HS.
- Sidebar équipement avec QR code local.
- Création d'objet depuis clic carte.
- Signalement d'anomalie avec photo et compression client.
- Page scan mobile publique.
- Recherche globale type Spotlight via Ctrl+K.
- Filtres tags/statuts.
- Focus automatique sur objet/anomalie depuis URL.

Lancement frontend :
```bash
cd frontend
npm install
npm run dev
```

Variables utiles :
```env
VITE_API_URL=http://localhost:8000
```
