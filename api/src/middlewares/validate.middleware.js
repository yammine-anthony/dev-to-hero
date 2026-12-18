// Valide req.body avec un schéma zod et remplace le corps par la version
// nettoyée : les champs inconnus envoyés par le client sont écartés.

export function validateBody(schema) {
  return (req, res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}
