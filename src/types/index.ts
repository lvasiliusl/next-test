export interface PlatformDTO {
  _id: string
  name: string
  icon: string
}

export interface GameDTO {
  _id: string
  title: string
  coverUrl?: string
  description?: string
  rawgId?: number
  platforms: PlatformDTO[]
}
