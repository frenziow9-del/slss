export interface UserWithProfile {
  id: string
  name: string | null
  email: string
  image: string | null
  bio: string | null
  createdAt: Date
  _count: {
    posts: number
    followers: number
    following: number
  }
  isFollowing?: boolean
}

export interface PostWithDetails {
  id: string
  content: string
  image: string | null
  createdAt: Date
  author: {
    id: string
    name: string | null
    image: string | null
  }
  _count: {
    likes: number
    comments: number
  }
  isLiked: boolean
}

export interface NotificationWithUser {
  id: string
  type: string
  read: boolean
  createdAt: Date
  fromUser: {
    id: string
    name: string | null
    image: string | null
  } | null
  postId: string | null
}
