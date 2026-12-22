// Privacy notice copy. Keep it in step with what the app does: a new cookie,
// third-party request or processor needs a line here. No em dashes in any string.

import { SITE_CONTACT } from '$lib/site';
import type { Locale } from '$lib/types';

export interface PrivacySection {
  heading: string;
  paragraphs: string[];
}

export interface PrivacyMessages {
  title: string;
  updated: string;
  sections: PrivacySection[];
}

const { name, email } = SITE_CONTACT;

const de: PrivacyMessages = {
  title: 'Datenschutz',
  updated: 'Stand: 22. Dezember 2026',
  sections: [
    {
      heading: 'Wer verantwortlich ist',
      paragraphs: [
        `Verantwortlich für diesen Kalender ist ${name}. Bei allen Fragen zu deinen Daten schreib an ${email}.`
      ]
    },
    {
      heading: 'Wenn du den Kalender ansiehst',
      paragraphs: [
        'Du brauchst kein Konto. Wir nutzen keine Werbung und keine Analyse-Tools.',
        'Die Website läuft bei Vercel, einem US-Unternehmen. Die Serverfunktionen laufen in Irland. Beim Aufruf verarbeitet Vercel technische Daten wie deine IP-Adresse, die Uhrzeit und die aufgerufene Seite, um die Website auszuliefern und zu schützen. Rechtsgrundlage ist unser berechtigtes Interesse an einer funktionierenden und sicheren Website (Art. 6 Abs. 1 lit. f DSGVO).'
      ]
    },
    {
      heading: 'Karten',
      paragraphs: [
        'Karten in der Kartenansicht und auf Event-Seiten laden Bilder von OpenStreetMap. Dabei erhält die OpenStreetMap Foundation (Vereinigtes Königreich) deine IP-Adresse und den angezeigten Kartenausschnitt. Rechtsgrundlage ist unser berechtigtes Interesse, Veranstaltungsorte zu zeigen (Art. 6 Abs. 1 lit. f DSGVO).',
        'Links zu Google Maps und zu sozialen Netzwerken übertragen erst dann Daten, wenn du sie anklickst.'
      ]
    },
    {
      heading: 'Wenn du dich als Veranstalter anmeldest',
      paragraphs: [
        'Wir speichern deine E-Mail-Adresse, deine Sprache und den Zeitpunkt deiner Anmeldungen. Konten, Events und Fotos liegen in einer Datenbank von Supabase in Irland. Lettermint (Niederlande) verschickt die Anmelde-E-Mails und eine Nachricht, falls die Moderation eines deiner Events ausblendet. Rechtsgrundlage ist die Bereitstellung deines Kontos (Art. 6 Abs. 1 lit. b DSGVO).',
        'Kontaktdaten, Links, Events und Fotos, die du für dein Veranstalterprofil einträgst, sind öffentlich. Standort- und Kameradaten entfernen wir aus Fotos beim Hochladen. Adressen neuer Orte senden wir an OpenStreetMap, um sie auf der Karte zu finden.',
        'Wenn bei einem Event „Automatisch übersetzen“ gewählt ist, senden wir beim Speichern oder Ansehen der Übersetzungen Titel, Beschreibung und Hinweis an DeepL (Deutschland). Bei neuen Events ist das voreingestellt. DeepL kann diese Texte speichern. Schreib dort also nichts Vertrauliches hinein. Wählst du „Nur mein Text“, geht nichts an DeepL.'
      ]
    },
    {
      heading: 'Anmeldung mit Google',
      paragraphs: [
        'Wenn die Anmeldung mit Google angeboten wird und du sie wählst, leiten wir dich zu Google weiter. Google erfährt dann, dass du dich hier anmeldest, und kann Daten in den USA verarbeiten. Wir erhalten deinen Namen, deine E-Mail-Adresse, dein Profilbild und deine Google-Konto-ID und nutzen sie nur für dein Konto. Auf andere Daten in deinem Google-Konto haben wir keinen Zugriff.',
        'Die Anmeldung mit Google ist freiwillig. Der Link per E-Mail funktioniert immer auch ohne Google.'
      ]
    },
    {
      heading: 'Cookies',
      paragraphs: [
        'Wir setzen nur Cookies, die für Funktionen nötig sind: deine gewählte Sprache (ein Jahr), helles oder dunkles Design, wenn du es umschaltest (ein Jahr), die Seite, zu der du nach der Anmeldung zurückkehrst (eine Stunde), und deine Anmeldung, wenn du dich einloggst.'
      ]
    },
    {
      heading: 'Wie lange wir Daten behalten',
      paragraphs: [
        `Kontodaten und Inhalte behalten wir, bis du sie löschst oder uns um Löschung bittest. Für die Löschung deines Kontos genügt eine E-Mail an ${email}.`,
        'Zu jedem Event speichern wir einen Änderungsverlauf: was geändert wurde, wann und von welchem Konto. So bleiben Eingriffe der Moderation nachvollziehbar. Veranstalter und Moderation können ihn sehen. Er bleibt auch nach dem Löschen eines Events erhalten, bis du uns um Löschung bittest. Rechtsgrundlage ist unser berechtigtes Interesse an einer nachvollziehbaren Moderation (Art. 6 Abs. 1 lit. f DSGVO).',
        'Wenn du ein Event meldest, speichern wir nur deinen Text und den Zeitpunkt, ohne Namen oder E-Mail-Adresse. Die Moderation kann ihn lesen. Er wird mit dem Event gelöscht.'
      ]
    },
    {
      heading: 'Deine Rechte',
      paragraphs: [
        'Du kannst Auskunft über deine Daten verlangen, sie berichtigen, löschen, einschränken oder in einem gängigen Format übertragen lassen. Einer Verarbeitung aus berechtigtem Interesse kannst du widersprechen. Du kannst dich außerdem bei einer Datenschutzbehörde beschweren, zum Beispiel an deinem Wohnort.'
      ]
    }
  ]
};

const en: PrivacyMessages = {
  title: 'Privacy',
  updated: 'Last updated: 22 December 2026',
  sections: [
    {
      heading: 'Who is responsible',
      paragraphs: [
        `${name} runs this calendar and is responsible for your data. Send any question about it to ${email}.`
      ]
    },
    {
      heading: 'When you browse the calendar',
      paragraphs: [
        'You don’t need an account. We use no advertising and no analytics tools.',
        'The site is hosted by Vercel, a US company. Its server functions run in Ireland. When you open a page, Vercel processes technical data such as your IP address, the time and the page you requested, to deliver and protect the site. The legal basis is our legitimate interest in a working, secure site (Art. 6(1)(f) GDPR).'
      ]
    },
    {
      heading: 'Maps',
      paragraphs: [
        'Maps in the map view and on event pages load images from OpenStreetMap. The OpenStreetMap Foundation (United Kingdom) then receives your IP address and the map area you are looking at. The legal basis is our legitimate interest in showing where events take place (Art. 6(1)(f) GDPR).',
        'Links to Google Maps and social networks only send data once you click them.'
      ]
    },
    {
      heading: 'When you sign in as an organizer',
      paragraphs: [
        'We store your email address, your language and when you signed in. Accounts, events and photos are kept in a Supabase database in Ireland. Lettermint (Netherlands) sends the sign-in emails, and a message if a moderator hides one of your events. The legal basis is providing your account (Art. 6(1)(b) GDPR).',
        'The contact details, links, events and photos you add to your organizer profile are public. We remove location and camera data from photos when you upload them. We send the addresses of new venues to OpenStreetMap to find them on the map.',
        'If “Translate automatically” is selected for an event, we send its title, description and note to DeepL (Germany) when you save it or view its translations. New events start with this selected. DeepL may store these texts, so don’t put anything confidential in them. If you choose “Only show my text”, nothing goes to DeepL.'
      ]
    },
    {
      heading: 'Signing in with Google',
      paragraphs: [
        'If Google sign-in is offered and you choose it, we send you to Google. Google then learns that you are signing in here and may process data in the USA. We receive your name, email address, profile picture and Google account ID, and use them only for your account. We have no access to anything else in your Google account.',
        'Google sign-in is optional. The email link always works without Google.'
      ]
    },
    {
      heading: 'Cookies',
      paragraphs: [
        'We only set cookies the site needs to work: your chosen language (one year), light or dark mode if you switch it (one year), the page to return to after sign-in (one hour), and your session if you sign in.'
      ]
    },
    {
      heading: 'How long we keep data',
      paragraphs: [
        `We keep account data and content until you delete it or ask us to. To have your account deleted, email ${email}.`,
        'For each event we keep a history of changes: what changed, when, and from which account. This makes it possible to check what moderators did. Organizers and moderators can see it. It stays after an event is deleted, until you ask us to remove it. The legal basis is our legitimate interest in accountable moderation (Art. 6(1)(f) GDPR).',
        'When you report an event, we only store your text and the time, without a name or email address. Moderators can read it. It is deleted together with the event.'
      ]
    },
    {
      heading: 'Your rights',
      paragraphs: [
        'You can ask for a copy of your data, and have it corrected, deleted, restricted or transferred in a common format. You can object to processing based on legitimate interest. You can also complain to a data protection authority, for example where you live.'
      ]
    }
  ]
};

const fr: PrivacyMessages = {
  title: 'Confidentialité',
  updated: 'Mise à jour : 22 décembre 2026',
  sections: [
    {
      heading: 'Qui est responsable',
      paragraphs: [
        `${name} gère ce calendrier et est responsable du traitement de tes données. Pour toute question, écris à ${email}.`
      ]
    },
    {
      heading: 'Quand tu consultes le calendrier',
      paragraphs: [
        'Tu n’as pas besoin de compte. Nous n’utilisons ni publicité ni outil d’analyse.',
        'Le site est hébergé par Vercel, une entreprise américaine. Ses fonctions serveur s’exécutent en Irlande. Quand tu ouvres une page, Vercel traite des données techniques comme ton adresse IP, l’heure et la page demandée, afin d’afficher et de protéger le site. La base légale est notre intérêt légitime à proposer un site fonctionnel et sûr (art. 6, par. 1, point f du RGPD).'
      ]
    },
    {
      heading: 'Cartes',
      paragraphs: [
        'Les cartes de la vue carte et des pages d’événements chargent des images depuis OpenStreetMap. La fondation OpenStreetMap (Royaume-Uni) reçoit alors ton adresse IP et la zone affichée. La base légale est notre intérêt légitime à montrer les lieux des événements (art. 6, par. 1, point f du RGPD).',
        'Les liens vers Google Maps et les réseaux sociaux ne transmettent des données que lorsque tu cliques dessus.'
      ]
    },
    {
      heading: 'Quand tu te connectes comme organisateur',
      paragraphs: [
        'Nous enregistrons ton adresse e-mail, ta langue et la date de tes connexions. Les comptes, événements et photos sont conservés dans une base de données Supabase en Irlande. Lettermint (Pays-Bas) envoie les e-mails de connexion, ainsi qu’un message si la modération masque un de tes événements. La base légale est la fourniture de ton compte (art. 6, par. 1, point b du RGPD).',
        'Les coordonnées, liens, événements et photos que tu ajoutes à ton profil d’organisateur sont publics. Nous supprimons les données de localisation et d’appareil des photos lors de l’envoi. Nous transmettons l’adresse des nouveaux lieux à OpenStreetMap pour les situer sur la carte.',
        'Si « Traduire automatiquement » est sélectionné pour un événement, nous envoyons son titre, sa description et sa note à DeepL (Allemagne) quand tu l’enregistres ou consultes ses traductions. C’est le réglage par défaut des nouveaux événements. DeepL peut conserver ces textes : n’y mets donc rien de confidentiel. Si tu choisis « Seulement mon texte », rien n’est transmis à DeepL.'
      ]
    },
    {
      heading: 'Connexion avec Google',
      paragraphs: [
        'Si la connexion avec Google est proposée et que tu la choisis, nous te redirigeons vers Google. Google sait alors que tu te connectes ici et peut traiter des données aux États-Unis. Nous recevons ton nom, ton adresse e-mail, ta photo de profil et l’identifiant de ton compte Google, et les utilisons uniquement pour ton compte. Nous n’avons accès à rien d’autre dans ton compte Google.',
        'La connexion avec Google est facultative. Le lien par e-mail fonctionne toujours sans Google.'
      ]
    },
    {
      heading: 'Cookies',
      paragraphs: [
        'Nous utilisons uniquement les cookies nécessaires au site : la langue choisie (un an), le mode clair ou sombre si tu en changes (un an), la page à rouvrir après la connexion (une heure) et ta session si tu te connectes.'
      ]
    },
    {
      heading: 'Durée de conservation',
      paragraphs: [
        `Nous conservons les données de compte et les contenus jusqu’à ce que tu les supprimes ou nous le demandes. Pour faire supprimer ton compte, écris à ${email}.`,
        'Pour chaque événement, nous conservons un historique : ce qui a été modifié, quand et depuis quel compte. Il permet de vérifier les interventions de la modération. Les organisateurs et la modération peuvent le consulter. Il est conservé après la suppression d’un événement, jusqu’à ce que tu nous demandes de l’effacer. La base légale est notre intérêt légitime à une modération transparente (art. 6, par. 1, point f du RGPD).',
        'Quand tu signales un événement, nous enregistrons seulement ton texte et l’heure, sans nom ni adresse e-mail. La modération peut le lire. Il est supprimé avec l’événement.'
      ]
    },
    {
      heading: 'Tes droits',
      paragraphs: [
        'Tu peux demander une copie de tes données, les faire corriger, supprimer, limiter ou transférer dans un format courant. Tu peux t’opposer aux traitements fondés sur l’intérêt légitime. Tu peux aussi déposer une plainte auprès d’une autorité de protection des données, par exemple celle de ton lieu de résidence.'
      ]
    }
  ]
};

export const privacyMessages: Record<Locale, PrivacyMessages> = { de, en, fr };
