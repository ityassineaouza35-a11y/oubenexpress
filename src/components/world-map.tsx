import {MapPin} from 'lucide-react';
import dots from './map-dots.json';

type WorldMapProps = {canada:string; africa:string; asia:string; europe:string; home:string; label:string};

// Same equirectangular projection as map-data.mjs (Natural Earth, public domain).
const project = (longitude:number,latitude:number) => ({x:(longitude+180)/360*760+10,y:(85-latitude)/145*340+20});
const origin = project(-71.208,46.8139); // Quebec City; commercial origin, not an office address.
// Geographic anchors represent whole markets, never offices or shipping destinations.
const destinations = [
  {region:'africa',...project(20,9),controls:'C290 95 380 120'},
  {region:'europe',...project(15,50),controls:'C290 25 380 25'},
  {region:'asia',...project(90,35),controls:'C350 5 520 5'},
];

export function WorldMap({canada,africa,asia,europe,home,label}:WorldMapProps){
  return <div className="markets-map" data-reveal>
    <svg viewBox="0 0 780 395" role="img" aria-label={label} className="world-map">
      <defs>
        <radialGradient id="markets-atmosphere"><stop stopColor="#168BD2" stopOpacity=".22"/><stop offset="1" stopColor="#168BD2" stopOpacity="0"/></radialGradient>
        <linearGradient id="markets-horizon"><stop stopColor="#69C8FF" stopOpacity="0"/><stop offset=".5" stopColor="#69C8FF" stopOpacity=".65"/><stop offset="1" stopColor="#69C8FF" stopOpacity="0"/></linearGradient>
        <linearGradient id="markets-connection"><stop stopColor="#F2C66D"/><stop offset=".4" stopColor="#69C8FF"/></linearGradient>
      </defs>
      <ellipse cx="400" cy="300" rx="360" ry="95" fill="url(#markets-atmosphere)"/>
      <path d="M30 365 Q390 288 750 365" fill="none" stroke="url(#markets-horizon)" strokeWidth="1"/>
      <g className="markets-dots">{dots.map(([x,y,region],i)=><circle key={i} cx={x} cy={y} r={region===1?1.9:1.55} fill={region===1?'#F2C66D':region?'#168BD2':'#24425E'} opacity={region===1?.9:region?.85:.65}/>)}</g>
      {destinations.map(({region,x,y,controls},i)=><g key={region} data-market={region}>
        <path className="market-connection" d={`M${origin.x} ${origin.y} ${controls} ${x} ${y}`} pathLength="1" fill="none" stroke="url(#markets-connection)" strokeWidth="1"/>
        <path className="market-particle" style={{animationDelay:`-${i*2}s`}} d={`M${origin.x} ${origin.y} ${controls} ${x} ${y}`} pathLength="1" fill="none" stroke="#D2F0FF" strokeWidth="2.8" strokeLinecap="round" strokeDasharray=".008 .992"/>
        <circle cx={x} cy={y} r="12" fill="#168BD2" opacity=".12"/>
        <circle cx={x} cy={y} r="6" fill="#0A223B" stroke="#69C8FF"/>
        <circle cx={x} cy={y} r="2.3" fill="#BDE7FF"/>
      </g>)}
      <g data-origin="quebec" data-longitude="-71.208" data-latitude="46.8139">
        <circle className="market-origin-pulse" cx={origin.x} cy={origin.y} r="13" fill="none" stroke="#F2C66D"/>
        <circle cx={origin.x} cy={origin.y} r="10" fill="#F2C66D" opacity=".12"/>
        <circle cx={origin.x} cy={origin.y} r="5" fill="#F2C66D"/>
        <circle cx={origin.x} cy={origin.y} r="2" fill="#FFF5DE"/>
      </g>
    </svg>
    <div className="market-label market-label-canada" aria-hidden="true"><MapPin/><span>{canada}<small>{home}</small></span></div>
    <div className="market-label market-label-europe" aria-hidden="true"><MapPin/><span>{europe}</span></div>
    <div className="market-label market-label-africa" aria-hidden="true"><MapPin/><span>{africa}</span></div>
    <div className="market-label market-label-asia" aria-hidden="true"><MapPin/><span>{asia}</span></div>
  </div>;
}
