/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from 'react-router-dom';
import { Calendar, MapPin, Triangle } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from './ui/Badge';
import { Event } from '../types';

export function FeaturedEvent({ event }: { event: Event }) {
  return (
    <Link 
      to={`/event/${event.id}`}
      className="col-span-2 relative overflow-hidden rounded-3xl bg-campus-blue p-10 text-white h-[320px] shadow-2xl shadow-blue-900/40 flex flex-col justify-end group"
    >
      <div className="absolute top-0 right-0 p-12 opacity-10 transition-transform group-hover:scale-110">
        <Triangle size={240} className="fill-current rotate-45" />
      </div>

      <div className="z-10 relative">
        <Badge variant="blue" className="bg-white text-campus-blue mb-4">
          Upcoming • {event.category}
        </Badge>
        
        <h3 className="editorial-title text-5xl font-bold mb-4 leading-tight">
          {event.title}
        </h3>
        
        <div className="flex gap-8 text-blue-100 text-sm font-medium">
          <span className="flex items-center gap-2">
            <Calendar size={16} /> 
            {format(new Date(event.date), 'EEEE, d MMM yyyy')}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={16} /> 
            {event.location}
          </span>
        </div>
      </div>
    </Link>
  );
}
