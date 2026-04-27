/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { eventService } from '../services/eventService';
import { Event } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Check, X, Eye, Edit, Trash2, AlertTriangle } from 'lucide-react';

export function Dashboard() {
  const { profile } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);

  useEffect(() => {
    async function loadEvents() {
      if (!profile) return;
      let data: Event[] = [];
      if (profile.role === 'admin') {
        data = await eventService.getAllEvents();
      } else if (profile.role === 'panitia') {
        data = await eventService.getEventsByOrganizer(profile.uid);
      }
      setEvents(data);
      setLoading(false);
    }
    loadEvents();
  }, [profile]);

  const handleAction = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await eventService.updateEvent(id, { status });
      setEvents(events.map(e => e.id === id ? { ...e, status } : e));
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (eventToDelete) {
      try {
        await eventService.deleteEvent(eventToDelete);
        setEvents(events.filter(e => e.id !== eventToDelete));
        setEventToDelete(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="editorial-title text-4xl font-bold text-campus-blue">Management Dashboard</h2>
          <p className="text-gray-500">Manage your events and requests.</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-xl shadow-blue-900/5">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Event</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Date</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {events.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-8 py-6">
                  <p className="font-bold text-gray-900">{event.title}</p>
                  <p className="text-xs text-gray-400">{event.category}</p>
                </td>
                <td className="px-8 py-6 text-sm text-gray-500">
                  {format(new Date(event.date), 'MMM d, yyyy')}
                </td>
                <td className="px-8 py-6">
                  <Badge variant={event.status === 'approved' ? 'green' : event.status === 'pending' ? 'blue' : 'red'}>
                    {event.status}
                  </Badge>
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-2">
                    <Link to={`/event/${event.id}`}>
                      <Button variant="outline" size="sm" className="p-2">
                        <Eye size={16} />
                      </Button>
                    </Link>
                    {profile?.role === 'panitia' && profile?.uid === event.organizerId && (
                      <Link to={`/edit-event/${event.id}`}>
                        <Button variant="outline" size="sm" className="p-2">
                          <Edit size={16} />
                        </Button>
                      </Link>
                    )}
                    {profile?.role === 'admin' && event.status === 'pending' && (
                      <>
                        <Button 
                          onClick={() => handleAction(event.id, 'approved')} 
                          size="sm" 
                          className="p-2 bg-green-600 hover:bg-green-700"
                        >
                          <Check size={16} />
                        </Button>
                        <Button 
                          onClick={() => handleAction(event.id, 'rejected')} 
                          size="sm" 
                          className="p-2 bg-red-600 hover:bg-red-700"
                        >
                          <X size={16} />
                        </Button>
                      </>
                    )}
                    {(profile?.role === 'admin' || (profile?.role === 'panitia' && profile?.uid === event.organizerId)) && (
                      <Button 
                        onClick={() => setEventToDelete(event.id)} 
                        size="sm" 
                        variant="ghost"
                        className="p-2 text-red-500 hover:bg-red-50"
                        title="Delete Event"
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && (
          <div className="p-20 text-center text-gray-400 italic">No events found.</div>
        )}
      </div>

      {eventToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full space-y-6 shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
                <AlertTriangle size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Event?</h3>
                <p className="text-sm text-gray-500">This action cannot be undone. The event and all its RSVPs will be permanently removed.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setEventToDelete(null)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={confirmDelete}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
