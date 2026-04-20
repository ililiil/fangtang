<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="邀请码" prop="code">
        <el-input
          v-model="queryParams.code"
          placeholder="请输入邀请码"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="未使用" value="active" />
          <el-option label="已使用" value="used" />
          <el-option label="已禁用" value="disabled" />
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
          type="primary"
          plain
          icon="el-icon-plus"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-document-copy"
          @click="handleBatchGenerate"
        >批量生成</el-button>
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

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="ID" align="center" prop="id" width="80" />
      <el-table-column label="邀请码" align="center" prop="code" min-width="150" show-overflow-tooltip />
      <el-table-column label="算力值" align="center" prop="computePower" width="100" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="使用次数" align="center" prop="useCount" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="过期时间" align="center" prop="expireTime" width="180" />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
          >编辑</el-button>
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

    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="邀请码" prop="code" v-if="!form.id">
          <el-input v-model="form.code" placeholder="请输入邀请码" />
        </el-form-item>
        <el-form-item label="算力值" prop="computePower">
          <el-input-number v-model="form.computePower" :min="0" :max="100000" />
        </el-form-item>
        <el-form-item label="使用次数" prop="maxUseCount">
          <el-input-number v-model="form.maxUseCount" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="过期时间" prop="expireTime">
          <el-date-picker
            v-model="form.expireTime"
            type="datetime"
            placeholder="选择过期时间"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status" v-if="form.id">
          <el-select v-model="form.status" placeholder="请选择">
            <el-option label="未使用" value="active" />
            <el-option label="已使用" value="used" />
            <el-option label="已禁用" value="disabled" />
          </el-select>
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

    <el-dialog title="批量生成邀请码" :visible.sync="batchOpen" width="500px" append-to-body>
      <el-form ref="batchForm" :model="batchForm" :rules="batchRules" label-width="100px">
        <el-form-item label="生成数量" prop="count">
          <el-input-number v-model="batchForm.count" :min="1" :max="1000" />
        </el-form-item>
        <el-form-item label="前缀" prop="prefix">
          <el-input v-model="batchForm.prefix" placeholder="如：FT" />
        </el-form-item>
        <el-form-item label="算力值" prop="computePower">
          <el-input-number v-model="batchForm.computePower" :min="0" :max="100000" />
        </el-form-item>
        <el-form-item label="使用次数" prop="maxUseCount">
          <el-input-number v-model="batchForm.maxUseCount" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="过期时间" prop="expireTime">
          <el-date-picker
            v-model="batchForm.expireTime"
            type="datetime"
            placeholder="选择过期时间"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="batchCancel">取 消</el-button>
        <el-button type="primary" @click="submitBatchForm">生 成</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listInviteCode, getInviteCode, addInviteCode, updateInviteCode, delInviteCode, batchGenerateInviteCode } from "@/api/system/invitecode";
import { Message, MessageBox } from "element-ui";

export default {
  name: "InviteCode",
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      title: '',
      open: false,
      batchOpen: false,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        code: undefined,
        status: undefined
      },
      form: {
        id: undefined,
        code: '',
        computePower: 1000,
        maxUseCount: 1,
        expireTime: undefined,
        status: 'active',
        remark: ''
      },
      batchForm: {
        count: 10,
        prefix: 'FT',
        computePower: 1000,
        maxUseCount: 1,
        expireTime: undefined
      },
      rules: {
        code: [{ required: true, message: '邀请码不能为空', trigger: 'blur' }],
        computePower: [{ required: true, message: '算力值不能为空', trigger: 'blur' }]
      },
      batchRules: {
        count: [{ required: true, message: '生成数量不能为空', trigger: 'blur' }],
        prefix: [{ required: true, message: '前缀不能为空', trigger: 'blur' }]
      }
    }
  },
  mounted() {
    this.getList();
  },
  methods: {
    getList() {
      this.loading = true;
      listInviteCode(this.queryParams).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        Message.error('获取邀请码列表失败');
      });
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams.code = undefined;
      this.queryParams.status = undefined;
      this.handleQuery();
    },
    getStatusType(status) {
      const statusMap = {
        'active': 'success',
        'used': 'info',
        'disabled': 'danger'
      };
      return statusMap[status] || 'info';
    },
    getStatusText(status) {
      const statusMap = {
        'active': '未使用',
        'used': '已使用',
        'disabled': '已禁用'
      };
      return statusMap[status] || status;
    },
    handleAdd() {
      this.title = '添加邀请码';
      this.open = true;
    },
    handleBatchGenerate() {
      this.batchOpen = true;
    },
    handleUpdate(row) {
      getInviteCode(row.id).then(response => {
        this.form = response.data;
        this.title = '修改邀请码';
        this.open = true;
      }).catch(() => {
        Message.error('获取邀请码信息失败');
      });
    },
    handleDelete(row) {
      MessageBox.confirm('是否确认删除邀请码"' + row.code + '"?').then(() => {
        return delInviteCode(row.id);
      }).then(() => {
        this.getList();
        Message.success('删除成功');
      }).catch(() => {});
    },
    handleExport() {
      Message.info('导出功能开发中');
    },
    submitForm() {
      const operation = this.form.id ? updateInviteCode(this.form) : addInviteCode(this.form);
      operation.then(() => {
        Message.success(this.form.id ? '修改成功' : '新增成功');
        this.open = false;
        this.getList();
      }).catch(() => {
        Message.error('操作失败');
      });
    },
    submitBatchForm() {
      batchGenerateInviteCode(this.batchForm).then(() => {
        Message.success('批量生成成功');
        this.batchOpen = false;
        this.getList();
      }).catch(() => {
        Message.error('批量生成失败');
      });
    },
    cancel() {
      this.open = false;
      this.form.id = undefined;
      this.form.code = '';
      this.form.computePower = 1000;
      this.form.maxUseCount = 1;
      this.form.expireTime = undefined;
      this.form.status = 'active';
      this.form.remark = '';
    },
    batchCancel() {
      this.batchOpen = false;
      this.batchForm.count = 10;
      this.batchForm.prefix = 'FT';
      this.batchForm.computePower = 1000;
      this.batchForm.maxUseCount = 1;
      this.batchForm.expireTime = undefined;
    }
  }
}
</script>
