'use server'

const API_KEY = process.env.RAWG_API_KEY
const BASE_URL = 'https://api.rawg.io/api'

export interface RawgGame {
  id: number
  name: string
  background_image?: string
  description_raw?: string
}

export async function searchGames(query: string): Promise<RawgGame[]> {
  if (!query || query.length < 2) return []
  
  try {
    const res = await fetch(
      `${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(query)}&page_size=10`,
      { next: { revalidate: 3600 } }
    )
    const data = await res.json()
    return data.results.map((g: any) => ({
      id: g.id,
      name: g.name,
      background_image: g.background_image
    }))
  } catch (error) {
    console.error('RAWG search error:', error)
    return []
  }
}

export async function getGameDetails(id: number): Promise<RawgGame | null> {
  try {
    const res = await fetch(
      `${BASE_URL}/games/${id}?key=${API_KEY}`,
      { next: { revalidate: 3600 } }
    )
    const data = await res.json()
    return {
      id: data.id,
      name: data.name,
      background_image: data.background_image,
      description_raw: data.description_raw
    }
  } catch (error) {
    console.error('RAWG details error:', error)
    return null
  }
}
