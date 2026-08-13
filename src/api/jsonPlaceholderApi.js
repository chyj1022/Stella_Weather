import axios from 'axios'

const jsonPlaceholderClient = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function getPosts(limit = 6) {
  const response = await jsonPlaceholderClient.get('/posts', {
    params: { _limit: limit },
  })
  return response.data
}

export async function createPost(post) {
  const response = await jsonPlaceholderClient.post('/posts', post)
  return response.data
}

export async function updatePost(id, post) {
  const response = await jsonPlaceholderClient.put(`/posts/${id}`, post)
  return response.data
}

export async function deletePost(id) {
  await jsonPlaceholderClient.delete(`/posts/${id}`)
  return id
}

export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return '요청 시간이 초과됐어요. 잠시 후 다시 시도해 주세요.'
    if (!error.response) return '네트워크에 연결할 수 없어요.'
    return `API 요청을 처리하지 못했어요. (${error.response.status})`
  }

  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.'
}

export { jsonPlaceholderClient }
