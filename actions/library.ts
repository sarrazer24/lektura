"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import type { UserBook } from "@prisma/client";

import {
  addBook,
  createUser,
  getUserById,
  listUserBooks,
  removeBook,
  updateReadingStatus,
  type AddBookInput,
  type ReadingStatus,
} from "@/services/library";

export type LibraryActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function ensureAuthenticatedUser(): Promise<LibraryActionResult<{ userId: string }>> {
  const { userId } = auth();

  if (!userId) {
    return {
      ok: false,
      error: "You must be signed in to use the library.",
    };
  }

  const existingUser = await getUserById(userId);

  if (existingUser) {
    return {
      ok: true,
      data: { userId: existingUser.id },
    };
  }

  const clerkUser = await currentUser();

  if (!clerkUser) {
    return {
      ok: false,
      error: "Unable to load the current user.",
    };
  }

  const email = clerkUser.primaryEmailAddress?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress;

  if (!email) {
    return {
      ok: false,
      error: "A verified email address is required to create a library profile.",
    };
  }

  await createUser({
    id: clerkUser.id,
    email,
    name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
  });

  return {
    ok: true,
    data: { userId: clerkUser.id },
  };
}

/**
 * Ensures the active Clerk user has a matching Prisma user record.
 */
export async function ensureLibraryUser(): Promise<LibraryActionResult<{ userId: string }>> {
  return ensureAuthenticatedUser();
}

/**
 * Returns the signed-in user's saved books.
 */
export async function getLibraryBooks(): Promise<LibraryActionResult<UserBook[]>> {
  const userResult = await ensureAuthenticatedUser();

  if (!userResult.ok) {
    return userResult;
  }

  const books = await listUserBooks(userResult.data.userId);

  return {
    ok: true,
    data: books,
  };
}

/**
 * Adds a book to the signed-in user's library.
 */
export async function addLibraryBook(
  input: AddBookInput,
): Promise<LibraryActionResult<UserBook>> {
  const userResult = await ensureAuthenticatedUser();

  if (!userResult.ok) {
    return userResult;
  }

  const savedBook = await addBook(userResult.data.userId, input);

  return {
    ok: true,
    data: savedBook,
  };
}

/**
 * Removes a book from the signed-in user's library.
 */
export async function removeLibraryBook(openLibraryId: string): Promise<LibraryActionResult<UserBook | null>> {
  const userResult = await ensureAuthenticatedUser();

  if (!userResult.ok) {
    return userResult;
  }

  const removedBook = await removeBook(userResult.data.userId, openLibraryId);

  return {
    ok: true,
    data: removedBook,
  };
}

/**
 * Updates the reading status for a saved book.
 */
export async function updateLibraryReadingStatus(
  openLibraryId: string,
  status: ReadingStatus,
): Promise<LibraryActionResult<UserBook | null>> {
  const userResult = await ensureAuthenticatedUser();

  if (!userResult.ok) {
    return userResult;
  }

  const updatedBook = await updateReadingStatus({
    userId: userResult.data.userId,
    openLibraryId,
    status,
  });

  return {
    ok: true,
    data: updatedBook,
  };
}