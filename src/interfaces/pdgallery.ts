// src/interfaces/pdgallery.ts

export interface CategoryType {
  id: number
  name: string
  machine_name: string
}

export interface Category {
  id: number
  categorytype_id: number
  name: string
  slug: string
  categorytype: CategoryType
}

export interface PdLocation {
  id: number
  categorie_id: number
  categorie: Category
}

export interface User {
  id: number
  name: string
}

export interface PdServer {
  id: number
  region: string
  name: string
}

export interface PdGalleryItem {
  id: number
  user_id: number
  pdserver_id: number
  pdlocation_id: number
  created_at: string // ISO 8601: "2026-01-03T18:16:33.000000Z"
  description: string | null
  path: string
  user: User
  pdserver: PdServer
  pdlocation: PdLocation
  categories: never[] // Empty []; use specific type if populated later
}

export type PdGalleryAPIResponse = PdGalleryItem[]
