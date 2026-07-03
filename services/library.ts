import type { Prisma, User, UserBook } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type ReadingStatus = "to-read" | "reading" | "finished";

export interface CreateUserInput {
  id: string;
  email: string;
  name?: string | null;
  aiEngine?: string;
}

export interface AddBookInput {
  openLibraryId: string;
  title: string;
  author: string;
  coverUrl?: string | null;
  pageCount?: number | null;
  genres?: string[];
  status?: ReadingStatus;
}

export interface UpdateReadingStatusInput {
  userId: string;
  openLibraryId: string;
  status: ReadingStatus;
  finishedAt?: Date | null;
}

/**
 * Looks up a user by Clerk-style identifier.
 */
export async function getUserById(userId: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { id: userId },
  });
}

/**
 * Looks up a user by email address.
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { email },
  });
}

/**
 * Creates a user record when a Clerk user first enters the application.
 */
export async function createUser(input: CreateUserInput): Promise<User> {
  return prisma.user.create({
    data: {
      id: input.id,
      email: input.email,
      name: input.name ?? null,
      aiEngine: input.aiEngine ?? "groq",
    },
  });
}

/**
 * Returns the user's saved books, ordered by most recent first.
 */
export async function listUserBooks(userId: string): Promise<UserBook[]> {
  return prisma.userBook.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Adds a book to the user's library or updates the existing entry.
 */
export async function addBook(userId: string, input: AddBookInput): Promise<UserBook> {
  const existingBook = await prisma.userBook.findFirst({
    where: {
      userId,
      openLibraryId: input.openLibraryId,
    },
  });

  const data: Prisma.UserBookUncheckedCreateInput = {
    userId,
    openLibraryId: input.openLibraryId,
    title: input.title,
    author: input.author,
    coverUrl: input.coverUrl ?? null,
    pageCount: input.pageCount ?? null,
    genres: input.genres ?? [],
    status: input.status ?? "to-read",
    finishedAt: input.status === "finished" ? new Date() : null,
  };

  if (!existingBook) {
    return prisma.userBook.create({
      data,
    });
  }

  return prisma.userBook.update({
    where: { id: existingBook.id },
    data: {
      ...data,
    },
  });
}

/**
 * Removes a book from a user's library.
 */
export async function removeBook(userId: string, openLibraryId: string): Promise<UserBook | null> {
  const existingBook = await prisma.userBook.findFirst({
    where: {
      userId,
      openLibraryId,
    },
  });

  if (!existingBook) {
    return null;
  }

  return prisma.userBook.delete({
    where: { id: existingBook.id },
  });
}

/**
 * Updates a saved book's reading status.
 */
export async function updateReadingStatus({
  userId,
  openLibraryId,
  status,
  finishedAt,
}: UpdateReadingStatusInput): Promise<UserBook | null> {
  const existingBook = await prisma.userBook.findFirst({
    where: {
      userId,
      openLibraryId,
    },
  });

  if (!existingBook) {
    return null;
  }

  return prisma.userBook.update({
    where: { id: existingBook.id },
    data: {
      status,
      finishedAt: status === "finished" ? finishedAt ?? new Date() : null,
    },
  });
}