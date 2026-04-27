/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { UserRole } from '../types';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('mahasiswa');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        role,
        createdAt: new Date().toISOString()
      });

      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email is already in use');
      } else {
        setError('Failed to create account. Please try again.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main p-4">
      <div className="w-full max-w-md space-y-8 bg-white p-10 rounded-3xl shadow-xl shadow-blue-900/5 border border-gray-100">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-campus-blue rounded-2xl text-white text-3xl font-black mb-6 shadow-xl shadow-blue-900/20">K</div>
          <h2 className="editorial-title text-4xl font-bold text-campus-blue">Join KampusHub</h2>
          <p className="text-gray-500 mt-2 text-sm">Start exploring campus life today</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          <Input 
            label="Full Name" 
            placeholder="John Doe" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input 
            label="Email Address" 
            type="email" 
            placeholder="name@university.edu" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input 
            label="Password" 
            type="password" 
            placeholder="Minimum 6 characters" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Account Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('mahasiswa')}
                className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all ${
                  role === 'mahasiswa' ? 'border-campus-blue bg-blue-50 text-campus-blue' : 'border-gray-100 text-gray-500'
                }`}
              >
                Mahasiswa/User
              </button>
              <button
                type="button"
                onClick={() => setRole('panitia')}
                className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all ${
                  role === 'panitia' ? 'border-campus-blue bg-blue-50 text-campus-blue' : 'border-gray-100 text-gray-500'
                }`}
              >
                Panitia/Org
              </button>
            </div>
          </div>
          
          {error && <p className="text-xs text-red-500 text-center">{error}</p>}

          <Button type="submit" className="w-full py-4 text-lg" loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 pt-4">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-campus-blue hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
