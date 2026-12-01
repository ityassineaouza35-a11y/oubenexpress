import {getRequestConfig} from 'next-intl/server';
import {copy} from './content';
export default getRequestConfig(async ({requestLocale}) => {
 const requested = await requestLocale;
 const locale = requested === 'en' ? 'en' : 'fr';
 return {locale, messages: {ui: copy[locale].ui}};
});
