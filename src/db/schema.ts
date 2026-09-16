import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table (Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Google Contacts synced or imported into Cloud SQL
export const contacts = pgTable('contacts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  resourceName: text('resource_name'),
  displayName: text('display_name').notNull(),
  email: text('email'),
  phoneNumber: text('phone_number'),
  organization: text('organization'),
  photoUrl: text('photo_url'),
  syncedAt: timestamp('synced_at').defaultNow(),
});

// Google Forms forms tracked in Cloud SQL
export const forms = pgTable('forms', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  formId: text('form_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  responderUri: text('responder_uri'),
  responsesCount: integer('responses_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Gmail messages ingested into Cloud SQL
export const emails = pgTable('emails', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  messageId: text('message_id').notNull(),
  threadId: text('thread_id'),
  sender: text('sender'),
  subject: text('subject'),
  snippet: text('snippet'),
  date: text('date'),
  syncedAt: timestamp('synced_at').defaultNow(),
});

// User relations
export const usersRelations = relations(users, ({ many }) => ({
  contacts: many(contacts),
  forms: many(forms),
  emails: many(emails),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  user: one(users, {
    fields: [contacts.userId],
    references: [users.id],
  }),
}));

export const formsRelations = relations(forms, ({ one }) => ({
  user: one(users, {
    fields: [forms.userId],
    references: [users.id],
  }),
}));

export const emailsRelations = relations(emails, ({ one }) => ({
  user: one(users, {
    fields: [emails.userId],
    references: [users.id],
  }),
}));
