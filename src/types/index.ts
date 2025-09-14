export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface ApiResponse<T = any> {
  data: T
  message: string
  success: boolean
}

export interface PageProps {
  params: { [key: string]: string }
  searchParams: { [key: string]: string | string[] | undefined }
}

export type Theme = 'light' | 'dark' | 'system'