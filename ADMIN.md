# Espace administration

La route `/admin` ajoute une gestion des événements indépendante des pages
existantes : liste paginée, formulaire de création d’un brouillon et publication.
Le lien « Administration » s’affiche pour les utilisateurs ayant le rôle client
Keycloak `ADMIN` dans `resource_access.ticketflow.roles`.

Un visiteur est dirigé vers la connexion puis ramené à `/admin`. Un compte sans
le rôle requis voit une page « Accès réservé ». Le guard contrôle uniquement
l’accès à l’interface ; l’API vérifie elle-même le JWT et le rôle administrateur.

## Prérequis backend

Installer l’extension admin de `event-service` et démarrer Keycloak, la découverte
des services, `event-service` et la gateway selon la configuration du projet.
Attribuer le rôle client `ADMIN` à un compte du client `ticketflow` dans le realm
`master`, puis se reconnecter pour recevoir un nouveau jeton.

La configuration existante de `src/environments/environment.ts` est réutilisée :

```text
apiUrl: http://localhost:8081
keycloak.url: http://localhost:8080
keycloak.realm: master
keycloak.clientId: ticketflow
```

Le nouveau `AdminEventService` appelle :

- `GET /event-service/api/admin/events?page=0&size=20&sort=date,asc`
- `POST /event-service/api/admin/events`
- `POST /event-service/api/admin/events/{id}/publish`

Les requêtes utilisent l’intercepteur Bearer existant. Le modèle admin reprend
les noms du contrat backend (`date`, `capacity`, `status`, `remainingSeats`).
La date est envoyée sans conversion UTC, conformément au `LocalDateTime` existant.
La configuration du fuseau du service doit correspondre à l’heure saisie.

## Utilisation

1. Se connecter avec le compte administrateur et ouvrir `/admin`.
2. Cliquer sur « Ajouter un événement », renseigner les neuf champs, puis
   « Créer le brouillon ».
3. Le brouillon apparaît dans le tableau, avec sa capacité et ses places disponibles.
4. Cliquer sur « Publier ». Son statut passe à « Publié » et il est renvoyé par le
   catalogue existant.

Le formulaire valide les champs obligatoires, les longueurs, la date future,
le prix et la capacité entière. Les erreurs réseau, de session et de droits sont
affichées. Les boutons d’écriture sont désactivés pendant leur requête.

## Compilation et vérification

Le dépôt contient déjà un conflit de peer dependencies : Angular 20 avec
`keycloak-angular` 22. Cette extension conserve les versions et le lockfile.
Pour reproduire la compilation avec ces dépendances :

```sh
npm ci --legacy-peer-deps
npm run build
```

Le parcours admin est vérifié localement dans Chrome sur bureau et mobile.
Les scripts de vérification et captures restent en dehors du dépôt, conformément
à la demande de ne pas pousser les fichiers de test.
