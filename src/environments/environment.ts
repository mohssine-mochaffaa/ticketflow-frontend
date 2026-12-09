/** À renseigner selon l’environnement Keycloak et l’URL du customer-service. */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8081',
  keycloak: {
    url: 'http://localhost:8080',
    realm: 'master',
    clientId: 'ticketflow'
  }
};
