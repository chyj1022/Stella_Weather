<script setup>
import { onMounted, ref } from 'vue'
import { ElAlert, ElButton, ElEmpty, ElInput, ElSkeleton, ElSkeletonItem, ElTag } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'
import PostPracticeCard from '@/components/labs/PostPracticeCard.vue'
import { usePostStore } from '@/stores/postStore'

defineOptions({ name: 'AxiosCrudView' })

const postStore = usePostStore()
const newPostTitle = ref('')

async function handleCreate() {
  const title = newPostTitle.value.trim()
  if (!title) return

  const succeeded = await postStore.createPost(title)
  if (succeeded) newPostTitle.value = ''
}

async function handleUpdate(postId, title) {
  await postStore.updatePost(postId, title)
}

async function handleDelete(postId) {
  await postStore.deletePost(postId)
}

onMounted(() => postStore.fetchPosts())
</script>

<template>
  <section class="page content-page crud-page">
    <PageTitle
      eyebrow="HANDS-ON · AXIOS + PINIA"
      :title="'REST API CRUD를\n화면에서 확인해요'"
      description="API Service는 HTTP 통신을, Pinia Store는 로딩·오류·데이터 상태를, Vue 컴포넌트는 화면을 담당합니다."
    />

    <ElAlert class="demo-notice" type="warning" :closable="false" show-icon>
      <template #title>JSONPlaceholder는 학습용 가상 REST API예요.</template>
      POST·PUT·DELETE 요청에 성공 응답은 주지만 서버 DB는 바뀌지 않아요. 새로고침하면 GET 원본이 다시 표시됩니다.
    </ElAlert>

    <div class="method-flow" aria-label="CRUD 요청 흐름">
      <ElTag effect="dark">GET 조회</ElTag>
      <span>→</span>
      <ElTag effect="dark" type="success">POST 추가</ElTag>
      <span>→</span>
      <ElTag effect="dark" type="warning">PUT 수정</ElTag>
      <span>→</span>
      <ElTag effect="dark" type="danger">DELETE 삭제</ElTag>
    </div>

    <form class="create-panel glass-card" @submit.prevent="handleCreate">
      <div>
        <strong>새 게시글을 POST해 보세요</strong>
        <p>axios.post() 응답을 받은 뒤 Store 목록 앞에 추가합니다.</p>
      </div>
      <ElInput
        v-model="newPostTitle"
        maxlength="100"
        clearable
        placeholder="저장할 텍스트를 입력하세요"
        aria-label="새 게시글 제목"
      />
      <ElButton
        type="success"
        native-type="submit"
        :loading="postStore.activeAction === 'create'"
        :disabled="!newPostTitle.trim() || postStore.isMutating"
      >
        POST 추가
      </ElButton>
    </form>

    <ElAlert v-if="postStore.error" class="feedback" type="error" :closable="false" show-icon :title="postStore.error" />
    <ElAlert
      v-else-if="postStore.lastActionMessage"
      class="feedback"
      type="success"
      :closable="false"
      show-icon
      :title="postStore.lastActionMessage"
    />

    <div v-if="postStore.isLoading" class="post-grid" aria-label="게시글 불러오는 중">
      <ElSkeleton v-for="index in 6" :key="index" class="skeleton-card" animated>
        <template #template>
          <ElSkeletonItem variant="text" style="width: 28%" />
          <ElSkeletonItem variant="h3" style="width: 84%; margin-top: 30px" />
          <ElSkeletonItem variant="text" style="margin-top: 18px" />
          <ElSkeletonItem variant="text" style="width: 65%" />
        </template>
      </ElSkeleton>
    </div>

    <ElEmpty v-else-if="!postStore.hasPosts" description="표시할 게시글이 없어요.">
      <ElButton type="primary" @click="postStore.fetchPosts()">GET 다시 시도</ElButton>
    </ElEmpty>

    <div v-else class="post-grid">
      <PostPracticeCard
        v-for="post in postStore.posts"
        :key="post.clientKey"
        :post="post"
        :busy="postStore.isPostBusy(post.id)"
        :mutation-locked="postStore.isMutating"
        @update="handleUpdate"
        @delete="handleDelete"
      />
    </div>
  </section>
</template>

<style scoped>
.crud-page { padding-bottom: 100px; }
.demo-notice { margin-top: 42px; }
.method-flow { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 24px 0; color: rgba(238,236,250,.36); }
.create-panel { display: grid; grid-template-columns: minmax(230px, .9fr) minmax(260px, 1.3fr) auto; gap: 20px; align-items: center; padding: 24px; }
.create-panel strong { color: #f3efff; font-size: 14px; }
.create-panel p { margin-top: 7px; color: rgba(238,236,250,.55); font-size: 11px; line-height: 1.5; }
.feedback { margin: 24px 0; }
.post-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 28px; }
.skeleton-card { min-height: 220px; padding: 24px; border: 1px solid rgba(255,255,255,.1); border-radius: 20px; background: rgba(15,18,42,.68); }
:deep(.el-alert) { --el-alert-bg-color: rgba(36, 38, 65, .86); border: 1px solid rgba(255,255,255,.1); }
:deep(.el-alert__description), :deep(.el-alert__title) { color: rgba(246,243,255,.82); }
:deep(.el-input__wrapper) { background: rgba(9,11,28,.72); box-shadow: 0 0 0 1px rgba(255,255,255,.13) inset; }
:deep(.el-input__inner) { color: #f4f1ff; }
@media (max-width: 980px) {
  .create-panel { grid-template-columns: 1fr; }
  .post-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 620px) {
  .post-grid { grid-template-columns: 1fr; }
}
</style>
