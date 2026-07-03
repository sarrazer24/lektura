/**
 * Shared Open Library and app-facing book types.
 *
 * This file is the canonical source of truth for book data throughout the
 * application. Raw API response shapes are kept separate from the normalized
 * UI model so services can transform data once and components can stay simple.
 */

/**
 * Timestamp metadata used by several Open Library payloads.
 */
export interface OpenLibraryTimestamp {
  type: string;
  value: string;
}

/**
 * Type reference used in Open Library detail payloads.
 */
export interface OpenLibraryTypeReference {
  key: string;
}

/**
 * Author reference included in Open Library work details.
 */
export interface OpenLibraryWorkAuthorReference {
  author: {
    key: string;
  };
  type?: OpenLibraryTypeReference;
}

/**
 * Raw response returned by `https://openlibrary.org/search.json`.
 */
export interface OpenLibrarySearchResponse {
  docs: OpenLibrarySearchDocument[];
  numFound: number;
  numFoundExact?: boolean;
  q?: string;
  start: number;
}

/**
 * Raw document returned by the Open Library search endpoint.
 *
 * Open Library uses snake_case field names in API responses. The service layer
 * can map this shape into the normalized `Book` model for UI consumption.
 */
export interface OpenLibrarySearchDocument {
  author_key?: string[];
  author_name?: string[];
  cover_edition_key?: string;
  cover_i?: number;
  edition_count?: number;
  first_publish_year?: number;
  has_fulltext?: boolean;
  ia?: string[];
  isbn?: string[];
  key: string;
  language?: string[];
  number_of_pages_median?: number;
  public_scan_b?: boolean;
  publisher?: string[];
  publish_year?: number[];
  ratings_average?: number;
  ratings_count?: number;
  subject?: string[];
  subject_key?: string[];
  subtitle?: string;
  title: string;
}

/**
 * Raw response returned by `https://openlibrary.org/works/{id}.json`.
 */
export interface OpenLibraryBookDetails {
  authors?: OpenLibraryWorkAuthorReference[];
  created?: OpenLibraryTimestamp;
  covers?: number[];
  description?: Description;
  first_publish_date?: string;
  number_of_pages?: number;
  key: string;
  last_modified?: OpenLibraryTimestamp;
  latest_revision?: number;
  revision?: number;
  subjects?: string[];
  subject_people?: string[];
  subject_places?: string[];
  subject_times?: string[];
  title: string;
  type?: OpenLibraryTypeReference;
}

/**
 * Normalized author model used by the application UI.
 */
export interface Author {
  key?: string;
  name: string;
}

/**
 * Normalized subject model used by the application UI.
 */
export interface Subject {
  key: string;
  name: string;
}

/**
 * Normalized cover metadata used by the application UI.
 */
export interface Covers {
  coverEditionKey?: string;
  coverIds?: number[];
  coverId?: number;
}

/**
 * Open Library returns description as either a plain string or a structured object.
 */
export interface OpenLibraryDescriptionObject {
  value: string;
}

/**
 * Description type accepted by Open Library detail payloads.
 */
export type Description = string | OpenLibraryDescriptionObject;

/**
 * Simplified, app-facing book model used by UI components.
 */
export interface Book {
  authors: Author[];
  covers?: Covers;
  description?: string;
  editionCount?: number;
  firstPublishYear?: number;
  id: string;
  pageCount?: number;
  subtitle?: string;
  subjects: Subject[];
  title: string;
}