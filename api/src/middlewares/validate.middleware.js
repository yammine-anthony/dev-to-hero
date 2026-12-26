// Validation des entrées avec un schéma zod.
// La version nettoyée remplace l'originale : le reste du code ne manipule
// que des données déjà vérifiées et typées.

export function validateBody(schema) {
  return (req, res, next) => {
    // Une requête sans corps arrive avec req.body undefined.
    req.body = schema.parse(req.body || {});
    next();
  };
}

// Express 5 expose req.query et req.params en lecture seule :
// les valeurs validées sont rangées dans req.valid.
export function validateParams(schema) {
  return (req, res, next) => {
    if (!req.valid) req.valid = {};
    req.valid.params = schema.parse(req.params);
    next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    if (!req.valid) req.valid = {};
    req.valid.query = schema.parse(req.query);
    next();
  };
}
