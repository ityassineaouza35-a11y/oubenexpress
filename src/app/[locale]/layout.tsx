import '../globals.css';
import '../site.css';
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){const {locale}=await params;return <html lang={locale==='en'?'en-CA':'fr-CA'}><body>{children}</body></html>;}
