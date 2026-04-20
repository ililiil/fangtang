<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">今日订单</div>
            <div class="stat-value">{{ statistics.todayCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">今日销售额</div>
            <div class="stat-value">¥{{ statistics.todayAmount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总订单数</div>
            <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总销售额</div>
            <div class="stat-value">¥{{ statistics.totalAmount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" style="margin-top: 20px">
      <el-form-item label="订单号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入订单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="订单状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable>
          <el-option label="全部" value="" />
          <el-option label="待支付" value="pending" />
          <el-option label="已支付" value="paid" />
          <el-option label="已完成" value="completed" />
          <el-option label="已取消" value="cancelled" />
          <el-option label="已退款" value="refunded" />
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
          type="warning"
          plain
          icon="el-icon-download"
          @click="handleExport"
        >导出</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="订单号" align="center" prop="orderNo" width="200" show-overflow-tooltip />
      <el-table-column label="用户" align="center" prop="userName" width="120" />
      <el-table-column label="商品类型" align="center" prop="productType" width="120">
        <template slot-scope="scope">
          <el-tag>{{ getProductTypeText(scope.row.productType) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="算力数量" align="center" prop="computePower" width="100" />
      <el-table-column label="订单金额" align="center" prop="amount" width="100">
        <template slot-scope="scope">
          <span class="amount">¥{{ scope.row.amount }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="支付方式" align="center" prop="payMethod" width="100" />
      <el-table-column label="下单时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="handleView(scope.row)"
          >查看</el-button>
          <el-button
            v-if="scope.row.status === 'paid'"
            size="mini"
            type="text"
            icon="el-icon-refresh-left"
            @click="handleRefund(scope.row)"
          >退款</el-button>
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

    <el-dialog title="订单详情" :visible.sync="viewOpen" width="700px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentOrder.userName }}</el-descriptions-item>
        <el-descriptions-item label="商品类型">{{ getProductTypeText(currentOrder.productType) }}</el-descriptions-item>
        <el-descriptions-item label="算力数量">{{ currentOrder.computePower }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ currentOrder.amount }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ currentOrder.payMethod }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(currentOrder.status)">
            {{ getStatusText(currentOrder.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="支付时间">{{ currentOrder.payTime }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentOrder.createTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ currentOrder.completeTime }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentOrder.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog title="退款处理" :visible.sync="refundOpen" width="500px" append-to-body>
      <el-form ref="refundForm" :model="refundForm" :rules="refundRules" label-width="100px">
        <el-form-item label="订单号">
          <el-input v-model="refundForm.orderNo" disabled />
        </el-form-item>
        <el-form-item label="退款金额">
          <el-input v-model="refundForm.amount" disabled />
        </el-form-item>
        <el-form-item label="退款原因" prop="reason">
          <el-input v-model="refundForm.reason" type="textarea" placeholder="请输入退款原因" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="refundCancel">取 消</el-button>
        <el-button type="primary" @click="submitRefund">确定退款</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listOrders, getOrders, refundOrders, getOrdersStatistics } from "@/api/system/orders";
import { Message } from "element-ui";

export default {
  name: "Orders",
  data() {
    return {
      loading: true,
      showSearch: true,
      dataList: [],
      total: 0,
      statistics: {},
      viewOpen: false,
      refundOpen: false,
      currentOrder: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderNo: undefined,
        status: undefined
      },
      refundForm: {
        orderNo: '',
        amount: '',
        reason: ''
      },
      refundRules: {
        reason: [{ required: true, message: '退款原因不能为空', trigger: 'blur' }]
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
      listOrders(this.queryParams).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        Message.error('获取订单列表失败');
      });
    },
    getStatistics() {
      getOrdersStatistics().then(response => {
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
      this.queryParams.orderNo = undefined;
      this.queryParams.status = undefined;
      this.handleQuery();
    },
    getProductTypeText(type) {
      const typeMap = {
        'compute_power': '算力充值',
        'vip': '会员',
        'service': '服务'
      };
      return typeMap[type] || type;
    },
    getStatusType(status) {
      const statusMap = {
        'pending': 'warning',
        'paid': 'success',
        'completed': 'success',
        'cancelled': 'info',
        'refunded': 'danger'
      };
      return statusMap[status] || 'info';
    },
    getStatusText(status) {
      const statusMap = {
        'pending': '待支付',
        'paid': '已支付',
        'completed': '已完成',
        'cancelled': '已取消',
        'refunded': '已退款'
      };
      return statusMap[status] || status;
    },
    handleView(row) {
      getOrders(row.id).then(response => {
        this.currentOrder = response.data;
        this.viewOpen = true;
      }).catch(() => {
        Message.error('获取订单详情失败');
      });
    },
    handleRefund(row) {
      this.refundForm.orderNo = row.orderNo;
      this.refundForm.amount = row.amount;
      this.refundForm.reason = '';
      this.refundOpen = true;
    },
    submitRefund() {
      refundOrders(this.currentOrder.id, { reason: this.refundForm.reason }).then(() => {
        Message.success('退款成功');
        this.refundOpen = false;
        this.getList();
        this.getStatistics();
      }).catch(() => {
        Message.error('退款失败');
      });
    },
    refundCancel() {
      this.refundOpen = false;
    },
    handleExport() {
      Message.info('导出功能开发中');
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

.amount {
  font-weight: bold;
  color: #67c23a;
}
</style>
