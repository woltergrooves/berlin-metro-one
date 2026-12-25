import {attachCityEvents} from './CityEvents.js';
import {save} from './ConversationModel.js';
const getGame=()=>globalThis.__berlinMetroGame;
attachCityEvents({document,getGame,persist:save});
