/*
 * La date de suivi sert au rattachement au classeur. La date de prise de vue
 * déclarée par le client reste une métadonnée distincte et facultative.
 */
function photoDatePriseCanonique_(valeur, aujourdHui) {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return '';
  const date = new Date(valeur + 'T12:00:00Z');
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== valeur || valeur > aujourdHui) return '';
  return valeur;
}

function photoDatePriseValidee_(valeur) {
  return photoDatePriseCanonique_(valeur, Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'));
}
