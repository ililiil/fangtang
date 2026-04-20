<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="会话ID" prop="sessionId">
        <el-input v-model="queryParams.sessionId" placeholder="请输入会话ID" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="活跃" value="active" />
          <el-option label="归档" value="archived" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-chat-dot-round" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-chat-dot-round" @click="handleViewMessages">查看消息</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="会话ID" align="center" prop="sessionId" width="200" show-overflow-tooltip />
      <el-table-column label="用户" align="center" prop="userName" width="120" />
      <el-table-column label="消息数" align="center" prop="messageCount" width="100" />
      <el-table-column label="最后消息" align="center" prop="lastMessage" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">{{ scope.row.status === 'active' ? '活跃' : '归档' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-chat-line-square" @click="handleViewMessages(scope.row)">消息</el-button>
          <el-button v-if="scope.row.status === 'active'" size="mini" type="text" icon="el-icon-document" @click="handleArchive(scope.row)">归档</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" :total="total" @pagination="getList" />

    <el-dialog title="聊天消息" :visible.sync="messagesOpen" width="900px" append-to-body>
      <div class="message-list">
        <div v-for="msg in messages" :key="msg.id" :class="['message-item', msg.role === 'user' ? 'user' : 'assistant']">
          <div class="message-role">{{ msg.role === 'user' ? '用户' : 'AI' }}</div>
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-time">{{ msg.createTime }}</div>
        </div>
      </div>
      <pagination v-show="messagesTotal>0" :page.sync="messagesQuery.pageNum" :limit.sync="messagesQuery.pageSize" :total="messagesTotal" @pagination="getMessages" />
    </el-dialog>
  </div>
</template>

<script>
import { listChatSession, getChatSession, delChatSession, archiveChatSession, listChatMessage } from '@/api/system/chatsession'
import { Message, MessageBox } from 'element-ui'

export default {
  name: 'ChatSession',
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      messagesOpen: false,
      messages: [],
      messagesTotal: 0,
      currentSession: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        sessionId: undefined,
        status: undefined
      },
      messagesQuery: {
        pageNum: 1,
        pageSize: 10,
        sessionId: undefined
      }
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList() {
      this.loading = true
      listChatSession(this.queryParams).then(response => {
        this.dataList = response.rows
        this.total = response.total
        this.loading = false
      }).catch(() => {
        this.loading = false
        Message.error('获取会话列表失败')
      })
    },
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams.sessionId = undefined
      this.queryParams.status = undefined
      this.handleQuery()
    },
    handleViewMessages(row) {
      if (row) this.currentSession = row
      this.messagesQuery.sessionId = this.currentSession.sessionId || (row && row.sessionId)
      this.messagesOpen = true
      this.getMessages()
    },
    getMessages() {
      listChatMessage(this.messagesQuery).then(response => {
        this.messages = response.rows
        this.messagesTotal = response.total
      }).catch(() => {
        Message.error('获取消息列表失败')
      })
    },
    handleArchive(row) {
      archiveChatSession(row.id).then(() => {
        Message.success('归档成功')
        this.getList()
      }).catch(() => {
        Message.error('归档失败')
      })
    },
    handleDelete(row) {
      MessageBox.confirm('是否确认删除该会话?').then(() => {
        return delChatSession(row.id)
      }).then(() => {
        this.getList()
        Message.success('删除成功')
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.message-list { max-height: 500px; overflow-y: auto; margin-bottom: 20px; }
.message-item { padding: 10px; margin-bottom: 10px; border-radius: 5px; }
.message-item.user { background: #ecf5ff; text-align: right; }
.message-item.assistant { background: #f5f7fa; text-align: left; }
.message-role { font-weight: bold; margin-bottom: 5px; }
.message-content { margin-bottom: 5px; }
.message-time { font-size: 12px; color: #909399; }
</style>
