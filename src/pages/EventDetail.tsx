/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Send, MessageSquare, ShieldCheck, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { eventService } from '../services/eventService';
import { rsvpService } from '../services/rsvpService';
import { commentService } from '../services/commentService';
import { Event, RSVP, Comment } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { cn } from '../lib/utils';

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasRsvped, setHasRsvped] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      const e = await eventService.getEventById(id);
      setEvent(e);
      if (e) {
        const r = await rsvpService.getRSVPsForEvent(id);
        setRsvps(r);
        if (profile) {
          const has = await rsvpService.checkUserRSVP(id, profile.uid);
          setHasRsvped(has);
        }
      }
      setLoading(false);
    };

    fetchData();

    // Subscribe to comments
    const unsubscribeComments = commentService.subscribe(id, (newComments) => {
      setComments(newComments);
    });

    return () => {
      unsubscribeComments();
    };
  }, [id, profile]);

  const handleRSVP = async () => {
    if (!profile || !event || hasRsvped) return;
    setActionLoading(true);
    try {
      await rsvpService.rsvpToEvent({
        eventId: event.id,
        userId: profile.uid,
        userName: profile.name,
      });
      setHasRsvped(true);
      const r = await rsvpService.getRSVPsForEvent(event.id);
      setRsvps(r);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !event || !newComment.trim()) return;
    try {
      await commentService.addComment({
        eventId: event.id,
        userId: profile.uid,
        userName: profile.name,
        body: newComment,
      });
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminDecision = async (status: 'approved' | 'rejected') => {
    if (!profile || profile.role !== 'admin' || !event) return;
    setActionLoading(true);
    try {
      await eventService.updateEvent(event.id, { status });
      setEvent({ ...event, status });
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!profile || !event) return;
    setActionLoading(true);
    try {
      await eventService.deleteEvent(event.id);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-campus-blue border-t-transparent" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center p-20">
        <h2 className="editorial-title text-4xl font-bold text-gray-300">Event not found</h2>
        <Link to="/" className="text-campus-blue font-bold mt-4 inline-block hover:underline">Return to home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-10">
        <div className="space-y-6">
          <Badge variant="blue">{event.category}</Badge>
          <h1 className="editorial-title text-6xl font-bold text-campus-blue leading-[1.1]">
            {event.title}
          </h1>
          
          <div className="flex flex-wrap gap-6 text-gray-500 font-medium">
            <span className="flex items-center gap-2">
              <Calendar size={18} className="text-campus-blue" />
              {format(new Date(event.date), 'EEEE, d MMMM yyyy • p')}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={18} className="text-campus-blue" />
              {event.location}
            </span>
          </div>
        </div>

        {event.posterUrl && (
          <div className="rounded-3xl overflow-hidden shadow-2xl bg-gray-100 aspect-video">
            <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">About this Event</h3>
          <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
            {event.description}
          </p>
        </div>

        {/* Comments Section */}
        <div className="pt-10 border-t border-gray-100 space-y-8">
          <div className="flex items-center gap-3">
            <MessageSquare size={20} className="text-campus-blue" />
            <h3 className="editorial-title text-2xl font-bold">Q&A & Discussion</h3>
            <span className="text-gray-400 font-medium">({comments.length})</span>
          </div>

          <form onSubmit={handlePostComment} className="flex gap-4">
            <Input 
              placeholder="Ask a question or leave a comment..." 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" size="sm" className="px-6">
              <Send size={18} />
            </Button>
          </form>

          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-white p-6 rounded-2xl border border-gray-50 shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-campus-blue">{comment.userName}</span>
                  <span className="text-[10px] text-gray-400">{format(new Date(comment.createdAt), 'MMM d, p')}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{comment.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-8">
        {/* RSVP Card */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl shadow-blue-900/5 space-y-6 sticky top-8">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Attendance</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-campus-blue">{rsvps.length}</span>
              <span className="text-gray-500 font-medium text-sm">students attending</span>
            </div>
            {/* Mock avatars */}
            <div className="flex -space-x-3 overflow-hidden">
              {rsvps.slice(0, 5).map((rsvp) => (
                <div key={rsvp.id} className="w-10 h-10 rounded-full border-4 border-white bg-blue-100 overflow-hidden ring-1 ring-gray-100">
                   <img 
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${rsvp.userName}`} 
                    alt={rsvp.userName} 
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
              {rsvps.length > 5 && (
                <div className="w-10 h-10 rounded-full border-4 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 ring-1 ring-gray-100">
                  +{rsvps.length - 5}
                </div>
              )}
            </div>
          </div>

          <Button 
            className="w-full py-4" 
            size="lg" 
            variant={hasRsvped ? 'outline' : 'primary'}
            onClick={handleRSVP}
            loading={actionLoading}
            disabled={hasRsvped || event.status !== 'approved'}
          >
            {hasRsvped ? 'You are RSVP-ed' : 'RSVP Now'}
          </Button>

          <div className="pt-6 border-t border-gray-50 space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Organizer</h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-campus-blue font-bold">
                {event.organizerName[0]}
              </div>
              <div>
                <p className="font-bold text-gray-900">{event.organizerName}</p>
                <p className="text-xs text-gray-500">Student Organization</p>
              </div>
            </div>
          </div>

          {/* Admin / Organizer Controls */}
          {(profile?.role === 'admin' || (profile?.role === 'panitia' && profile?.uid === event.organizerId)) && (
            <div className="pt-6 border-t border-red-50 space-y-4">
              <div className="flex justify-between items-center text-red-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">Management Actions</span>
                </div>
              </div>
              
              {profile?.role === 'admin' && event.status === 'pending' && (
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Button 
                    onClick={() => handleAdminDecision('approved')} 
                    className="bg-green-600 hover:bg-green-700 shadow-green-900/20"
                    disabled={actionLoading}
                  >
                    Approve
                  </Button>
                  <Button 
                    onClick={() => handleAdminDecision('rejected')} 
                    className="bg-red-600 hover:bg-red-700 shadow-red-900/20"
                    disabled={actionLoading}
                  >
                    Reject
                  </Button>
                </div>
              )}

              <Button 
                onClick={() => setShowDeleteModal(true)} 
                variant="outline"
                className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100"
                disabled={actionLoading}
              >
                <Trash2 size={18} className="mr-2" />
                Delete Event
              </Button>
            </div>
          )}
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full space-y-6 shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
                <Trash2 size={32} />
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
                onClick={() => setShowDeleteModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={handleDeleteEvent}
                loading={actionLoading}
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
