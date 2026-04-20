<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="广告名称" prop="title">
        <el-input v-model="queryParams.title" placeholder="请输入广告名称" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="广告位置" prop="position">
        <el-select v-model="queryParams.position" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="首页顶部" value="home_top" />
          <el-option label="首页底部" value="home_bottom" />
          <el-option label="侧边栏" value="sidebar" />
          <el-option label="弹窗" value="popup" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="待上线" value="pending" />
          <el-option label="上线" value="active" />
          <el-option label="下线" value="inactive" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" @click="handleAdd">新建广告</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="广告封面" align="center" width="150">
        <template slot-scope="scope">
          <el-image v-if="scope.row.imageUrl && scope.row.type === 'image'" :src="scope.row.imageUrl" fit="cover" style="width: 120px; height: 60px" />
          <span v-else-if="scope.row.type === 'code'">代码广告</span>
        </template>
      </el-table-column>
      <el-table-column label="广告名称" align="center" prop="title" min-width="150" show-overflow-tooltip />
      <el-table-column label="广告位置" align="center" prop="position" width="120">
        <template slot-scope="scope">
          <el-tag>{{ getPositionText(scope.row.position) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="类型" align="center" prop="type" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.type === 'image' ? 'success' : 'warning'">{{ scope.row.type === 'image' ? '图片' : '代码' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.status" active-value="active" inactive-value="inactive" @change="handleStatusChange(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="曝光数" align="center" prop="viewCount" width="100" />
      <el-table-column label="点击数" align="center" prop="clickCount" width="100" />
      <el-table-column label="排序" align="center" prop="sort" width="80" />
      <el-table-column label="时间" align="center" width="180">
        <template slot-scope="scope">
          <div>开始: {{ scope.row.startTime }}</div>
          <div>结束: {{ scope.row.endTime }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleUpdate(scope.row)">编辑</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" :total="total" @pagination="getList" />

    <el-dialog :title="title" :visible.sync="open" width="700px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="广告名称" prop="title">
          <el-input v-model="form.title" placeholder="请输入广告名称" />
        </el-form-item>
        <el-form-item label="广告位置" prop="position">
          <el-select v-model="form.position" placeholder="请选择">
            <el-option label="首页顶部" value="home_top" />
            <el-option label="首页底部" value="home_bottom" />
            <el-option label="侧边栏" value="sidebar" />
            <el-option label="弹窗" value="popup" />
          </el-select>
        </el-form-item>
        <el-form-item label="广告类型" prop="type">
          <el-radio-group v-model="form.type" @change="handleTypeChange">
            <el-radio label="image">图片广告</el-radio>
            <el-radio label="code">代码广告</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="form.type === 'image'" label="广告图片" prop="imageUrl">
          <el-input v-model="form.imageUrl" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item v-if="form.type === 'image'" label="跳转链接" prop="linkUrl">
          <el-input v-model="form.linkUrl" placeholder="请输入跳转链接" />
        </el-form-item>
        <el-form-item v-if="form.type === 'code'" label="广告代码" prop="code">
          <el-input v-model="form.code" type="textarea" :rows="6" placeholder="请输入广告代码" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listAdvertisement, getAdvertisement, addAdvertisement, updateAdvertisement, delAdvertisement, updateAdvertisementStatus } from "@/api/system/advertisement";
import { Message } from "element-ui";

export default {
  name: "Advertisement",
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      title: '',
      open: false,
      queryParams: { pageNum: 1, pageSize: 10, title: undefined, position: undefined, status: undefined },
      form: { id: undefined, title: '', position: '', type: 'image', imageUrl: '', linkUrl: '', code: '', sort: 0, remark: '' },
      rules: {
        title: [{ required: true, message: '广告名称不能为空', trigger: 'blur' }],
        position: [{ required: true, message: '广告位置不能为空', trigger: 'change' }]
      }
    }
  },
  mounted() {
    this.getList();
  },
  methods: {
    getList() {
      this.loading = true;
      listAdvertisement(this.queryParams).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        Message.error('获取广告列表失败');
      });
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams.title = undefined;
      this.queryParams.position = undefined;
      this.queryParams.status = undefined;
      this.handleQuery();
    },
    getPositionText(position) {
      const map = { home_top: '首页顶部', home_bottom: '首页底部', sidebar: '侧边栏', popup: '弹窗' };
      return map[position] || position;
    },
    handleAdd() {
      this.title = '添加广告';
      this.open = true;
    },
    handleUpdate(row) {
      getAdvertisement(row.id).then(response => {
        this.form = Object.assign({}, response.data);
        this.title = '修改广告';
        this.open = true;
      }).catch(() => {
        Message.error('获取广告信息失败');
      });
    },
    handleDelete(row) {
      delAdvertisement(row.id).then(() => {
        this.getList();
        Message.success('删除成功');
      }).catch(() => {
        Message.error('删除失败');
      });
    },
    handleStatusChange(row) {
      updateAdvertisementStatus(row.id, { status: row.status }).then(() => {
        Message.success('状态修改成功');
      }).catch(() => {
        Message.error('状态修改失败');
        this.getList();
      });
    },
    handleTypeChange() {
      this.form.imageUrl = '';
      this.form.linkUrl = '';
      this.form.code = '';
    },
    submitForm() {
      const operation = this.form.id ? updateAdvertisement(this.form) : addAdvertisement(this.form);
      operation.then(() => {
        Message.success(this.form.id ? '修改成功' : '新增成功');
        this.open = false;
        this.getList();
      }).catch(() => {
        Message.error('操作失败');
      });
    },
    cancel() {
      this.open = false;
      this.form.id = undefined;
      this.form.title = '';
      this.form.position = '';
      this.form.type = 'image';
      this.form.imageUrl = '';
      this.form.linkUrl = '';
      this.form.code = '';
      this.form.sort = 0;
      this.form.remark = '';
    }
  }
}
</script>
