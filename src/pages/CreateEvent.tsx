/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, MapPin, Tag, FileText, Type } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { eventService } from '../services/eventService';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CATEGORIES } from '../constants';

export function CreateEvent() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    date: '',
    location: '',
    posterUrl: '',
  });

  useEffect(() => {
    async function fetchEvent() {
      if (id) {
        try {
          const event = await eventService.getEventById(id);
          if (event) {
            setFormData({
              title: event.title,
              description: event.description,
              category: event.category,
              date: event.date,
              location: event.location,
              posterUrl: event.posterUrl || '',
            });
          }
        } catch (err) {
          console.error(err);
          setError('Failed to load event data');
        } finally {
          setInitialLoading(false);
        }
      }
    }
    fetchEvent();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    setError('');
    try {
      if (isEditing && id) {
        await eventService.updateEvent(id, formData);
        navigate(`/event/${id}`);
      } else {
        await eventService.createEvent({
          ...formData,
          organizerId: profile.uid,
          organizerName: profile.name,
        });
        navigate('/');
      }
    } catch (err: any) {
      setError(`Failed to ${isEditing ? 'update' : 'create'} event. Please try again.`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for firestore documents basically
        setError('Image is too large. Max 1MB allowed.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, posterUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-campus-blue border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-10 text-center">
        <h2 className="editorial-title text-4xl font-bold text-campus-blue mb-2">
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h2>
        <p className="text-gray-500">
          {isEditing ? 'Update your event details.' : "Share your organization's event with the campus community."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100 space-y-8">
        <div className="space-y-6">
          <Input 
            label="Event Title" 
            placeholder="e.g. National AI Seminar 2024"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            className="text-lg font-bold"
          />

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
            <textarea
              required
              placeholder="Tell students what this event is about..."
              className="w-full min-h-[150px] rounded-xl bg-gray-50 border-none px-4 py-3 text-sm ring-1 ring-gray-200 transition-all focus:ring-2 focus:ring-campus-blue focus:bg-white outline-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
              <select
                className="w-full rounded-xl bg-gray-50 border-none px-4 py-2.5 text-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-campus-blue transition-all outline-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <Input 
              type="datetime-local" 
              label="Date & Time"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Input 
            label="Location" 
            placeholder="e.g. Auditorium Utama"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            required
          />

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Event Image / Poster (Optional)</label>
            <div className="mt-2 flex items-center gap-4">
              {formData.posterUrl && (
                 <div className="w-16 h-16 rounded-xl border border-gray-200 overflow-hidden bg-gray-100">
                   <img src={formData.posterUrl} alt="Preview" className="w-full h-full object-cover" />
                 </div>
              )}
              <div className="flex-1">
                 <input 
                   type="file" 
                   accept="image/*"
                   onChange={handleImageUpload}
                   className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-campus-blue hover:file:bg-blue-100 cursor-pointer"
                 />
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Recommended size: under 1MB. Max allowed size: 1MB.</p>
          </div>
        </div>

        {error && <p className="text-sm text-red-500 font-medium text-center">{error}</p>}

        <div className="flex gap-4 pt-6">
          <Button 
            type="button" 
            variant="outline" 
            className="flex-1"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            className="flex-1"
            loading={loading}
          >
            {isEditing ? 'Save Changes' : 'Submit for Approval'}
          </Button>
        </div>
      </form>
    </div>
  );
}
