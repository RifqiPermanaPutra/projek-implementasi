/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AnnouncementCard() {
  return (
    <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-between">
      <div>
        <h4 className="text-[10px] font-bold text-campus-blue uppercase tracking-[0.2em] mb-4">Top Announcement</h4>
        <p className="editorial-title text-2xl font-bold leading-tight mb-4">
          Semester Break Schedule Released
        </p>
        <p className="text-sm text-gray-500 leading-relaxed">
          The Rectorate has announced the accelerated semester break starting this December. Check the full academic calendar...
        </p>
      </div>
      
      <Link 
        to="/notifications" 
        className="text-campus-blue text-sm font-bold mt-8 flex items-center gap-2 hover:underline group"
      >
        Read full details 
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
