import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserGroupIcon, PlusIcon, CalendarDaysIcon, MapPinIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { IMAGES } from '../../data/mockData';

export const CellsPage: React.FC = () => {
  const navigate = useNavigate();
  const { cells, toggleJoinCell, createCell, currentUser, isLoggedIn, openAuthModal } = useStore();
  const [filter, setFilter] = useState<'All' | 'Joined' | 'Campus' | 'Young Professionals'>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Campus Ministry');
  const [schedule, setSchedule] = useState('Wednesdays · 7:00 PM');
  const [location, setLocation] = useState('Nairobi, Kenya');
  const [description, setDescription] = useState('');

  const filteredCells = cells.filter((c) => {
    if (filter === 'Joined') return c.isJoined;
    if (filter === 'Campus') return c.category.includes('Campus');
    if (filter === 'Young Professionals') return c.category.includes('Career') || c.category.includes('Professionals');
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createCell({
      name,
      category,
      leader: currentUser.name,
      leaderHandle: currentUser.handle,
      schedule,
      location,
      description,
      cover: IMAGES.cellStudy,
      isPrivate: false,
      topics: ['Fellowship', 'Study', 'Prayer']
    });
    setName('');
    setDescription('');
    setShowCreateModal(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-[#1d9bf0] font-bold text-xs uppercase tracking-wider mb-1">
            <UserGroupIcon className="w-4 h-4" />
            <span>Fellowship Cells</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">Find Your Community</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Small group Bible study, prayer circles, and discipleship in your campus and city.
          </p>
        </div>

        <Button
          onClick={() => {
            if (!isLoggedIn) {
              openAuthModal('You have to be logged in to start a cell group.');
              return;
            }
            setShowCreateModal(true);
          }}
          className="shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 font-bold shadow-sm bg-[#101B36] dark:bg-white text-white dark:text-black flex items-center gap-2 self-start sm:self-center cursor-pointer"
        >
          <PlusIcon className="w-4 h-4 shrink-0 stroke-[2.5]" />
          <span className="whitespace-nowrap">Start a Cell</span>
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {(['All', 'Joined', 'Campus', 'Young Professionals'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`text-xs sm:text-sm px-4 py-2 rounded-full font-bold transition cursor-pointer whitespace-nowrap shadow-2xs ${
              filter === tab
                ? 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Cells List */}
      <div className="space-y-6">
        {filteredCells.map((cell) => (
          <Card key={cell.id} className="overflow-hidden p-0 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs hover:shadow-md transition">
            {cell.cover && (
              <div
                onClick={() => navigate(`/cells/${cell.id}`)}
                className="h-44 sm:h-52 w-full overflow-hidden bg-slate-200 dark:bg-slate-800 relative cursor-pointer group"
              >
                <img src={cell.cover} alt={cell.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-4 right-4">
                  <Badge variant="primary" className="bg-black/60 text-white backdrop-blur-md border-transparent px-3 py-1 font-semibold text-xs">
                    {cell.category}
                  </Badge>
                </div>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  onClick={() => navigate(`/cells/${cell.id}`)}
                  className="cursor-pointer group"
                >
                  <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-[#1d9bf0] transition">{cell.name}</h3>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/profile/${(cell.leaderHandle || '@gatitudev').replace(/^@/, '')}`);
                    }}
                    className="text-xs text-slate-500 font-medium mt-0.5 hover:underline"
                  >
                    Led by {cell.leader}
                  </div>
                </div>

                <Button
                  size="md"
                  variant={cell.isJoined ? 'outline' : 'primary'}
                  onClick={() => {
                    if (!isLoggedIn) {
                      openAuthModal('You have to be logged in to join this cell group.');
                      return;
                    }
                    toggleJoinCell(cell.id);
                  }}
                  className={`rounded-full px-5 py-2 font-bold transition shrink-0 ${
                    cell.isJoined
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                      : 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                  }`}
                >
                  {cell.isJoined ? (
                    <>
                      <CheckIcon className="w-4 h-4 mr-1.5 text-emerald-500" />
                      <span>Joined ({cell.members})</span>
                    </>
                  ) : (
                    <span>Join Cell ({cell.members})</span>
                  )}
                </Button>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {cell.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-medium">
                  <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                  <span>{cell.schedule}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPinIcon className="w-4 h-4 text-slate-400" />
                  <span>{cell.location}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}

        {filteredCells.length === 0 && (
          <div className="py-16 px-4 text-center">
            <UserGroupIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1">
              No fellowship cells found
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Be the first to start a fellowship cell group for your campus, workplace, or neighborhood!
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="rounded-full px-5 py-2 font-bold bg-[#101B36] dark:bg-white text-white dark:text-black cursor-pointer shadow-sm"
            >
              Start a Cell
            </Button>
          </div>
        )}
      </div>

      {/* Create Cell Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Start a New Cell Group">
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Cell Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Downtown Young Adults Fellowship"
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none"
            >
              <option>Campus Ministry</option>
              <option>Career & Community</option>
              <option>Prayer & Worship</option>
              <option>Youth & High School</option>
              <option>Bible Study Circle</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Meeting Schedule
            </label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g., Thursdays · 7:00 PM EAT"
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Location / Platform
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., UoN Campus & Online"
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description & Purpose
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is the vision for this cell group?"
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none resize-none"
            />
          </div>

          <Button type="submit" className="w-full py-3 rounded-full font-bold bg-[#101B36] dark:bg-white text-white dark:text-black">
            Create Cell Group
          </Button>
        </form>
      </Modal>
    </div>
  );
};
