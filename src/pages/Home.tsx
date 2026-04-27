/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { eventService } from '../services/eventService';
import { Event } from '../types';
import { FeaturedEvent } from '../components/FeaturedEvent';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { EventCard } from '../components/EventCard';
import { CATEGORIES } from '../constants';
import { cn } from '../lib/utils';

export function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All Events');

  useEffect(() => {
    async function loadEvents() {
      const data = await eventService.getAllEvents('approved');
      setEvents(data);
      setLoading(false);
    }
    loadEvents();
  }, []);

  const filteredEvents = categoryFilter === 'All Events' 
    ? events 
    : events.filter(e => e.category === categoryFilter);

  const featured = events[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-campus-blue border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {/* Featured Section */}
      <section>
        <div className="flex items-end justify-between mb-8">
          <h2 className="editorial-title text-4xl font-bold text-campus-blue">
            Featured Campus Events
          </h2>
          <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-none">
            {['All Events', ...CATEGORIES.slice(0, 4)].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'text-sm font-medium transition-all whitespace-nowrap pb-1 border-b-2',
                  categoryFilter === cat 
                    ? 'text-campus-blue border-campus-blue font-bold' 
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {featured ? (
            <FeaturedEvent event={featured} />
          ) : (
            <div className="col-span-2 h-[320px] bg-gray-100 rounded-3xl flex items-center justify-center text-gray-400 font-medium">
              No featured events at the moment
            </div>
          )}
          <AnnouncementCard />
        </div>
      </section>

      {/* Recently Posted Section */}
      <section>
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-8">
          Recently Posted
        </h3>
        
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <EventCard event={event} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No events found in this category.</p>
          </div>
        )}
      </section>
    </div>
  );
}
