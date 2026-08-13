import { defineStore } from 'pinia'
import {
  createPost as requestCreatePost,
  deletePost as requestDeletePost,
  getApiErrorMessage,
  getPosts,
  updatePost as requestUpdatePost,
} from '@/api/jsonPlaceholderApi'

export const usePostStore = defineStore('posts', {
  state: () => ({
    posts: [],
    isLoading: false,
    activeAction: '',
    activePostId: null,
    error: '',
    lastActionMessage: '',
  }),
  getters: {
    hasPosts: (state) => state.posts.length > 0,
    isMutating: (state) => Boolean(state.activeAction),
    isPostBusy: (state) => (postId) => state.activePostId === postId,
  },
  actions: {
    clearFeedback() {
      this.error = ''
      this.lastActionMessage = ''
    },
    async fetchPosts(limit = 6) {
      this.isLoading = true
      this.clearFeedback()

      try {
        const posts = await getPosts(limit)
        this.posts = posts.map((post) => ({ ...post, clientKey: `remote-${post.id}` }))
        return true
      } catch (error) {
        this.error = getApiErrorMessage(error)
        return false
      } finally {
        this.isLoading = false
      }
    },
    async createPost(title) {
      this.activeAction = 'create'
      this.activePostId = null
      this.clearFeedback()

      try {
        const createdPost = await requestCreatePost({
          title: title.trim(),
          body: '스텔라 Axios CRUD 실습에서 추가한 글입니다.',
          userId: 1,
        })
        const localPost = {
          ...createdPost,
          clientKey: `created-${Date.now()}`,
          isDemoCreated: true,
        }
        this.posts.unshift(localPost)
        this.lastActionMessage = `POST 성공: "${localPost.title}"을 화면에 추가했어요.`
        return true
      } catch (error) {
        this.error = getApiErrorMessage(error)
        return false
      } finally {
        this.activeAction = ''
        this.activePostId = null
      }
    },
    async updatePost(postId, title) {
      const target = this.posts.find((post) => post.id === postId)
      if (!target) return false

      this.activeAction = 'update'
      this.activePostId = postId
      this.clearFeedback()

      try {
        const updatedPost = await requestUpdatePost(postId, {
          id: postId,
          title: title.trim(),
          body: target.body,
          userId: target.userId,
        })
        Object.assign(target, updatedPost, { title: title.trim() })
        this.lastActionMessage = `PUT 성공: ${postId}번 글을 수정했어요.`
        return true
      } catch (error) {
        this.error = getApiErrorMessage(error)
        return false
      } finally {
        this.activeAction = ''
        this.activePostId = null
      }
    },
    async deletePost(postId) {
      this.activeAction = 'delete'
      this.activePostId = postId
      this.clearFeedback()

      try {
        await requestDeletePost(postId)
        this.posts = this.posts.filter((post) => post.id !== postId)
        this.lastActionMessage = `DELETE 성공: ${postId}번 글을 화면에서 제거했어요.`
        return true
      } catch (error) {
        this.error = getApiErrorMessage(error)
        return false
      } finally {
        this.activeAction = ''
        this.activePostId = null
      }
    },
  },
})
