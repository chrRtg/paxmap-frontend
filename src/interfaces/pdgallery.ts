// src/interfaces/pdgallery.ts

export interface PdPivot {
  pdgalleryimage_id: number
  pdgallerycategory_id: number
  created_at: string
  updated_at: string
}

export interface PdGalleryCategory {
  id: number
  slug: string
  pivot: PdPivot
}

export interface PdCategoryType {
  id: number
  name: string
  machine_name: string
}

export interface PdCategory {
  id: number
  categorytype_id: number
  name: string
  slug: string
  categorytype: PdCategoryType
}

export interface PdMap {
  id: number
  name: string
}

export interface PdLocation {
  id: number
  categorie_id: number
  map_id: number
  categorie: PdCategory
  map: PdMap
}

export interface PdServer {
  id: number
  region: string
  name: string
}

export interface PdUser {
  id: number
  name: string
}

export interface PdGalleryItem {
  id: number
  user_id: number
  pdserver_id: number
  pdlocation_id: number
  created_at: string
  description: string | null
  path: string
  pgimgcnt: number
  minusvotes: number
  plusvotes: number
  uservote: number
  views: number
  user: PdUser
  pdserver: PdServer
  pdlocation: PdLocation
  categories: PdGalleryCategory[]
}

export interface PdGalleryAPIResponse {
  data: PdGalleryItem[]
  cnt: number
  pos: number
}
