<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="任务ID" prop="taskId">
        <el-input v-model="queryParams.taskId" placeholder="请输入任务ID" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="任务类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="文生图" value="text2img" />
          <el-option label="图生图" value="img2img" />
          <el-option label="视频生成" value="video" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="进行中" value="processing" />
          <el-option label="成功" value="success" />
          <el-option label="失败" value="failed" />
          <el-option label="已取消" value="cancelled" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="20" class="statistics-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总任务数</div>
            <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">成功数</div>
            <div class="stat-value text-success">{{ statistics.successCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">失败数</div>
            <div class="stat-value text-danger">{{ statistics.failedCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">进行中</div>
            <div class="stat-value text-warning">{{ statistics.processingCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList" style="margin-top: 20px">
      <el-table-column label="任务ID" align="center" prop="taskId" width="200" show-overflow-tooltip />
      <el-table-column label="任务类型" align="center" prop="type" width="120">
        <template slot-scope="scope">
          <el-tag>{{ getTypeText(scope.row.type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="消耗算力" align="center" prop="computePower" width="100" />
      <el-table-column label="用户" align="center" prop="userName" width="120" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="完成时间" align="center" prop="completeTime" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-view" @click="handleView(scope.row)">查看</el-button>
          <el-button v-if="scope.row.status === 'processing'" size="mini" type="text" icon="el-icon-close" @click="handleCancel(scope.row)">取消</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" :total="total" @pagination="getList" />

    <el-dialog title="任务详情" :visible.sync="viewOpen" width="700px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="任务ID">{{ currentRecord.taskId }}</el-descriptions-item>
        <el-descriptions-item label="任务类型">{{ getTypeText(currentRecord.type) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRecord.status)">{{ getStatusText(currentRecord.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="消耗算力">{{ currentRecord.computePower }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentRecord.userName }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentRecord.createTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ currentRecord.completeTime }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRecord.errorMessage" label="错误信息" :span="2">{{ currentRecord.errorMessage }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import { listGenerationRecord, getGenerationRecord, cancelGenerationRecord, getGenerationRecordStatistics } from '@/api/system/generationrecord'
import { Message } from 'element-ui'

export default {
  name: 'GenerationRecord',
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      statistics: {},
      viewOpen: false,
      currentRecord: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        taskId: undefined,
        type: undefined,
        status: undefined
      }
    }
  },
  mounted() {
    this.getList()
    this.getStatistics()
  },
  methods: {
    getList() {
      this.loading = true
      listGenerationRecord(this.queryParams).then(response => {
        this.dataList = response.rows
        this.total = response.total
        this.loading = false
      }).catch(() => {
        this.loading = false
        Message.error('获取生成记录列表失败')
      })
    },
    getStatistics() {
      getGenerationRecordStatistics().then(response => {
        this.statistics = response.data || {}
      }).catch(() => {
        console.error('获取统计数据失败')
      })
    },
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams.taskId = undefined
      this.queryParams.type = undefined
      this.queryParams.status = undefined
      this.handleQuery()
    },
    getTypeText(type) {
      const map = { text2img: '文生图', img2img: '图生图', video: '视频生成' }
      return map[type] || type
    },
    getStatusType(status) {
      const map = { processing: 'warning', success: 'success', failed: 'danger', cancelled: 'info' }
      return map[status] || 'info'
    },
    getStatusText(status) {
      const map = { processing: '进行中', success: '成功', failed: '失败', cancelled: '已取消' }
      return map[status] || status
    },
    handleView(row) {
      getGenerationRecord(row.id).then(response => {
        this.currentRecord = response.data
        this.viewOpen = true
      }).catch(() => {
        Message.error('获取任务详情失败')
      })
    },
    handleCancel(row) {
      cancelGenerationRecord(row.id).then(() => {
        Message.success('任务已取消')
        this.getList()
      }).catch(() => {
        Message.error('取消失败')
      })
    }
  }
}
</script>

<style scoped>
.stat-item { text-align: center; }
.stat-label { font-size: 14px; color: #909399; margin-bottom: 10px; }
.stat-value { font-size: 24px; font-weight: bold; color: #409eff; }
.text-success { color: #67c23a !important; }
.text-danger { color: #f56c6c !important; }
.text-warning { color: #e6a23c !important; }
</style>
