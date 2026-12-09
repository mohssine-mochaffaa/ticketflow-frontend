# TicketFlow — espace client Angular

Application Angular autonome dans `Frontend/`. Le backend `ticketflow/` n’est pas modifié.

## Démarrage

1. Installer Node.js compatible Angular 20.
2. Configurer `src/environments/environment.ts` avec l’URL Keycloak, le realm, le client public et l’URL de l’API.
3. Dans Keycloak, créer un client public OIDC `ticketflow-frontend`, activer Standard Flow et PKCE `S256`, autoriser les URL de redirection et origines de l’application, configurer le realm pour autoriser la connexion par adresse e-mail et activer l’inscription libre si elle est souhaitée.
4. Depuis ce dossier, lancer `npm install` puis `npm start`.

Les formulaires de connexion et d’inscription demandent l’adresse e-mail, puis la transmettent à Keycloak pour préremplir son formulaire hébergé. Le mot de passe est saisi uniquement sur Keycloak, qui effectue l’authentification et émet les jetons OIDC; aucun mot de passe ne transite par l’application Angular. L’intercepteur rafraîchit le token et ajoute `Authorization: Bearer …` aux appels vers l’API configurée.

## API et limites connues

Le customer-service existant expose `POST/GET/PUT/DELETE /api/customers` et les champs `firstName`, `lastName`, `email`, `phone`. Il ne fournit pas de recherche par identité Keycloak ni de lien entre `sub` et `customer.id`. L’interface conserve donc l’identifiant du profil créé dans le navigateur, sans rechercher ou afficher le profil d’un autre client. Pour une association fiable entre appareils et utilisateurs, le backend devra ultérieurement exposer un endpoint du type `GET /api/customers/me` et faire appliquer les règles d’accès par Keycloak. Les routes protégées côté Angular ne remplacent pas la sécurité côté serveur.

La fermeture utilise le `DELETE /api/customers/{id}` disponible : elle supprime uniquement le profil client, après confirmation, et ne supprime pas le compte d’identité Keycloak.

Les réponses RFC 9457 (validation et email dupliqué) ainsi que les erreurs 401/403/réseau sont affichées avec un message utilisateur. Aucun rôle métier ni endpoint de suppression d’identité Keycloak n’existe dans le contrat inspecté.

## Catalogue d’événements

La route d’accueil `/` ouvre le catalogue public `/events`. Il consomme `GET ${apiUrl}/events` (par défaut `http://localhost:8081/api/events`) et accepte une liste JSON ou une enveloppe Spring `Page` avec un champ `content`. La pagination se fait côté navigateur, par six événements. Le modèle attendu utilise `id`, `title`, `description`, `category`, `venue`, `city`, `startsAt`, `endsAt`, `price`, `availableSeats`, `totalSeats` et `status`. Les valeurs `status` `CLOSED`/`CANCELLED`, `FULL`/`SOLD_OUT` et autres correspondent respectivement aux états Fermé, Complet et Disponible; `availableSeats: 0` marque aussi l’événement complet.

Le dépôt backend actuel ne contient pas encore `GET /api/events`; cette page affichera un message d’indisponibilité jusqu’à ce que le service soit ajouté/démarré.
