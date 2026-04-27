/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useAuth } from '../contexts/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Calendar, Mail, Shield, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';

export function Profile() {
  const { profile } = useAuth();

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-[40px] overflow-hidden border border-gray-100 shadow-xl shadow-blue-900/5">
        {/* Banner */}
        <div className="h-48 bg-campus-blue relative">
          <div className="absolute -bottom-16 left-10 p-1 bg-white rounded-[32px]">
            <div className="w-32 h-32 rounded-[28px] bg-blue-50 flex items-center justify-center overflow-hidden border border-gray-100">
               <img 
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile.name}`} 
                alt={profile.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className="pt-20 px-10 pb-12 grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Info Side */}
          <div className="md:col-span-2 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="editorial-title text-5xl font-bold text-campus-blue">{profile.name}</h2>
                <Badge variant={profile.role === 'admin' ? 'red' : profile.role === 'panitia' ? 'purple' : 'blue'}>
                  {profile.role}
                </Badge>
              </div>
              <p className="text-lg text-gray-500 font-medium">Student of KampusHub University</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-bg-main p-6 rounded-3xl space-y-3">
                <div className="flex items-center gap-2 text-campus-blue font-bold text-xs uppercase tracking-widest">
                  <Mail size={14} />
                  Email Address
                </div>
                <p className="font-bold text-gray-900">{profile.email}</p>
              </div>
              <div className="bg-bg-main p-6 rounded-3xl space-y-3">
                <div className="flex items-center gap-2 text-campus-blue font-bold text-xs uppercase tracking-widest">
                  <Calendar size={14} />
                  Joined Date
                </div>
                <p className="font-bold text-gray-900">{format(new Date(profile.createdAt), 'MMMM d, yyyy')}</p>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Status</h3>
              <div className="flex items-center gap-3 text-green-600 bg-green-50 px-4 py-3 rounded-2xl inline-flex font-bold text-sm">
                <Shield size={18} />
                Verified Student Account
              </div>
            </div>
          </div>

          {/* Stats/Badge Side */}
          <div className="space-y-6">
            <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 flex flex-col items-center justify-center text-center space-y-2">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/5 text-campus-blue">
                <UserIcon size={32} />
              </div>
              <p className="editorial-title text-2xl font-bold text-campus-blue">KampusHub Pro</p>
              <p className="text-xs text-gray-500 font-medium">Your profile is visible to organizers when you RSVP.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
