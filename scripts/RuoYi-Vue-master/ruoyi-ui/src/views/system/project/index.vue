<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="项目名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入项目名称" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="小说" value="novel" />
          <el-option label="漫剧" value="comic" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="warning" plain icon="el-icon-download" @click="handleExport">导出</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="项目名称" align="center" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column label="类型" align="center" prop="type" width="100">
        <template slot-scope="scope">
          <el-tag>{{ scope.row.type === 'novel' ? '小说' : '漫剧' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="用户" align="center" prop="userName" width="120" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">{{ scope.row.status === 'active' ? '进行中' : '已结束' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-view" @click="handleView(scope.row)">查看</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" :total="total" @pagination="getList" />

    <el-dialog title="项目详情" :visible.sync="viewOpen" width="700px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="项目名称">{{ currentProject.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ currentProject.type === 'novel' ? '小说' : '漫剧' }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentProject.userName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentProject.status === 'active' ? 'success' : 'info'">{{ currentProject.status === 'active' ? '进行中' : '已结束' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentProject.createTime }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentProject.description }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import { listProject, getProject, delProject } from '@/api/system/project'
import { Message, MessageBox } from 'element-ui'

export default {
  name: 'Project',
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      viewOpen: false,
      currentProject: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: undefined,
        type: undefined
      }
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getList() {
      this.loading = true
      listProject(this.queryParams).then(response => {
        this.dataList = response.rows
        this.total = response.total
        this.loading = false
      }).catch(() => {
        this.loading = false
        Message.error('获取项目列表失败')
      })
    },
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams.name = undefined
      this.queryParams.type = undefined
      this.handleQuery()
    },
    handleView(row) {
      getProject(row.id).then(response => {
        this.currentProject = response.data
        this.viewOpen = true
      }).catch(() => {
        Message.error('获取项目详情失败')
      })
    },
    handleDelete(row) {
      MessageBox.confirm('是否确认删除项目"' + row.name + '"?').then(() => {
        return delProject(row.id)
      }).then(() => {
        this.getList()
        Message.success('删除成功')
      }).catch(() => {})
    },
    handleExport() {
      Message.info('导出功能开发中')
    }
  }
}
</script>
