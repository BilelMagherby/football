import type { Activity, AppNotification, Conversation } from '@/types';
import { avatar } from './assets';

export function buildNotifications(now: Date): AppNotification[] {
  const iso = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
  const list: Omit<AppNotification, 'id'>[] = [
    // demo player
    { userId: 'u_p1', type: 'match', title: 'Nouvelle demande', message: 'Amine Bouazizi souhaite rejoindre « Five du mardi soir ».', read: false, link: '/matches/m1', createdAt: iso(5) },
    { userId: 'u_p1', type: 'team', title: "Invitation d'équipe", message: 'Étoile du Sahel FC Amateurs vous invite à rejoindre leur équipe.', read: false, link: '/teams/t3', createdAt: iso(24) },
    { userId: 'u_p1', type: 'match', title: 'Invitation à un match', message: 'Hatem Zouari vous invite à « Hammamet Beach Vibes ».', read: false, link: '/matches/m14', createdAt: iso(30) },
    { userId: 'u_p1', type: 'booking', title: 'Réservation confirmée', message: 'Votre réservation au Complexe El Menzah Arena est confirmée.', read: true, link: '/dashboard/bookings', createdAt: iso(48) },
    { userId: 'u_p1', type: 'review', title: 'Nouvel avis', message: 'Sarra B. vous a attribué 5 étoiles après le dernier match.', read: true, link: '/players/p1', createdAt: iso(96) },
    { userId: 'u_p1', type: 'system', title: 'Bienvenue sur PlayMatch', message: 'Complétez votre profil pour être plus visible auprès des organisateurs.', read: true, link: '/dashboard/profile', createdAt: iso(300) },
    // demo manager
    { userId: 'u_p2', type: 'team', title: "Demande d'adhésion", message: 'Amine Bouazizi demande à rejoindre Lions de Carthage.', read: false, link: '/team/dashboard/invitations', createdAt: iso(20) },
    { userId: 'u_p2', type: 'team', title: 'Défi reçu', message: 'Radès Thunder vous défie pour un match amical.', read: false, link: '/team/dashboard/opponents', createdAt: iso(26) },
    { userId: 'u_p2', type: 'subscription', title: 'Player Pro actif', message: 'Votre abonnement Player Pro est actif. Profitez de la création illimitée.', read: true, link: '/team/dashboard/subscription', createdAt: iso(200) },
    // owner
    { userId: 'u_owner', type: 'booking', title: 'Nouvelle demande de réservation', message: 'Bilel Magherby a demandé La Marsa Beach Football — Beach Pitch.', read: false, link: '/owner/dashboard/reservations', createdAt: iso(3) },
    { userId: 'u_owner', type: 'review', title: 'Nouvel avis 5★', message: 'Un client a laissé un avis sur El Menzah Arena.', read: false, link: '/owner/dashboard/reviews', createdAt: iso(40) },
    { userId: 'u_owner', type: 'system', title: 'Stade en attente', message: 'Manouba Green Field est en cours de validation par l’équipe PlayMatch.', read: true, link: '/owner/dashboard/stadiums', createdAt: iso(120) },
    // admin
    { userId: 'u_admin', type: 'system', title: 'Nouveaux stades à valider', message: '2 stades attendent votre approbation.', read: false, link: '/admin/stadiums', createdAt: iso(6) },
    { userId: 'u_admin', type: 'system', title: 'Nouveau signalement', message: 'Un joueur a été signalé pour comportement antisportif.', read: false, link: '/admin/reports', createdAt: iso(14) },
  ];
  return list.map((n, i) => ({ ...n, id: `n${i + 1}` }));
}

export function buildConversations(now: Date): Conversation[] {
  const iso = (m: number) => new Date(now.getTime() - m * 60000).toISOString();
  return [
    {
      id: 'cv1', userId: 'u_p1', contactName: 'Karim Trabelsi', contactAvatar: avatar('men', 45), contactRole: "Manager · Lions de Carthage", contactPlayerId: 'p2', updatedAt: iso(12),
      messages: [
        { id: 'cm1', from: 'them', text: 'Salut Youssef ! Tu es dispo jeudi soir pour le 7v7 ?', createdAt: iso(90), read: true },
        { id: 'cm2', from: 'me', text: 'Salut Karim, oui normalement ! Quelle heure ?', createdAt: iso(80), read: true },
        { id: 'cm3', from: 'them', text: '21h à El Menzah Arena. On a besoin de toi au milieu 💪', createdAt: iso(15), read: false },
        { id: 'cm4', from: 'them', text: "N'oublie pas de confirmer sur l'appli.", createdAt: iso(12), read: false },
      ],
    },
    {
      id: 'cv2', userId: 'u_p1', contactName: 'Mehdi Jaziri', contactAvatar: avatar('men', 11), contactRole: 'Joueur · Ariana', contactPlayerId: 'p3', updatedAt: iso(300),
      messages: [
        { id: 'cm5', from: 'me', text: 'Bien joué pour hier, quel match !', createdAt: iso(320), read: true },
        { id: 'cm6', from: 'them', text: 'Merci frère ! On remet ça la semaine prochaine ?', createdAt: iso(300), read: true },
      ],
    },
    {
      id: 'cv3', userId: 'u_p1', contactName: 'El Menzah Arena', contactAvatar: '/images/pitch-1.jpg', contactRole: 'Stade · Tunis', updatedAt: iso(1500),
      messages: [
        { id: 'cm7', from: 'them', text: 'Bonjour, votre réservation de mardi 20h est bien enregistrée. Bon match !', createdAt: iso(1500), read: true },
      ],
    },
    {
      id: 'cv4', userId: 'u_p2', contactName: 'Bilel Magherby', contactAvatar: avatar('men', 32), contactRole: 'Joueur · Lions de Carthage', contactPlayerId: 'p1', updatedAt: iso(80),
      messages: [
        { id: 'cm8', from: 'me', text: 'Salut Youssef ! Tu es dispo jeudi soir pour le 7v7 ?', createdAt: iso(90), read: true },
        { id: 'cm9', from: 'them', text: 'Salut Karim, oui normalement ! Quelle heure ?', createdAt: iso(80), read: false },
      ],
    },
    {
      id: 'cv5', userId: 'u_p2', contactName: 'Zied Ben Amor', contactAvatar: avatar('men', 96), contactRole: 'Joueur · Hammamet', contactPlayerId: 'p30', updatedAt: iso(600),
      messages: [{ id: 'cm10', from: 'them', text: "Bonjour, j'ai envoyé une demande pour rejoindre l'équipe. Je suis attaquant.", createdAt: iso(600), read: false }],
    },
    {
      id: 'cv6', userId: 'u_owner', contactName: 'Bilel Magherby', contactAvatar: avatar('men', 32), contactRole: 'Client', contactPlayerId: 'p1', updatedAt: iso(200),
      messages: [
        { id: 'cm11', from: 'them', text: 'Bonjour, est-ce possible de louer des chasubles pour samedi ?', createdAt: iso(200), read: false },
      ],
    },
    {
      id: 'cv7', userId: 'u_owner', contactName: 'Support PlayMatch', contactAvatar: '/favicon.svg', contactRole: 'Équipe PlayMatch', updatedAt: iso(3000),
      messages: [{ id: 'cm12', from: 'them', text: 'Votre stade Manouba Green Field est en cours de vérification. Délai moyen : 48h.', createdAt: iso(3000), read: true }],
    },
    {
      id: 'cv8', userId: 'u_admin', contactName: 'Sami Gharbi', contactAvatar: avatar('men', 46), contactRole: 'Propriétaire de stade', updatedAt: iso(400),
      messages: [{ id: 'cm13', from: 'them', text: "Bonjour, pouvez-vous valider Manouba Green Field ? Les documents ont été envoyés.", createdAt: iso(400), read: false }],
    },
  ];
}

export function buildActivities(now: Date): Activity[] {
  const iso = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
  return [
    { id: 'a1', userId: 'u_p1', kind: 'match', text: 'Vous avez gagné « Five du jeudi » (7-5)', createdAt: iso(72) },
    { id: 'a2', userId: 'u_p1', kind: 'booking', text: 'Réservation confirmée — El Menzah Arena, Terrain A', createdAt: iso(50) },
    { id: 'a3', userId: 'u_p1', kind: 'match', text: 'Vous avez rejoint « Ariana Afterwork »', createdAt: iso(30) },
    { id: 'a4', userId: 'u_p1', kind: 'review', text: 'Sarra B. vous a attribué 5 étoiles', createdAt: iso(96) },
    { id: 'a5', userId: 'u_p2', kind: 'team', text: 'Victoire 5-2 contre Manouba Old Boys', createdAt: iso(288) },
    { id: 'a6', userId: 'u_p2', kind: 'match', text: 'Match « Clasico El Menzah 7v7 » créé', createdAt: iso(100) },
  ];
}
