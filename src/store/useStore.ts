import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserProfile,
  Post,
  CellGroup,
  PrayerPartner,
  ChatConversation,
  EventItem,
  NotificationItem,
  ThemeMode,
  BibleVerseNote,
  AiChatMessage,
  AiChatSession
} from '../types';
import {
  GUEST_USER,
  INITIAL_USER,
  DEMO_ACCOUNTS,
  INITIAL_POSTS,
  INITIAL_CELLS,
  INITIAL_PRAYER_PARTNERS,
  INITIAL_CHATS,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_BIBLE_NOTES,
  IMAGES
} from '../data/mockData';

interface AppState {
  // Authentication
  isLoggedIn: boolean;
  currentUser: UserProfile;
  guestMode: boolean;
  login: (userKey?: string, customProfile?: Partial<UserProfile>) => void;
  registerAccount: (name: string, username: string, email?: string) => void;
  logout: () => void;
  continueAsGuest: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  authModalOpen: boolean;
  authModalMessage: string;
  openAuthModal: (message?: string) => void;
  closeAuthModal: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;

  // Theme
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Social Feed & Posts
  posts: Post[];
  activeFeedTab: string;
  setActiveFeedTab: (tab: string) => void;
  createPost: (content: string, category: string, image?: string) => void;
  toggleLikePost: (postId: string) => void;
  togglePrayPost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  toggleRepostPost: (postId: string) => void;
  addComment: (postId: string, content: string) => void;

  // Cells & Communities
  cells: CellGroup[];
  toggleJoinCell: (cellId: string) => void;
  createCell: (cell: Omit<CellGroup, 'id' | 'members' | 'isJoined'>) => void;

  // Prayer Partners
  prayerPartners: PrayerPartner[];
  sendConnectionRequest: (partnerId: string) => void;

  // Messaging
  chats: ChatConversation[];
  activeChatId: string | null;
  setActiveChatId: (chatId: string | null) => void;
  sendMessage: (chatId: string, text: string) => void;
  addMessageReaction: (chatId: string, messageId: string, reaction: string) => void;

  // Events
  events: EventItem[];
  toggleRsvpEvent: (eventId: string) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Companion Assistant & History
  companionMessages: { id: string; role: 'user' | 'assistant'; text: string; time: string }[];
  sendCompanionMessage: (text: string) => void;
  aiChatSessions: AiChatSession[];
  activeAiSessionId: string;
  createAiSession: (initialTitle?: string) => string;
  setActiveAiSessionId: (id: string) => void;
  addMessageToAiSession: (sessionId: string, message: AiChatMessage) => void;
  deleteAiSession: (sessionId: string) => void;
  clearAiSessionMessages: (sessionId: string) => void;
  toggleLikeAiMessage: (sessionId: string, messageId: string) => void;
  toggleSaveAiMessage: (sessionId: string, messageId: string) => void;

  // Bible Notes, Thoughts & Highlights
  bibleNotes: BibleVerseNote[];
  bibleHighlights: Record<string, string>;
  addBibleNote: (note: Omit<BibleVerseNote, 'id' | 'date'>) => void;
  deleteBibleNote: (id: string) => void;
  setBibleHighlight: (book: string, chapter: number, verse: number, color: string | null) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      currentUser: GUEST_USER,
      guestMode: true,
      authModalOpen: false,
      authModalMessage: '',
      openAuthModal: (message = 'You have to be logged in to use this.') =>
        set({ authModalOpen: true, authModalMessage: message }),
      closeAuthModal: () => set({ authModalOpen: false, authModalMessage: '' }),
      mobileMenuOpen: false,
      setMobileMenuOpen: (open: boolean) => set({ mobileMenuOpen: open }),
      toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

      login: (userKey = 'gatitudev', customProfile?: Partial<UserProfile>) => {
        let selected: UserProfile;
        if (customProfile && customProfile.name) {
          selected = {
            ...GUEST_USER,
            ...customProfile,
            joined: 'Just now',
            following: 0,
            followers: 0,
            verified: false
          } as UserProfile;
        } else if (DEMO_ACCOUNTS[userKey]) {
          selected = DEMO_ACCOUNTS[userKey];
        } else {
          const cleanHandle = userKey.trim().toLowerCase().replace(/^@/, '');
          selected = {
            name: userKey.replace('@', ''),
            handle: `@${cleanHandle}`,
            bio: 'Believer in CellHub fellowship',
            location: '',
            website: '',
            joined: 'Just now',
            following: 0,
            followers: 0,
            verified: false,
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
            banner: ''
          };
        }
        set({
          isLoggedIn: true,
          guestMode: false,
          authModalOpen: false,
          currentUser: selected
        });
      },

      registerAccount: (name: string, username: string) => {
        const cleanHandle = username.trim().toLowerCase().replace(/^@/, '');
        const newUser: UserProfile = {
          name: name.trim(),
          handle: `@${cleanHandle}`,
          bio: 'Fellowship member walking in faith.',
          location: '',
          website: '',
          joined: 'Just now',
          following: 0,
          followers: 0,
          verified: false,
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
          banner: ''
        };
        set({
          isLoggedIn: true,
          guestMode: false,
          authModalOpen: false,
          currentUser: newUser
        });
      },

      logout: () => {
        set({
          isLoggedIn: false,
          guestMode: true,
          currentUser: GUEST_USER
        });
      },

      continueAsGuest: () => {
        set({
          guestMode: true,
          isLoggedIn: false,
          currentUser: GUEST_USER
        });
      },

      updateProfile: (updates) => {
        set((state) => {
          const updatedUser = { ...state.currentUser, ...updates };
          const oldHandle = state.currentUser.handle;
          const newHandle = updatedUser.handle;
          const newName = updatedUser.name;
          const newAvatar = updatedUser.avatar;

          const updatedPosts = state.posts.map((p) => {
            if (p.handle.toLowerCase() === oldHandle.toLowerCase() || p.handle.toLowerCase().replace('@', '') === oldHandle.toLowerCase().replace('@', '')) {
              return {
                ...p,
                handle: newHandle,
                author: newName,
                avatar: newAvatar
              };
            }
            return p;
          });

          return {
            currentUser: updatedUser,
            posts: updatedPosts
          };
        });
      },

      theme: 'light',
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          const root = document.documentElement;
          root.classList.remove('dark', 'dim');
          if (theme === 'dark') root.classList.add('dark');
          if (theme === 'dim') root.classList.add('dim');
        }
      },

      posts: INITIAL_POSTS,
      activeFeedTab: 'For you',
      setActiveFeedTab: (tab) => set({ activeFeedTab: tab }),

      createPost: (content, category, image) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to create a post.');
          return;
        }
        const { currentUser } = get();
        const newPost: Post = {
          id: `post_${Date.now()}`,
          author: currentUser.name,
          handle: currentUser.handle,
          avatar: currentUser.avatar || IMAGES.avatar,
          time: 'Just now',
          category,
          content,
          likes: 0,
          liked: false,
          replies: 0,
          prayers: 0,
          prayed: false,
          shares: 0,
          bookmarked: false,
          verified: currentUser.verified,
          image,
          comments: []
        };
        set((state) => ({ posts: [newPost, ...state.posts] }));
      },

      toggleLikePost: (postId) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to like posts.');
          return;
        }
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            const liked = !p.liked;
            return {
              ...p,
              liked,
              likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1)
            };
          })
        }));
      },

      togglePrayPost: (postId) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to pray for posts.');
          return;
        }
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            const prayed = !p.prayed;
            return {
              ...p,
              prayed,
              prayers: prayed ? p.prayers + 1 : Math.max(0, p.prayers - 1)
            };
          })
        }));
      },

      toggleBookmarkPost: (postId) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to bookmark posts.');
          return;
        }
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            return { ...p, bookmarked: !p.bookmarked };
          })
        }));
      },

      toggleRepostPost: (postId) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to repost.');
          return;
        }
        const { currentUser } = get();
        set((state) => {
          let targetPost: Post | undefined;
          const updatedPosts = state.posts.map((p) => {
            if (p.id !== postId) return p;
            const willRepost = !p.reposted;
            const currentShares = p.shares || 0;
            const updated: Post = {
              ...p,
              reposted: willRepost,
              shared: willRepost,
              shares: willRepost ? currentShares + 1 : Math.max(0, currentShares - 1),
              repostedBy: willRepost ? (currentUser.name || currentUser.handle) : undefined
            };
            targetPost = updated;
            return updated;
          });

          let updatedNotifications = state.notifications;
          if (targetPost && targetPost.reposted && targetPost.author !== currentUser.name) {
            const newNotif: NotificationItem = {
              id: `notif_${Date.now()}`,
              type: 'repost',
              actorName: currentUser.name,
              actorHandle: currentUser.handle,
              actorAvatar: currentUser.avatar,
              summary: `reposted your ${targetPost.category.toLowerCase()} post`,
              time: 'Just now',
              read: false,
              targetId: targetPost.id,
              targetUrl: `/posts/${targetPost.id}`
            };
            updatedNotifications = [newNotif, ...state.notifications];
          }

          return {
            posts: updatedPosts,
            notifications: updatedNotifications
          };
        });
      },

      addComment: (postId, content) => {
        if (!get().isLoggedIn) {
          get().openAuthModal('You have to be logged in to comment on posts.');
          return;
        }
        const { currentUser } = get();
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId) return p;
            const comments = p.comments || [];
            return {
              ...p,
              replies: p.replies + 1,
              comments: [
                ...comments,
                {
                  id: `comment_${Date.now()}`,
                  author: currentUser.name,
                  handle: currentUser.handle,
                  avatar: currentUser.avatar,
                  content,
                  time: 'Just now'
                }
              ]
            };
          })
        }));
      },

      cells: INITIAL_CELLS,
      toggleJoinCell: (cellId) => {
        set((state) => ({
          cells: state.cells.map((c) => {
            if (c.id !== cellId) return c;
            const isJoined = !c.isJoined;
            return {
              ...c,
              isJoined,
              members: isJoined ? c.members + 1 : Math.max(0, c.members - 1)
            };
          })
        }));
      },

      createCell: (cellData) => {
        const newCell: CellGroup = {
          ...cellData,
          id: `cell_${Date.now()}`,
          members: 1,
          isJoined: true
        };
        set((state) => ({ cells: [newCell, ...state.cells] }));
      },

      prayerPartners: INITIAL_PRAYER_PARTNERS,
      sendConnectionRequest: (partnerId) => {
        set((state) => ({
          prayerPartners: state.prayerPartners.map((pp) => {
            if (pp.id !== partnerId) return pp;
            return { ...pp, connectionStatus: 'pending' };
          })
        }));
      },

      chats: INITIAL_CHATS,
      activeChatId: 'ch_jordan',
      setActiveChatId: (activeChatId) => set({ activeChatId }),

      sendMessage: (chatId, text) => {
        if (!text.trim()) return;
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        set((state) => ({
          chats: state.chats.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              lastMessage: text,
              time: 'Just now',
              messages: [
                ...chat.messages,
                {
                  id: `msg_${Date.now()}`,
                  from: 'me',
                  text,
                  time: timeStr
                }
              ]
            };
          })
        }));
      },

      addMessageReaction: (chatId, messageId, reaction) => {
        set((state) => ({
          chats: state.chats.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              messages: chat.messages.map((m) => {
                if (m.id !== messageId) return m;
                return {
                  ...m,
                  reaction: m.reaction === reaction ? undefined : reaction
                };
              })
            };
          })
        }));
      },

      events: INITIAL_EVENTS,
      toggleRsvpEvent: (eventId) => {
        set((state) => ({
          events: state.events.map((e) => {
            if (e.id !== eventId) return e;
            const isRsvp = !e.isRsvp;
            return {
              ...e,
              isRsvp,
              attendees: isRsvp ? e.attendees + 1 : Math.max(0, e.attendees - 1)
            };
          })
        }));
      },

      notifications: INITIAL_NOTIFICATIONS,
      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          )
        }));
      },
      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true }))
        }));
      },

      companionMessages: [
        {
          id: 'comp_1',
          role: 'assistant',
          text: 'Welcome to CellHub AI Companion! Ask for scripture study notes, prayer guidance, or fellowship discussion topics.',
          time: 'Just now'
        }
      ],
      sendCompanionMessage: (text) => {
        const userMsg = {
          id: `comp_u_${Date.now()}`,
          role: 'user' as const,
          text,
          time: 'Just now'
        };

        let responseText = 'Thank you for sharing. In our youth fellowship, we remember to encourage one another daily and build each other up in faith and community.';
        const lower = text.toLowerCase();
        if (lower.includes('peace') || lower.includes('anxiety') || lower.includes('worry')) {
          responseText = 'Whenever you feel overwhelmed, take time to pause in quiet prayer. Community prayer partners in your cell group are always ready to stand with you.';
        } else if (lower.includes('outreach') || lower.includes('service')) {
          responseText = 'Serving together in your campus or local community is one of the most effective ways to build deep, lasting Christian friendships.';
        } else if (lower.includes('study') || lower.includes('scripture') || lower.includes('bible')) {
          responseText = 'A great way to study scripture is the inductive method: Observation (what does it say?), Interpretation (what does it mean?), and Application (how can I live it out?).';
        }

        const assistantMsg = {
          id: `comp_a_${Date.now() + 1}`,
          role: 'assistant' as const,
          text: responseText,
          time: 'Just now'
        };

        set((state) => ({
          companionMessages: [...state.companionMessages, userMsg, assistantMsg]
        }));
      },

      // AI Chat Sessions History
      aiChatSessions: [
        {
          id: 'session-default',
          title: 'Welcome & Guidance',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [
            {
              id: 'welcome-1',
              role: 'assistant',
              content:
                'Peace be with you! I am **CellHub AI**.\n\nI am here to help you reflect on Scripture, prepare youth cell discussions, draft encouraging prayers, and grow in your walk with Christ. How can I serve your faith today?',
              time: 'Just now',
              model: 'CellHub AI',
            },
          ],
        },
      ],
      activeAiSessionId: 'session-default',
      createAiSession: (initialTitle) => {
        const newId = `session-${Date.now()}`;
        const newSession: AiChatSession = {
          id: newId,
          title: initialTitle || 'New Conversation',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [
            {
              id: `welcome-${Date.now()}`,
              role: 'assistant',
              content:
                'Peace be with you! I am **CellHub AI**.\n\nAsk me any Bible question, devotional topic, or prayer request!',
              time: 'Just now',
              model: 'CellHub AI',
            },
          ],
        };
        set((state) => ({
          aiChatSessions: [newSession, ...(state.aiChatSessions || [])],
          activeAiSessionId: newId,
        }));
        return newId;
      },
      setActiveAiSessionId: (id) => set({ activeAiSessionId: id }),
      addMessageToAiSession: (sessionId, message) => {
        set((state) => {
          const sessions = state.aiChatSessions || [];
          return {
            aiChatSessions: sessions.map((session) => {
              if (session.id !== sessionId) return session;
              let newTitle = session.title;
              if (
                message.role === 'user' &&
                (session.title === 'New Conversation' || session.title === 'Welcome & Guidance')
              ) {
                newTitle =
                  message.content.length > 36
                    ? message.content.slice(0, 36) + '...'
                    : message.content;
              }
              return {
                ...session,
                title: newTitle,
                updatedAt: new Date().toISOString(),
                messages: [...session.messages, message],
              };
            }),
          };
        });
      },
      deleteAiSession: (sessionId) => {
        set((state) => {
          const sessions = state.aiChatSessions || [];
          const remaining = sessions.filter((s) => s.id !== sessionId);
          if (remaining.length === 0) {
            const fallback: AiChatSession = {
              id: `session-${Date.now()}`,
              title: 'Welcome & Guidance',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              messages: [
                {
                  id: `welcome-${Date.now()}`,
                  role: 'assistant',
                  content:
                    'Peace be with you! I am **CellHub AI**.\n\nAsk me any Bible question, devotional topic, or prayer request!',
                  time: 'Just now',
                  model: 'CellHub AI',
                },
              ],
            };
            return {
              aiChatSessions: [fallback],
              activeAiSessionId: fallback.id,
            };
          }
          return {
            aiChatSessions: remaining,
            activeAiSessionId:
              state.activeAiSessionId === sessionId ? remaining[0].id : state.activeAiSessionId,
          };
        });
      },
      clearAiSessionMessages: (sessionId) => {
        set((state) => ({
          aiChatSessions: (state.aiChatSessions || []).map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: [
                    {
                      id: `welcome-${Date.now()}`,
                      role: 'assistant',
                      content:
                        'Conversation cleared. Ask me any Bible question, devotional topic, or prayer request!',
                      time: 'Just now',
                      model: 'CellHub AI',
                    },
                  ],
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
      },
      toggleLikeAiMessage: (sessionId, messageId) => {
        set((state) => ({
          aiChatSessions: (state.aiChatSessions || []).map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === messageId ? { ...m, isLiked: !m.isLiked } : m
                  ),
                }
              : s
          ),
        }));
      },
      toggleSaveAiMessage: (sessionId, messageId) => {
        set((state) => ({
          aiChatSessions: (state.aiChatSessions || []).map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === messageId ? { ...m, isSaved: !m.isSaved } : m
                  ),
                }
              : s
          ),
        }));
      },

      // Bible Notes & Thoughts
      bibleNotes: INITIAL_BIBLE_NOTES,
      bibleHighlights: {
        'John:3:16': 'amber',
        'John:3:3': 'sky'
      },
      addBibleNote: (noteData) => {
        const newNote: BibleVerseNote = {
          ...noteData,
          id: `bn_${Date.now()}`,
          date: 'Just now'
        };
        set((state) => ({
          bibleNotes: [newNote, ...state.bibleNotes]
        }));
      },
      deleteBibleNote: (id) => {
        set((state) => ({
          bibleNotes: state.bibleNotes.filter((n) => n.id !== id)
        }));
      },
      setBibleHighlight: (book, chapter, verse, color) => {
        const key = `${book}:${chapter}:${verse}`;
        set((state) => {
          const updated = { ...state.bibleHighlights };
          if (!color) {
            delete updated[key];
          } else {
            updated[key] = color;
          }
          return { bibleHighlights: updated };
        });
      }
    }),
    {
      name: 'cellhub_clean_auth_v9'
    }
  )
);
