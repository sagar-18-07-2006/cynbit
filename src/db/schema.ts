import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bitElevatePaths = pgTable('bit_elevate_paths', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  skills: text('skills').array().notNull(),
  durationWeeks: integer('duration_weeks').notNull(),
  level: text('level').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  department: text('department').notNull(),
  type: text('type').notNull(), // "Full-Time" | "Internship"
  experience: text('experience').notNull(),
  location: text('location').notNull(),
  summary: text('summary').notNull(),
  responsibilities: text('responsibilities').array().notNull(),
  skills: text('skills').array().notNull(),
  bitElevateId: integer('bit_elevate_id').references(() => bitElevatePaths.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const applications = pgTable('applications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  roleId: integer('role_id')
    .references(() => roles.id, { onDelete: 'cascade' })
    .notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  portfolioUrl: text('portfolio_url').notNull(),
  githubUrl: text('github_url'),
  experience: text('experience').notNull(),
  note: text('note').notNull(),
  status: text('status').notNull().default('RECEIVED'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  applications: many(applications),
}));

export const bitElevatePathsRelations = relations(bitElevatePaths, ({ many }) => ({
  roles: many(roles),
}));

export const rolesRelations = relations(roles, ({ one, many }) => ({
  bitElevatePath: one(bitElevatePaths, {
    fields: [roles.bitElevateId],
    references: [bitElevatePaths.id],
  }),
  applications: many(applications),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  applicant: one(users, {
    fields: [applications.userId],
    references: [users.id],
  }),
  role: one(roles, {
    fields: [applications.roleId],
    references: [roles.id],
  }),
}));
