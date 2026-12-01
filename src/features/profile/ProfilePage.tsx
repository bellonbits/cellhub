import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CalendarDaysIcon,
  MapPinIcon,
  LinkIcon,
  CheckBadgeIcon,
  CameraIcon,
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Modal } from '../../components/ui/Modal';
import { PostCard } from '../feed/PostCard';
import { ProfileBadges } from '../../components/badges';
import { usersApi, BackendUserProfile } from '../../services/usersApi';

export const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username?: string }>();
  const navigate = useNavigate();
  const { currentUser, updateProfile, posts, isLoggedIn, openAuthModal } = useStore();
  const [profileTab, setProfileTab] = useState('Posts');
  const [showEditModal, setShowEditModal] = useState(false);

  // Check if viewing own profile or another member
  const cleanUsername = username ? username.replace(/^@/, '').toLowerCase() : null;
  const isSelf = !cleanUsername || cleanUsername === currentUser.handle.replace(/^@/, '').toLowerCase() || cleanUsername === currentUser.name.toLowerCase();

  // Live profile states
  const [fetchedProfile, setFetchedProfile] = useState<BackendUserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileNotFound, setProfileNotFound] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState<number>(0);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setProfileNotFound(false);

    const loadData = async () => {
      // Only show full loading skeleton when looking up another member
      if (!isSelf) {
        setIsLoadingProfile(true);
      }

      try {
        if (cleanUsername && !isSelf) {
          const data = await usersApi.getProfileByUsername(cleanUsername);
          if (isMounted) {
            setFetchedProfile(data);
            setIsFollowing(Boolean(data.isFollowing));
            setFollowersCount(data.stats?.followers ?? 0);
          }
        } else if (isSelf) {
          const selfHandle = currentUser.handle?.replace(/^@/, '').trim();
          // Try fetching by username (public endpoint) or /me
          let data: BackendUserProfile | null = null;
          if (selfHandle && selfHandle !== 'guest') {
            try {
              data = await usersApi.getProfileByUsername(selfHandle);
            } catch {
              // Ignore if not found on backend yet
            }
          }
          if (!data) {
            try {
              data = await usersApi.getMyProfile();
            } catch {
              // Ignore if no active backend session
            }
          }
          if (isMounted) {
            if (data) {
              setFetchedProfile(data);
              setFollowersCount(data.stats?.followers ?? currentUser.followers ?? 0);
            } else {
              setFollowersCount(currentUser.followers ?? 0);
            }
          }
        }
      } catch (err: any) {
        if (err?.status === 404 && !isSelf) {
          if (isMounted) setProfileNotFound(true);
        }
      } finally {
        if (isMounted) setIsLoadingProfile(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [cleanUsername, isSelf, currentUser.handle, currentUser.followers]);

  // Construct real user presentation - strictly no mock fallbacks
  const formattedJoinedDate = fetchedProfile?.profile?.createdAt
    ? new Date(fetchedProfile.profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : (isSelf ? currentUser.joined : '');

  const profileUser = {
    id: fetchedProfile?.id,
    name:
      fetchedProfile?.profile?.displayName ||
      (isSelf ? currentUser.name : (cleanUsername ? cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1) : '')),
    handle: `@${fetchedProfile?.username || (isSelf ? currentUser.handle.replace(/^@/, '') : cleanUsername || '')}`,
    bio: fetchedProfile?.profile?.bio ?? (isSelf ? currentUser.bio : ''),
    location: fetchedProfile?.profile?.location ?? (isSelf ? currentUser.location : ''),
    website: isSelf ? (currentUser.website || '') : '',
    joined: formattedJoinedDate,
    birthDate: isSelf ? currentUser.birthDate : undefined,
    following: fetchedProfile?.stats?.following ?? (isSelf ? (currentUser.following ?? 0) : 0),
    followers: followersCount,
    verified: Boolean(fetchedProfile?.roles?.includes('VERIFIED') || (isSelf && currentUser.verified)),
    verificationType: (isSelf ? currentUser.verificationType : undefined) || 'identity',
    avatar: fetchedProfile?.profile?.avatarUrl || (isSelf ? currentUser.avatar : undefined),
    banner: fetchedProfile?.profile?.bannerUrl || (isSelf ? currentUser.banner : undefined),
    role: fetchedProfile?.profile?.cellRole || (isSelf ? currentUser.role : 'Member'),
    church: fetchedProfile?.profile?.church || (isSelf ? currentUser.church : ''),
    cell: isSelf ? currentUser.cell : ''
  };

  // Edit form state
  const [name, setName] = useState(currentUser.name);
  const [usernameVal, setUsernameVal] = useState(currentUser.handle.replace(/^@/, ''));
  const [bio, setBio] = useState(currentUser.bio);
  const [location, setLocation] = useState(currentUser.location);
  const [website, setWebsite] = useState(currentUser.website);
  const [birthDate, setBirthDate] = useState(currentUser.birthDate || '2001-11-10');
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [banner, setBanner] = useState(currentUser.banner);

  const userOriginalPosts = posts.filter(
    (p) =>
      p.handle.toLowerCase().replace('@', '') === profileUser.handle.toLowerCase().replace('@', '') ||
      p.author.toLowerCase() === profileUser.name.toLowerCase()
  );
  const userReposts = posts.filter((p) =>
    isSelf
      ? p.reposted
      : p.repostedBy &&
        (p.repostedBy.toLowerCase().replace('@', '') === profileUser.handle.toLowerCase().replace('@', '') ||
          p.repostedBy.toLowerCase() === profileUser.name.toLowerCase())
  );
  const userPosts = [
    ...userOriginalPosts,
    ...userReposts.filter((rp) => !userOriginalPosts.some((op) => op.id === rp.id))
  ];
  const userPrayers = userPosts.filter((p) => p.category === 'Prayer Request');
  const userSaved = posts.filter((p) => p.bookmarked);

  const displayPosts =
    profileTab === 'Prayers'
      ? userPrayers
      : profileTab === 'Reposts'
      ? userReposts
      : profileTab === 'Saved'
      ? userSaved
      : userPosts.length > 0
      ? userPosts
      : posts;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setAvatar(uploadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setBanner(uploadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = usernameVal.trim()
      ? `@${usernameVal.trim().replace(/^@/, '')}`
      : currentUser.handle;

    updateProfile({
      name,
      handle: cleanHandle,
      bio,
      location,
      website,
      birthDate,
      avatar,
      banner
    });

    try {
      await usersApi.updateMyProfile({
        displayName: name,
        bio,
        location,
        avatarUrl: avatar,
        bannerUrl: banner
      });
    } catch (err) {
      console.warn('Backend profile update deferred:', err);
    }

    setShowEditModal(false);
  };

  const handleToggleFollow = async () => {
    if (!isLoggedIn) {
      openAuthModal('Sign in to connect and fellowship with other believers.');
      return;
    }
    if (!fetchedProfile?.id) return;
    setIsFollowLoading(true);
    try {
      const res = await usersApi.toggleFollow(fetchedProfile.id);
      setIsFollowing(res.following);
      setFollowersCount((prev) => (res.following ? prev + 1 : Math.max(0, prev - 1)));
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    } finally {
      setIsFollowLoading(false);
    }
  };

  if (!isLoggedIn && isSelf) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-[#101B36] dark:text-white">
          <UserPlusIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Join CellHub Fellowship</h2>
        <p className="text-sm text-slate-500 max-w-sm mt-1.5 mb-6">
          You haven't logged in or created an account yet. Sign in or register to view your profile and connect with cells.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white font-bold text-sm shadow-md transition cursor-pointer"
        >
          Log in or Register
        </button>
      </div>
    );
  }

  if (profileNotFound && !isSelf) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
          <MapPinIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">This account doesn’t exist</h2>
        <p className="text-sm text-slate-500 max-w-sm mt-1.5 mb-6">
          Try searching for another fellowship member, or check the handle spelling.
        </p>
        <Button
          variant="outline"
          onClick={() => navigate('/search')}
          className="rounded-full px-6 py-2.5 font-bold"
        >
          Search Members
        </Button>
      </div>
    );
  }

  if (isLoadingProfile && !fetchedProfile && !isSelf) {
    return (
      <div className="min-h-[60vh] animate-pulse">
        <div className="h-44 sm:h-56 md:h-64 bg-slate-200 dark:bg-slate-800" />
        <div className="px-5 sm:px-8 pb-5">
          <div className="-mt-16 sm:-mt-20 mb-5 flex justify-between items-end">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-slate-300 dark:bg-slate-700 border-4 border-white dark:border-black" />
            <div className="w-28 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="space-y-3">
            <div className="w-40 h-6 bg-slate-300 dark:bg-slate-700 rounded-md" />
            <div className="w-24 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="w-3/4 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="flex gap-4 pt-2">
              <div className="w-20 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="w-20 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Top back bar if viewing another user */}
      {!isSelf && (
        <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white">
              {profileUser.name}
            </h1>
            <div className="text-xs text-slate-500 font-medium">{userPosts.length} posts</div>
          </div>
        </div>
      )}

      {/* Banner */}
      <div className="h-44 sm:h-56 md:h-64 w-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
        {profileUser.banner && (
          <img src={profileUser.banner} alt="Banner" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />
      </div>

      {/* Profile Header Details */}
      <div className="px-5 sm:px-8 pb-5 border-b border-slate-200 dark:border-slate-800 relative">
        {/* Avatar & Action Buttons */}
        <div className="flex items-end justify-between -mt-16 sm:-mt-20 mb-5">
          <div className="rounded-full p-1.5 bg-white dark:bg-black inline-block shadow-md">
            <Avatar
              src={profileUser.avatar}
              name={profileUser.name}
              size="xl"
              className="w-24 h-24 sm:w-32 sm:h-32 text-2xl shadow-inner"
            />
          </div>

          <div className="flex items-center gap-2.5">
            {isSelf ? (
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setName(currentUser.name);
                  setUsernameVal(currentUser.handle.replace(/^@/, ''));
                  setBio(currentUser.bio);
                  setLocation(currentUser.location);
                  setWebsite(currentUser.website);
                  setBirthDate(currentUser.birthDate || '2001-11-10');
                  setAvatar(currentUser.avatar);
                  setBanner(currentUser.banner);
                  setShowEditModal(true);
                }}
                className="rounded-full px-5 py-2 text-sm font-bold border-slate-300 dark:border-slate-700 shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Edit profile
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => navigate('/messages')}
                  className="rounded-full px-4 py-2 text-sm font-bold flex items-center gap-1.5"
                >
                  <ChatBubbleLeftRightIcon className="w-4 h-4" />
                  <span>Message</span>
                </Button>
                <Button
                  variant={isFollowing ? 'outline' : 'primary'}
                  size="md"
                  disabled={isFollowLoading}
                  onClick={handleToggleFollow}
                  className={`rounded-full px-5 py-2 text-sm font-bold flex items-center gap-1.5 ${
                    isFollowing
                      ? 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white hover:border-red-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20'
                      : 'bg-[#101B36] text-white dark:bg-white dark:text-black hover:opacity-90'
                  }`}
                >
                  <UserPlusIcon className="w-4 h-4" />
                  <span>{isFollowLoading ? 'Updating...' : isFollowing ? 'Following' : 'Connect'}</span>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="space-y-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {profileUser.name}
              </h2>
              <ProfileBadges
                verified={profileUser.verified}
                verificationType={profileUser.verificationType || 'identity'}
                achievements={[]}
                size="md"
                layout="compact"
              />
            </div>
            <div className="text-sm text-slate-500 font-medium">{profileUser.handle}</div>
          </div>

          {profileUser.bio && (
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed max-w-2xl font-normal">
              {profileUser.bio}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500 font-medium">
            {profileUser.location && (
              <div className="flex items-center gap-1.5">
                <MapPinIcon className="w-4 h-4 text-slate-400" />
                <span>{profileUser.location}</span>
              </div>
            )}
            {profileUser.website && (
              <div className="flex items-center gap-1.5 text-[#1d9bf0]">
                <LinkIcon className="w-4 h-4" />
                <a href={profileUser.website} target="_blank" rel="noreferrer" className="hover:underline">
                  {profileUser.website.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}
            {profileUser.joined && (
              <div className="flex items-center gap-1.5">
                <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                <span>Joined {profileUser.joined}</span>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-5 text-sm pt-1">
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">{profileUser.following}</span>{' '}
              <span className="text-slate-500 font-medium">Following</span>
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white">{profileUser.followers}</span>{' '}
              <span className="text-slate-500 font-medium">Followers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={isSelf ? ['Posts', 'Reposts', 'Prayers', 'Saved'] : ['Posts', 'Reposts', 'Prayers']}
        activeTab={profileTab}
        onChange={setProfileTab}
      />

      {/* Posts List */}
      <div>
        {displayPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}

        {displayPosts.length === 0 && (
          <div className="py-16 text-center text-sm text-slate-400">
            No items to display in {profileTab}.
          </div>
        )}
      </div>

      {/* Edit Profile Modal (Only for self) */}
      {isSelf && (
        <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit profile" maxWidth="md">
          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
            <div className="relative h-32 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl overflow-hidden">
              {banner && <img src={banner} alt="Banner preview" className="w-full h-full object-cover" />}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center text-white cursor-pointer hover:bg-black/50 transition">
                <CameraIcon className="w-6 h-6" />
                <input type="file" accept="image/*" onChange={handleBannerChange} className="hidden" />
              </label>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white dark:border-black shrink-0 shadow-md">
                <img src={avatar} alt="Avatar preview" className="w-full h-full object-cover" />
                <label className="absolute inset-0 bg-black/40 flex items-center justify-center text-white cursor-pointer hover:bg-black/50 transition">
                  <CameraIcon className="w-5 h-5" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              <div className="text-xs text-slate-500 leading-snug">
                Click camera icons to upload custom profile picture and banner.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Username</label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-sm font-semibold text-slate-400 select-none">@</span>
                <input
                  type="text"
                  required
                  value={usernameVal}
                  onChange={(e) => setUsernameVal(e.target.value.replace(/^@/, ''))}
                  placeholder="username"
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Website</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Birth date</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
              />
            </div>

            <Button type="submit" className="w-full py-3 rounded-full font-bold bg-[#101B36] dark:bg-white text-white dark:text-black">
              Save Changes
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
};
