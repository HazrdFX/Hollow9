import { db } from './index.ts';
import { users, contacts, forms, emails } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Error getting or creating user:', error);
    throw new Error('Database operation failed for user record.', { cause: error });
  }
}

export async function saveSyncedContacts(userId: number, contactList: Array<{
  resourceName?: string;
  displayName: string;
  email?: string;
  phoneNumber?: string;
  organization?: string;
  photoUrl?: string;
}>) {
  try {
    if (!contactList.length) return [];
    const inserted = await db.insert(contacts)
      .values(
        contactList.map((c) => ({
          userId,
          resourceName: c.resourceName || null,
          displayName: c.displayName,
          email: c.email || null,
          phoneNumber: c.phoneNumber || null,
          organization: c.organization || null,
          photoUrl: c.photoUrl || null,
        }))
      )
      .returning();
    return inserted;
  } catch (error) {
    console.error('Error saving contacts:', error);
    throw new Error('Failed to persist contacts in Cloud SQL.', { cause: error });
  }
}

export async function getUserContacts(userId: number) {
  try {
    return await db.select().from(contacts).where(eq(contacts.userId, userId));
  } catch (error) {
    console.error('Error fetching contacts:', error);
    throw new Error('Failed to retrieve contacts from Cloud SQL.', { cause: error });
  }
}

export async function saveSyncedForms(userId: number, formList: Array<{
  formId: string;
  title: string;
  description?: string;
  responderUri?: string;
  responsesCount?: number;
}>) {
  try {
    if (!formList.length) return [];
    const inserted = await db.insert(forms)
      .values(
        formList.map((f) => ({
          userId,
          formId: f.formId,
          title: f.title,
          description: f.description || null,
          responderUri: f.responderUri || null,
          responsesCount: f.responsesCount || 0,
        }))
      )
      .returning();
    return inserted;
  } catch (error) {
    console.error('Error saving forms:', error);
    throw new Error('Failed to persist forms in Cloud SQL.', { cause: error });
  }
}

export async function getUserForms(userId: number) {
  try {
    return await db.select().from(forms).where(eq(forms.userId, userId));
  } catch (error) {
    console.error('Error fetching forms:', error);
    throw new Error('Failed to retrieve forms from Cloud SQL.', { cause: error });
  }
}

export async function saveSyncedEmails(userId: number, emailList: Array<{
  messageId: string;
  threadId?: string;
  sender?: string;
  subject?: string;
  snippet?: string;
  date?: string;
}>) {
  try {
    if (!emailList.length) return [];
    const inserted = await db.insert(emails)
      .values(
        emailList.map((e) => ({
          userId,
          messageId: e.messageId,
          threadId: e.threadId || null,
          sender: e.sender || null,
          subject: e.subject || null,
          snippet: e.snippet || null,
          date: e.date || null,
        }))
      )
      .returning();
    return inserted;
  } catch (error) {
    console.error('Error saving emails:', error);
    throw new Error('Failed to persist emails in Cloud SQL.', { cause: error });
  }
}

export async function getUserEmails(userId: number) {
  try {
    return await db.select().from(emails).where(eq(emails.userId, userId));
  } catch (error) {
    console.error('Error fetching emails:', error);
    throw new Error('Failed to retrieve emails from Cloud SQL.', { cause: error });
  }
}
