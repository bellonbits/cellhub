import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { SystemRole, PermissionSlug, ROLE_PERMISSIONS } from '../src/shared/constants/roles.constants';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting CELLHUB Clean System Configuration Seeding...');

  // 1. Clean existing records in reverse dependency order
  await prisma.$transaction([
    prisma.blockedLink.deleteMany(),
    prisma.contentScanResult.deleteMany(),
    prisma.contentSafetyScan.deleteMany(),
    prisma.moderationAppeal.deleteMany(),
    prisma.moderationReport.deleteMany(),
    prisma.moderationQueueItem.deleteMany(),
    prisma.moderationReview.deleteMany(),
    prisma.moderationCategory.deleteMany(),
    prisma.moderationPolicy.deleteMany(),
    prisma.userRestriction.deleteMany(),
    prisma.userWarning.deleteMany(),
    prisma.usernameHistory.deleteMany(),
    prisma.reservedUsername.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.moderationAction.deleteMany(),
    prisma.contentReport.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.journalEntry.deleteMany(),
    prisma.readingProgress.deleteMany(),
    prisma.readingPlanDay.deleteMany(),
    prisma.readingPlan.deleteMany(),
    prisma.devotional.deleteMany(),
    prisma.bibleChapter.deleteMany(),
    prisma.bibleBook.deleteMany(),
    prisma.eventAttendee.deleteMany(),
    prisma.event.deleteMany(),
    prisma.messageReadReceipt.deleteMany(),
    prisma.messageReaction.deleteMany(),
    prisma.messageAttachment.deleteMany(),
    prisma.message.deleteMany(),
    prisma.conversationParticipant.deleteMany(),
    prisma.conversation.deleteMany(),
    prisma.cellAttendance.deleteMany(),
    prisma.cellMeeting.deleteMany(),
    prisma.cellAnnouncement.deleteMany(),
    prisma.cellStudyMaterial.deleteMany(),
    prisma.cellMember.deleteMany(),
    prisma.cell.deleteMany(),
    prisma.communityDiscussionReply.deleteMany(),
    prisma.communityDiscussion.deleteMany(),
    prisma.communityAnnouncement.deleteMany(),
    prisma.communityMember.deleteMany(),
    prisma.community.deleteMany(),
    prisma.prayerTestimony.deleteMany(),
    prisma.prayerUpdate.deleteMany(),
    prisma.prayerComment.deleteMany(),
    prisma.prayerSupport.deleteMany(),
    prisma.prayerRequest.deleteMany(),
    prisma.bookmark.deleteMany(),
    prisma.commentReaction.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.postReaction.deleteMany(),
    prisma.postMedia.deleteMany(),
    prisma.postHashtag.deleteMany(),
    prisma.hashtag.deleteMany(),
    prisma.post.deleteMany(),
    prisma.mediaAsset.deleteMany(),
    prisma.follow.deleteMany(),
    prisma.userBlock.deleteMany(),
    prisma.securityEvent.deleteMany(),
    prisma.session.deleteMany(),
    prisma.userRole.deleteMany(),
    prisma.rolePermission.deleteMany(),
    prisma.permission.deleteMany(),
    prisma.role.deleteMany(),
    prisma.profile.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('✓ Cleaned existing database state.');

  // 2. Seed System Permissions
  const permissionRecords: Record<string, string> = {};
  for (const slug of Object.values(PermissionSlug)) {
    const [module] = slug.split(':');
    const perm = await prisma.permission.create({
      data: {
        slug,
        module,
        description: `Allows action ${slug}`,
      },
    });
    permissionRecords[slug] = perm.id;
  }
  console.log(`✓ Seeded ${Object.keys(permissionRecords).length} system permissions.`);

  // 3. Seed System Roles & link RolePermissions
  const roleRecords: Record<string, string> = {};
  for (const roleName of Object.values(SystemRole)) {
    const role = await prisma.role.create({
      data: {
        name: roleName,
        description: `Standard system role for ${roleName}`,
        isSystem: true,
      },
    });
    roleRecords[roleName] = role.id;

    const assignedPermSlugs = ROLE_PERMISSIONS[roleName] || [];
    for (const slug of assignedPermSlugs) {
      if (permissionRecords[slug]) {
        await prisma.rolePermission.create({
          data: {
            roleId: role.id,
            permissionId: permissionRecords[slug],
          },
        });
      }
    }
  }
  console.log(`✓ Seeded ${Object.keys(roleRecords).length} system roles.`);

  // 4. Seed Reserved Usernames (Section 32)
  const reservedNames = [
    'admin', 'administrator', 'support', 'security', 'moderator',
    'moderation', 'official', 'cellhub', 'system', 'api', 'root',
    'help', 'billing', 'dev', 'auth', 'terms', 'privacy', 'safety',
    'fellowship', 'pastor', 'church', 'jesus', 'god', 'bible'
  ];

  for (const name of reservedNames) {
    await prisma.reservedUsername.create({
      data: {
        username: name.toLowerCase(),
        reason: 'Reserved platform or sacred identifier',
      },
    });
  }
  console.log(`✓ Seeded ${reservedNames.length} reserved usernames.`);

  // 5. Seed Moderation Categories (Section 24 & 34)
  const moderationCategories = [
    { slug: 'EXPLICIT_SEXUAL', name: 'Sexual and Explicit Content', severity: 5, isProhibited: true, description: 'Pornography, explicit imagery, solicitation' },
    { slug: 'VIOLENCE_AND_THREATS', name: 'Violence and Threats', severity: 5, isProhibited: true, description: 'Physical threats, violent imagery, weapons' },
    { slug: 'HARASSMENT_AND_BULLYING', name: 'Harassment and Abuse', severity: 4, isProhibited: true, description: 'Bullying, targeted abuse, intimidation' },
    { slug: 'HATE_SPEECH', name: 'Hate and Discrimination', severity: 4, isProhibited: true, description: 'Attacking individuals or groups, dehumanizing speech' },
    { slug: 'SPAM_AND_SCAMS', name: 'Spam, Scams and Fraud', severity: 3, isProhibited: true, description: 'Cryptocurrency scams, automated spam, phishing' },
    { slug: 'UNRELATED_COMMERCIAL', name: 'Unrelated Commercial Promotion', severity: 2, isProhibited: true, description: 'Gambling, non-Christian commercial spam' },
    { slug: 'MALICIOUS_LINKS', name: 'Malicious Links & Domains', severity: 5, isProhibited: true, description: 'Known phishing domains, malware, malicious redirects' },
    { slug: 'DANGEROUS_CONTENT', name: 'Dangerous and Illegal Content', severity: 5, isProhibited: true, description: 'Facilitating harm, criminal activity, exploitation' },
  ];

  for (const cat of moderationCategories) {
    await prisma.moderationCategory.create({ data: cat });
  }
  console.log(`✓ Seeded ${moderationCategories.length} moderation categories.`);

  // 6. Seed Platform Moderation Policy (Section 24)
  await prisma.moderationPolicy.create({
    data: {
      version: 'v1.0',
      name: 'CELLHUB Christian Community & Safety Policy',
      isActive: true,
      rulesJson: {
        requireChristianRelevance: true,
        prohibitExplicitContent: true,
        prohibitGraphicViolence: true,
        prohibitHarassment: true,
        prohibitMaliciousLinks: true,
        prohibitCommercialSpam: true,
        confidenceThresholds: {
          autoApprove: 0.85,
          needsReview: 0.50,
          autoReject: 0.90,
        },
      },
    },
  });
  console.log('✓ Seeded default moderation policy v1.0.');

  // 7. Seed Essential Super Admin Account (Pure system administrative access)
  const defaultPasswordHash = await argon2.hash('CellHub@Pass2026!', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 2,
  });

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@cellhub.org',
      normalizedEmail: 'admin@cellhub.org',
      username: 'cellhub_admin',
      usernameNormalized: 'cellhub_admin',
      passwordHash: defaultPasswordHash,
      status: 'ACTIVE',
      isEmailVerified: true,
      profile: {
        create: {
          displayName: 'CellHub Administrator',
          bio: 'Administrative operations, safety oversight and platform governance for CellHub Fellowship.',
          church: 'Nairobi Central Fellowship',
          location: 'Nairobi, Kenya',
          cellRole: 'System Overseer',
        },
      },
      userRoles: {
        create: {
          roleId: roleRecords[SystemRole.SUPER_ADMIN],
        },
      },
      notificationPref: {
        create: {
          emailNotifications: true,
          pushNotifications: true,
          inAppNotifications: true,
          prayerUpdates: true,
          cellAlerts: true,
          messageAlerts: true,
        },
      },
    },
  });
  console.log(`✓ Seeded single super administrator account (${adminUser.email}).`);

  // 8. Seed Reference Scripture Books (Scripture canon reference data, not mock user content)
  const sampleBooks = [
    { bookId: 'GEN', name: 'Genesis', testament: 'OT', chaptersCount: 50, orderIndex: 1 },
    { bookId: 'PSA', name: 'Psalms', testament: 'OT', chaptersCount: 150, orderIndex: 19 },
    { bookId: 'PRO', name: 'Proverbs', testament: 'OT', chaptersCount: 31, orderIndex: 20 },
    { bookId: 'MAT', name: 'Matthew', testament: 'NT', chaptersCount: 28, orderIndex: 40 },
    { bookId: 'JHN', name: 'John', testament: 'NT', chaptersCount: 21, orderIndex: 43 },
    { bookId: 'ROM', name: 'Romans', testament: 'NT', chaptersCount: 16, orderIndex: 45 },
    { bookId: 'PHP', name: 'Philippians', testament: 'NT', chaptersCount: 4, orderIndex: 50 },
  ];

  for (const b of sampleBooks) {
    const book = await prisma.bibleBook.create({ data: b });
    if (b.bookId === 'JHN') {
      await prisma.bibleChapter.create({
        data: {
          bookId: book.id,
          chapterNumber: 1,
          versesJson: [
            { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
            { verse: 14, text: 'The Word became flesh and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.' },
          ],
        },
      });
    }
  }
  console.log(`✓ Seeded Bible scripture canon books.`);

  console.log('================================================================');
  console.log('🎉 CELLHUB Clean Configuration Seeding Completed Successfully!');
  console.log('✓ Zero mock users, zero sample posts, zero fake communities.');
  console.log('✓ System Admin Account: admin@cellhub.org / CellHub@Pass2026!');
  console.log('================================================================');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed with error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
