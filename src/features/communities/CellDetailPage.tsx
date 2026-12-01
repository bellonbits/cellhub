import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  CheckIcon,
  PlusIcon,
  BookOpenIcon,
  HandRaisedIcon,
  MegaphoneIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const CellDetailPage: React.FC = () => {
  const { cellId } = useParams<{ cellId: string }>();
  const navigate = useNavigate();
  const { cells, toggleJoinCell, posts, togglePrayPost, currentUser } = useStore();
  const [activeTab, setActiveTab] = useState<'Overview' | 'Members' | 'Meetings' | 'Study' | 'Prayer' | 'Announcements'>('Overview');
  const [copied, setCopied] = useState(false);

  const cell = cells.find((c) => c.id === cellId) || cells[0];

  const handleProfileClick = (handle: string) => {
    navigate(`/profile/${handle.replace(/^@/, '')}`);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const cellPrayers = posts.filter(
    (p) => p.category === 'Prayer Request' || p.category === 'Cell Group'
  );

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/cells')}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white truncate max-w-[220px] sm:max-w-md">
              {cell.name}
            </h1>
            <div className="text-xs text-slate-500 font-medium">{cell.members} members · {cell.category}</div>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Share cell"
        >
          <ShareIcon className="w-5 h-5" />
        </button>
      </div>

      {copied && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-2 px-4 text-center">
          Cell link copied to clipboard!
        </div>
      )}

      {/* Hero Banner */}
      <div className="h-52 sm:h-64 w-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
        {cell.cover && (
          <img src={cell.cover} alt={cell.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute top-4 right-4">
          <Badge variant="primary" className="bg-black/70 text-white backdrop-blur-md border-transparent px-3 py-1 font-bold text-xs">
            {cell.category}
          </Badge>
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h2 className="text-2xl sm:text-3xl font-black">{cell.name}</h2>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-200 font-medium">
            <span>Led by {cell.leader}</span>
            <span>·</span>
            <span>{cell.schedule}</span>
          </div>
        </div>
      </div>

      {/* Main Info Strip */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MapPinIcon className="w-4 h-4 text-slate-400" />
            <span>{cell.location}</span>
            <span>·</span>
            <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
            <span>{cell.schedule}</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Leader:</span>
            <button
              onClick={() => handleProfileClick(cell.leaderHandle || '@gatitudev')}
              className="text-xs font-bold text-[#1d9bf0] hover:underline cursor-pointer"
            >
              {cell.leader} ({cell.leaderHandle || '@leader'})
            </button>
          </div>
        </div>

        <Button
          size="md"
          variant={cell.isJoined ? 'outline' : 'primary'}
          onClick={() => toggleJoinCell(cell.id)}
          className={`shrink-0 rounded-full px-6 py-2.5 font-bold transition ${
            cell.isJoined
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
              : 'bg-[#101B36] text-white dark:bg-white dark:text-black'
          }`}
        >
          {cell.isJoined ? (
            <>
              <CheckIcon className="w-4 h-4 mr-1.5 text-emerald-500" />
              <span>Joined Fellowship</span>
            </>
          ) : (
            <span>Join Cell Group ({cell.members})</span>
          )}
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        {(['Overview', 'Members', 'Meetings', 'Study', 'Prayer', 'Announcements'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3.5 px-4 sm:px-6 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === tab
                ? 'border-[#1d9bf0] text-[#1d9bf0]'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="p-4 sm:p-6">
        {/* OVERVIEW TAB */}
        {activeTab === 'Overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">About this Cell</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {cell.description}
              </p>
            </div>

            {/* Topics / Focus Areas */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3">Focus Topics</h4>
              <div className="flex flex-wrap gap-2">
                {(cell.topics || ['Fellowship', 'Bible Study', 'Prayer Support']).map((topic) => (
                  <span
                    key={topic}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Cell Culture & Guidelines */}
            <Card className="p-5 space-y-3 bg-slate-50 dark:bg-slate-900/40">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Cell Fellowship Commitments</h4>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc list-inside leading-relaxed">
                <li>Confidentiality: What is shared in our prayer circle stays in our circle.</li>
                <li>Consistent Presence: Show up weekly to build meaningful spiritual trust.</li>
                <li>Mutual Encouragement: Uplift and pray for brothers and sisters in their daily walk.</li>
              </ul>
            </Card>
          </motion.div>
        )}

        {/* MEMBERS TAB */}
        {activeTab === 'Members' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Fellowship Members ({cell.membersList?.length || 4})</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(cell.membersList || [
                {
                  id: 'm_1',
                  name: cell.leader,
                  handle: cell.leaderHandle || '@leader',
                  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
                  role: 'Leader' as const,
                  joinedDate: 'October 2022'
                },
                {
                  id: 'm_2',
                  name: 'Brian Otieno',
                  handle: '@brian_o',
                  avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
                  role: 'Assistant Leader' as const,
                  joinedDate: 'February 2023'
                },
                {
                  id: 'm_3',
                  name: 'Jordan Kimani',
                  handle: '@jordan_k',
                  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
                  role: 'Member' as const,
                  joinedDate: 'March 2023'
                },
                {
                  id: 'm_4',
                  name: 'Grace Wanjiku',
                  handle: '@gracew',
                  avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80',
                  role: 'Member' as const,
                  joinedDate: 'January 2023'
                }
              ]).map((member) => (
                <div
                  key={member.id}
                  onClick={() => handleProfileClick(member.handle)}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition cursor-pointer"
                >
                  <Avatar src={member.avatar} name={member.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate hover:underline">
                      {member.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{member.handle}</div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    member.role === 'Leader'
                      ? 'bg-[#1d9bf0]/10 text-[#1d9bf0]'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* MEETINGS TAB */}
        {activeTab === 'Meetings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Cell Gatherings & Agenda</h3>

            {(cell.meetings && cell.meetings.length > 0 ? cell.meetings : [
              {
                id: 'cm_fallback',
                title: 'Weekly Small Group Fellowship',
                date: cell.schedule,
                time: '7:00 PM - 8:30 PM',
                location: cell.location,
                agenda: '1. Welcome & Praise\n2. Bible Study Discussion\n3. Shared Intercession\n4. Fellowship',
                isUpcoming: true,
                attendeesCount: 25
              }
            ]).map((meeting) => (
              <Card key={meeting.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      meeting.isUpcoming ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {meeting.isUpcoming ? 'Upcoming Meeting' : 'Past Meeting'}
                    </span>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white mt-1">
                      {meeting.title}
                    </h4>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{meeting.attendeesCount} attending</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                    <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                    <span>{meeting.date} · {meeting.time}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPinIcon className="w-4 h-4 text-slate-400" />
                    <span>{meeting.location}</span>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  <strong>Agenda & Notes:</strong>{'\n'}{meeting.agenda}
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {/* BIBLE STUDY TAB */}
        {activeTab === 'Study' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Curriculum & Study Guides</h3>

            {(cell.studies && cell.studies.length > 0 ? cell.studies : [
              {
                id: 'cs_sample',
                title: 'Faith in Practice: Daily Discipleship',
                passage: 'James 1:2-4',
                questions: [
                  'How do trials produce steadfastness in our character?',
                  'What does wisdom look like when facing daily career pressure?'
                ],
                notes: 'True spiritual maturity develops when we maintain faith through everyday challenges.'
              }
            ]).map((study) => (
              <Card key={study.id} className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1d9bf0]">
                  <BookOpenIcon className="w-4 h-4" />
                  <span>{study.passage}</span>
                </div>
                <h4 className="font-black text-lg text-slate-900 dark:text-white">{study.title}</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {study.notes}
                </p>

                <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <strong className="text-xs font-bold text-slate-900 dark:text-white">Discussion Questions:</strong>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                    {study.questions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {/* PRAYER CIRCLE TAB */}
        {activeTab === 'Prayer' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Cell Intercession Circle</h3>
              <Button size="sm" onClick={() => navigate('/prayers')} className="rounded-full text-xs">
                Request Prayer
              </Button>
            </div>

            <div className="space-y-3">
              {cellPrayers.map((post) => (
                <Card key={post.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div
                      onClick={() => handleProfileClick(post.handle)}
                      className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer hover:underline"
                    >
                      {post.author}
                    </div>
                    <Badge variant="warning">Prayer</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-slate-500">{post.prayers} praying</span>
                    <button
                      onClick={() => togglePrayPost(post.id)}
                      className={`font-bold flex items-center gap-1 cursor-pointer ${
                        post.prayed ? 'text-amber-500' : 'text-slate-600 dark:text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <HandRaisedIcon className="w-4 h-4" />
                      <span>{post.prayed ? 'Praying' : 'Pray'}</span>
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* ANNOUNCEMENTS TAB */}
        {activeTab === 'Announcements' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Cell Bulletins & Updates</h3>

            {(cell.announcements && cell.announcements.length > 0 ? cell.announcements : [
              {
                id: 'ca_default',
                author: cell.leader,
                date: 'This week',
                content: 'Welcome everyone! Remember to check our study guide before Wednesday.'
              }
            ]).map((ann) => (
              <Card key={ann.id} className="p-4 space-y-2 border-l-4 border-l-[#1d9bf0]">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <MegaphoneIcon className="w-4 h-4 text-[#1d9bf0]" />
                    <span>{ann.author}</span>
                  </div>
                  <span>{ann.date}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {ann.content}
                </p>
              </Card>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};
