import type {
  Author,
  Book,
  Covers,
  Description,
  OpenLibraryBookDetails,
  OpenLibrarySearchDocument,
  OpenLibrarySearchResponse,
  Subject,
} from "@/types/book";

const OPEN_LIBRARY_BASE_URL = "https://openlibrary.org";
const OPEN_LIBRARY_COVER_BASE_URL = "https://covers.openlibrary.org";

/**
 * Predictable result wrapper returned by Open Library service functions.
 */
export type OpenLibraryResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: OpenLibraryServiceError };

/**
 * Structured error returned by the Open Library service.
 */
export interface OpenLibraryServiceError {
  message: string;
  status?: number;
}

async function requestJson<T>(path: string): Promise<OpenLibraryResult<T>> {
  try {
    const response = await fetch(`${OPEN_LIBRARY_BASE_URL}${path}`);

    if (!response.ok) {
      return {
        ok: false,
        error: {
          message: `Open Library request failed with status ${response.status}`,
          status: response.status,
        },
      };
    }

    const data = (await response.json()) as T;

    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error: {
        message: "Unable to reach Open Library",
      },
    };
  }
}

function normalizeDescription(description?: Description): string | undefined {
  if (!description) {
    return undefined;
  }

  if (typeof description === "string") {
    return description;
  }

  return description.value;
}

function normalizeAuthors(
  authorNames: string[] | undefined,
  authorKeys: string[] | undefined,
): Author[] {
  if (!authorNames || authorNames.length === 0) {
    return [];
  }

  return authorNames.map((name, index) => ({
    key: authorKeys?.[index],
    name,
  }));
}

function normalizeSubjects(subjects: string[] | undefined, subjectKeys: string[] | undefined): Subject[] {
  if (!subjects || subjects.length === 0) {
    return [];
  }

  return subjects.map((name, index) => ({
    key: subjectKeys?.[index] ?? name.toLowerCase().replace(/\s+/g, "_"),
    name,
  }));
}

function normalizeCovers(document: OpenLibrarySearchDocument | OpenLibraryBookDetails): Covers | undefined {
  if ("cover_i" in document && document.cover_i) {
    return {
      coverId: document.cover_i,
      coverEditionKey: document.cover_edition_key,
    };
  }

  if ("covers" in document && document.covers?.length) {
    return {
      coverIds: document.covers,
      coverId: document.covers[0],
    };
  }

  return undefined;
}

function toBookFromSearchDocument(document: OpenLibrarySearchDocument): Book {
  return {
    authors: normalizeAuthors(document.author_name, document.author_key),
    covers: normalizeCovers(document),
    description: undefined,
    editionCount: document.edition_count,
    firstPublishYear: document.first_publish_year,
    id: document.key,
    subtitle: document.subtitle,
    subjects: normalizeSubjects(document.subject, document.subject_key),
    title: document.title,
  };
}

function toBookFromDetails(details: OpenLibraryBookDetails): Book {
  const authors = details.authors?.map((author) => ({
    key: author.author.key,
    name: author.author.key.split("/").pop() ?? author.author.key,
  })) ?? [];

  return {
    authors,
    covers: normalizeCovers(details),
    description: normalizeDescription(details.description),
    editionCount: undefined,
    firstPublishYear: details.first_publish_date
      ? Number.parseInt(details.first_publish_date, 10) || undefined
      : undefined,
    id: details.key,
    pageCount: details.number_of_pages,
    subtitle: undefined,
    subjects: normalizeSubjects(details.subjects, undefined),
    title: details.title,
  };
}

/**
 * Searches Open Library and returns normalized book results.
 */
export async function searchBooks(query: string): Promise<OpenLibraryResult<Book[]>> {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return {
      ok: false,
      error: {
        message: "Search query cannot be empty",
      },
    };
  }

  const result = await requestJson<OpenLibrarySearchResponse>(
    `/search.json?q=${encodeURIComponent(trimmedQuery)}`,
  );

  if (!result.ok) {
    return result;
  }

  return {
    ok: true,
    data: result.data.docs.map(toBookFromSearchDocument),
  };
}

/**
 * Retrieves a single Open Library work and returns the normalized book model.
 */
export async function getBook(workId: string): Promise<OpenLibraryResult<Book>> {
  const trimmedWorkId = workId.trim();

  if (!trimmedWorkId) {
    return {
      ok: false,
      error: {
        message: "Work ID cannot be empty",
      },
    };
  }

  const result = await requestJson<OpenLibraryBookDetails>(`/works/${encodeURIComponent(trimmedWorkId)}.json`);

  if (!result.ok) {
    return result;
  }

  return {
    ok: true,
    data: toBookFromDetails(result.data),
  };
}

/**
 * Builds the public Open Library cover image URL for a given cover ID.
 */
export function getCover(coverId: number, size: "S" | "M" | "L" = "M"): string {
  return `${OPEN_LIBRARY_COVER_BASE_URL}/b/id/${coverId}-${size}.jpg`;
}