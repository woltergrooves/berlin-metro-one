// Berlin Life — phone/ping: something happens on your telephone. The only way in: ping('bets', 'Slip 12 has won · €40')   ping('schnack', text, { from: 'lea', name: 'Lea' })
// phone/Notes.js shows it above the buttons on the right. As long as that is not there (the checks in tools/) it is an ordinary line on the screen.
//   app: a tab of PhoneSkin.js (APPS). Only for what really comes in over the telephone; what you see or hear in the street stays with ui.notify.
const ICON = { schnack: '💬', taube: '🕊️', kutsche: '🚖', bets: '🎟️', market: '📉', cars: '🚗', money: '💳' };
export const phone = { show: null };
export function ping(app, text, o = {}) {
  if (!text) return; if (phone.show) return void phone.show({ app, text, ...o });
  globalThis.__berlinMetroGame?.ui?.notify?.(`${ICON[app] || '📱'} ${o.name ? o.name + ': ' : ''}${text.length > 60 ? text.slice(0, 57) + '…' : text}`);
}
