<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="作品名称" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入作品名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="作者" prop="author">
        <el-input
          v-model="queryParams.author"
          placeholder="请输入作者"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="分类" prop="category">
        <el-select v-model="queryParams.category" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="小说" value="novel" />
          <el-option label="视频" value="video" />
          <el-option label="漫剧" value="comic" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          :disabled="multiple"
          @click="handleBatchDelete"
        >批量删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          @click="handleExport"
        >导出</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="作品封面" align="center" width="120">
        <template slot-scope="scope">
          <el-image
            v-if="scope.row.coverImage"
            :src="scope.row.coverImage"
            :preview-src-list="[scope.row.coverImage]"
            fit="cover"
            style="width: 80px; height: 80px"
          >
            <div slot="error" class="image-error">
              <i class="el-icon-picture-outline"></i>
            </div>
          </el-image>
        </template>
      </el-table-column>
      <el-table-column label="作品名称" align="center" prop="title" min-width="200" show-overflow-tooltip />
      <el-table-column label="作者" align="center" prop="author" width="120" />
      <el-table-column label="分类" align="center" prop="category" width="100">
        <template slot-scope="scope">
          <el-tag>{{ getCategoryText(scope.row.category) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="点赞数" align="center" prop="likeCount" width="100" />
      <el-table-column label="浏览数" align="center" prop="viewCount" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="250" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="handleView(scope.row)"
          >查看</el-button>
          <el-button
            v-if="scope.row.status === 'pending'"
            size="mini"
            type="text"
            icon="el-icon-circle-check"
            @click="handleAudit(scope.row)"
          >审核</el-button>
          <el-button
            v-if="scope.row.status === 'approved'"
            size="mini"
            type="text"
            icon="el-icon-top"
            @click="handleTop(scope.row)"
          >{{ scope.row.isTop ? '取消置顶' : '置顶' }}</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

    <el-dialog title="作品详情" :visible.sync="viewOpen" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="作品名称">{{ currentWork.title }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ currentWork.author }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ getCategoryText(currentWork.category) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentWork.status)">
            {{ getStatusText(currentWork.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="点赞数">{{ currentWork.likeCount }}</el-descriptions-item>
        <el-descriptions-item label="浏览数">{{ currentWork.viewCount }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentWork.createTime }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentWork.auditTime }}</el-descriptions-item>
        <el-descriptions-item label="作品描述" :span="2">{{ currentWork.description }}</el-descriptions-item>
      </el-descriptions>
      <div v-if="currentWork.images" class="work-images">
        <h4>作品图片</h4>
        <el-image
          v-for="(img, index) in currentWork.images.split(',')"
          :key="index"
          :src="img"
          :preview-src-list="currentWork.images.split(',')"
          fit="cover"
          style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px"
        />
      </div>
    </el-dialog>

    <el-dialog title="审核作品" :visible.sync="auditOpen" width="500px" append-to-body>
      <el-form ref="auditForm" :model="auditForm" :rules="auditRules" label-width="100px">
        <el-form-item label="审核结果" prop="status">
          <el-radio-group v-model="auditForm.status">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核理由" prop="reason">
          <el-input v-model="auditForm.reason" type="textarea" placeholder="请输入审核理由" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="auditCancel">取 消</el-button>
        <el-button type="primary" @click="submitAudit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listWorks, getWorks, delWorks, auditWorks, topWorks } from "@/api/system/works";
import { Message, MessageBox } from "element-ui";

export default {
  name: "Works",
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      ids: [],
      single: true,
      multiple: true,
      viewOpen: false,
      auditOpen: false,
      currentWork: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        title: undefined,
        author: undefined,
        category: undefined,
        status: undefined
      },
      auditForm: {
        status: '',
        reason: ''
      },
      auditRules: {
        status: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
      }
    }
  },
  mounted() {
    this.getList();
  },
  methods: {
    getList() {
      this.loading = true;
      listWorks(this.queryParams).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        Message.error('获取作品列表失败');
      });
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams.title = undefined;
      this.queryParams.author = undefined;
      this.queryParams.category = undefined;
      this.queryParams.status = undefined;
      this.handleQuery();
    },
    getCategoryText(category) {
      const categoryMap = {
        'novel': '小说',
        'video': '视频',
        'comic': '漫剧'
      };
      return categoryMap[category] || category;
    },
    getStatusType(status) {
      const statusMap = {
        'pending': 'warning',
        'approved': 'success',
        'rejected': 'danger'
      };
      return statusMap[status] || 'info';
    },
    getStatusText(status) {
      const statusMap = {
        'pending': '待审核',
        'approved': '已通过',
        'rejected': '已拒绝'
      };
      return statusMap[status] || status;
    },
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    handleView(row) {
      getWorks(row.id).then(response => {
        this.currentWork = response.data;
        this.viewOpen = true;
      }).catch(() => {
        Message.error('获取作品详情失败');
      });
    },
    handleAudit(row) {
      this.currentWork = row;
      this.auditForm.status = '';
      this.auditForm.reason = '';
      this.auditOpen = true;
    },
    submitAudit() {
      auditWorks(this.currentWork.id, this.auditForm).then(() => {
        Message.success('审核成功');
        this.auditOpen = false;
        this.getList();
      }).catch(() => {
        Message.error('审核失败');
      });
    },
    auditCancel() {
      this.auditOpen = false;
    },
    handleTop(row) {
      topWorks(row.id, { isTop: !row.isTop }).then(() => {
        Message.success(row.isTop ? '取消置顶成功' : '置顶成功');
        this.getList();
      }).catch(() => {
        Message.error('操作失败');
      });
    },
    handleDelete(row) {
      MessageBox.confirm('是否确认删除作品"' + row.title + '"?').then(() => {
        return delWorks(row.id);
      }).then(() => {
        this.getList();
        Message.success('删除成功');
      }).catch(() => {});
    },
    handleBatchDelete() {
      MessageBox.confirm('是否确认删除所选作品?').then(() => {
        return delWorks(this.ids.join(','));
      }).then(() => {
        this.getList();
        Message.success('批量删除成功');
      }).catch(() => {});
    },
    handleExport() {
      Message.info('导出功能开发中');
    }
  }
}
</script>

<style scoped>
.image-error {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #909399;
  font-size: 20px;
}

.work-images {
  margin-top: 20px;
}

.work-images h4 {
  margin-bottom: 10px;
  font-weight: bold;
}
</style>
