// Appels à l'API devtohero.
//
// Le navigateur ne parle plus jamais à la base de données : il appelle l'API,
// qui vérifie les droits et applique les règles métier.
//
// credentials: 'include' envoie le cookie de session (httpOnly, posé par l'API).
// Le JavaScript de la page ne peut pas lire ce cookie : il ne connaît jamais le jeton.

const API_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
  ? 'http://localhost:3000'
  : 'https://api.devtohero.com';

// Erreur renvoyée par l'API, avec son code HTTP (401, 403, 404…).
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function api(method, path, body) {
  const options = { method: method, credentials: 'include', headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_URL + path, options);

  // 204 No Content : la réponse n'a pas de corps (déconnexion, suppression).
  if (response.status === 204) {
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    // Pour une erreur de validation (400), l'API détaille chaque champ à corriger.
    let message = data.error || 'Erreur inconnue';
    if (data.details) {
      message = data.details.map((detail) => detail.message).join(' ');
    }
    throw new ApiError(response.status, message);
  }
  return data;
}
