import {brand} from '@/config/brand'
import {Link} from 'react-router-dom'
import {ArrowUpRight} from 'lucide-react'
import type {ReactNode} from 'react'

const covers = {
 SG1002: ['Sage House','A moment for you.'],
 RS1503: ['Rose Edit','Find your signature.'],
 BL2004: ['Cobalt Studio','Fresh cut. New energy.'],
 TR3005: ['Terra Muse','Made for you.'],
 NO4006: ['Noir Reserve','The art of detail.']
}
const code=brand.publicDesign
const active=Object.prototype.hasOwnProperty.call(covers,code) ? covers[code as keyof typeof covers] : undefined


export function DesignHero({children}:{children:ReactNode}){
 if(!active)return <>{children}</>
 return <div className="dsCover">
   {children}
   <div className="dsTitle">
     <span>{brand.name}</span>
     <h1>{brand.headline || active[1]}</h1>
     <Link to="/services">Book a service <ArrowUpRight size={16}/></Link>
   </div>
 </div>
}
