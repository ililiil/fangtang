<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">平台总算力</div>
            <div class="stat-value">{{ statistics.totalPower || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">已消耗算力</div>
            <div class="stat-value">{{ statistics.consumedPower || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">用户总数</div>
            <div class="stat-value">{{ statistics.userCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">今日消耗</div>
            <div class="stat-value">{{ statistics.todayConsumed || 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" style="margin-top: 20px">
      <el-form-item label="用户ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入用户ID"
          clearable
          @keyup.enter.native="handleQuery"
        />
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
          icon="el-icon-coin"
          @click="handleRecharge"
        >充值算力</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-tickets"
          @click="handleViewLog"
        >查看日志</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="用户ID" align="center" prop="userId" width="100" />
      <el-table-column label="用户名称" align="center" prop="userName" width="150" />
      <el-table-column label="当前余额" align="center" prop="balance" width="120">
        <template slot-scope="scope">
          <span class="power-value">{{ scope.row.balance }}</span>
        </template>
      </el-table-column>
      <el-table-column label="总充值" align="center" prop="totalRecharged" width="120" />
      <el-table-column label="总消耗" align="center" prop="totalConsumed" width="120" />
      <el-table-column label="最后操作时间" align="center" prop="updateTime" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-coin"
            @click="handleRecharge(scope.row)"
          >充值</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-remove"
            @click="handleDeduct(scope.row)"
          >扣除</el-button>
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

    <el-dialog title="充值算力" :visible.sync="rechargeOpen" width="500px" append-to-body>
      <el-form ref="rechargeForm" :model="rechargeForm" :rules="rechargeRules" label-width="100px">
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="rechargeForm.userId" placeholder="请输入用户ID" :disabled="!!currentRow" />
        </el-form-item>
        <el-form-item label="充值金额" prop="amount">
          <el-input-number v-model="rechargeForm.amount" :min="1" :max="1000000" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="rechargeForm.reason" type="textarea" placeholder="请输入充值原因" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="rechargeCancel">取 消</el-button>
        <el-button type="primary" @click="submitRecharge">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="扣除算力" :visible.sync="deductOpen" width="500px" append-to-body>
      <el-form ref="deductForm" :model="deductForm" :rules="deductRules" label-width="100px">
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="deductForm.userId" placeholder="请输入用户ID" :disabled="!!currentRow" />
        </el-form-item>
        <el-form-item label="扣除金额" prop="amount">
          <el-input-number v-model="deductForm.amount" :min="1" :max="1000000" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="deductForm.reason" type="textarea" placeholder="请输入扣除原因" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="deductCancel">取 消</el-button>
        <el-button type="primary" @click="submitDeduct">确 定</el-button>
      </div>
    </el-dialog>

    <el-dialog title="算力日志" :visible.sync="logOpen" width="900px" append-to-body>
      <el-table v-loading="logLoading" :data="logList">
        <el-table-column label="用户ID" align="center" prop="userId" width="100" />
        <el-table-column label="变动类型" align="center" prop="type" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.type === 'recharge' ? 'success' : scope.row.type === 'reward' ? 'warning' : 'danger'">
              {{ getTypeText(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动金额" align="center" prop="amount" width="120">
          <template slot-scope="scope">
            <span :class="scope.row.amount > 0 ? 'text-success' : 'text-danger'">
              {{ scope.row.amount > 0 ? '+' : '' }}{{ scope.row.amount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="变动前" align="center" prop="balanceBefore" width="100" />
        <el-table-column label="变动后" align="center" prop="balanceAfter" width="100" />
        <el-table-column label="原因" align="center" prop="reason" min-width="150" show-overflow-tooltip />
        <el-table-column label="时间" align="center" prop="createTime" width="180" />
      </el-table>
      <pagination
        v-show="logTotal>0"
        :page.sync="logQueryParams.pageNum"
        :limit.sync="logQueryParams.pageSize"
        :total="logTotal"
        @pagination="getLogList"
      />
    </el-dialog>
  </div>
</template>

<script>
import { listComputePower, rechargeComputePower, deductComputePower, listPowerLog, getComputePowerStatistics } from "@/api/system/computepower";
import { Message } from "element-ui";

export default {
  name: "ComputePower",
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      statistics: {},
      currentRow: null,
      rechargeOpen: false,
      deductOpen: false,
      logOpen: false,
      logLoading: false,
      logList: [],
      logTotal: 0,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        userId: undefined
      },
      logQueryParams: {
        pageNum: 1,
        pageSize: 10,
        userId: undefined
      },
      rechargeForm: {
        userId: undefined,
        amount: 0,
        reason: ''
      },
      deductForm: {
        userId: undefined,
        amount: 0,
        reason: ''
      },
      rechargeRules: {
        userId: [{ required: true, message: '用户ID不能为空', trigger: 'blur' }],
        amount: [{ required: true, message: '充值金额不能为空', trigger: 'blur' }]
      },
      deductRules: {
        userId: [{ required: true, message: '用户ID不能为空', trigger: 'blur' }],
        amount: [{ required: true, message: '扣除金额不能为空', trigger: 'blur' }]
      }
    }
  },
  mounted() {
    this.getList();
    this.getStatistics();
  },
  methods: {
    getList() {
      this.loading = true;
      listComputePower(this.queryParams).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        Message.error('获取算力列表失败');
      });
    },
    getStatistics() {
      getComputePowerStatistics().then(response => {
        this.statistics = response.data || {};
      }).catch(() => {
        console.error('获取统计数据失败');
      });
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams.userId = undefined;
      this.handleQuery();
    },
    getTypeText(type) {
      const typeMap = {
        'recharge': '充值',
        'consume': '消耗',
        'refund': '退款',
        'reward': '奖励'
      };
      return typeMap[type] || type;
    },
    handleRecharge(row) {
      this.currentRow = row;
      if (row) {
        this.rechargeForm.userId = row.userId;
      } else {
        this.rechargeForm.userId = undefined;
      }
      this.rechargeForm.amount = 0;
      this.rechargeForm.reason = '';
      this.rechargeOpen = true;
    },
    handleDeduct(row) {
      this.currentRow = row;
      if (row) {
        this.deductForm.userId = row.userId;
      } else {
        this.deductForm.userId = undefined;
      }
      this.deductForm.amount = 0;
      this.deductForm.reason = '';
      this.deductOpen = true;
    },
    submitRecharge() {
      rechargeComputePower(this.rechargeForm).then(() => {
        Message.success('充值成功');
        this.rechargeOpen = false;
        this.getList();
        this.getStatistics();
      }).catch(() => {
        Message.error('充值失败');
      });
    },
    submitDeduct() {
      deductComputePower(this.deductForm).then(() => {
        Message.success('扣除成功');
        this.deductOpen = false;
        this.getList();
        this.getStatistics();
      }).catch(() => {
        Message.error('扣除失败');
      });
    },
    rechargeCancel() {
      this.rechargeOpen = false;
      this.rechargeForm.userId = undefined;
      this.rechargeForm.amount = 0;
      this.rechargeForm.reason = '';
    },
    deductCancel() {
      this.deductOpen = false;
      this.deductForm.userId = undefined;
      this.deductForm.amount = 0;
      this.deductForm.reason = '';
    },
    handleViewLog() {
      this.logOpen = true;
      this.getLogList();
    },
    getLogList() {
      this.logLoading = true;
      listPowerLog(this.logQueryParams).then(response => {
        this.logList = response.rows;
        this.logTotal = response.total;
        this.logLoading = false;
      }).catch(() => {
        this.logLoading = false;
        Message.error('获取算力日志失败');
      });
    }
  }
}
</script>

<style scoped>
.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.power-value {
  font-weight: bold;
  color: #409eff;
}

.text-success {
  color: #67c23a;
  font-weight: bold;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>
