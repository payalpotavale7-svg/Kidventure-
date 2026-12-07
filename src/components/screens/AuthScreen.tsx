import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { AGE_GROUPS, AVATAR_OPTIONS } from '../../data/phase1Structure';
import type { AgeGroup, AvatarId } from '../../types/app';
import { BrandMark, SafeImage } from '../common/BrandLogo';

interface AuthScreenProps {
  onBack: () => void;
  onEnterGuest: (nickname: string, ageGroup: Exclude<AgeGroup, 'all'>, avatar: AvatarId) => void;
  onSignInFamily: (
    parentName: string,
    email: string,
    childNickname: string,
    ageGroup: Exclude<AgeGroup, 'all'>,
    avatar: AvatarId
  ) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onBack,
  onEnterGuest,
  onSignInFamily,
}) => {
  const [tab, setTab] = useState<'guest' | 'family'>('guest');
  const [childNickname, setChildNickname] = useState('');
  const [ageGroup, setAgeGroup] = useState<Exclude<AgeGroup, 'all'>>('6-8');
  const [avatar, setAvatar] = useState<AvatarId>('tigo');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (tab === 'guest') {
      onEnterGuest(childNickname.trim() || 'Explorer', ageGroup, avatar);
      return;
    }

    if (!parentName.trim()) {
      setErrorMessage('Please enter a parent or guardian name to continue.');
      return;
    }
    onSignInFamily(
      parentName.trim(),
      email.trim(),
      childNickname.trim() || 'Little Learner',
      ageGroup,
      avatar
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F7FAFF] flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <BrandMark size="sm" />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 pb-12 pt-2 flex items-center">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 hidden lg:flex flex-col justify-between rounded-3xl bg-white p-6 border border-blue-100">
            <div>
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-sky-50">
                <SafeImage
                  imageKey="journeyBanner"
                  alt="Tigo, Aarav, and Maya walking on the 365-day adventure trail"
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="mt-6 font-display text-2xl font-extrabold text-slate-900">
                Kid-Safe Entry, Ready in Seconds
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Start right away as a Guest Explorer or set up a Family Profile on this device. No personal child data is ever shared publicly.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Phase 1 saves profiles privately on this device.</span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Who Is Learning Today?
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Choose Guest Entry for instant play or set up a Parent Family Account.
            </p>

            {/* Segmented Mode Selector */}
            <div
              role="tablist"
              aria-label="Entry Mode"
              className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'guest'}
                onClick={() => {
                  setTab('guest');
                  setErrorMessage('');
                }}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  tab === 'guest'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Guest Explorer
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'family'}
                onClick={() => {
                  setTab('family');
                  setErrorMessage('');
                }}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  tab === 'family'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Parent Sign-In
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {tab === 'family' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="parent-name"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Parent / Guardian Name
                    </label>
                    <input
                      id="parent-name"
                      type="text"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="e.g. Priya"
                      className="mt-1.5 w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="parent-email"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Email (Optional in Phase 1)
                    </label>
                    <input
                      id="parent-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="mt-1.5 w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="child-nickname"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Child’s Nickname
                </label>
                <input
                  id="child-nickname"
                  type="text"
                  maxLength={24}
                  value={childNickname}
                  onChange={(e) => setChildNickname(e.target.value)}
                  placeholder="e.g. Aarav, Maya, or Explorer"
                  className="mt-1.5 w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800">Age Group</span>
                <div className="mt-2 grid grid-cols-3 gap-2.5">
                  {AGE_GROUPS.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setAgeGroup(group.id)}
                      className={`min-h-[56px] rounded-2xl border p-2.5 text-left transition-colors ${
                        ageGroup === group.id
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="block font-display text-sm font-bold">{group.label}</span>
                      <span className="block text-[11px] text-slate-500 truncate mt-0.5">
                        {group.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800">Choose Buddy Avatar</span>
                <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {AVATAR_OPTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAvatar(item.id)}
                      className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl border p-2 transition-all ${
                        avatar === item.id
                          ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-slate-700 truncate max-w-full">
                        {item.label.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="text-sm font-medium text-red-600">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap"
              >
                {tab === 'guest' ? (
                  <>
                    Start Adventure as Guest
                    <ArrowRight className="h-5 w-5" />
                  </>
                ) : (
                  <>
                    <UserCheck className="h-5 w-5" />
                    Continue to Kids Dashboard
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
