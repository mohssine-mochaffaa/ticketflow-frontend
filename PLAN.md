# Plan d’action frontend

Le dossier `ticketflow` a été inspecté en lecture seule et restera entièrement intact. L’API client disponible expose `POST/GET/PUT/DELETE /api/customers`; ses données sont `firstName`, `lastName`, `email` et `phone`, et ses erreurs suivent RFC 9457. Keycloak n’est pas encore intégré au backend (l’intégration est indiquée comme une étape future).

1. Créer dans ce dossier une application Angular autonome, stricte et organisée en `core`, `features` et `shared`.
2. Configurer Keycloak avec le flux OIDC Authorization Code + PKCE et redirections hébergées par Keycloak pour connexion et inscription. Ajouter un service de session, un intercepteur Bearer, des guards et des messages d’erreur d’authentification.
3. Créer les pages routées d’inscription, connexion, profil et modification du profil. Relier le profil client aux contrats connus de `customer-service`, avec gestion des états de chargement et d’erreur et confirmation explicite avant suppression.
4. Fournir un exemple de configuration d’environnement Keycloak/API, une navigation cohérente et une interface responsive en français. Les coordonnées Keycloak et l’API restent configurables car le dépôt ne les spécifie pas.

## Extension catalogue événements

Le dépôt `ticketflow` ne contient actuellement aucun contrôleur, DTO ou modèle d’événement. Le frontend appellera donc le contrat demandé `GET /api/events`, avec une liste JSON paginée côté client et des champs d’événement explicitement documentés afin de faciliter le raccordement lorsque le service backend sera disponible.
