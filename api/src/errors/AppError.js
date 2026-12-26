// Erreur métier « attendue » : elle porte le code HTTP et un message
// destiné à l'utilisateur. Toute autre erreur est traitée comme un bug
// et renvoyée sous la forme d'un message générique (voir error.middleware.js).

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }

  static badRequest(message = 'Requête invalide') {
    return new AppError(400, message);
  }

  static unauthorized(message = 'Authentification requise') {
    return new AppError(401, message);
  }

  static forbidden(message = 'Action non autorisée') {
    return new AppError(403, message);
  }

  static notFound(message = 'Ressource introuvable') {
    return new AppError(404, message);
  }
}
