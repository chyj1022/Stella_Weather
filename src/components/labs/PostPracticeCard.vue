<script setup>
import { ref, watch } from 'vue'
import { ElButton, ElInput, ElTag } from 'element-plus'

const props = defineProps({
  post: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  mutationLocked: { type: Boolean, default: false },
})

const emit = defineEmits({
  update: (postId, title) => (typeof postId === 'number' || typeof postId === 'string') && Boolean(title),
  delete: (postId) => typeof postId === 'number' || typeof postId === 'string',
})

const isEditing = ref(false)
const titleDraft = ref(props.post.title)

watch(() => props.post.title, (title) => {
  titleDraft.value = title
})

function startEditing() {
  titleDraft.value = props.post.title
  isEditing.value = true
}

function cancelEditing() {
  titleDraft.value = props.post.title
  isEditing.value = false
}

function requestUpdate() {
  const title = titleDraft.value.trim()
  if (!title) return

  emit('update', props.post.id, title)
  isEditing.value = false
}
</script>

<template>
  <article class="post-card">
    <div class="post-meta">
      <span>ID: {{ post.id }}</span>
      <ElTag v-if="post.isDemoCreated" size="small" effect="plain" type="success">POST 응답</ElTag>
      <ElTag v-else size="small" effect="plain">GET 데이터</ElTag>
    </div>

    <form v-if="isEditing" class="edit-form" @submit.prevent="requestUpdate">
      <ElInput v-model="titleDraft" maxlength="100" show-word-limit aria-label="게시글 제목 수정" />
      <div class="card-actions">
        <ElButton native-type="button" :disabled="busy" @click="cancelEditing">취소</ElButton>
        <ElButton type="primary" native-type="submit" :loading="busy" :disabled="!titleDraft.trim()">PUT 수정</ElButton>
      </div>
    </form>

    <template v-else>
      <h2>{{ post.title }}</h2>
      <p>{{ post.body }}</p>
      <div class="card-actions">
        <ElButton
          type="warning"
          plain
          :disabled="mutationLocked || post.isDemoCreated"
          @click="startEditing"
        >
          PUT 수정
        </ElButton>
        <ElButton type="danger" plain :loading="busy" :disabled="mutationLocked && !busy" @click="emit('delete', post.id)">
          DELETE 삭제
        </ElButton>
      </div>
      <small v-if="post.isDemoCreated">
        JSONPlaceholder가 POST에서 반환한 가상 ID는 PUT 대상에 없어 수정 버튼을 잠갔어요.
      </small>
    </template>
  </article>
</template>

<style scoped>
.post-card { display: flex; flex-direction: column; min-height: 220px; padding: 22px; border: 1px solid rgba(255,255,255,.12); border-radius: 20px; background: rgba(15,18,42,.68); }
.post-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: rgba(235,232,251,.5); font-size: 11px; }
h2 { margin-top: 22px; color: #f5f2ff; font-size: 16px; line-height: 1.45; }
p { display: -webkit-box; overflow: hidden; margin: 12px 0 20px; color: rgba(235,232,251,.62); font-size: 13px; line-height: 1.6; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.card-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: auto; }
.edit-form { display: flex; flex: 1; flex-direction: column; gap: 20px; margin-top: 22px; }
small { margin-top: 12px; color: rgba(235,232,251,.42); font-size: 10px; line-height: 1.5; }
</style>
